from PIL import Image, ImageChops, ImageEnhance
from pathlib import Path

PRODUCTS_DIR = Path("public/products")

FINAL_SIZE = (800, 800)

# How much space around the detected product
PADDING = 15

# Product size inside final image
PRODUCT_SIZE = 720


def get_product_bbox(image):
    """
    Detect the actual product by removing white/light background.
    """

    image = image.convert("RGB")

    # Create white background
    white = Image.new("RGB", image.size, (255, 255, 255))

    # Difference between image and white
    diff = ImageChops.difference(image, white)

    # Increase contrast of the difference
    diff = ImageEnhance.Contrast(diff).enhance(5)

    # Convert to grayscale
    gray = diff.convert("L")

    # Detect pixels that are sufficiently different from white
    # Lower threshold = detects more of the product
    mask = gray.point(
        lambda p: 255 if p > 8 else 0
    )

    bbox = mask.getbbox()

    return bbox


def process_image(image_path):

    print(f"Processing: {image_path.name}")

    image = Image.open(image_path)

    # Handle transparency
    if image.mode in ("RGBA", "LA"):
        background = Image.new(
            "RGBA",
            image.size,
            (255, 255, 255, 255)
        )

        background.alpha_composite(image)

        image = background.convert("RGB")

    else:
        image = image.convert("RGB")

    # ==========================================
    # FIND PRODUCT
    # ==========================================

    bbox = get_product_bbox(image)

    if bbox is None:
        print("  Could not detect product. Keeping original.")
        return

    left, top, right, bottom = bbox

    # ==========================================
    # ADD SMALL PADDING
    # ==========================================

    left = max(0, left - PADDING)
    top = max(0, top - PADDING)
    right = min(image.width, right + PADDING)
    bottom = min(image.height, bottom + PADDING)

    cropped = image.crop(
        (left, top, right, bottom)
    )

    # ==========================================
    # CREATE FINAL WHITE CANVAS
    # ==========================================

    canvas = Image.new(
        "RGB",
        FINAL_SIZE,
        (255, 255, 255)
    )

    # ==========================================
    # MAKE PRODUCT LARGE
    # ==========================================

    cropped.thumbnail(
        (PRODUCT_SIZE, PRODUCT_SIZE),
        Image.Resampling.LANCZOS
    )

    # ==========================================
    # CENTER PRODUCT
    # ==========================================

    x = (FINAL_SIZE[0] - cropped.width) // 2
    y = (FINAL_SIZE[1] - cropped.height) // 2

    canvas.paste(
        cropped,
        (x, y)
    )

    # ==========================================
    # SAVE
    # ==========================================

    canvas.save(
        image_path,
        "PNG",
        optimize=True
    )

    print(
        f"  ✓ Done → {cropped.width}x{cropped.height}"
    )


# ==========================================
# START
# ==========================================

if not PRODUCTS_DIR.exists():

    print("ERROR:")
    print("public/products folder was not found.")

    raise SystemExit


images = list(PRODUCTS_DIR.glob("*.png"))

print()
print("==========================================")
print("PRODUCT IMAGE OPTIMIZER")
print("==========================================")
print()
print(f"Found {len(images)} PNG images.")
print()

for image_path in images:

    try:
        process_image(image_path)

    except Exception as error:

        print(f"  ✗ ERROR: {error}")


print()
print("==========================================")
print("ALL IMAGES PROCESSED")
print("==========================================")