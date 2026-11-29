def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)

patch('src/css/10_hud.css', [
    # events: drop ONLY the neon side line
    (".event::after { content: \"\"; position: absolute; right: 0; top: 10px; bottom: 10px; width: 4px; border-radius: 2px; background: var(--ac); box-shadow: 0 0 10px var(--ac); opacity: .85; }\n", ""),
    # icons sit straight
    ("width: 82px; height: 82px; transform: rotate(-8deg);", "width: 82px; height: 82px; transform: none;"),
    (".hbw:hover .stickd { transform: rotate(-2deg) scale(1.12); }", ".hbw:hover .stickd { transform: scale(1.1); }"),
    ("pointer-events: none; transform: rotate(-8deg); transition", "pointer-events: none; transform: none; transition"),
    (".tabbtn:hover .stick { transform: rotate(-2deg) scale(1.12); }", ".tabbtn:hover .stick { transform: scale(1.1); }"),
    ("transform: translateX(-50%) rotate(6deg);", "transform: translateX(-50%);"),
    ("#tile-guide:hover .icon { transform: translateX(-50%) rotate(-4deg) scale(1.08); }", "#tile-guide:hover .icon { transform: translateX(-50%) scale(1.08); }"),
])
patch('src/css/61_store.css', [(".sc:hover .sc-img, .sc:hover .sc-art .pk { transform: scale(1.08) rotate(-4deg); }", ".sc:hover .sc-img, .sc:hover .sc-art .pk { transform: scale(1.08); }")])
patch('src/css/70_daily.css', [(".dcard:hover .dimg { transform: scale(1.1) rotate(-4deg); }", ".dcard:hover .dimg { transform: scale(1.1); }")])
patch('src/css/20_panels.css', [
    (".phead-icon .icon, .phead-icon .fi { width: 100%; height: 100%; }", ".phead-icon .icon, .phead-icon .fi, .phead-icon .pk { width: 100% !important; height: 100% !important; }"),
    ("transform: scale(0) rotate(-25deg);", "transform: scale(0);"),
    ("@keyframes hdrwig { 0% { transform: rotate(-10deg) scale(.9); } 45% { transform: rotate(7deg) scale(1.08); } 100% { transform: none; } }", "@keyframes hdrwig { 0% { transform: scale(.9); } 45% { transform: scale(1.08); } 100% { transform: none; } }"),
])
# Field Guide: the panel uses the SAME book icon as the HUD tile, so it never changes look when it opens
patch('src/js/15_screens.js', [("id: 'guide', color: 'blue', title: 'Field Guide', icon: 'voxel/FieldGuide',", "id: 'guide', color: 'blue', title: 'Field Guide', iconHTML: PK('book', 146),")])
patch('src/js/18_store.js', [("title: 'Store', icon: 'pk/cart',", "title: 'Store', iconHTML: PK('robux', 146),")])
print('ok')
