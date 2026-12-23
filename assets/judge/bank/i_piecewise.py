"""입문: 때에 따라 다른 식 쓰기."""
EXAMPLES = [
    ((2, 6, 1), 2),
    ((2, 6, 10), 6),
]
TESTS = [
    ((1, 5, 0), 0),
    ((2, 6, 3), 6),
    ((0.5, 1, 1), 0.5),
]


def solve(a, vmax, t):
    if a * t < vmax:
        return a * t
    return vmax
