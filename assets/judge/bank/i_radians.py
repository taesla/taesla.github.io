"""입문: 도와 라디안 바꾸기."""
EXAMPLES = [
    (([90, 90],), 3.141592653589793),
    (([],), 0),
]
TESTS = [
    (([180],), 3.141592653589793),
    (([45, -45],), 0.0),
    (([360, 90],), 7.853981633974483),
]


def solve(turns):
    import math
    total = 0
    for t in turns:
        total = total + t
    return math.radians(total)
