"""입문 2번: 같은 글자가 두 번 나오나."""
SIGNATURE = "def solve(s):"
EXAMPLES = [
    (('ABCAD',), True),
    (('ABC',), False),
]
TESTS = [
    (('',), False),
    (('A',), False),
    (('ZZ',), True),
    (('ABCDEFA',), True),
    (('ABBC',), True),
    (('aA',), False),
]


def solve(s):
    lst = []
    for i in s:
        if i in lst:
            return True
        lst.append(i)
    return False


def brute(s):
    return len(set(s)) != len(s)


def gen(rng):
    return (''.join(rng.choice('ABCDEFG') for _ in range(rng.randint(0, 6))),)
