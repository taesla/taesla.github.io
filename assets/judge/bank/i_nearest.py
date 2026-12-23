"""입문: 가장 가까운 값 찾기."""
EXAMPLES = [
    (([1, 9, 5], 6), 5),
    (([4, 8], 6), 4),
]
TESTS = [
    (([7], 0), 7),
    (([3, 3], 3), 3),
    (([-5, 5], 0), -5),
    (([10, 20, 30], 26), 30),
]


def solve(a, t):
    best = a[0]
    for x in a:
        if abs(x - t) < abs(best - t):
            best = x
    return best
