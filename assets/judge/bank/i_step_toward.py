"""입문: 목표 쪽으로 정해진 만큼만."""
EXAMPLES = [
    (([0, 0], [6, 8], 5), [3.0, 4.0]),
    (([0, 0], [1, 0], 5), [1, 0]),
]
TESTS = [
    (([2, 2], [2, 2], 1), [2, 2]),
    (([0, 0], [0, -4], 1), [0.0, -1.0]),
    (([1, 1], [4, 5], 2.5), [2.5, 3.0]),
]


def solve(p, goal, s):
    import math
    dx = goal[0] - p[0]
    dy = goal[1] - p[1]
    d = math.hypot(dx, dy)
    if d <= s:
        return goal
    return [p[0] + dx * s / d, p[1] + dy * s / d]
