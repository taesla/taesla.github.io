"""입문: 각도와 거리로 점 찍기."""
EXAMPLES = [
    (([2, 0, 1], 0, 0), [[2.0, 0.0], [1.0, 0.0]]),
    (([], 0, 1), []),
]
TESTS = [
    (([1, 1], 0, 1.5707963267948966), [[1.0, 0.0], [6.123233995736766e-17, 1.0]]),
    (([3, -1, 2], -0.5, 0.5), [[2.6327476856711183, -1.438276615812609], [1.7551651237807455, 0.958851077208406]]),
]


def solve(ranges, start, step):
    import math
    out = []
    for i, r in enumerate(ranges):
        if r <= 0:
            continue
        th = start + i * step
        out.append([r * math.cos(th), r * math.sin(th)])
    return out
