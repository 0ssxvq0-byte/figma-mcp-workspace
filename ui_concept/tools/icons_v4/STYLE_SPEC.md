# Icon style spec (measured from the reference pack, "1st" / 2.5D variant, 256px canvas)

**Construction**
- Flat vector only. No gradients, blurs, soft shadows or glows. Every tone is a hard-edged solid shape.
- 2.5D, not 3D: take a flat front shape, shear it so the right side rises (about 5 degrees, a little steeper at the bottom than the top), then push it back UP and to the LEFT (about 25px left, 17px up).
- Three visible surfaces: front, top wall, left wall. The left wall is the darkest. Nothing ever extrudes down or to the right.
- Boxes (crate, gift, tank, potion) are drawn corner-on instead, with the near edge vertical and sides tapering in slightly at the bottom.
- Subject fills the canvas from pixel 14 to 242 on its longest side, centred.

**Light**
- One or two hard diagonal bands of the lighter tone cross the front face, running bottom-left to top-right (about 50 degrees).
- One white glint on the front top-left corner: a thin concave star whose arms run along the three edges meeting there.
- Curved objects (globe, heart, bell) get a white crescent at the upper left instead, plus a darker crescent on the right.

**Badges**
- Never a round button. The modifier is its own chunky 2.5D symbol (plus, minus, X, =, !, ?) at about half size, overlapping the lower right.

**Outline variant**
- #040435, about 9px at 256px, rounded joins, around the whole silhouette only.

**Palette** (band / front / top wall / left wall)
| Colour | Band | Front | Top | Left |
|---|---|---|---|---|
| Green | #47c64e | #39b742 | #009345 | #007231 |
| Red | #f7375c | #d31e49 | #aa1345 | #700a39 |
| Gold | #ffc41d | #ffb41f | #ff941f | #ff7b22 |
| Blue | #4dc9ff | #33a8ff | #3377ff | #334cff |
| Purple | #8073ff | #7252f7 | #5c33db | #2a16a3 |
| Steel | #b9deef | #a1cde5 | #759eba | #638ea5 |
| Navy | #54549a | #464684 | #30306b | #24245a |
| Brown | #cb6236 | #bf552c | #aa4826 | #8a3318 |
| Tan | #ffbb8d | #ffb07b | #ffa466 | #ff954d |
| Ice | #f3fdff | #dcf7ff | #afe3ef | #8fd6e2 |
| White | #ffffff | #e1e8ef | #c7d6e2 | #aebfd0 |

## Prompt for another AI or image generator
> Create one Roblox UI icon of [SUBJECT]. Attach three "1st" icons from the reference pack and match them exactly. Follow the spec above. Centred, transparent square canvas, no text, readable at 48px.
