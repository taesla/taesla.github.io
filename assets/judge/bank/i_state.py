"""입문: 위치에 정보 하나 더 붙이기."""
EXAMPLES = [
    (('RL',), 2),
    (('RGL',), 4),
]
TESTS = [
    (('',), 1),
    (('GG',), 3),
    (('RLRL',), 2),
    (('LGR',), 4),
]


def solve(moves):
    x = 0
    have = 0
    seen = {(x, have)}
    for m in moves:
        if m == "R":
            x = x + 1
        elif m == "L":
            x = x - 1
        else:
            have = have + 1
        seen.add((x, have))
    return len(seen)
