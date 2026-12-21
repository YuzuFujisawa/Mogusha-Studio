"""P6 closed-lip surface, shared by the app and the fabrication worker."""
def integrate(s, w):
    def both(old, new):
        nonlocal s
        if s.count(old) != 2:
            raise ValueError((s.count(old), old[:100]))
        s = s.replace(old, new)

    d = w / 'w0'
    both('function spec(s){', (d / 'lip-grid6.js').read_text() + '\nfunction spec(s){')
    return s
