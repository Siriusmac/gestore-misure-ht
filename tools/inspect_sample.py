"""Ispezione locale aggregata, senza dump, nomi cliente o misure esportate."""
import argparse
from pathlib import Path

STRIDE = 1617
GROUPS = 179


def inspect(path):
    data = path.read_bytes()
    if len(data) < STRIDE + 40 or (len(data) - 40) % STRIDE:
        raise ValueError('Dimensione incompatibile con la struttura ipotizzata')
    count = (len(data) - 40) // STRIDE
    print('Byte PER:', len(data))
    print('Record ipotizzati:', count)
    print('Coda di 40 byte FF:', data[-40:] == b'\xff' * 40)
    print('Byte residui per record:', STRIDE - GROUPS * 9)
    print('Sequenze residue distinte:', len({data[i * STRIDE + 1611:(i + 1) * STRIDE] for i in range(count)}))
    for group in range(7):
        ordered = 0
        for record in range(count):
            values = []
            for position in range(3):
                offset = record * STRIDE + group * 9 + position * 3
                mantissa = int.from_bytes(data[offset:offset + 2], 'big')
                exponent = int.from_bytes(data[offset + 2:offset + 3], 'big', signed=True)
                values.append(mantissa * 10.0 ** exponent)
            ordered += values[2] <= values[0] <= values[1]
        print(f'G{group + 1}: ordinati {ordered}/{count}')
    for extension in ('HED', 'ANO'):
        companion = path.with_suffix('.' + extension)
        if companion.exists():
            content = companion.read_bytes()
            print(extension, 'byte:', len(content))
            if extension == 'HED':
                print('Offset PQA820:', content.find(b'PQA820'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('per', type=Path)
    inspect(parser.parse_args().per)
