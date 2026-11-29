def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
patch('src/js/12_shop.js', [
  ("  buy(row, btn) {\n    const perm = row.classList.contains('perm'), it = perm ? this.perm[+row.dataset.p] : G.shop.items[+row.dataset.i];\n",
   "  buy(row, btn) {\n    const perm = row.classList.contains('perm'), it = perm ? this.perm[+row.dataset.p] : G.shop.items[+row.dataset.i];\n"
   "    // hard lock: a sold-out (or maxed) item can never be bought again, however fast the clicks come in\n"
   "    if (!it || btn.classList.contains('disabled') || (!perm && it.stock <= 0) || (perm && it.lv >= it.max)) return;\n"),
  ("    it.stock--;\n",
   "    it.stock--;\n"
   "    // the moment the last one is bought the button is dead (the grey 'Sold Out' look follows after the animation)\n"
   "    if (it.stock <= 0) { btn.classList.add('disabled'); btn.removeAttribute('data-buy'); }\n"),
  ("if (perm) { it.lv++;", "if (perm) { it.lv++; if (it.lv >= it.max) { btn.classList.add('disabled'); btn.removeAttribute('data-buy'); }"),
])
patch('src/js/16_demo.js', [
  ("    if (btn && btn.classList.contains('disabled')) return; if (Tank.owned.has(id)) return this.exit();\n",
   "    // owned backdrops can't be bought again: lock the button on the first click, before any animation\n"
   "    if (btn && btn.classList.contains('disabled')) return; if (Tank.owned.has(id)) { if (this.on) this.exit(); return; }\n"
   "    if (btn) { btn.classList.add('disabled'); btn.removeAttribute('data-bdbuy'); }\n"),
])
print('ok')
