"""입문: 언제나 가장 작은 것 꺼내기."""
EXAMPLES = [
    (([1, 2, 3],), 9),
    (([5],), 0),
]
TESTS = [
    (([1, 1],), 2),
    (([4, 3, 2, 6],), 29),
    (([2, 2, 2],), 10),
]


def solve(a):
    import heapq
    h = []
    for x in a:
        heapq.heappush(h, x)
    total = 0
    while len(h) > 1:
        s = heapq.heappop(h) + heapq.heappop(h)
        total = total + s
        heapq.heappush(h, s)
    return total
