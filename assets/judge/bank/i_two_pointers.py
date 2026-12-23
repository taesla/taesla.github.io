"""입문: 손가락 두 개로 같이 훑기."""
EXAMPLES = [
    (([1, 3, 5], [3, 4, 5]), 2),
    (([1], [2]), 0),
]
TESTS = [
    (([], [1]), 0),
    (([1, 2, 3], [1, 2, 3]), 3),
    (([1, 10], [2, 3, 10]), 1),
]


def solve(a, b):
    i = 0
    j = 0
    count = 0
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            count = count + 1
            i = i + 1
            j = j + 1
        elif a[i] < b[j]:
            i = i + 1
        else:
            j = j + 1
    return count
