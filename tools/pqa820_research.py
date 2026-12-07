"""Ricerca locale PQA820, separata dal decoder della webapp.

Le tabelle TopView devono essere fornite esternamente. Nessun componente
proprietario viene caricato o eseguito. Nessuna comunicazione di rete.
"""
import argparse
import csv
import json
import math
import statistics
from datetime import datetime, timedelta
from pathlib import Path


def header_info(data):
    """Layout osservato per DataType 0x2F; non generalizzare ad altri modelli."""
    if len(data) != 195 or data[0] != 0x2F or data[13:21].rstrip(b' \0') != b'PQA820':
        raise ValueError('Richiesto HED PQA820 da 195 byte, DataType 0x2F')
    year, month, day, hour, minute = data[56:61]
    year += 2000 if year < 80 else 1900
    start = datetime(year, month, day, hour, minute)
    period = int.from_bytes(data[75:77], 'big')
    count = int.from_bytes(data[79:83], 'big')
    if period == 0 or count == 0:
        raise ValueError('Periodo o conteggio nullo')
    return {
        'data_type': data[0],
        'recording_order_number': int.from_bytes(data[1:3], 'big'),
        'electrical_system_byte': data[50],
        'electrical_system_type': data[50] & 15,
        'system_frequency_hz': data[51],
        'effective_start_instrument_time': start.isoformat(),
        'integration_seconds': period,
        'declared_records': count,
        'last_grid_timestamp': (start + timedelta(seconds=(count - 1) * period)).isoformat(),
        'coverage_end_exclusive': (start + timedelta(seconds=count * period)).isoformat(),
        'duration_seconds': count * period,
        'timezone': 'not encoded; instrument wall time',
        'selection_mask_hex': data[110:136].hex(),
        'declared_anomalies': int.from_bytes(data[140:144], 'big'),
    }


def candidate_layout(rows, header):
    """Allineamento ai metadati; regole per maschere diverse da validare ancora."""
    mask = bytes.fromhex(header['selection_mask_hex'])
    selected = []
    for row in rows:
        if int(row['ElectricalSystemType']) != header['electrical_system_type'] or row['Virtual']:
            continue
        bits = [int(x) for x in row['Bits'].split(';') if x]
        if not bits or any(bit < 0 or bit >= len(mask) * 8 for bit in bits):
            raise ValueError('Metadati con bit assenti o fuori maschera')
        if all(mask[bit // 8] & (1 << (bit % 8)) for bit in bits):
            selected.append(row)
    selected.sort(key=lambda row: int(row['PhisicalOrdinal']))
    ordinals = [int(row['PhisicalOrdinal']) for row in selected]
    if len(set(ordinals)) != len(ordinals) or not selected:
        raise ValueError('Ordinali duplicati o layout vuoto')
    return [{'index': i, 'byte_offset': i * 3, 'physical_ordinal': int(row['PhisicalOrdinal']),
             'code': row['Code'], 'evidence': 'static metadata alignment; no TopView export comparison'}
            for i, row in enumerate(selected)]


def number(data, offset, signed=True):
    if offset < 0 or offset + 3 > len(data):
        raise ValueError('Numero di tre byte incompleto')
    mantissa = int.from_bytes(data[offset:offset + 2], 'big', signed=signed)
    exponent = int.from_bytes(data[offset + 2:offset + 3], 'big', signed=True)
    return mantissa * 10.0 ** exponent


def candidate_sentinel(data, offset):
    # Non scartare qualsiasi mantissa FFFF: con esponente diverso può valere -10^E.
    return data[offset:offset + 3] == b'\xff\xff\x00'


def validate_per(data, header, layout):
    stride = len(layout) * 3
    expected = header['declared_records'] * stride + 40
    if len(data) != expected or data[-40:] != b'\xff' * 40:
        raise ValueError('PER non coerente con conteggio HED, layout candidato e coda FF')
    return stride


def thd_comparison(data, header, layout, stride):
    """Controllo fisico indipendente: THD = 100 * RMS(h2..h49) / abs(h1).

    Si escludono soltanto i marcatori candidati FFFF00 per questo confronto;
    questa esclusione non costituisce una specifica dei valori mancanti.
    """
    by_code = {row['code']: row['index'] for row in layout}
    result = {}
    for channel in ('V1', 'V2', 'V3', 'I1', 'I2', 'I3'):
        names = [f'thd{channel}_Avg'] + [f'har{n:02d}{channel}_Avg' for n in range(1, 50)]
        if any(name not in by_code for name in names):
            continue
        comparisons = {}
        for signed in (False, True):
            errors = []
            for record in range(header['declared_records']):
                offsets = [record * stride + by_code[name] * 3 for name in names]
                if any(candidate_sentinel(data, offset) for offset in offsets):
                    continue
                thd, fundamental, *harmonics = [number(data, offset, signed) for offset in offsets]
                if thd <= 0 or fundamental == 0:
                    continue
                reconstructed = 100 * math.sqrt(sum(x * x for x in harmonics)) / abs(fundamental)
                errors.append(abs(reconstructed - thd) / thd)
            comparisons['signed' if signed else 'unsigned'] = {
                'compared_records': len(errors),
                'median_relative_error': statistics.median(errors) if errors else None,
                'within_one_percent': sum(error < .01 for error in errors),
            }
        result[channel] = comparisons
    return result


def anomaly_structure(data, header):
    """Solo layout di record ANO con bit 7 attivo; nessuna attribuzione ai residui."""
    if not data or not data[0] & 128 or len(data) % 16:
        raise ValueError('Supportato solo ANO a blocchi completi da 16 byte con bit 7 attivo')
    declared = header['declared_anomalies']
    count = len(data) // 16
    if declared > count:
        raise ValueError('ANO contiene meno blocchi del conteggio dichiarato')
    start = datetime.fromisoformat(header['effective_start_instrument_time'])
    blocks = []
    for i in range(count):
        r = data[i * 16:(i + 1) * 16]
        if not r[0] & 128:
            raise ValueError('Variante ANO inattesa in un blocco successivo')
        offset = int.from_bytes(r[3:7], 'big')
        matches_order = int.from_bytes(r[1:3], 'big') == header['recording_order_number']
        blocks.append({
            'block': i + 1, 'within_declared_count': i < declared,
            'recording_order_number': int.from_bytes(r[1:3], 'big'),
            'matches_hed_order_number': matches_order,
            'flags_hex': f'{r[0]:02x}',
            'phase_in_topview': 3 if r[0] & 7 == 4 else r[0] & 7,
            'offset_half_cycles': offset,
            'instrument_timestamp_candidate': (start + timedelta(milliseconds=offset * 10)).isoformat()
                if header['system_frequency_hz'] == 50 and i < declared and matches_order else None,
            'duration_half_cycles': int.from_bytes(r[7:11], 'big'),
        })
    return {'physical_blocks': count, 'declared_blocks': declared,
            'trailing_blocks_not_attributed': count - declared, 'blocks': blocks}


def triple_order_checks(data, header, layout, stride):
    result = []
    for i in range(len(layout) - 2):
        code = layout[i]['code']
        if not code.endswith('_Avg'):
            continue
        prefix = code[:-4]
        if [r['code'] for r in layout[i:i + 3]] != [prefix + suffix for suffix in ('_Avg', '_Max', '_Min')]:
            continue
        compared = violations = 0
        for record in range(header['declared_records']):
            offsets = [record * stride + (i + k) * 3 for k in range(3)]
            if any(candidate_sentinel(data, offset) for offset in offsets):
                continue
            average, maximum, minimum = [number(data, offset) for offset in offsets]
            compared += 1
            violations += not minimum <= average <= maximum
        result.append({'code': prefix, 'first_index': i, 'compared_records': compared,
                       'order_violations': violations})
    return result


def analyze(hed, per, rows, ano=None):
    header = header_info(hed)
    layout = candidate_layout(rows, header)
    stride = validate_per(per, header, layout)
    return {'status': 'research; app unchanged; no official specification or exported-value validation',
            'header': header, 'stride_bytes': stride, 'physical_fields': len(layout),
            'layout': layout, 'thd_signedness_comparison': thd_comparison(per, header, layout, stride),
            'triple_order_checks': triple_order_checks(per, header, layout, stride),
            'ano': anomaly_structure(ano, header) if ano is not None else None}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--hed', type=Path, required=True)
    parser.add_argument('--per', type=Path, required=True)
    parser.add_argument('--metadata', type=Path, required=True, help='CSV RecordingChannels esterno')
    parser.add_argument('--ano', type=Path)
    parser.add_argument('--output', type=Path, required=True, help='Report locale esterno al repository')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    if args.output.resolve() == root or root in args.output.resolve().parents:
        parser.error('Il report con tempi e metadati reali deve restare fuori dal repository')
    with args.metadata.open(newline='') as stream:
        report = analyze(args.hed.read_bytes(), args.per.read_bytes(), list(csv.DictReader(stream)),
                         args.ano.read_bytes() if args.ano else None)
    args.output.write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
    print('Report locale scritto; nessun originale copiato nel repository.')
