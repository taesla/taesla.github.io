"""입문: 이어지면 붙이고 끊기면 나누기."""
EXAMPLES = [
    (([1, 2, 6, 7], 1), [[1, 2], [6, 7]]),
    (([5], 3), [[5]]),
]
TESTS = [
    (([], 1), []),
    (([1, 3, 5], 2), [[1, 3, 5]]),
    (([1, 3, 5], 1), [[1], [3], [5]]),
]


def solve(a, gap):
    groups = []
    for x in a:
        if groups and x - groups[-1][-1] <= gap:
            groups[-1].append(x)
        else:
            groups.append([x])
    return groups
