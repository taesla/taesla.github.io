"""입문 1번: A가 몇 번 나오나."""
SIGNATURE = "def solve(s):"
EXAMPLES = [
    (('ABCAD',), 2),
    (('BCD',), 0),
]
TESTS = [
    (('',), 0),
    (('A',), 1),
    (('AAAA',), 4),
    (('BAB',), 1),
    (('aA',), 1),
]


def solve(s):
    count = 0
    for i in s:
        if i == "A":
            count = count + 1
    return count


def brute(s):
    return s.count('A')


def gen(rng):
    return (''.join(rng.choice('ABC') for _ in range(rng.randint(0, 8))),)
