"""입문: 대각선까지 여덟 방향."""
EXAMPLES = [
    ((3, 3, 1, 1), 8),
    ((3, 3, 0, 0), 3),
]
TESTS = [
    ((1, 1, 0, 0), 0),
    ((1, 5, 0, 2), 2),
    ((4, 4, 3, 1), 5),
]


def solve(rows, cols, r, c):
    count = 0
    for dr in [-1, 0, 1]:
        for dc in [-1, 0, 1]:
            if dr == 0 and dc == 0:
                continue
            if 0 <= r + dr < rows and 0 <= c + dc < cols:
                count = count + 1
    return count
