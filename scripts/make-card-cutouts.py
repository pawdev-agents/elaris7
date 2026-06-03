"""Convert product card JPEGs to transparent PNGs for homepage carousel."""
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
    ("oil-to-foam-main.jpg", "oil-to-foam-main.png"),
    ("skin-refining-toner-main.jpeg", "skin-refining-toner-main.png"),
    ("hair-regrow-main.jpeg", "hair-regrow-main.png"),
]


def remove_background(img: Image.Image) -> Image.Image:
    img = img.convert("RGBA")
    data = np.array(img)
    r = data[:, :, 0].astype(np.int16)
    g = data[:, :, 1].astype(np.int16)
    b = data[:, :, 2].astype(np.int16)
    brightness = (r + g + b) / 3
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    saturation = max_c - min_c

    hard = (brightness >= 208) & (saturation <= 38)
    soft = (brightness >= 192) & (brightness < 220) & (saturation <= 48)
    alpha = np.where(hard, 0, 255).astype(np.uint8)
    alpha[soft] = np.clip((220 - brightness[soft]) * 10, 0, 255).astype(np.uint8)
    data[:, :, 3] = np.minimum(data[:, :, 3], alpha)

    result = Image.fromarray(data, "RGBA")
    bbox = result.getbbox()
    if not bbox:
        return result
    result = result.crop(bbox)
    pad = 20
    w, h = result.size
    canvas = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    canvas.paste(result, (pad, pad))
    return canvas


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for src_name, out_name in JOBS:
        src = SRC_DIR / src_name
        if not src.exists():
            print("SKIP missing:", src_name)
            continue
        out = OUT_DIR / out_name
        cutout = remove_background(Image.open(src))
        cutout.save(out, "PNG", optimize=True)
        print("OK", out_name, cutout.size)


if __name__ == "__main__":
    main()
