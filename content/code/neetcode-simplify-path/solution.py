def simplify_path(path):
    parts = []
    for part in path.split("/"):
        if part in ("", "."):
            continue
        if part == "..":
            if parts:
                parts.pop()
        else:
            parts.append(part)
    return "/" + "/".join(parts)


cases = [
    ('/map//rooms/./north/../', '/map/rooms'),
    ('/../../', '/'),
    ('/', '/'),
    ('/.../x/../....', '/.../....'),
    ('/cup/..hidden/_7', '/cup/..hidden/_7'),
    ('/a//b/../../c/../', '/'),
    ('/alpha/beta', '/alpha/beta'),
]
for given, expected in cases:
    assert simplify_path(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
