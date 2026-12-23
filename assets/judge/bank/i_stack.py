"""입문: 마지막 것부터 꺼내기."""
EXAMPLES = [
    (('AB#C',), 'AC'),
    (('#A',), 'A'),
]
TESTS = [
    (('',), ''),
    (('AB##',), ''),
    (('A##B',), 'B'),
]


def solve(s):
    stack = []
    for ch in s:
        if ch == "#":
            if stack:
                stack.pop()
        else:
            stack.append(ch)
    return "".join(stack)
