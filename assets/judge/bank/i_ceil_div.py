"""입문: 나누고 올리기."""
EXAMPLES = [
    (([7, 6], 3), 5),
    (([1], 10), 1),
]
TESTS = [
    (([], 3), 0),
    (([3, 3, 3], 3), 3),
    (([10, 1], 4), 4),
]


def solve(d, v):
    total = 0
    for x in d:
        total = total + (x + v - 1) // v
    return total
