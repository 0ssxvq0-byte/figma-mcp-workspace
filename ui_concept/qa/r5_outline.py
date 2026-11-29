import re, glob
B = {'6': '4', '5': '3.5', '4': '3', '3': '2.5'}
S = {'8': '5', '6': '4', '5': '4', '4': '3'}
n = 0
for f in glob.glob('src/css/*.css') + glob.glob('src/js/*.js'):
    s = open(f).read(); o = s
    s = re.sub(r'(?<![\d.])([3-6])px solid var\(--ink\)', lambda m: B[m.group(1)] + 'px solid var(--ink)', s)
    s = re.sub(r'0 ([4-8])px 0 var\(--ink\)', lambda m: '0 ' + S.get(m.group(1), m.group(1)) + 'px 0 var(--ink)', s)
    if s != o: open(f, 'w').write(s); n += 1
# text outline: thinner
p = 'src/css/00_base.css'; s = open(p).read()
s = s.replace('-webkit-text-stroke: min(4px, calc(var(--fs, 32px) * .1)) var(--ink)', '-webkit-text-stroke: min(3px, calc(var(--fs, 32px) * .075)) var(--ink)')
s = s.replace('text-shadow: 0 min(3px, calc(var(--fs, 32px) * .07)) 0 var(--ink)', 'text-shadow: 0 min(2.5px, calc(var(--fs, 32px) * .06)) 0 var(--ink)')
open(p, 'w').write(s); print('files', n)
