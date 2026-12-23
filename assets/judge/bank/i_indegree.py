"""입문: 앞에 몇 개가 남았는지 세기."""
EXAMPLES = [
    ((3, [[0, 2], [1, 2]]), [0, 1]),
    ((2, [[1, 0]]), [1]),
]
TESTS = [
    ((1, []), [0]),
    ((3, []), [0, 1, 2]),
    ((2, [[0, 1], [1, 0]]), []),
]


def solve(n, edges):
    need = [0] * n
    for a, b in edges:
        need[b] = need[b] + 1
    out = []
    for i in range(n):
        if need[i] == 0:
            out.append(i)
    return out
