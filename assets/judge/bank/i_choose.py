"""입문: 넣을까 말까 고르기."""
EXAMPLES = [
    (([0, 0, 4], 1, 3), [0, 3, 4]),
    (([0, 0], 5, 9), [0, 0]),
]
TESTS = [
    (([0, 0, 0, 0], 2, 7), [0, 0, 7, 7]),
    (([0, 1, 5, 6], 1, 4), [0, 4, 5, 9]),
    (([0], 1, 1), [0]),
]


def solve(best, weight, value):
    new = []
    for w in range(len(best)):
        skip = best[w]
        if w >= weight:
            take = best[w - weight] + value
            new.append(max(skip, take))
        else:
            new.append(skip)
    return new
