"""產生主站自架字型：只保留網站實際用到的字，讓首頁只需下載兩個小檔。
執行：python scripts/subset-fonts.py（需要 pip install fonttools brotli；原始字型下載到系統暫存區）

產出 app/assets/fonts/*.woff2、app/assets/css/fonts.css、app/assets/fonts/chars.txt。
每種字型拆成 home（首頁和共用外框的字）與 rest（其他頁多出來的字），瀏覽器依 unicode-range 只抓需要的那份。
新增或修改文案後，如果建置時出現「字型缺字」警告，重新執行這支腳本即可。
標題 芫荽 Iansui（和原本的 Klee One 同源，採台灣字形）、內文 Noto Sans TC（可變字重），兩者皆為 SIL OFL 1.1，可商用與自架。
"""
import glob
import os
import tempfile
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = 'app/assets/fonts'
CACHE = os.path.join(tempfile.gettempdir(), 'elio-fonts')
RAW = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
FONTS = {
    'heading': ('Sketch Heading', '400', RAW + 'iansui/Iansui-Regular.ttf'),
    'body': ('Sketch Body', '400 700', RAW + 'notosanstc/NotoSansTC%5Bwght%5D.ttf'),
}
# 和 nuxt.config.ts 的缺字檢查掃描同一批檔案；demo 頁有自己的字型，不列入。
SOURCES = ['app/**/*.vue', 'app/**/*.ts', 'content/projects/**/*.md']
SKIP = ('app/pages/demo/', 'app/components/maori/', 'app/layouts/maori', 'app/data/maori')
HOME = ('app/components/sections/', 'app/components/layout/', 'app/components/ui/', 'app/data/services')


def printable(text):
    return {c for c in text if ord(c) > 0x7E and c.isprintable()}


everything, home = set(), {chr(c) for c in range(0x20, 0x7F)}
for path in sorted({p.replace('\\', '/') for pattern in SOURCES for p in glob.glob(pattern, recursive=True)}):
    if path.startswith(SKIP):
        continue
    text = open(path, encoding='utf8').read()
    everything |= printable(text)
    if path.startswith(HOME):
        home |= printable(text)
    elif path.startswith('content/'):  # 首頁作品卡只用到 card.title
        lines = text.split('\ncard:', 1)[1].split('\n')[1:3]
        home |= printable(''.join(lines))
parts = {'home': home, 'rest': everything - home}

os.makedirs(OUT, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)
css = '/* 由 scripts/subset-fonts.py 產生，請勿手動修改。 */\n'
for name, (family, weight, url) in FONTS.items():
    source = os.path.join(CACHE, os.path.basename(url))
    if not os.path.exists(source):
        urllib.request.urlretrieve(url, source)
    for part, chars in parts.items():
        font = TTFont(source)
        cmap = set(font.getBestCmap())
        options = subset.Options(layout_features=['kern', 'liga', 'locl', 'ccmp', 'mark'], hinting=False)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=[ord(c) for c in chars])
        subsetter.subset(font)
        if 'fvar' in font:
            instancer.instantiateVariableFont(font, {'wght': (400, 700)}, inplace=True)
        font.flavor = 'woff2'
        target = f'{OUT}/{name}-{part}.woff2'
        font.save(target)
        ranges = ','.join(f'U+{ord(c):X}' for c in sorted(chars) if ord(c) in cmap)
        css += f"@font-face{{font-family:'{family}';font-weight:{weight};font-display:swap;src:url('../fonts/{name}-{part}.woff2') format('woff2');unicode-range:{ranges}}}\n"
        missing = [c for c in sorted(chars) if ord(c) not in cmap and '\u3400' <= c <= '\u9fff']
        print(f'{target}: {len(chars)} 字，{os.path.getsize(target) // 1024} KB，缺漢字 {len(missing)}：{"".join(missing)}')

for path, content in {'app/assets/css/fonts.css': css, f'{OUT}/chars.txt': ''.join(sorted(everything))}.items():
    with open(path, 'w', encoding='utf8', newline='\n') as file:
        file.write(content)
