"""입문: 빈 표 만들기."""
EXAMPLES = [
    ((2, 2, [[0, 1]]), [[-1, 0], [-1, -1]]),
    ((1, 1, []), [[-1]]),
]
TESTS = [
    ((2, 3, [[0, 0], [1, 2]]), [[0, -1, -1], [-1, -1, 0]]),
    ((3, 1, [[2, 0]]), [[-1], [-1], [0]]),
]


def solve(rows, cols, points):
    t = [[-1] * cols for _ in range(rows)]
    for r, c in points:
        t[r][c] = 0
    return t
