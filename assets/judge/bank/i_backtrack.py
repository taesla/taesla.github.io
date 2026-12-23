"""입문: 온 길을 거꾸로 따라가기."""
EXAMPLES = [
    (({'B': 'A', 'D': 'B'}, 'A', 'D'), ['A', 'B', 'D']),
    (({}, 'A', 'A'), ['A']),
]
TESTS = [
    (({'B': 'A'}, 'A', 'B'), ['A', 'B']),
    (({'B': 'A', 'C': 'B', 'D': 'C', 'E': 'A'}, 'A', 'D'), ['A', 'B', 'C', 'D']),
]


def solve(came, start, goal):
    path = [goal]
    x = goal
    while x != start:
        x = came[x]
        path.append(x)
    return path[::-1]
