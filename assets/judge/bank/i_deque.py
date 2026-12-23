"""입문: 양쪽 끝에서 넣고 빼기."""
EXAMPLES = [
    (([5, 8, 6], 2), [5, 13, 14]),
    (([1], 3), [1]),
]
TESTS = [
    (([], 2), []),
    (([1, 1, 1, 1], 1), [1, 1, 1, 1]),
    (([1, 2, 3, 4], 3), [1, 3, 6, 9]),
]


def solve(a, k):
    from collections import deque
    q = deque()
    total = 0
    out = []
    for x in a:
        q.append(x)
        total = total + x
        if len(q) > k:
            total = total - q.popleft()
        out.append(total)
    return out
