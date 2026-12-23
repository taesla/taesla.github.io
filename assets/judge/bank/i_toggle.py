"""입문: 켜고 끄기를 되풀이하기."""
EXAMPLES = [
    (([2, 6], 4), True),
    (([2, 6], 9), False),
]
TESTS = [
    (([], 0), False),
    (([5, 1, 3], 4), False),
    (([5, 1, 3], 2), True),
    (([5], 1), False),
]


def solve(walls, x):
    inside = False
    for w in walls:
        if w < x:
            inside = not inside
    return inside
