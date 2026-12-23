"""입문: 구간 길이를 쌓아 가기."""
EXAMPLES = [
    (([[0, 0], [3, 4], [3, 6]],), [0, 5.0, 7.0]),
    (([[1, 1]],), [0]),
]
TESTS = [
    (([[0, 0], [0, 0]],), [0, 0.0]),
    (([[0, 0], [1, 0], [1, 1], [0, 1]],), [0, 1.0, 2.0, 3.0]),
]


def solve(path):
    import math
    out = [0]
    for i in range(1, len(path)):
        dx = path[i][0] - path[i - 1][0]
        dy = path[i][1] - path[i - 1][1]
        out.append(out[-1] + math.hypot(dx, dy))
    return out
