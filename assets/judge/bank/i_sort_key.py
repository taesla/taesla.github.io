"""입문: 무엇으로 줄 세울지 정하기."""
EXAMPLES = [
    ((['bbb', 'a', 'cc'],), ['a', 'cc', 'bbb']),
    ((['b', 'a'],), ['a', 'b']),
]
TESTS = [
    (([],), []),
    ((['dog', 'cat', 'ox'],), ['ox', 'cat', 'dog']),
    ((['aa', 'b', 'aa'],), ['b', 'aa', 'aa']),
]


def solve(words):
    return sorted(words, key=lambda w: (len(w), w))
