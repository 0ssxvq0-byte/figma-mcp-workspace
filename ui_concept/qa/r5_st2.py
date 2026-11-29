def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
patch('src/js/18_store.js', [
  ("${o.timer ? stTimer(22) : ''}${old}", "${old}"),
  ("<div class=\"sc-l\">${T(o.title, { fs: 44, cls: 'l' })}", "<div class=\"sc-l\">${T(o.title, { fs: 44, cls: 'l' })}${o.timer ? stTimer(24) : ''}"),
])
patch('src/css/61_store.css', [
  (".sc-r .st-time { align-self: center; margin-bottom: 2px; }", ".sc-l .st-time { position: absolute; left: 318px; top: 22px; }"),
])
print('ok')
