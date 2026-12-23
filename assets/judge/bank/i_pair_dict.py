"""입문: 짝을 표로 적어 두기."""
EXAMPLES = [
    (('LRF',), 'RLF'),
    (('FF',), 'FF'),
]
TESTS = [
    (('',), ''),
    (('LLL',), 'RRR'),
    (('RFLB',), 'LFRB'),
]


def solve(s):
    pair = {"L": "R", "R": "L"}
    out = []
    for ch in s:
        if ch in pair:
            out.append(pair[ch])
        else:
            out.append(ch)
    return "".join(out)
