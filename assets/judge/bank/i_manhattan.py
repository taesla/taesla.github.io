"""입문: 격자에서 최소 몇 칸인지 어림하기."""
EXAMPLES = [
    (([[0, 0], [1, 2]], [1, 2]), [3, 0]),
    (([[5, 5]], [4, 7]), [3]),
]
TESTS = [
    (([], [0, 0]), []),
    (([[2, 0], [0, 2]], [0, 0]), [2, 2]),
]


def solve(cells, goal):
    out = []
    for r, c in cells:
        out.append(abs(r - goal[0]) + abs(c - goal[1]))
    return out
