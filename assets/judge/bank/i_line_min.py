"""입문: 이번 칸까지 가장 싼 값."""
EXAMPLES = [
    (([1, 9, 2],), 3),
    (([4],), 4),
]
TESTS = [
    (([1, 1],), 2),
    (([1, 2, 3, 4],), 7),
    (([5, 1, 1, 5, 1],), 7),
]


def solve(a):
    best = [a[0]]
    for i in range(1, len(a)):
        if i == 1:
            best.append(best[0] + a[1])
        else:
            best.append(min(best[i - 1], best[i - 2]) + a[i])
    return best[-1]
