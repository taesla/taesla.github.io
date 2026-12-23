"""입문: 선택지를 모두 해 보기."""
EXAMPLES = [
    ((1, [-2, 0, 1], 5), [1, 2]),
    ((5, [1], 5), []),
]
TESTS = [
    ((0, [], 3), []),
    ((2, [-2, 3], 5), [0, 5]),
    ((3, [1, 1], 9), [4, 4]),
]


def solve(v, changes, vmax):
    out = []
    for d in changes:
        new = v + d
        if 0 <= new <= vmax:
            out.append(new)
    return out
