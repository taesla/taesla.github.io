"""입문: 어느 쪽으로 갈지 부호만 뽑기."""
EXAMPLES = [
    ((5, 3), [5, 4, 3]),
    ((1, 1), [1]),
]
TESTS = [
    ((0, 3), [0, 1, 2, 3]),
    ((-1, 1), [-1, 0, 1]),
    ((2, -2), [2, 1, 0, -1, -2]),
]


def solve(a, b):
    step = 1 if b > a else -1
    out = [a]
    x = a
    while x != b:
        x = x + step
        out.append(x)
    return out
