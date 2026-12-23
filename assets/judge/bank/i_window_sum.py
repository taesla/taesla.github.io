"""입문: 넣고, 넘치면 빼기."""
EXAMPLES = [
    (([2, 3, 4], 5), [1, 2, 1]),
    (([9], 5), [0]),
]
TESTS = [
    (([], 3), []),
    (([1, 1, 1], 2), [1, 2, 2]),
    (([5, 1, 9, 1], 6), [1, 2, 0, 1]),
]


def solve(a, limit):
    left = 0
    total = 0
    out = []
    for right, x in enumerate(a):
        total = total + x
        while total > limit:
            total = total - a[left]
            left = left + 1
        out.append(right - left + 1)
    return out
