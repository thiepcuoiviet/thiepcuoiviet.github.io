"""Dựng ảnh nền cho mục Bộ sưu tập thiệp ở trang bán hàng từ hình cô dâu chú rể nét vẽ (PNG nền trong).
Nguồn hình: https://free.vector6.com/co-dau-chu-re-phong-cach-net-ve-png-4/ — bản gốc ở src/assets/demo/_goc/ (build bỏ qua _goc).
Nét đen được đổi sang nâu vàng của trang, đặt giữa nền sâm panh có đốm sáng; CSS làm mờ nhẹ và phủ lớp màu lên.
Chạy: python3 scripts/tao-nen-bo-suu-tap.py  →  src/assets/demo/nen-cuoi.webp"""
import os, random
from PIL import Image, ImageDraw, ImageFilter

W, H = 1600, 900
GOC = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'demo')
NGUON, OUT = os.path.join(GOC, '_goc', 'co-dau-chu-re-net-ve.png'), os.path.join(GOC, 'nen-cuoi.webp')
NET = (122, 92, 58)  # nâu vàng thay cho nét đen
random.seed(17)

def tron(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

# nền sâm panh, sáng ở giữa
nen = Image.new('RGB', (W, H))
px = nen.load()
for y in range(H):
    for x in range(W):
        d = min(1, (((x - W / 2) / (W * .6)) ** 2 + ((y - H * .45) / (H * .75)) ** 2) ** .5)
        px[x, y] = tron((255, 249, 238), (232, 212, 184), d)
nen = nen.convert('RGBA')
dom = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(dom)
for _ in range(40):  # đốm sáng bokeh
    r = random.randint(12, 54); x, y = random.randint(0, W), random.randint(0, H)
    d.ellipse((x - r, y - r, x + r, y + r), fill=random.choice([(255, 252, 244), (246, 222, 184), (250, 220, 214)]) + (random.randint(50, 110),))
nen = Image.alpha_composite(nen, dom.filter(ImageFilter.GaussianBlur(12)))

# hình cô dâu chú rể: giữ độ trong của nét, đổi màu nét đen (má hồng giữ nguyên)
hinh = Image.open(NGUON).convert('RGBA')
hinh = hinh.crop(hinh.getbbox())
cao = int(H * .72)
hinh = hinh.resize((round(hinh.width * cao / hinh.height), cao), Image.LANCZOS)
r, g, b, a = hinh.split()
den = Image.merge('RGB', (r, g, b)).convert('L').point(lambda v: 255 if v < 90 else 0)  # điểm tối = nét vẽ
mau = Image.new('RGBA', hinh.size, NET + (255,))
hinh = Image.composite(Image.merge('RGBA', (*mau.split()[:3], a)), hinh, den)
nen.alpha_composite(hinh, ((W - hinh.width) // 2, H - hinh.height - int(H * .04)))

nen.convert('RGB').save(OUT, 'WEBP', quality=80, method=6)
print('xong', os.path.normpath(OUT), os.path.getsize(OUT) // 1024, 'KB')
