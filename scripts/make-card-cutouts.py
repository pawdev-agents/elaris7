"""Convert product card JPEGs to transparent PNGs for homepage carousel."""
from collections import deque
from pathlib import Path

from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SRC_DIR = ROOT / ".tmp_theme_pull_full" / "assets"
OUT_DIR = ROOT / "assets"

# source filename in tmp assets -> output filename in theme assets
JOBS = [
    ("night-cream.jpg", "night-cream.png"),
    ("tranexamic-serum.jpg", "tranexamic-serum.png"),
    ("keratin-serum.jpg", "keratin-serum.png"),
    ("glutathione-cream-100.jpg", "glutathione-cream-100.png"),
    ("hair-mist.jpg", "hair-mist.png"),
    ("facewash-100.jpg", "facewash-100.png"),
    ("anti-acne-100.jpg", "anti-acne-100.png"),
    ("sunscreen-100.jpg", "sunscreen-100.png"),
    ("rc-gal-1.jpg", "rc-gal-1.png"),
    ("moisturizer-100.jpg", "moisturizer-100.png"),
    ("toner1.jpeg", "renewal-toner-100.png"),
    ("oil-to-foam-main.jpg", "oil-to-foam-main.png", 72),
    ("skin-refining-toner-main.jpeg", "skin-refining-toner-main.png", 78),
    ("hair-regrow-main.jpeg", "hair-regrow-main.png"),
]


def remove_background(img: Image.Image, tolerance: int = 32) -> Image.Image:
    img = img.convert("RGBA")
    data = np.array(img)
    h, w = data.shape[:2]
    rgb = data[:, :, :3].astype(np.int16)
    alpha = data[:, :, 3].copy()

    border = np.concatenate(
        [rgb[0, :, :], rgb[-1, :, :], rgb[:, 0, :], rgb[:, -1, :]]
    )
    bg = border.mean(axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))

    mask = np.zeros((h, w), dtype=bool)
    queue = deque()
    for x in range(w):
        queue.append((0, x))
        queue.append((h - 1, x))
    for y in range(h):
        queue.append((y, 0))
        queue.append((y, w - 1))

    while queue:
        y, x = queue.popleft()
        if y < 0 or y >= h or x < 0 or x >= w or mask[y, x]:
            continue
        if dist[y, x] <= tolerance:
            mask[y, x] = True
            queue.extend([(y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)])

    edge = (dist > tolerance) & (dist <= tolerance + 20)
    soft = np.clip((tolerance + 20 - dist[edge]) * 14, 0, 255).astype(np.uint8)
    alpha[mask] = 0
    alpha[edge] = np.minimum(alpha[edge], soft)
    data[:, :, 3] = alpha

    result = Image.fromarray(data, "RGBA")
    bbox = result.getbbox()
    if not bbox:
        return result
    result = result.crop(bbox)
    pad = 24
    cw, ch = result.size
    canvas = Image.new("RGBA", (cw + pad * 2, ch + pad * 2), (0, 0, 0, 0))
    canvas.paste(result, (pad, pad))
    return canvas


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for job in JOBS:
        tolerance = 32
        if len(job) == 3:
            src_name, out_name, tolerance = job
        else:
            src_name, out_name = job
        src = SRC_DIR / src_name
        if not src.exists():
            print("SKIP missing:", src_name)
            continue
        out = OUT_DIR / out_name
        cutout = remove_background(Image.open(src), tolerance=tolerance)
        cutout.save(out, "PNG", optimize=True)
        print("OK", out_name, cutout.size)


if __name__ == "__main__":
    main()
