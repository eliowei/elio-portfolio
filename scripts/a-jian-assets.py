# 重新產生 public/demo/a-jian/assets/ 的剪貼素材。需要 Pillow：pip install pillow
# 執行：python scripts/a-jian-assets.py（原圖下載到系統暫存區）
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageOps
import os, tempfile, urllib.request
from PIL import ImageFont
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
out='public/demo/a-jian/assets'
dl=os.path.join(tempfile.gettempdir(),'a-jian-dl')
os.makedirs(out,exist_ok=True)
os.makedirs(dl,exist_ok=True)
for n,i in {'cam2': '1495121553079-4c61bcce1894', 'cup': '1467949576168-6ce8e2df4e13', 'phone': '1525598912003-663126343e1f', 'sc': '1503792501406-2c40da09e1e2', 'hand': '1557163435-7ecbd3f8156e', 'flower': '1509135784626-0cc792a2ea00'}.items():
    if not os.path.exists(f'{dl}/{n}.jpg'):
        urllib.request.urlretrieve(f'https://images.unsplash.com/photo-{i}?w=900&q=80&fm=jpg',f'{dl}/{n}.jpg')
def solid(m):
    # 從外框灌水，找出外部；剩下的就是物件（含內部亮點）
    p=ImageOps.expand(m,2,0); ImageDraw.floodfill(p,(0,0),128)
    return p.point(lambda v:0 if v==128 else 255).crop((2,2,p.width-2,p.height-2))
def keep(name,test,gray,box=None):
    im=Image.open(f'{dl}/{name}.jpg').convert('RGB')
    if box: im=im.crop(box)
    m=Image.new('L',im.size)
    m.putdata([255 if test(*c) else 0 for c in im.getdata()])
    m=m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    m=solid(m).filter(ImageFilter.MedianFilter(5))
    # 白邊：放大遮罩後用低解析度做出剪刀的直線感
    pad=30
    im=ImageOps.expand(im,pad,'white'); m=ImageOps.expand(m,pad,0)
    e=m
    for _ in range(3): e=e.filter(ImageFilter.MaxFilter(9))
    e=e.resize((e.width//14,e.height//14),Image.BILINEAR).point(lambda v:255 if v>20 else 0).resize(e.size,Image.BILINEAR).point(lambda v:255 if v>128 else 0)
    e=ImageChops.lighter(e,m)
    pic=ImageOps.autocontrast(ImageOps.grayscale(im),1).convert('RGB') if gray else im
    res=Image.new('RGB',im.size,(250,246,234)); res.paste(pic,(0,0),m); res.putalpha(e)
    res=res.crop(e.getbbox()); res.thumbnail((700,700))
    res.save(f'{out}/{name}.webp',quality=82); print(name,res.size)
lum=lambda r,g,b:(r*3+g*6+b)/10
keep('cam2',lambda r,g,b:lum(r,g,b)<140,True,(240,440,660,900))
keep('cup',lambda r,g,b:lum(r,g,b)<222 or r-b>14,False,(200,350,700,1350))
keep('phone',lambda r,g,b:lum(r,g,b)<170,True)
keep('sc',lambda r,g,b:lum(r,g,b)>38,True)
keep('hand',lambda r,g,b:r>g-10,True)
keep('flower',lambda r,g,b:r>120 and g>80 and r-b>60,False,(300,150,620,440))

# 景深紙屑用。這三張用短 id 下載（download 端點會轉到圖檔）
for n,i in {'bread':'AhxKrydAHOY','pencil':'X08CpWnZtWY','origami':'9RBNQBQL7DY'}.items():
    if not os.path.exists(f'{dl}/{n}.jpg'):
        urllib.request.urlretrieve(f'https://unsplash.com/photos/{i}/download?force=true&w=900',f'{dl}/{n}.jpg')
chroma=lambda r,g,b:max(r,g,b)-min(r,g,b)
keep('bread',lambda r,g,b:chroma(r,g,b)>30,False)
# 鉛筆的品牌字樣用紅貼紙蓋掉（直接畫在原圖上再去背）
im=Image.open(f'{dl}/pencil.jpg').convert('RGB'); ImageDraw.Draw(im).line((292,334,668,150),fill=(217,57,31),width=34); im.save(f'{dl}/pencil-label.jpg',quality=95)
keep('pencil-label',lambda r,g,b:chroma(r,g,b)>45 or lum(r,g,b)<80,False)
os.replace(f'{out}/pencil-label.webp',f'{out}/pencil.webp')
keep('origami',lambda r,g,b:chroma(r,g,b)>60,False)

# 用貼紙蓋掉相機與杯子上的品牌字樣
F='C:/Windows/Fonts/impact.ttf'  # 非 Windows 請改字型路徑
def save(im,p): im.save(p,quality=84)
im=Image.open(f'{out}/cam2.webp').convert('RGBA'); g=ImageDraw.Draw(im)
g.polygon([(90,24),(262,20),(266,68),(94,72)],fill=(242,189,29,255))
g.text((178,46),'SLOW SHUTTER',font=ImageFont.truetype(F,24),fill=(27,23,19),anchor='mm'); save(im,f'{out}/cam2.webp')
im=Image.open(f'{out}/cup.webp').convert('RGBA'); g=ImageDraw.Draw(im)
g.ellipse((70,38,154,160),fill=(217,57,31,255),outline=(250,246,234),width=4)
g.text((112,99),'CUP\nUP',font=ImageFont.truetype(F,30),fill=(250,246,234),anchor='mm',align='center'); save(im,f'{out}/cup.webp')

