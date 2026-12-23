"""입문: 하나라도 어기면 실패."""
EXAMPLES = [
    (([1, 2], [1, 3]), True),
    (([1, 4], [1, 3]), False),
]
TESTS = [
    (([], []), True),
    (([5], [4]), False),
    (([0, 0, 0], [0, 0, 0]), True),
]


def solve(guess, real):
    for i in range(len(guess)):
        if guess[i] > real[i]:
            return False
    return True
