"""Package the approved raster atlases as small HOI4 textures."""
from pathlib import Path
import sys
from PIL import Image, ImageOps


NAMES = (
    "crown hall sword clock flag pc chip saw book flask pillow atom shell radio "
    "key shield gear map wave anchor wing medal belt radar arrow food lock eye "
    "cat umbrella chess bell star oil rail crane"
).split()
PEOPLE = ["QDV", "QDN", "QMD", "QIM", "QAD", "QNR", "QAR"]
COUNCIL_AND_RULERS = ["QMK", "QZK", "QRS"]
RESAMPLE = Image.Resampling.LANCZOS


def tiles(sheet, columns, rows):
    for i in range(columns * rows):
        x, y = i % columns, i // columns
        yield sheet.crop((
            round(x * sheet.width / columns), round(y * sheet.height / rows),
            round((x + 1) * sheet.width / columns), round((y + 1) * sheet.height / rows),
        ))


def export_icons(source, destination):
    sheet = Image.open(source / "icon-atlas.png").convert("RGB")
    assert abs(sheet.width / sheet.height - 1) < .02
    build = destination / "gfx/interface/goals/studio_x"
    build.mkdir(parents=True, exist_ok=True)
    for name, crop in zip(NAMES, tiles(sheet, 6, 6)):
        rgba = Image.new("RGBA", crop.size)
        # Remove the magenta packing matte before downsizing, so no fringe
        # is filtered into the 96-pixel game icon.
        rgba.putdata([
            (min(r, g + 65), g, min(b, g + 65), alpha)
            if magenta > 30 and r > 105 and b > 105
            else (r, g, b, 255)
            for r, g, b in crop.get_flattened_data()
            for magenta in [min(r, b) - g]
            for alpha in [max(0, min(255, (150 - magenta) * 3))]
        ])
        bbox = rgba.getchannel("A").getbbox()
        assert bbox is not None and bbox[2] - bbox[0] > crop.width * .65
        trimmed = rgba.crop(bbox)
        trimmed.thumbnail((90, 90), RESAMPLE)
        icon = Image.new("RGBA", (96, 96))
        icon.alpha_composite(trimmed, ((96 - trimmed.width) // 2, (96 - trimmed.height) // 2))
        icon.save(build / f"{name}.dds")


def export_portraits(source, destination):
    sheet = Image.open(source / "portrait-atlas.png").convert("RGB")
    assert abs(sheet.width / sheet.height - 1.5) < .05
    build = destination / "gfx/leaders/PACT"
    build.mkdir(parents=True, exist_ok=True)
    for tag, crop in zip(PEOPLE, tiles(sheet, 4, 2)):
        # Match the shared GFX_PACT_portrait slots so every successor that
        # references the same fictional ruler inherits the portrait.
        output = ImageOps.fit(crop, (156, 210), RESAMPLE, centering=(.5, .41)).convert("RGBA")
        output.save(build / f"{tag}.tga")
    second_sheet = Image.open(source / "portrait-atlas-north-and-union.png").convert("RGB")
    assert abs(second_sheet.width / second_sheet.height - 2.25) < .05
    for tag, crop in zip(COUNCIL_AND_RULERS, tiles(second_sheet, 3, 1)):
        output = ImageOps.fit(crop, (156, 210), RESAMPLE).convert("RGBA")
        output.save(build / f"{tag}.tga")


if __name__ == "__main__":
    source, destination = map(Path, sys.argv[1:3])
    export_icons(source, destination)
    export_portraits(source, destination)
