"""입문: 방향을 번호로 다루기."""
EXAMPLES = [
    (('RR',), 2),
    (('L',), 3),
]
TESTS = [
    (('',), 0),
    (('RRRR',), 0),
    (('LLLLL',), 3),
    (('RL',), 0),
]


def solve(s):
    d = 0
    for ch in s:
        if ch == "R":
            d = (d + 1) % 4
        else:
            d = (d - 1) % 4
    return d
