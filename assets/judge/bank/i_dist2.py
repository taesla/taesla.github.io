"""입문: 제곱 거리로 비교하기."""
EXAMPLES = [
    (([3, 4], [0, 0], 5), True),
    (([3, 4], [0, 0], 4), False),
]
TESTS = [
    (([1, 1], [1, 1], 0), True),
    (([2, 0], [0, 0], 1), False),
    (([-3, -4], [0, 0], 5), True),
]


def solve(p, c, r):
    dx = p[0] - c[0]
    dy = p[1] - c[1]
    return dx * dx + dy * dy <= r * r
