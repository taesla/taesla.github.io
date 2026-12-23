"""입문: 처음으로 되는 값 찾기."""
EXAMPLES = [
    ((6,), 3),
    ((7,), 4),
]
TESTS = [
    ((1,), 1),
    ((2,), 2),
    ((10,), 4),
    ((100,), 14),
]


def solve(n):
    x = 1
    total = 1
    while total < n:
        x = x + 1
        total = total + x
    return x
