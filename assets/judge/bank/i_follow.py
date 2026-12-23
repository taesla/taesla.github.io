"""입문: 화살표 따라가기."""
EXAMPLES = [
    (([2, 0, 1], 0, 2), 1),
    (([0], 0, 5), 0),
]
TESTS = [
    (([1, 2, 2], 0, 0), 0),
    (([1, 2, 2], 0, 9), 2),
    (([1, 0], 1, 3), 0),
]


def solve(nxt, start, k):
    x = start
    for _ in range(k):
        x = nxt[x]
    return x
