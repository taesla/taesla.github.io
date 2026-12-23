"""입문: 간 곳을 표시해 두기."""
EXAMPLES = [
    (([[0, 0], [0, 1], [0, 0]],), 2),
    (([],), 0),
]
TESTS = [
    (([[1, 2], [2, 1]],), 2),
    (([[3, 3], [3, 3]],), 1),
]


def solve(cells):
    seen = set()
    for r, c in cells:
        seen.add((r, c))
    return len(seen)
