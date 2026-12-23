"""입문 5번: 글자마다 마지막 위치."""
SIGNATURE = "def solve(s):"
EXAMPLES = [
    (('ABA',), {'A': 2, 'B': 1}),
    (('ZZ',), {'Z': 1}),
]
TESTS = [
    (('',), {}),
    (('A',), {'A': 0}),
    (('ABC',), {'A': 0, 'B': 1, 'C': 2}),
    (('ABCAD',), {'A': 3, 'B': 1, 'C': 2, 'D': 4}),
]


def solve(s):
    last = {}
    for i, ch in enumerate(s):
        last[ch] = i
    return last


def brute(s):
    return {c: s.rindex(c) for c in s}


def gen(rng):
    return (''.join(rng.choice('ABCD') for _ in range(rng.randint(0, 8))),)
