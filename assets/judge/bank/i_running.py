"""입문: 더하고 빼며 가장 많았던 때 찾기."""
EXAMPLES = [
    (([2, 3, -4, 1],), 5),
    (([1, -1, 1],), 1),
]
TESTS = [
    (([],), 0),
    (([5],), 5),
    (([3, -3, 4, -1],), 4),
]


def solve(a):
    now = 0
    best = 0
    for x in a:
        now = now + x
        if now > best:
            best = now
    return best
