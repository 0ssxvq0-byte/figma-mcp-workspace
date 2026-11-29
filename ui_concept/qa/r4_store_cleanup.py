s = open('src/js/15_screens.js').read()
a = s.index("const robuxBtn = "); b = s.index("// ---------------------------------------------------------------- FIELD GUIDE")
s = s[:a] + "// (the Robux Store lives in 18_store.js)\n\n" + s[b:]
open('src/js/15_screens.js', 'w').write(s)

c = open('src/css/80_screens.css').read()
a = c.index(".st-side {"); b = c.index(".skin:hover > .shine {")
c = c[:a] + ".sec { display: flex; flex-direction: column; gap: 8px; flex: none; }\n" + c[b:]
open('src/css/80_screens.css', 'w').write(c)
print('ok')
