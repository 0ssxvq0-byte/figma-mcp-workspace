# Copies the chosen icons from gvesster's Free Icon Pack 3.0.1 (Basic) into assets/pk/ at 160px.
# Usage: /usr/bin/python3 tools/import_pack.py "<path to 'Free Icon Pack 3.0.1 (Basic)'>"
import sys, glob, os
from PIL import Image
root = sys.argv[1]
PICK = {
  'settings': 'Main/Settings/256*/Settings 1 1st Outline 256px.png', 'calendar': 'Item/Calendar/256*/Calendar 1st Outline 256px.png',
  'robux': 'Currency/Robux/256*/Green Robux 1st Outline 256px.png', 'robux_gold': 'Currency/Robux/256*/Golden Robux 1st Outline 256px.png',
  'book': 'Item/Book/256*/Green Book 1st Outline 256px.png', 'gift': 'Item/Gift/256*/Purple Gift 1st Outline 256px.png', 'gift_blue': 'Item/Gift/256*/Green Gift 1st Outline 256px.png',
  'trash': 'Main/Trash Can/256*/Trash Can 1st Outline 256px.png', 'rotate': 'Main/Rebirth and Auto Open/256*/Auto Open 1st Outline 256px.png',
  'check': 'UI/Checkmark Button/256*/Checkmark Button 1st Outline 256px.png', 'checkmark': 'UI/Checkmark/256*/Checkmark 1st Outline 256px.png',
  'close': 'UI/Close Button/256*/Close Button 1st Outline 256px.png', 'info': 'UI/Info/256*/Info 1st Outline 256px.png', 'warn': 'UI/Warning/256*/Warning 1st Outline 256px.png',
  'excl': 'UI/Exclamation Mark/256*/Exclamation Mark 1st Outline 256px.png', 'plus': 'UI/Plus/256*/Plus 1st Outline 256px.png',
  'lock': 'Item/Lock/256*/Lock 1st Outline 256px.png', 'unlock': 'Item/Lock/256*/Unlock 1st Outline 256px.png',
  'music': 'Main/Music ON/256*/Music ON 1st Outline 256px.png', 'sound': 'Main/Sound ON/256*/Sound ON Outline 256px.png',
  'leaf': 'Nature/Leaf/256*/Leaf 1st Outline 256px.png', 'clover': 'Nature/Clover/256*/Clover 1st Outline 256px.png',
  'star': 'Main/Star/256*/Golden Star 1st Outline 256px.png', 'sword': 'Item/Sword/256*/Sword 1st Outline 256px.png', 'shield': 'Item/Shield/256*/Shield 1st Outline 256px.png',
  'paw': 'Main/Paw/256*/Golden Paw 1st Outline 256px.png', 'heart': 'Main/Heart/256*/Heart 1st Outline 256px.png', 'skull': 'Player/Skull/256*/Skull 1st Outline 256px.png',
  'clock': 'Item/Clock/256*/Clock 1st Outline 256px.png', 'chest': 'Item/Chest/256*/Chest 1st Outline 256px.png', 'crown': 'Item/Crown/256*/Crown 1st Outline 256px.png',
  'lightning': 'Main/Lighting/256*/Lighting 1st Outline 256px.png', 'codes': 'Main/Codes/256*/Codes 1st Outline 256px.png', 'stats': 'Main/Stats/256*/Stats 1st Outline 256px.png',
  'upgrade': 'Main/Upgrade/256*/Green Upgrade 1st Outline 256px.png', 'cart': 'Main/Shopping Cart/256*/Red Shopping Cart 1st Outline 256px.png',
  'egg': 'Item/Egg/256*/Egg 1st Outline 256px.png', 'egg_gold': 'Item/Egg/256*/Golden Egg 1st Outline 256px.png', 'potion': 'Item/Potion/256*/Green Potion 1st Outline 256px.png',
  'potion_blue': 'Item/Potion/256*/Blue Potion 1st Outline 256px.png', 'potion_purple': 'Item/Potion/256*/Purple Potion 1st Outline 256px.png',
  'magnet': 'Item/Magnet/256*/Magnet 1st Outline 256px.png', 'rocket': 'Item/Rocket/256*/Rocket 1st Outline 256px.png', 'lucky': 'Item/Lucky Block/256*/Lucky Block 1st Outline 256px.png',
  'backpack': 'Item/Backpack/256*/Backpack 1st Outline 256px.png', 'coin_stack': 'Currency/Coin/256*/Golden Coin 1st Outline 256px.png', 'diamond': 'Currency/Diamond/256*/Green Diamond 1st Outline 256px.png',
  'pin': 'Item/Location Pin/256*/Location Pin 1st Outline 256px.png', 'cloud': 'Nature/Cloud/256*/Cloud 1st Outline 256px.png', 'storm': 'Nature/Thunderstorm/256*/Thunderstorm 1st Outline 256px.png',
  'fire': 'Main/Fire/256*/Fire 1st Outline 256px.png', 'trophy': 'Item/Trophy/256*/Golden Trophy 1st Outline 256px.png', 'shovel': 'Item/Shovel/256*/Shovel 1st Outline 256px.png',
  'magnify': 'Main/Magnifying Glass/256*/Magnifying Glass 1st Outline 256px.png', 'teleport': 'Item/Teleporter/256*/Teleporter 1st Outline 256px.png', 'vip': 'Exclusive/VIP/256*/VIP 1st Outline 256px.png',
}
bad = []
for k, pat in PICK.items():
    m = glob.glob(os.path.join(root, pat))
    if not m: bad.append(k); continue
    Image.open(m[0]).convert('RGBA').resize((160, 160), Image.LANCZOS).save(f'assets/pk/{k}.png', optimize=True)
print('missing:', bad, 'ok:', len(PICK) - len(bad))
