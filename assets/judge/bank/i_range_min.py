"""입문: 늘려 가며 가장 낮은 높이 기억하기."""
EXAMPLES = [
    (([4, 2, 3],), 6),
    (([5, 1],), 5),
]
TESTS = [
    (([1],), 1),
    (([3, 3, 3],), 9),
    (([1, 9, 9],), 3),
]


def solve(h):
    low = h[0]
    best = 0
    for i, x in enumerate(h):
        low = min(low, x)
        best = max(best, low * (i + 1))
    return best
