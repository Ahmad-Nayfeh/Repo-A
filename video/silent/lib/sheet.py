# Contact sheet of a shot: python3 sheet.py <shotdir> <out.jpg> [every_seconds]
import sys, os
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
every = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
fs = sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
pick = fs[::max(1, int(every * 30))] + [fs[-1]]
ims = [Image.open(os.path.join(d, f)) for f in pick]
w = 640; h = int(ims[0].height * w / ims[0].width)
cols = 3; rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h), (40, 40, 40))
for i, im in enumerate(ims):
    sheet.paste(im.resize((w, h), Image.LANCZOS), ((i % cols) * w, (i // cols) * h))
sheet.save(out, quality=85)
print(len(ims), 'frames', [p for p in pick])
