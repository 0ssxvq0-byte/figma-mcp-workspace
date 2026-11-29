def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
patch('src/js/18_store.js', [("desc: o.bonus ? o.bonus + ' bonus' : 'Starter amount'", "desc: o.bonus ? 'Bonus Shillings included' : 'A little head start'")])
patch('src/css/61_store.css', [(".sc-old { position: relative; display: flex;", ".sc-old { position: relative; flex: none; height: 34px; display: flex;")])
print('ok')
