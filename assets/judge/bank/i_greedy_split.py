"""입문: 넘치면 새 묶음 열기."""
EXAMPLES = [
    (([2, 3, 4, 1], 5), 2),
    (([5, 5], 5), 2),
]
TESTS = [
    (([], 3), 0),
    (([1, 1, 1], 10), 1),
    (([3, 3, 3], 5), 3),
]


def solve(a, limit):
    count = 0
    total = limit
    for x in a:
        if total + x > limit:
            count = count + 1
            total = 0
        total = total + x
    return count
