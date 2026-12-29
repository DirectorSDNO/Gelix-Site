from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
source = ROOT / "src" / "assets" / "Logo.png"
target = ROOT / "src" / "assets" / "LogoMarkReference.webp"

image = Image.open(source).convert("RGBA")
alpha_box = image.getchannel("A").point(lambda value: 255 if value > 16 else 0).getbbox()
if not alpha_box:
    raise RuntimeError("Logo alpha channel is empty")

padding = 24
left = max(0, alpha_box[0] - padding)
top = max(0, alpha_box[1] - padding)
right = min(image.width, alpha_box[2] + padding)
bottom = min(image.height, alpha_box[3] + padding)
cropped = image.crop((left, top, right, bottom))
if cropped.height > 800:
    width = round(cropped.width * 800 / cropped.height)
    cropped = cropped.resize((width, 800), Image.Resampling.LANCZOS)

cropped.save(target, "WEBP", quality=92, method=6)
print(f"Saved {target.name}: {cropped.width}x{cropped.height}, {target.stat().st_size} bytes")
