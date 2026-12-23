"""입문: 처음으로 멀어진 점 찾기."""
EXAMPLES = [
    (([0, 0], [[1, 0], [3, 0], [9, 0]], 2), 1),
    (([0, 0], [[1, 0], [1, 1]], 5), 1),
]
TESTS = [
    (([0, 0], [[3, 4]], 5), 0),
    (([5, 5], [[0, 0], [5, 5]], 1), 0),
    (([0, 0], [[0, 1], [0, 2], [0, 3]], 3), 2),
]


def solve(robot, path, L):
    import math
    for i, p in enumerate(path):
        if math.hypot(p[0] - robot[0], p[1] - robot[1]) >= L:
            return i
    return len(path) - 1
