# -*- coding: utf-8 -*-
"""
生成《时序雅韵 · 二十四节气数字画卷》新中式宣纸展板二维码卡片 (900×1160 PNG)
并使用 OpenCV QRCodeDetector 严格校验扫码解码结果。
"""

import os
import qrcode
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

URL = "https://pomel0oo.github.io/jieqi-scroll/"
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(BASE_DIR, "assets", "扫码鉴赏二维码.png")


def find_font(candidates, size):
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()


def main():
    W, H = 900, 1160
    paper = (244, 241, 232)
    ink = (30, 43, 38)
    ink_soft = (74, 90, 83)
    accent = (46, 111, 94)
    seal_red = (184, 59, 46)

    card = Image.new("RGB", (W, H), paper)
    draw = ImageDraw.Draw(card)

    # Subtle paper texture noise
    rng = np.random.default_rng(2027)
    arr = np.array(card, dtype=np.int16)
    noise = rng.integers(-4, 5, size=(H, W, 1))
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    card = Image.fromarray(arr, mode="RGB")
    draw = ImageDraw.Draw(card)

    # Double mineral-green hairline frame + corner marks
    draw.rectangle([34, 34, W - 34, H - 34], outline=accent, width=2)
    draw.rectangle([44, 44, W - 44, H - 44], outline=(168, 188, 178), width=1)
    cm = 22
    for (cx, cy, sx, sy) in [
        (34, 34, 1, 1), (W - 34, 34, -1, 1),
        (34, H - 34, 1, -1), (W - 34, H - 34, -1, -1),
    ]:
        draw.line([(cx, cy), (cx + sx * cm, cy)], fill=accent, width=4)
        draw.line([(cx, cy), (cx, cy + sy * cm)], fill=accent, width=4)

    serif_paths = [
        r"C:\Windows\Fonts\simsun.ttc",
        r"C:\Windows\Fonts\STSONG.TTF",
        r"C:\Windows\Fonts\msyhbd.ttc",
        r"C:\Windows\Fonts\msyh.ttc",
    ]
    kai_paths = [
        r"C:\Windows\Fonts\simkai.ttf",
        r"C:\Windows\Fonts\STKAITI.TTF",
        r"C:\Windows\Fonts\simsun.ttc",
    ]
    sans_paths = [
        r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        r"C:\Windows\Fonts\arial.ttf",
    ]

    f_eyebrow = find_font(sans_paths, 20)
    f_title = find_font(serif_paths, 58)
    f_sub = find_font(kai_paths, 27)
    f_seal = find_font(serif_paths, 21)
    f_url = find_font(sans_paths, 20)
    f_tip = find_font(sans_paths, 21)

    # Header eyebrow
    draw.text((W // 2, 108), "二十四节气数字画卷 · 线上典藏", fill=accent, font=f_eyebrow, anchor="mm")

    # Main title + vermilion red seal badge
    title_text = "时序雅韵"
    draw.text((W // 2 - 22, 182), title_text, fill=ink, font=f_title, anchor="mm")
    sx0, sy0, sz = W // 2 + 118, 152, 56
    draw.rounded_rectangle([sx0, sy0, sx0 + sz, sy0 + sz], radius=6, fill=seal_red)
    draw.rounded_rectangle([sx0 + 4, sy0 + 4, sx0 + sz - 4, sy0 + sz - 4], radius=4, outline=(250, 246, 240), width=2)
    draw.text((sx0 + sz // 2, sy0 + sz // 2 + 1), "展卷", fill=(250, 246, 240), font=f_seal, anchor="mm")

    # Subtitle
    draw.text((W // 2, 248), "四时有序 · 物候成诗 · 二十四候声景", fill=ink_soft, font=f_sub, anchor="mm")

    # Divider
    draw.line([(160, 290), (W - 160, 290)], fill=(192, 204, 196), width=2)

    # Generate high error-correction crisp QR code with generous white quiet zone
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=14,
        border=4,
    )
    qr.add_data(URL)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color="#1E2B26", back_color="#FFFFFF").convert("RGB")
    qr_size = 500
    qr_img = qr_img.resize((qr_size, qr_size), Image.Resampling.NEAREST)

    # Crisp mounted frame around QR code
    qx = (W - qr_size) // 2
    qy = 342
    draw.rounded_rectangle([qx - 22, qy - 22, qx + qr_size + 22, qy + qr_size + 22], radius=12, fill=(255, 255, 255), outline=(196, 208, 200), width=2)
    card.paste(qr_img, (qx, qy))

    # Footer guidance
    draw.text((W // 2, 922), "手机扫码即刻展卷鉴赏", fill=ink, font=find_font(serif_paths, 30), anchor="mm")
    draw.text((W // 2, 968), "建议开启声音或佩戴耳机，聆听二十四节气专属声景", fill=ink_soft, font=f_tip, anchor="mm")

    draw.rounded_rectangle([136, 1018, W - 136, 1068], radius=25, fill=(235, 230, 217), outline=(196, 208, 200), width=1)
    draw.text((W // 2, 1043), URL, fill=accent, font=f_url, anchor="mm")

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    card.save(OUT_PATH, format="PNG", optimize=True)
    print(f"Saved QR card: {OUT_PATH}")

    # Verify scannability with OpenCV
    cv_img = cv2.imdecode(np.fromfile(OUT_PATH, dtype=np.uint8), cv2.IMREAD_COLOR)
    detector = cv2.QRCodeDetector()
    decoded, _, _ = detector.detectAndDecode(cv_img)
    print(f"OpenCV QR decoded: {decoded!r}")
    assert decoded == URL, f"QR mismatch! Expected {URL!r}, got {decoded!r}"
    print("QR verification PASSED!")


if __name__ == "__main__":
    main()
