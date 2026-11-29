def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
patch('src/js/08_hud.js', [
  ('<div id="starter" class="hb" data-open="store">', '<div id="starter" class="hb" data-open="store" data-sec="starter">'),
  ("${T('19', { fs: 40, tf: 'green' })}</div></div>", "${T('19', { fs: 40, tf: 'green' })}</div>${stTimer(20)}</div>"),
  ("id === 'hub' ? Teleport.go('plot') : Panels.toggle(id); return; }", "id === 'hub' ? Teleport.go('plot') : Panels.toggle(id, o.dataset.sec ? { sec: o.dataset.sec } : undefined); return; }"),
])
patch('src/css/10_hud.css', [
  ("@keyframes bobz { 50% { transform: translateY(-9px) rotate(2deg); } }", "@keyframes bobz { 50% { transform: translateY(-9px); } }"),
  ("#starter .price { position: absolute; left: 50%; top: 156px;", "#starter .st-time { position: absolute; left: 50%; top: 192px; transform: translateX(-50%); z-index: 6; white-space: nowrap; }\n#starter .price { position: absolute; left: 50%; top: 148px;"),
])
print('ok')
