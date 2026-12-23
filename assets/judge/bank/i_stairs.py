"""입문: 앞의 답으로 다음 답 만들기."""
EXAMPLES = [
    ((3,), 4),
    ((4,), 7),
]
TESTS = [
    ((0,), 1),
    ((1,), 1),
    ((2,), 2),
    ((10,), 274),
]


def solve(n):
    ways = [1]
    for i in range(1, n + 1):
        total = 0
        for step in [1, 2, 3]:
            if i - step >= 0:
                total = total + ways[i - step]
        ways.append(total)
    return ways[n]
