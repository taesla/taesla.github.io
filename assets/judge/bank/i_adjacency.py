"""입문: 누구 다음에 누구인지 적기."""
EXAMPLES = [
    ((3, [[0, 1], [0, 2], [1, 2]]), [[1, 2], [2], []]),
    ((1, []), [[]]),
]
TESTS = [
    ((2, [[1, 0]]), [[], [0]]),
    ((4, [[3, 0], [3, 1], [0, 1]]), [[1], [], [], [0, 1]]),
]


def solve(n, edges):
    after = [[] for _ in range(n)]
    for a, b in edges:
        after[a].append(b)
    return after
