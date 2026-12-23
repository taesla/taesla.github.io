"""입문: 구간만 잘라 보기."""
EXAMPLES = [
    (([7, 1, 5, 2], 2), [7, 5, 5]),
    (([3], 1), [3]),
]
TESTS = [
    (([1, 2, 3], 3), [3]),
    (([4, 3, 2, 1], 2), [4, 3, 2]),
    (([1, 2, 3], 1), [1, 2, 3]),
]


def solve(a, k):
    out = []
    for i in range(len(a) - k + 1):
        out.append(max(a[i:i + k]))
    return out
