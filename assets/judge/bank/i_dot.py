"""입문: 같은 쪽을 보는지 묻기."""
EXAMPLES = [
    (([0, 0], [1, 0], [2, 1]), True),
    (([0, 0], [1, 0], [0, 3]), False),
]
TESTS = [
    (([1, 1], [0, 1], [1, 5]), True),
    (([1, 1], [0, 1], [1, 0]), False),
    (([0, 0], [1, 1], [-1, -1]), False),
]


def solve(robot, heading, p):
    dx = p[0] - robot[0]
    dy = p[1] - robot[1]
    return dx * heading[0] + dy * heading[1] > 0
