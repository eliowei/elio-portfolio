"""把「Elio 離開座位」的整張插畫（design/hand-drawn/elio-away-source.png，由 Codex 影像生成補畫椅背）
裁成網頁用的透明區塊。執行：python scripts/hand-drawn-assets.py（需要 numpy 與 Pillow）。
REGION 需和 HandDrawnScene.vue 的 ELIO 一致。"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(ROOT, 'design', 'hand-drawn', 'elio-away-source.png')
OUT = os.path.join(ROOT, 'public', 'images', 'sketchbook', 'elio-away.webp')
PAPER = np.array([251, 242, 228])  # 原始檔的底色

# 被替換的範圍；左上缺角是沿著燈罩右緣切開，兩邊各歸各的
REGION = [(395, 55), (912, 55), (912, 672), (389, 672), (389, 282), (400, 282), (400, 279), (452, 266), (464, 252),
          (464, 232), (459, 212), (452, 190), (442, 165), (425, 135), (395, 108)]

image = Image.open(SOURCE).convert('RGB')
assert image.size == (1440, 810), image.size
rgb = np.array(image)
distance = np.abs(rgb.astype(int) - PAPER).max(axis=2)

# 去背：只清掉從上緣連得到的底色，杯子這類淺色但有外框的物件不會被挖空
paper = Image.fromarray(np.where(distance < 20, 255, 0).astype(np.uint8))
framed = Image.new('L', (1442, 812), 255)
framed.paste(paper, (1, 1))
ImageDraw.floodfill(framed, (0, 0), 128)
outside = np.array(framed)[1:-1, 1:-1] == 128
near = np.array(Image.fromarray(outside.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(3))) > 0
alpha = np.where(outside, 0, 255).astype(float)
alpha[near & ~outside] = np.clip((distance[near & ~outside] - 12) / 40, 0, 1) * 255  # 邊緣反鋸齒

mask = Image.new('L', image.size, 0)
ImageDraw.Draw(mask).polygon(REGION, fill=255)
# 多留一圈與底圖重疊，避免接縫出現細線
alpha *= np.array(mask.filter(ImageFilter.MaxFilter(3))) > 0

xs, ys = [p[0] for p in REGION], [p[1] for p in REGION]
box = (min(xs), min(ys), max(xs) + 2, max(ys) + 2)
Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8), 'RGBA').crop(box).save(OUT, quality=88, method=6)
print(f'{OUT}: {os.path.getsize(OUT) / 1024:.0f} KB, x={box[0]} y={box[1]} w={box[2] - box[0]} h={box[3] - box[1]}')
