"""입문: 두 줄을 나란히 비교하기."""
EXAMPLES = [
    (('LRF', 'LFF'), 1),
    (('AB', 'ABCD'), 2),
]
TESTS = [
    (('', ''), 0),
    (('', 'AB'), 2),
    (('ABC', 'X'), 3),
    (('AAA', 'AAA'), 0),
]


def solve(a, b):
    count = abs(len(a) - len(b))
    for x, y in zip(a, b):
        if x != y:
            count = count + 1
    return count
