"""產生可無縫平鋪的透明紙張纖維貼圖，疊在原本的 paper.webp 上，不改紙色。
執行：python scripts/paper-fibers.py（需要 numpy 與 Pillow）。"""
import math
import os
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'images', 'sketchbook', 'paper-fibers.webp')
SIZE, SS = 512, 3  # 貼圖邊長（以 256 CSS px 顯示）、超取樣倍率
rng = np.random.default_rng(7)
STRENGTH = .45  # 纖維濃度


def fibers(count, length, alpha):
    big = SIZE * SS
    mask = Image.new('L', (big, big), 0)
    draw = ImageDraw.Draw(mask)
    for _ in range(count):
        x, y = rng.uniform(0, big, 2)
        angle, bend = rng.uniform(0, math.tau), rng.uniform(-.12, .12)
        step = rng.uniform(*length) * SS / 6
        points = [(x, y)]
        for _ in range(6):
            angle += bend + rng.uniform(-.1, .1)
            x, y = x + math.cos(angle) * step, y + math.sin(angle) * step
            points.append((x, y))
        value = int(rng.uniform(*alpha))
        # 九宮格重畫，跨出邊界的纖維會從另一側接回來
        for dx in (-big, 0, big):
            for dy in (-big, 0, big):
                draw.line([(px + dx, py + dy) for px, py in points], fill=value, width=SS)
    return np.asarray(mask.resize((SIZE, SIZE), Image.LANCZOS), np.float32) / 255


def tooth(sigma):
    """FFT 濾波的雜訊本身就是週期性的，所以天然無縫。"""
    f = np.fft.fftfreq(SIZE)
    kernel = np.exp(-2 * (math.pi * sigma) ** 2 * (f[None, :] ** 2 + f[:, None] ** 2))
    noise = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((SIZE, SIZE))) * kernel))
    return noise / noise.std()


dark = fibers(1300, (4, 13), (25, 75)) + np.clip(tooth(9), 0, None) * .012
light = fibers(800, (3, 11), (80, 170))
dark, light = np.clip(dark, 0, 1), np.clip(light, 0, 1)
alpha = np.clip(dark + light, 0, 1)
weight = (light / np.maximum(dark + light, 1e-6))[..., None]
rgb = np.array([122, 92, 62]) * (1 - weight) + np.array([255, 253, 247]) * weight
rgba = np.dstack([rgb, alpha * 255 * STRENGTH]).round().astype(np.uint8)
Image.fromarray(rgba, 'RGBA').save(OUT, quality=60, alpha_quality=50, method=6)
print(f'{OUT}: {os.path.getsize(OUT) / 1024:.0f} KB')
