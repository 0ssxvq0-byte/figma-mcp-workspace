def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
patch('src/css/61_store.css', [
  ("height: 4px; margin-top: -2px; border-radius: 2px; background: #ff2a3a; box-shadow: 0 0 0 2px var(--ink); transform: rotate(-6deg); }",
   "height: 3px; margin-top: -1px; border-radius: 2px; background: #ff3a48; box-shadow: 0 0 0 1px rgba(11,15,29,.8); transform: rotate(-4deg); }"),
  (".sc.bundle .sc-l .sc-art { right: 0; top: 30px; }", ".sc.bundle .sc-l .sc-art { left: 24px; right: auto; top: 74px; height: 130px; }\n.sc.bundle .sc-l > .t:nth-child(2) { display: none; }"),
])
print('ok')
