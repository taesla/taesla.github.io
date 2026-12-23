"""입문: 격자에서 옆 칸 보기."""
EXAMPLES = [
    (([[0, 1], [0, 0]], 0, 0), 1),
    (([[0]], 0, 0), 0),
]
TESTS = [
    (([[0, 0, 0], [0, 0, 0], [0, 0, 0]], 1, 1), 4),
    (([[0, 1, 0]], 0, 1), 2),
    (([[1, 1], [1, 0]], 1, 1), 0),
]


def solve(grid, r, c):
    count = 0
    for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        nr = r + dr
        nc = c + dc
        if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]):
            if grid[nr][nc] == 0:
                count = count + 1
    return count
