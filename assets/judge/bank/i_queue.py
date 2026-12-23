"""입문: 먼저 온 것부터 처리하기."""
EXAMPLES = [
    ((4,), 2),
    ((5,), 3),
]
TESTS = [
    ((0,), 0),
    ((1,), 1),
    ((3,), 1),
    ((10,), 4),
]


def solve(n):
    from collections import deque
    steps = {0: 0}
    q = deque([0])
    while q:
        x = q.popleft()
        if x == n:
            return steps[x]
        for y in [x + 1, x + 3]:
            if y <= n and y not in steps:
                steps[y] = steps[x] + 1
                q.append(y)
