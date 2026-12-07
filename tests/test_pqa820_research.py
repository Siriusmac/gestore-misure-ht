"""Regressioni di ricerca con soli byte sintetici, senza registrazioni reali."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from pqa820_research import (header_info, candidate_layout, number, candidate_sentinel,
                            validate_per, thd_comparison, anomaly_structure, triple_order_checks)


def header():
    b = bytearray(195)
    b[0] = 0x2F
    b[1:3] = (2).to_bytes(2, 'big')
    b[13:19] = b'PQA820'
    b[50] = 0x22
    b[51] = 50
    b[56:61] = bytes([31, 4, 8, 9, 10])
    b[75:77] = (10).to_bytes(2, 'big')
    b[79:83] = (3).to_bytes(4, 'big')
    b[110:136] = b'\xff' * 26
    b[140:144] = (1).to_bytes(4, 'big')
    return b


def row(code, ordinal, bit='0', virtual=''):
    return dict(Code=code, ElectricalSystemType='2', Bits=bit,
                PhisicalOrdinal=str(ordinal), Virtual=virtual)


class ResearchTests(unittest.TestCase):
    def test_header_offsets_and_time_boundaries(self):
        h = header_info(header())
        self.assertEqual(h['recording_order_number'], 2)
        self.assertEqual(h['electrical_system_byte'], 34)
        self.assertEqual(h['electrical_system_type'], 2)
        self.assertEqual(h['integration_seconds'], 10)
        self.assertEqual(h['declared_records'], 3)
        self.assertEqual(h['last_grid_timestamp'], '2031-04-08T09:10:20')
        self.assertEqual(h['coverage_end_exclusive'], '2031-04-08T09:10:30')
        self.assertEqual(h['timezone'], 'not encoded; instrument wall time')

    def test_year_pivot_and_invalid_calendar(self):
        b = header(); b[56] = 99
        self.assertTrue(header_info(b)['effective_start_instrument_time'].startswith('1999-'))
        b[57] = 13
        with self.assertRaises(ValueError):
            header_info(b)

    def test_reject_unsupported_headers_and_empty_period(self):
        for offset, value in [(0, 17), (13, 0), (76, 0), (82, 0)]:
            b = header(); b[offset] = value
            with self.assertRaises(ValueError):
                header_info(b)
        with self.assertRaises(ValueError):
            header_info(header()[:-1])

    def test_layout_uses_system_mask_and_physical_order(self):
        b = header(); b[110] = 1
        rows = [row('special', 10000), row('first', 0), row('filtered', 1, '1'),
                row('derived', '', virtual='E:first')]
        out = candidate_layout(rows, header_info(b))
        self.assertEqual([r['code'] for r in out], ['first', 'special'])
        self.assertEqual(out[1]['byte_offset'], 3)

    def test_reject_ambiguous_metadata(self):
        for rows in ([row('a', 0), row('b', 0)], [row('a', 0, '208')], []):
            with self.assertRaises(ValueError):
                candidate_layout(rows, header_info(header()))

    def test_signed_mantissa_and_exponent_without_arbitrary_cutoff(self):
        self.assertAlmostEqual(number(bytes.fromhex('ff9cff'), 0), -10)
        self.assertEqual(number(bytes.fromhex('7fff00'), 0), 32767)
        self.assertEqual(number(bytes.fromhex('800000'), 0), -32768)
        self.assertEqual(number(bytes.fromhex('00010d'), 0), 10 ** 13)
        self.assertEqual(number(bytes.fromhex('ff9cff'), 0, False), 6543.6)
        with self.assertRaises(ValueError):
            number(b'\x00\x01', 0)

    def test_sentinel_is_candidate_not_all_negative_one_mantissas(self):
        self.assertTrue(candidate_sentinel(bytes.fromhex('ffff00'), 0))
        self.assertFalse(candidate_sentinel(bytes.fromhex('ffffff'), 0))
        self.assertEqual(number(bytes.fromhex('ffffff'), 0), -.1)

    def test_per_count_must_match_header_and_metadata(self):
        h = header_info(header()); layout = [row('a', 0), row('b', 1)]
        b = bytes(18) + b'\xff' * 40
        self.assertEqual(validate_per(b, h, layout), 6)
        for invalid in [b[:-1], b[:-1] + b'\x00', bytes(24) + b'\xff' * 40]:
            with self.assertRaises(ValueError):
                validate_per(invalid, h, layout)

    def test_thd_independent_identity_detects_wrong_signedness(self):
        names = ['thdV1_Avg'] + [f'har{n:02d}V1_Avg' for n in range(1, 50)]
        layout = [{'code': code, 'index': i} for i, code in enumerate(names)]
        data = bytearray(len(names) * 3)
        for i, m in [(0, 10), (1, 100), (5, -10)]:
            data[i * 3:i * 3 + 2] = m.to_bytes(2, 'big', signed=True)
        result = thd_comparison(data, {'declared_records': 1}, layout, len(data))['V1']
        self.assertEqual(result['signed']['median_relative_error'], 0)
        self.assertGreater(result['unsigned']['median_relative_error'], 100)

    def test_ano_trailing_blocks_are_not_assigned_timestamps(self):
        r = bytearray(16); r[0] = 0x84
        r[1:3] = (2).to_bytes(2, 'big')
        r[3:7] = (35).to_bytes(4, 'big')
        extra = r[:]; extra[1:3] = (7).to_bytes(2, 'big')
        out = anomaly_structure(r + extra, header_info(header()))
        self.assertEqual(out['trailing_blocks_not_attributed'], 1)
        self.assertEqual(out['blocks'][0]['phase_in_topview'], 3)
        self.assertTrue(out['blocks'][0]['matches_hed_order_number'])
        self.assertEqual(out['blocks'][0]['instrument_timestamp_candidate'], '2031-04-08T09:10:00.350000')
        self.assertIsNone(out['blocks'][1]['instrument_timestamp_candidate'])
        self.assertFalse(out['blocks'][1]['matches_hed_order_number'])
        with self.assertRaises(ValueError):
            anomaly_structure(r + b'\x00', header_info(header()))
        mismatch = anomaly_structure(extra, header_info(header()))
        self.assertIsNone(mismatch['blocks'][0]['instrument_timestamp_candidate'])

    def test_order_check_reports_inconsistent_values_without_reordering(self):
        data = bytes.fromhex('006400006e00006900')
        layout = [{'code': 'x' + suffix} for suffix in ('_Avg', '_Max', '_Min')]
        out = triple_order_checks(data, {'declared_records': 1}, layout, 9)
        self.assertEqual(out[0]['compared_records'], 1)
        self.assertEqual(out[0]['order_violations'], 1)
        self.assertEqual(data, bytes.fromhex('006400006e00006900'))


if __name__ == '__main__':
    unittest.main()
