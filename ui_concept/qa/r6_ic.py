p = 'src/js/05_icons.js'; s = open(p).read()
R = [
 ("    d: IDET('M25,48h23v36h-23v-8h14v-6h-12v-8h12v-6h-14Z M54,48h11v28h7v8h-23v-8h6v-17h-5v-6Z', '#2b3352', '#141a2e', 2) },",
  "    d: `<path d=\"M25,48h23v36h-23v-8h14v-6h-12v-8h12v-6h-14Z M54,48h11v28h7v8h-23v-8h6v-17h-5v-6Z\" fill=\"#2b3352\"/><path d=\"M25,49.5h23M54,49.5h11\" stroke=\"#56628a\" stroke-width=\"2\"/>` },"),
 ("robux: { p: [[IP.hex(50, 48, 46, 9) + IP.hex(50, 48, 33, 6), 'gold'], [IP.hex(50, 48, 26, 5) + IP.rr(40, 38, 20, 20, 2), 'gold']] },",
  "robux: { p: [[IP.hex(50, 48, 46, 9) + IP.hex(50, 48, 36, 7), 'gold'], [IP.hex(50, 48, 26, 5) + IP.rr(41, 39, 18, 18, 2), 'gold', { z: 5 }]] },"),
 ("clover: { p: [[IP.rr(45, 56, 10, 36, 4), 'leaf', { z: 4 }], [IP.c(34, 32, 18) + IP.c(66, 32, 18) + IP.c(34, 62, 18) + IP.c(66, 62, 18) + IP.c(50, 47, 16), 'green']] },",
  "clover: { p: [[IP.rr(46, 60, 9, 34, 4), 'leaf', { z: 3 }], [IP.c(50, 25, 19), 'green', { sph: 1 }], [IP.c(27, 47, 19), 'green', { sph: 1 }], [IP.c(73, 47, 19), 'green', { sph: 1 }], [IP.c(50, 68, 19), 'green', { sph: 1 }], [IP.c(50, 47, 9), 'leaf', { z: 0, gl: 0 }]] },"),
 ("gift: { p: [['M50,30C36,2 10,8 22,30Z', 'yellow', { z: 4 }], ['M50,30C64,2 90,8 78,30Z', 'yellow', { z: 4 }],",
  "gift: { p: [['M50,30C32,-6 2,4 18,30Z', 'yellow', { z: 4 }], ['M50,30C68,-6 98,4 82,30Z', 'yellow', { z: 4 }],"),
]
for a, b in R:
    assert a in s, a[:60]; s = s.replace(a, b)
open(p, 'w').write(s); print('ok')
