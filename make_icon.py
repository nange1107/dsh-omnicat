from PIL import Image, ImageDraw
import math

S = 512
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# rounded square backdrop
radius = 116
for y in range(S):
    t = y / (S - 1)
    r = int(18 + (84 - 18) * t)
    g = int(24 + (38 - 24) * t)
    b = int(44 + (98 - 44) * t)
    d.line([(0, y), (S, y)], fill=(r, g, b, 255))

mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=radius, fill=255)
img.putalpha(mask)

# soft radial glow
glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
for i in range(130, 0, -1):
    a = int(70 * (1 - i / 130) ** 2)
    gd.ellipse([S * 0.5 - i * 2.4, S * 0.18 - i * 1.4, S * 0.5 + i * 2.4, S * 0.18 + i * 2.6],
               fill=(80, 220, 255, a))
img = Image.alpha_composite(img, glow)

d = ImageDraw.Draw(img)
# stylized W as a continuous ribbon
pts = [(120, 170), (186, 350), (256, 226), (326, 350), (392, 170)]
for width, color in [(40, (2, 8, 20, 180)), (26, (255, 255, 255, 255))]:
    d.line(pts, fill=color, width=width, joint="curve")
# accent dot
d.ellipse([352, 118, 398, 164], fill=(255, 196, 92, 255))
# bottom bar accent
d.rounded_rectangle([120, 404, 392, 416], radius=6, fill=(80, 220, 255, 210))

img.save("icon.png")
img.resize((180, 180), Image.LANCZOS).save("icon-180.png")
print("written")
