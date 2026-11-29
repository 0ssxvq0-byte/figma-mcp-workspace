def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
patch('src/js/19_admin.js', [
  ("${T('Broadcast', { fs: 28, cls: 'l' })}\n", "${T('Broadcast', { fs: 28, cls: 'l' })}<div class=\"abc-st\" id=\"adm-st\"></div>\n"),
  ("\n            <div class=\"abc-st\" id=\"adm-st\"></div></div>", "</div>"),
])
patch('src/css/62_admin.css', [
  (".abc { flex: none; padding: 14px 16px 10px;", ".abc { flex: none; padding: 12px 16px 16px;"),
  (".abc-st { height: 26px; display: flex; align-items: center; gap: 6px; margin-top: 6px;", ".abc-st { height: 26px; display: flex; align-items: center; gap: 6px; margin-left: 6px;"),
])
print('ok')
