# 手がかりのシート(3x2)を1枚ずつに切る。白い余白を落として正方形に近い角丸の絵だけ残す
import sys, glob, os, numpy as np
from PIL import Image
R = os.path.expanduser('~/Desktop/claudecode/_art_raw/uranai-night/clues'); P = os.path.dirname(os.path.abspath(__file__))
for ids_f in sorted(glob.glob(P + '/cluep/*.ids')):
    n = os.path.basename(ids_f)[:-4]; ids = open(ids_f).read().strip().split(',')
    im = Image.open(f'{R}/{n}.png').convert('RGB'); a = np.asarray(im).astype(int); H, W = a.shape[:2]
    for i, cid in enumerate(ids):
        cx, cy = i % 3, i // 3; x0, y0, x1, y1 = cx * W // 3, cy * H // 2, (cx + 1) * W // 3, (cy + 1) * H // 2
        sub = a[y0:y1, x0:x1]; nw = (sub.min(2) < 225)
        rows = np.where(nw.mean(1) > 0.3)[0]; cols = np.where(nw.mean(0) > 0.3)[0]
        if len(rows) < 50 or len(cols) < 50: print('EMPTY', n, i, cid); continue
        t, b, l, r = rows[0], rows[-1], cols[0], cols[-1]; m = 10
        c = im.crop((x0 + l + m, y0 + t + m, x0 + r - m, y0 + b - m)).resize((360, 360), Image.LANCZOS)
        c.save(f'{P}/../img/clue/{cid}.webp', quality=78, method=6)
print('ok')
