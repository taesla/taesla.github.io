"""입문 4번: 가장 큰 수의 위치."""
SIGNATURE = "def solve(a):"
EXAMPLES = [
    (([3, 9, 2],), 1),
    (([7, 7],), 0),
]
TESTS = [
    (([5],), 0),
    (([1, 2, 3],), 2),
    (([3, 2, 1],), 0),
    (([1, 8, 2, 8],), 1),
]


def solve(a):
    best = 0
    where = 0
    for i, x in enumerate(a):
        if x > best:
            best = x
            where = i
    return where


def brute(a):
    return a.index(max(a))


def gen(rng):
    return ([rng.randint(1, 9) for _ in range(rng.randint(1, 8))],)
