"""입문: 두 가지를 짝지어 가장 좋은 것."""
EXAMPLES = [
    (([1, 2], [3, 1]), [2, 3]),
    (([0], [5, 7]), [0, 5]),
]
TESTS = [
    (([-1, -2], [4]), [-1, 4]),
    (([-1], [2, 0]), [-1, 0]),
    (([3, 3], [1, 1]), [3, 1]),
]


def solve(xs, ys):
    best = -float("inf")
    pair = []
    for x in xs:
        for y in ys:
            score = x * y - x
            if score > best:
                best = score
                pair = [x, y]
    return pair
