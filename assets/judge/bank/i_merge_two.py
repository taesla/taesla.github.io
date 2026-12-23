"""입문: 맨 앞끼리 비교해 합치기."""
EXAMPLES = [
    (([2, 9], [4, 5]), [2, 4, 5, 9]),
    (([], [1]), [1]),
]
TESTS = [
    (([], []), []),
    (([1, 1], [1]), [1, 1, 1]),
    (([5, 6], [1, 2]), [1, 2, 5, 6]),
]


def solve(a, b):
    i = 0
    j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i = i + 1
        else:
            out.append(b[j])
            j = j + 1
    return out + a[i:] + b[j:]
