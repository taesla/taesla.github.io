"""입문: 맨 위와 비교하기."""
EXAMPLES = [
    (([3, 1, 2],), [3, 2]),
    (([1, 2, 3],), [3]),
]
TESTS = [
    (([],), []),
    (([3, 2, 1],), [3, 2, 1]),
    (([2, 2],), [2, 2]),
    (([5, 1, 1, 4],), [5, 4]),
]


def solve(a):
    stack = []
    for x in a:
        while stack and stack[-1] < x:
            stack.pop()
        stack.append(x)
    return stack
