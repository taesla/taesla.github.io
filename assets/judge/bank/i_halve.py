"""입문: 반씩 버리며 찾기."""
EXAMPLES = [
    (([1, 3, 5, 7, 9], 7), 3),
    (([2, 4], 3), -1),
]
TESTS = [
    (([], 1), -1),
    (([5], 5), 0),
    (([1, 2, 3, 4], 1), 0),
    (([1, 2, 3, 4], 4), 3),
    (([1, 2, 3], 9), -1),
]


def solve(a, t):
    lo = 0
    hi = len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == t:
            return mid
        if a[mid] < t:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
