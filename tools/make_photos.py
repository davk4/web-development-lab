"""Ашиглах: python tools/make_photos.py lab6/img
"""Монголын 6 газрын ландшафт зураг (процедурал) — 1200x800 JPEG."""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1200, 800
rng = np.random.default_rng(7)
out = sys.argv[1]
os.makedirs(out, exist_ok=True)


def lerp(a, b, t):
    a, b = np.array(a, float), np.array(b, float)
    return a + (b - a) * t


def sky(stops):
    """stops: [(y_frac, rgb), ...] босоо градиент"""
    img = np.zeros((H, W, 3))
    ys = np.linspace(0, 1, H)
    for i in range(len(stops) - 1):
        (y0, c0), (y1, c1) = stops[i], stops[i + 1]
        m = (ys >= y0) & (ys <= y1)
        t = ((ys[m] - y0) / (y1 - y0))[:, None]
        img[m] = lerp(c0, c1, t)[:, None, :] if t.ndim == 1 else (np.array(c0) + (np.array(c1) - np.array(c0)) * t)[:, None, :]
    return img


def noise1d(n, octaves=6, seed=0, rough=0.5):
    r = np.random.default_rng(seed)
    out = np.zeros(n)
    amp, freq = 1.0, 2
    for _ in range(octaves):
        pts = r.uniform(-1, 1, freq + 2)
        x = np.linspace(0, freq, n)
        i = x.astype(int)
        f = x - i
        f = f * f * (3 - 2 * f)
        out += amp * (pts[i] * (1 - f) + pts[i + 1] * f)
        amp *= rough
        freq *= 2
    return out / np.abs(out).max()


def noise2d(h, w, scale=8, octaves=5, seed=0):
    r = np.random.default_rng(seed)
    acc = np.zeros((h, w))
    amp = 1.0
    for o in range(octaves):
        s = scale * 2 ** o
        g = r.uniform(-1, 1, (s + 2, s + 2))
        small = Image.fromarray(((g + 1) * 127.5).astype(np.uint8))
        big = np.asarray(small.resize((w, h), Image.BICUBIC), float) / 127.5 - 1
        acc += amp * big
        amp *= 0.5
    return acc / np.abs(acc).max()


def smooth_slope(top, k=31):
    ker = np.exp(-np.linspace(-2.5, 2.5, k) ** 2); ker /= ker.sum()
    sl = np.convolve(np.gradient(top), ker, mode='same')
    return np.tanh(sl / (np.abs(sl).max() + 1e-6) * 2.5)


def ridge(img, base, amp, color, seed, rough=0.55, haze=None, shade=None, snow=None, octaves=7):
    """Уулын давхарга. base, amp — H-ийн хувиар."""
    xs = noise1d(W, octaves, seed, rough)
    top = (base - amp * xs) * H
    yy = np.arange(H)[:, None]
    mask = yy >= top[None, :]
    col = np.array(color, float)
    layer = np.broadcast_to(col, (H, W, 3)).copy()
    # налуугаар сүүдэрлэнэ (зүүн тийш харсан налуу гэрэлтэй)
    if shade:
        sl = smooth_slope(top)[None, :, None]
        depth = np.clip((yy - top[None, :]) / (H * 0.25), 0, 1)[:, :, None]
        tex = noise2d(H, W, 24, 4, seed + 7)[:, :, None]
        layer = layer * (1 - 0.22 * sl * min(shade, 3) / 3 * (1 - 0.6 * depth)) * (1 - 0.15 * depth) * (1 + 0.06 * tex)
    if snow:
        line, scol = snow
        n = noise2d(H, W, 16, 4, seed + 99) * 0.03 * H
        snowmask = (yy < (line * H + n)) & mask
        light = (0.86 - 0.16 * smooth_slope(top))[None, :]
        s = np.array(scol, float)[None, None, :] * light[:, :, None]
        layer = np.where(snowmask[:, :, None], s, layer)
    if haze:
        hc, ha = haze
        layer = layer * (1 - ha) + np.array(hc, float) * ha
    img[mask] = layer[mask]
    return top


def sun(img, cx, cy, r, color, glow=3.0, strength=0.6):
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    g = np.exp(-(d / (r * glow)) ** 2)[:, :, None] * strength
    img[:] = img * (1 - g) + np.array(color, float) * g
    disc = (d < r)[:, :, None]
    img[:] = np.where(disc, np.array(color, float), img)


def clouds(img, y0, y1, color, density=0.45, seed=0, alpha=0.75):
    n = noise2d(H, W, 6, 6, seed)
    n = (n - density) / (1 - density)
    yy = np.arange(H)[:, None] / H
    band = np.clip(1 - np.abs((yy - (y0 + y1) / 2) / ((y1 - y0) / 2)), 0, 1)
    a = np.clip(n, 0, 1) * band * alpha
    img[:] = img * (1 - a[:, :, None]) + np.array(color, float) * a[:, :, None]


def water(img, top_y, bottom_y, tint, reflect=0.55, seed=0):
    """top_y-аас доош тусгал + долгион"""
    t0 = int(top_y)
    src = img[:t0][::-1].copy()
    h = min(H - t0, src.shape[0])
    ripple = noise2d(h, W, 30, 3, seed) * 6
    idx = np.clip((np.arange(h)[:, None] + ripple).astype(int), 0, h - 1)
    refl = np.take_along_axis(src[:h], np.repeat(idx[:, :, None], 3, 2), 0)
    depth = np.linspace(0, 1, h)[:, None, None]
    col = refl * reflect * (1 - 0.4 * depth) + np.array(tint, float) * (1 - reflect * (1 - 0.4 * depth))
    # гялбаа
    spark = (noise2d(h, W, 60, 2, seed + 5) > 0.55)[:, :, None] * (1 - depth) * 25
    img[t0:t0 + h] = np.clip(col + spark, 0, 255)


def grass(img, top_y, c_near, c_far, seed=0, tex=18):
    t0 = int(top_y)
    h = H - t0
    t = np.linspace(0, 1, h)[:, None, None]
    base = lerp(c_far, c_near, t)
    n = noise2d(h, W, 40, 4, seed)[:, :, None] * tex
    img[t0:] = np.clip(base + n, 0, 255)


def finish(img, name, grain=4, vignette=0.25):
    yy, xx = np.mgrid[0:H, 0:W]
    v = 1 - vignette * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / 2
    img = img * v[:, :, None]
    img = img + rng.normal(0, grain, img.shape)
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    im = im.filter(ImageFilter.GaussianBlur(0.6))
    im.save(os.path.join(out, name), quality=82, optimize=True, progressive=True)


def ger(d, x, y, s, wall=(245, 242, 232), roof=(235, 230, 215), door=(190, 60, 40)):
    d.rectangle([x - s, y - s * 0.55, x + s, y], fill=wall)
    d.polygon([(x - s * 1.08, y - s * 0.5), (x, y - s * 0.95), (x + s * 1.08, y - s * 0.5)], fill=roof)
    d.ellipse([x - s * 0.12, y - s * 1.0, x + s * 0.12, y - s * 0.88], fill=(120, 100, 80))
    d.rectangle([x - s * 0.18, y - s * 0.38, x + s * 0.18, y], fill=door)
    for k in (-0.6, 0.6):
        d.line([x + s * k, y - s * 0.55, x + s * k, y], fill=(200, 195, 180), width=1)


# ---------------------------------------------------------------- 1. Хөвсгөл нуур — үдшийн бүрий, тольдсон нуур
img = sky([(0, (38, 52, 110)), (0.38, (230, 140, 120)), (0.55, (255, 200, 140)), (1, (255, 210, 150))])
clouds(img, 0.08, 0.32, (255, 170, 150), 0.35, 1, 0.55)
sun(img, 760, 420, 34, (255, 236, 190), 4, 0.7)
ridge(img, 0.50, 0.12, (120, 90, 140), 11, haze=((230, 150, 140), 0.55))
ridge(img, 0.54, 0.10, (70, 60, 105), 12, shade=2, haze=((200, 120, 130), 0.3))
ridge(img, 0.57, 0.07, (30, 40, 60), 13, rough=0.6)  # шинэсэн ой
water(img, 0.565 * H, H, (40, 70, 110), 0.7, 1)
pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(pil)
for i, x in enumerate(range(-20, W + 20, 9)):  # эрэг дээрх шинэс
    h = 30 + (hash(i) % 40)
    y = int(0.585 * H) + (i * 7919 % 9)
    if x > 420 and x < 980: continue
    d.polygon([(x, y - h), (x - 7, y), (x + 7, y)], fill=(18, 26, 36))
img = np.asarray(pil, float)
finish(img, 'photo1.jpg')

# ---------------------------------------------------------------- 2. Хонгорын элс — элсэн манхан
img = sky([(0, (70, 140, 215)), (0.45, (170, 205, 235)), (0.62, (240, 220, 190)), (1, (240, 220, 190))])
sun(img, 980, 140, 40, (255, 250, 230), 3.5, 0.5)
ridge(img, 0.50, 0.07, (150, 150, 175), 21, haze=((200, 210, 230), 0.5))  # алсын Говь-Алтай
yy = np.arange(H)[:, None]
for k, (base, amp, c, sd) in enumerate([(0.60, 0.13, (225, 170, 105), 22), (0.70, 0.12, (215, 150, 85), 23), (0.82, 0.10, (205, 135, 70), 24)]):
    xs = noise1d(W, 4, sd, 0.4)
    top = (base - amp * np.abs(xs) ** 0.8) * H
    crest = np.argmax(-top)
    mask = yy >= top[None, :]
    # нар баруун талаас тул нуруунаас зүүн тал сүүдэртэй
    sl = smooth_slope(top, 21)[None, :]
    fade = np.exp(-np.clip((yy - top[None, :]) / (H * 0.12), 0, None))
    lit = 1 + (-0.28 * sl) * fade + 0.02
    ripple = (np.sin((np.arange(W)[None, :] * 0.08 + yy * 0.35) + noise2d(H, W, 20, 3, sd) * 4) * 6)
    depth = np.clip((yy - top[None, :]) / (H * 0.3), 0, 1)
    col = np.array(c, float)[None, None, :] * (lit * (1 - 0.15 * depth))[:, :, None] + ripple[:, :, None]
    img = np.where(mask[:, :, None], col, img)
pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(pil)
# тэмээн жин
for j, x in enumerate([560, 600, 640]):
    y = int(0.585 * H) + j * 2
    d.ellipse([x - 14, y - 16, x + 14, y - 4], fill=(70, 45, 30))
    d.ellipse([x - 8, y - 24, x + 2, y - 12], fill=(70, 45, 30))
    d.line([x + 12, y - 12, x + 20, y - 22], fill=(70, 45, 30), width=4)
    for lx in (-10, -4, 6, 11):
        d.line([x + lx, y - 6, x + lx, y + 10], fill=(70, 45, 30), width=2)
img = np.asarray(pil, float)
finish(img, 'photo2.jpg', vignette=0.18)

# ---------------------------------------------------------------- 3. Тэрэлж — ногоон хөндий, хад, гэр
img = sky([(0, (80, 150, 225)), (0.5, (185, 215, 240)), (1, (200, 225, 240))])
clouds(img, 0.05, 0.35, (255, 255, 255), 0.25, 31, 0.9)
ridge(img, 0.46, 0.12, (120, 150, 150), 32, haze=((190, 215, 235), 0.55))
ridge(img, 0.52, 0.14, (60, 110, 70), 33, shade=2.5, haze=((170, 200, 210), 0.2))
top = ridge(img, 0.60, 0.10, (75, 125, 60), 34, shade=2.5)
grass(img, 0.62 * H, (100, 150, 60), (80, 135, 60), 35, 14)
pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(pil)
# боржин хад (Мэлхий хадны маягтай)
rock = [(140, 560), (170, 470), (230, 430), (300, 440), (330, 480), (350, 520), (330, 560)]
d.polygon(rock, fill=(140, 125, 110))
d.polygon([(230, 430), (300, 440), (330, 480), (270, 470)], fill=(170, 155, 135))
d.polygon([(140, 560), (170, 470), (200, 500), (190, 560)], fill=(110, 98, 88))
for x, s in [(760, 26), (830, 22), (890, 18)]:
    ger(d, x, 610 + (s - 18), s)
d.line([(0, 700), (300, 660), (600, 650), (1200, 690)], fill=(150, 140, 110), width=3)  # шороон зам
img = np.asarray(pil, float)
finish(img, 'photo3.jpg', vignette=0.2)

# ---------------------------------------------------------------- 4. Алтай Таван Богд — цаст оргил, мөсөн гол
img = sky([(0, (40, 90, 170)), (0.45, (150, 185, 225)), (1, (215, 225, 235))])
clouds(img, 0.1, 0.3, (240, 245, 255), 0.45, 41, 0.6)
ridge(img, 0.42, 0.26, (110, 120, 150), 42, rough=0.58, shade=3, snow=(0.40, (245, 248, 255)), haze=((190, 205, 230), 0.25))
ridge(img, 0.56, 0.14, (85, 90, 105), 43, rough=0.6, shade=3, snow=(0.47, (235, 240, 250)))
ridge(img, 0.66, 0.08, (110, 105, 90), 44, shade=2)
grass(img, 0.70 * H, (125, 120, 80), (105, 105, 80), 45, 16)
# мөсөн гол
yy, xx = np.mgrid[0:H, 0:W]
gl = (np.abs(xx - (600 + 60 * np.sin(yy / 50))) < (20 + (yy - 0.5 * H) * 0.25)) & (yy > 0.52 * H) & (yy < 0.70 * H)
img[gl] = img[gl] * 0.3 + np.array([225, 235, 245]) * 0.7
finish(img, 'photo4.jpg', vignette=0.2)

# ---------------------------------------------------------------- 5. Орхоны хүрхрээ — хавцал, хүрхрээ
img = sky([(0, (90, 150, 210)), (0.4, (190, 215, 235)), (1, (190, 215, 235))])
ridge(img, 0.38, 0.08, (90, 130, 100), 51, haze=((180, 205, 220), 0.5))
grass(img, 0.40 * H, (70, 120, 50), (90, 135, 60), 52, 16)
yy, xx = np.mgrid[0:H, 0:W]
n = noise2d(H, W, 10, 5, 53)
# хавцлын хана (хар базальт)
left = 380 + n[:, :1].ravel() * 40 + (yy[:, 0] - 0.4 * H).clip(0) * 0.1
right = 820 + n[:, -1:].ravel() * 40 - (yy[:, 0] - 0.4 * H).clip(0) * 0.1
canyon = (yy > 0.42 * H) & (xx > left[:, None]) & (xx < right[:, None])
wall = np.array([55, 50, 48]) + n[:, :, None] * 25 + ((np.sin(xx / 7) > 0.6)[:, :, None] * 12)
img = np.where(canyon[:, :, None], wall, img)
# хүрхрээ
fall = (np.abs(xx - 600 - n * 10) < 45) & (yy > 0.42 * H) & (yy < 0.83 * H)
streak = (np.sin(xx * 0.9 + n * 20) * 0.5 + 0.5)[:, :, None] * 30
img = np.where(fall[:, :, None], np.array([225, 235, 240]) - streak, img)
# доод ус ба манан
pool = (yy > 0.82 * H) & canyon
img = np.where(pool[:, :, None], np.array([60, 110, 120]) + n[:, :, None] * 20, img)
mist = np.exp(-(((xx - 600) / 220) ** 2 + ((yy - 0.83 * H) / 60) ** 2))[:, :, None] * 0.75
img = img * (1 - mist) + 250 * mist
pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(pil)
for i in range(60):  # ирмэг дээрх мод
    x = (i * 137) % W
    if 360 < x < 840: continue
    y = int(0.42 * H) + (i * 31) % 160
    h = 25 + (i * 17) % 30
    d.polygon([(x, y - h), (x - 9, y), (x + 9, y)], fill=(30, 70, 35))
img = np.asarray(pil, float)
finish(img, 'photo5.jpg', vignette=0.22)

# ---------------------------------------------------------------- 6. Хархорин — Эрдэнэ Зуу хийдийн суврага хэрэм, нар жаргах
img = sky([(0, (60, 50, 110)), (0.35, (200, 100, 110)), (0.58, (255, 170, 100)), (1, (255, 190, 120))])
clouds(img, 0.1, 0.35, (255, 140, 120), 0.4, 61, 0.5)
sun(img, 300, 455, 46, (255, 225, 160), 4, 0.75)
ridge(img, 0.56, 0.08, (130, 80, 110), 62, haze=((240, 150, 120), 0.5))
grass(img, 0.62 * H, (90, 70, 50), (150, 100, 70), 63, 12)
pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(pil)
sil = (45, 30, 40)
wy = 590
d.rectangle([0, wy - 18, W, wy + 8], fill=sil)  # хэрэм
for x in range(20, W, 62):  # 108 суврага
    d.rectangle([x - 12, wy - 30, x + 12, wy - 18], fill=sil)
    d.ellipse([x - 9, wy - 46, x + 9, wy - 28], fill=sil)
    d.polygon([(x - 3, wy - 44), (x + 3, wy - 44), (x, wy - 66)], fill=sil)
    d.ellipse([x - 3, wy - 72, x + 3, wy - 66], fill=sil)
# сүм (хятад маягийн дээвэр)
for cx, s in [(780, 1.0), (930, 0.75)]:
    d.rectangle([cx - 70 * s, wy - 90 * s, cx + 70 * s, wy - 18], fill=sil)
    d.polygon([(cx - 105 * s, wy - 85 * s), (cx - 60 * s, wy - 130 * s), (cx + 60 * s, wy - 130 * s), (cx + 105 * s, wy - 85 * s), (cx + 115 * s, wy - 95 * s), (cx + 75 * s, wy - 88 * s), (cx - 75 * s, wy - 88 * s), (cx - 115 * s, wy - 95 * s)], fill=sil)
    d.polygon([(cx - 55 * s, wy - 128 * s), (cx - 30 * s, wy - 165 * s), (cx + 30 * s, wy - 165 * s), (cx + 55 * s, wy - 128 * s)], fill=sil)
img = np.asarray(pil, float)
finish(img, 'photo6.jpg', vignette=0.3)
print('ok')
