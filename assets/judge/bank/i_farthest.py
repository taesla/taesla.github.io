"""입문: 갈 수 있는 가장 먼 곳으로."""
EXAMPLES = [
    (([0, 2, 3, 7], 4), [0, 3, 7]),
    (([5], 1), [5]),
]
TESTS = [
    (([0, 1, 2, 3], 1), [0, 1, 2, 3]),
    (([0, 1, 2, 3], 9), [0, 3]),
    (([0, 3, 4, 6, 9], 4), [0, 4, 6, 9]),
]


def solve(a, k):
    out = [a[0]]
    i = 0
    while i < len(a) - 1:
        for j in range(len(a) - 1, i, -1):
            if a[j] - a[i] <= k:
                i = j
                break
        out.append(a[i])
    return out
