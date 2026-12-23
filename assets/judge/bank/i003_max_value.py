"""입문 3번: 가장 큰 수."""
SIGNATURE = "def solve(a):"
EXAMPLES = [
    (([3, 9, 2],), 9),
    (([5],), 5),
]
TESTS = [
    (([1, 2, 3],), 3),
    (([3, 2, 1],), 3),
    (([4, 4, 4],), 4),
    (([1, 100, 99, 100],), 100),
]


def solve(a):
    best = 0
    for x in a:
        if x > best:
            best = x
    return best


def brute(a):
    return max(a)


def gen(rng):
    return ([rng.randint(1, 20) for _ in range(rng.randint(1, 8))],)
