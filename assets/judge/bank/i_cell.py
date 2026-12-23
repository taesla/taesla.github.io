"""입문: 좌표를 칸 번호로 바꾸기."""
EXAMPLES = [
    (([[0.1, 0.1], [0.2, 0.3], [0.7, 0.1]], 0.5), 2),
    (([[0.1, 0], [-0.1, 0]], 1), 2),
]
TESTS = [
    (([], 1), 0),
    (([[5, 5], [5.5, 5.5]], 1), 1),
    (([[-1.5, -1.5]], 1), 1),
]


def solve(points, size):
    import math
    seen = set()
    for x, y in points:
        seen.add((math.floor(x / size), math.floor(y / size)))
    return len(seen)
