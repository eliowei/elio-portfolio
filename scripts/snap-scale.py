"""把主站 CSS 的字重、字級、間距、圓角與小尺寸對齊 docs/TYPOGRAPHY-SPACING.md 的尺度。
執行：python scripts/snap-scale.py [--write]；不加 --write 只列出會改的數量。
只處理宣告值：var() 以外的 px / rem，保留 %、vw、em 與 calc/clamp 中的非 px / rem 項。"""
import collections
import re
import sys

FILES = ['app/assets/css/sketchbook.css', 'app/assets/css/sketchbook-case.css', 'app/components/ui/CookieBanner.vue']
WEIGHT = {'500': '400', '650': '700', '750': '700', '800': '700', '900': '700'}
SPACING = [2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64]
FONT = [12, 14, 16, 18, 20, 24, 32, 40, 48]
RADIUS = [2, 4, 6, 8, 12, 16]

SPACE_PROP = r'(?:padding|margin|gap|row-gap|column-gap|scroll-padding|scroll-margin)(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?'
SIZE_PROP = r'(?:min-|max-)?(?:width|height)'
KINDS = {'space': SPACE_PROP, 'font': r'font-size', 'radius': r'border(?:-(?:top|bottom|start|end)-(?:left|right|start|end))?-radius', 'size': SIZE_PROP}
UNIT = re.compile(r'(?<![\w.#-])(-?\d*\.?\d+)(rem|px)\b')

def nearest(value, scale):
    return min(scale, key=lambda s: (abs(s - value), s))

def snap(kind, px):
    if kind == 'font':
        return nearest(px, FONT) if px <= 48 else px
    if kind == 'space':
        if px <= 2: return px
        return nearest(px, SPACING) if px <= 64 else round(px / 8) * 8
    if kind == 'radius':
        return px if px <= 1 or px > 16 else nearest(px, RADIUS)
    # size: only small things, and only to the nearest even pixel
    if px <= 2 or px > 64: return px
    return round(px / 2) * 2 if abs(px - round(px)) > .01 or round(px) % 2 else px

def fmt(px, unit):
    if unit == 'px': return f'{px:g}px'
    text = f'{px / 16:.4f}'.rstrip('0').rstrip('.')
    return text.lstrip('0') + 'rem' if text.startswith('0.') else text + 'rem'

changes = collections.Counter()
def fix_value(kind, value, where):
    def one(match):
        number, unit = match.groups()
        raw = float(number)
        px = abs(raw) * (16 if unit == 'rem' else 1)
        if px == 0: return match.group(0)
        new = snap(kind, px)
        if abs(new - px) < .01: return match.group(0)
        changes[(kind, round(px, 2), round(new, 2))] += 1
        return ('-' if raw < 0 else '') + fmt(new, unit)
    return UNIT.sub(one, value)

def process(text):
    text = re.sub(r'(font-weight\s*:\s*)(\d+)', lambda m: m.group(1) + WEIGHT.get(m.group(2), m.group(2)), text)
    for kind, prop in KINDS.items():
        pattern = re.compile(r'(?<![\w-])(' + prop + r')(\s*:\s*)([^;{}]+)')
        def repl(m):
            value = m.group(3)
            if kind == 'size' and re.search(r'calc|clamp|min\(|max\(', value): return m.group(0)
            return m.group(1) + m.group(2) + fix_value(kind, value, m.group(1))
        text = pattern.sub(repl, text)
    return text

write = '--write' in sys.argv
for path in FILES:
    original = open(path, encoding='utf-8', newline='').read()
    crlf = '\r\n' in original
    result = process(original.replace('\r\n', '\n'))
    if write:
        open(path, 'w', encoding='utf-8', newline='').write(result.replace('\n', '\r\n') if crlf else result)
total = sum(changes.values())
print(f'{"已寫入" if write else "乾跑"}：共 {total} 處')
for kind in KINDS:
    rows = [(k, n) for k, n in changes.items() if k[0] == kind]
    print(f'  {kind}: {sum(n for _, n in rows)} 處；最多的：' + '、'.join(f'{k[1]:g}→{k[2]:g}×{n}' for k, n in sorted(rows, key=lambda r: -r[1])[:8]))
