def is_palindrome(s, left, right):
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True


def brute(s):
    if is_palindrome(s, 0, len(s) - 1):
        return True
    for i in range(len(s)):
        shorter = s[:i] + s[i + 1:]
        if is_palindrome(shorter, 0, len(shorter) - 1):
            return True
    return False


def valid_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right and s[left] == s[right]:
        left += 1
        right -= 1
    return (left >= right or is_palindrome(s, left + 1, right)
            or is_palindrome(s, left, right - 1))

cases = [('x', True), ('abba', True), ('abxba', True), ('baa', True), ('aabb', False), ('raceacar', True), ('aab', True), ('aebadda', False), ('abbad', True), ('abddbaq', True)]
for solve in (brute, valid_palindrome):
    for value, expected in cases:
        assert solve(value) == expected, (solve.__name__, value)
print(f"{len(cases)}/{len(cases)} ca đúng")
