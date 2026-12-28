"""Import all Botola Pro & club logos as transparent PNGs with purple/violet-ready backgrounds."""
from collections import deque
from pathlib import Path
import shutil
from PIL import Image

SRC = Path(r"C:\Users\Admin\Downloads")
OUT = Path(__file__).parent / "assets" / "logos"
OUT.mkdir(parents=True, exist_ok=True)

MAPPING = {
    "AS_FAR": "AS_FAR_logo.png",
    "CODM": "COD_Meknès_(logo).svg.webp",
    "DHJ": "Difaâ_El_Jadidi_(logo).png",
    "FUS": "FUS_Rabat_(logo).svg.webp",
    "HUSA": "Husa_logo_2013.png",
    "IRT": "IR_tanger_logo.png",
    "KACM": "Kawkab_Marrakech_logo.png",
    "MAT": "Moghreb_Tétouan_(logo).svg.webp",
    "MAS": "Maghreb_Fez_logo.png",
    "RCA": "Raja_CA_logo.png",
    "RCAZ": "RCA_Zemamra_logo.svg.webp",
    "RSB": "RS_Berkane_(logo).png",
    "UTS": "Union_Touarga_Sport.png",
    "USAT": "USAT.new.png",
    "WST": "WST.new.png",
    "WAC": "Wydad_AC_crest_(2022).svg.webp",
    "botola-pro": "Botola-logo-maroc.png",
}

CANVAS = 320
TARGET = 272  # uniform visual size (85% of canvas)


def remove_outer_white(im: Image.Image) -> Image.Image:
    """Flood-fill near-white pixels connected to the image border, plus soften the halo."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()

    def is_bg(x, y):
        r, g, b, a = px[x, y]
        return a == 0 or (min(r, g, b) >= 225 and max(r, g, b) - min(r, g, b) <= 22)

    cleared = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if is_bg(x, y) and not cleared[y][x]:
                cleared[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg(x, y) and not cleared[y][x]:
                cleared[y][x] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        r, g, b, a = px[x, y]
        if a:
            px[x, y] = (r, g, b, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not cleared[ny][nx] and is_bg(nx, ny):
                cleared[ny][nx] = True
                q.append((nx, ny))

    # Anti-alias fringe: fade near-white pixels bordering cleared background
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if cleared[y][x]:
                continue
            r, g, b, a = px[x, y]
            if a and min(r, g, b) >= 200 and max(r, g, b) - min(r, g, b) <= 30:
                if any(cleared[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    alpha = max(0, min(a, int((255 - min(r, g, b)) * 4)))
                    px[x, y] = (r, g, b, alpha)
    return im


# Remove stale webp outputs from previous version
for stale in OUT.glob("*.webp"):
    stale.unlink()

for key, filename in MAPPING.items():
    src = SRC / filename
    if not src.exists():
        raise FileNotFoundError(src)
    im = Image.open(src).convert("RGBA")
    # Only strip outer white where the border is actually opaque white (MAS, CODM)
    w, h = im.size
    border = [im.getpixel((x, 0)) for x in range(w)] + [im.getpixel((x, h - 1)) for x in range(w)]
    border += [im.getpixel((0, y)) for y in range(h)] + [im.getpixel((w - 1, y)) for y in range(h)]
    opaque = [c for c in border if c[3] > 200]
    if opaque and sum(1 for c in opaque if min(c[:3]) > 225) / len(opaque) > 0.05:
        im = remove_outer_white(im)
    # Trim transparent margins and scale every crest to the same visual bounding box
    bbox = im.getchannel("A").getbbox()
    if bbox:
        im = im.crop(bbox)
    scale = TARGET / max(im.size)
    im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
    canvas.paste(im, ((CANVAS - im.width) // 2, (CANVAS - im.height) // 2), im)
    dst = OUT / f"{key}.png"
    canvas.save(dst, "PNG", optimize=True)
    print(f"{key:12} -> {dst.name:18} {dst.stat().st_size / 1024:5.0f} KB  (crest {im.width}x{im.height})")
