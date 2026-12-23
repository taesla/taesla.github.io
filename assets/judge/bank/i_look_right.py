"""입문: 칸마다 오른쪽 훑기."""
EXAMPLES = [
    (([3, 1, 4],), [1, 1, 0]),
    (([2, 2],), [0, 0]),
]
TESTS = [
    (([],), []),
    (([1, 2, 3],), [2, 1, 0]),
    (([3, 2, 1],), [0, 0, 0]),
]


def solve(a):
    out = []
    for i in range(len(a)):
        count = 0
        for j in range(i + 1, len(a)):
            if a[j] > a[i]:
                count = count + 1
        out.append(count)
    return out
