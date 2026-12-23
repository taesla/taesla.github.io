"""입문: 가장 작은 값 기억하기."""
EXAMPLES = [
    (([3, 9, 6], 5), 6),
    (([1, 2], 5), 0),
]
TESTS = [
    (([], 1), 0),
    (([5], 5), 5),
    (([9, 8, 7], 1), 7),
]


def solve(a, t):
    best = float("inf")
    for x in a:
        if x >= t and x < best:
            best = x
    if best == float("inf"):
        return 0
    return best
