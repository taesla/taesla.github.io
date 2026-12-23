"""입문: 마지막 점과 첫 점 잇기."""
EXAMPLES = [
    (([[0, 0], [3, 0], [3, 4]],), 12.0),
    (([[0, 0], [1, 0], [1, 1], [0, 1]],), 4.0),
]
TESTS = [
    (([[0, 0], [6, 0], [6, 8]],), 24.0),
    (([[1, 1], [2, 1], [1, 2]],), 3.414213562373095),
]


def solve(poly):
    import math
    n = len(poly)
    total = 0
    for i in range(n):
        a = poly[i]
        b = poly[(i + 1) % n]
        total = total + math.hypot(b[0] - a[0], b[1] - a[1])
    return total
