# -*- coding: utf-8 -*-
"""
《时序雅韵 · 二十四节气 AI 交互数字画卷》
算法驱动的宋代青绿/水墨山水四季画卷生成引擎 (Procedural Song-Dynasty Ink-Wash Engine)

核心算法：
1. 多尺度高斯滤波分形噪声 (fBm) 合成宣纸纤维与有机纸浆肌理；
2. 分形山脊线 (Ridged fBm) + 纵向矿物颜料晕染 + 披麻皴纹理 + 谷雾衰减 (Atmospheric Perspective)；
3. 留白构图控制：左上及中左保持高明度温润宣纸留白，主景落于右侧及右下；
4. 递归变粗书法墨枝 (Calligraphic Tapered Branches) 与分层水彩晕染花瓣/荷叶/枫叶/寒梅；
5. 自动导出 1920x1080 PNG 至 assets/images/，并同步编码 1600x900 JPEG Data URI 至 js/art-data.js。
"""

import os
import json
import math
import base64
from io import BytesIO
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image, ImageDraw, ImageFilter

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(BASE_DIR, "assets", "images")
ART_DATA_PATH = os.path.join(BASE_DIR, "js", "art-data.js")
os.makedirs(IMG_DIR, exist_ok=True)

W, H = 1920, 1080


def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))


def fbm_2d(h, w, octaves=(120, 50, 20, 7), weights=(0.50, 0.27, 0.15, 0.08), seed=42):
    """Smooth 2D fractional Brownian motion via multi-scale Gaussian filtering."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    for sigma, wt in zip(octaves, weights):
        # downsample for huge speed boost on large sigmas
        scale = max(1, int(sigma / 6))
        sh, sw = max(4, h // scale), max(4, w // scale)
        noise = rng.random((sh, sw), dtype=np.float32)
        blurred = gaussian_filter(noise, sigma=max(1.0, sigma / scale))
        # upsample smoothly with PIL bilinear/bicubic
        up = np.array(
            Image.fromarray((blurred * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC),
            dtype=np.float32,
        )
        up = (up - up.min()) / (up.max() - up.min() + 1e-6)
        acc += up * wt
    acc = (acc - acc.min()) / (acc.max() - acc.min() + 1e-6)
    return acc


def fbm_1d(length, seed=1, octaves=6, roughness=0.52):
    """1D fBm curve for realistic mountain silhouettes."""
    rng = np.random.default_rng(seed)
    x = np.linspace(0, 1, length)
    y = np.zeros(length, dtype=np.float32)
    amp = 1.0
    freq = 1.6
    for _ in range(octaves):
        phase = rng.uniform(0, 2 * math.pi)
        y += amp * np.sin(2 * math.pi * freq * x + phase)
        y += amp * 0.45 * np.cos(2 * math.pi * freq * 1.73 * x + phase * 0.7)
        amp *= roughness
        freq *= 2.02
    y = (y - y.min()) / (y.max() - y.min() + 1e-6)
    return y


def make_xuan_paper(base_hex, tint_hex, seed=10):
    """Generate authentic Xuan paper substrate with subtle organic fibers and gentle edge warmth."""
    base = np.array(hex_to_rgb(base_hex), dtype=np.float32)
    tint = np.array(hex_to_rgb(tint_hex), dtype=np.float32)

    cloud = fbm_2d(H, W, octaves=(140, 55, 18), weights=(0.55, 0.30, 0.15), seed=seed)
    fine = fbm_2d(H, W, octaves=(5, 2), weights=(0.6, 0.4), seed=seed + 99)

    img = base[None, None, :] * (1.0 - 0.16 * cloud[..., None]) + tint[None, None, :] * (0.16 * cloud[..., None])
    img += (fine[..., None] - 0.5) * 9.0

    # Gentle radial vignette (slightly warmer/darker edges like aged scroll mounting)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    nx = (xx / W - 0.48) * 1.85
    ny = (yy / H - 0.48) * 1.85
    vig = np.clip((nx**2 + ny**2) * 0.065, 0.0, 0.14)
    img = img * (1.0 - vig[..., None]) + (tint * 0.92)[None, None, :] * vig[..., None]

    # Fine mulberry/hemp paper fibers
    pil_img = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")
    fiber_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fiber_layer)
    rng = np.random.default_rng(seed + 303)
    for _ in range(380):
        x0 = rng.uniform(0, W)
        y0 = rng.uniform(0, H)
        ang = rng.uniform(0, math.pi * 2)
        ln = rng.uniform(10, 48)
        x1 = x0 + math.cos(ang) * ln
        y1 = y0 + math.sin(ang) * ln
        cx = (x0 + x1) / 2 + rng.uniform(-6, 6)
        cy = (y0 + y1) / 2 + rng.uniform(-6, 6)
        c = tuple(int(v) for v in (tint * 0.72 if rng.random() < 0.6 else [255, 252, 245]))
        a = int(rng.uniform(10, 26))
        fd.line([(x0, y0), (cx, cy), (x1, y1)], fill=(*c, a), width=1)
    fiber_layer = fiber_layer.filter(ImageFilter.GaussianBlur(0.5))
    return Image.alpha_composite(pil_img, fiber_layer)


def add_mountain_layer(
    canvas,
    ridge_top_hex,
    ridge_base_hex,
    outline_hex,
    base_y_ratio,
    amp_ratio,
    left_fade_end=0.22,
    peak_bias_x=0.72,
    mist_strength=0.78,
    texture_field=None,
    seed=1,
    alpha_scale=0.92,
    snow_cap=False,
    snow_hex="#F4F6F9",
    outline_width=2,
):
    """Composite a misty Song-Dynasty mineral-pigment mountain ridge layer with valley mist fade."""
    w, h = canvas.size
    xs = np.linspace(0, 1, w, dtype=np.float32)

    # Combine asymmetric Gaussian envelope (tallest on the right, vanishing into mist on the left)
    env_main = np.exp(-((xs - peak_bias_x) / 0.36) ** 2)
    env_sec = 0.52 * np.exp(-((xs - (peak_bias_x - 0.25)) / 0.24) ** 2)
    env_far = 0.32 * np.exp(-((xs - 1.02) / 0.22) ** 2)
    envelope = np.clip(env_main + env_sec + env_far, 0.0, 1.18)

    # Smooth left-side negative space fadeout (dissolve cleanly into Xuan paper)
    left_mask = np.clip((xs - left_fade_end) / 0.34, 0.0, 1.0)
    left_mask = left_mask * left_mask * (3 - 2 * left_mask)
    left_alpha = np.power(left_mask, 1.35)

    profile = fbm_1d(w, seed=seed, octaves=6, roughness=0.50)
    # Sharpen ridges subtly for Song-Dynasty peaks
    profile = np.power(profile, 0.85) * 0.78 + 0.22

    ridge_y = h * base_y_ratio - h * amp_ratio * envelope * profile * (0.28 + 0.72 * left_mask)
    ridge_y = gaussian_filter(ridge_y, sigma=1.4)

    yy = np.arange(h, dtype=np.float32)[:, None]
    dist_below = yy - ridge_y[None, :]
    inside = dist_below >= 0

    # Vertical mineral-pigment wash + mist dissolve toward bottom
    depth = np.clip(dist_below / (h * max(0.14, amp_ratio * 1.15)), 0.0, 1.0)
    c_top = np.array(hex_to_rgb(ridge_top_hex), dtype=np.float32)
    c_base = np.array(hex_to_rgb(ridge_base_hex), dtype=np.float32)

    col = c_top[None, None, :] * (1.0 - depth[..., None]) + c_base[None, None, :] * depth[..., None]

    # Subtle 披麻皴 (hemp-fiber brushstroke texture) inside the ridge
    if texture_field is not None:
        tex_mod = 0.86 + 0.28 * texture_field
        col = col * tex_mod[..., None]

    # Soft snow-lit face near ridge crest for winter landscapes
    if snow_cap:
        snow_c = np.array(hex_to_rgb(snow_hex), dtype=np.float32)
        snow_zone = np.exp(-np.clip(dist_below, 0, None) / 28.0) * (0.55 + 0.45 * (texture_field if texture_field is not None else 0.5))
        # Favor left-facing lit slopes
        slope = np.gradient(ridge_y)
        lit = np.clip(0.55 - slope * 0.42, 0.0, 1.0)[None, :]
        snow_mix = np.clip(snow_zone * (0.52 + 0.58 * lit), 0.0, 0.90)
        col = col * (1.0 - snow_mix[..., None]) + snow_c[None, None, :] * snow_mix[..., None]

    # Alpha: strong at ridge crest, fading gently into valley mist below + dissolving cleanly left
    mist_fade = np.power(np.clip(1.0 - depth * mist_strength, 0.0, 1.0), 1.35)
    soft_edge = np.clip(dist_below / 2.6, 0.0, 1.0)
    alpha = np.where(inside, soft_edge * mist_fade * alpha_scale * left_alpha[None, :], 0.0)
    alpha = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)

    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[..., :3] = np.clip(col, 0, 255).astype(np.uint8)
    rgba[..., 3] = alpha

    layer = Image.fromarray(rgba, mode="RGBA")
    out = Image.alpha_composite(canvas, layer)

    # Delicate calligraphic ink ridge outline (勾勒)
    if outline_width > 0:
        line_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ld = ImageDraw.Draw(line_layer)
        oc = hex_to_rgb(outline_hex)
        step = 3
        for x in range(0, w - step, step):
            lm = float(left_mask[x])
            if lm < 0.10:
                continue
            a = int(lm * 135 * alpha_scale)
            ld.line([(x, float(ridge_y[x])), (x + step, float(ridge_y[x + step]))], fill=(*oc, a), width=outline_width)
        line_layer = line_layer.filter(ImageFilter.GaussianBlur(0.45))
        out = Image.alpha_composite(out, line_layer)

    return out


def add_mist_band(canvas, color_hex, y_ratio, height_ratio, left_fade=0.0, opacity=0.52, seed=7):
    """Layered floating valley mist band with soft fBm horizontal drifting."""
    w, h = canvas.size
    noise = fbm_2d(h, w, octaves=(90, 32), weights=(0.68, 0.32), seed=seed)
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    xx = np.linspace(0, 1, w, dtype=np.float32)[None, :]
    band = np.exp(-((yy - y_ratio) / height_ratio) ** 2)
    hfade = np.clip((xx - left_fade) / 0.32, 0.0, 1.0) if left_fade > 0 else 1.0
    alpha = band * (0.45 + 0.55 * noise) * hfade * opacity
    c = np.array(hex_to_rgb(color_hex), dtype=np.uint8)
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[..., :3] = c
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return Image.alpha_composite(canvas, Image.fromarray(rgba, mode="RGBA"))


def draw_tapered_branch(draw, points, w_start, w_end, color_rgb, alpha=225):
    """Draw a smooth calligraphic tapered ink branch with organic wobble."""
    n = len(points)
    for i in range(n - 1):
        t = i / max(1, n - 2)
        width = max(1, int(round(w_start * (1 - t) + w_end * t)))
        p0, p1 = points[i], points[i + 1]
        # subtle darker core & soft edge
        draw.line([p0, p1], fill=(*color_rgb, alpha), width=width)
        r = width * 0.48
        if r >= 1:
            draw.ellipse([p1[0] - r, p1[1] - r, p1[0] + r, p1[1] + r], fill=(*color_rgb, alpha))


def sample_bezier(p0, p1, p2, p3, steps=42):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1 - t
        x = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
        y = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def draw_ink_pavilion(layer, cx, cy, scale=1.0, color_rgb=(54, 62, 58), alpha=155):
    """Draw a delicate Song-Dynasty misty mountain pavilion silhouette."""
    d = ImageDraw.Draw(layer)
    s = scale
    # base stone terrace
    d.polygon([
        (cx - 28*s, cy + 16*s), (cx + 28*s, cy + 16*s),
        (cx + 34*s, cy + 28*s), (cx - 34*s, cy + 28*s)
    ], fill=(*color_rgb, int(alpha * 0.72)))
    # pillars
    for px in (-18, -6, 6, 18):
        d.line([(cx + px*s, cy - 10*s), (cx + px*s, cy + 16*s)], fill=(*color_rgb, alpha), width=max(1, int(2.2*s)))
    # railing
    d.line([(cx - 22*s, cy + 8*s), (cx + 22*s, cy + 8*s)], fill=(*color_rgb, int(alpha * 0.8)), width=max(1, int(1.6*s)))
    # lower curving eave
    d.polygon([
        (cx - 42*s, cy - 6*s), (cx - 18*s, cy - 18*s), (cx + 18*s, cy - 18*s), (cx + 42*s, cy - 6*s),
        (cx + 26*s, cy - 4*s), (cx - 26*s, cy - 4*s)
    ], fill=(*color_rgb, alpha))
    # upper roof swept upturned eaves
    d.polygon([
        (cx - 32*s, cy - 22*s), (cx - 6*s, cy - 44*s), (cx + 6*s, cy - 44*s), (cx + 32*s, cy - 22*s),
        (cx + 18*s, cy - 19*s), (cx - 18*s, cy - 19*s)
    ], fill=(*color_rgb, alpha))
    # finial tip
    d.line([(cx, cy - 52*s), (cx, cy - 42*s)], fill=(*color_rgb, alpha), width=max(1, int(2.0*s)))
    # soft mist fade under pavilion
    d.line([(cx - 36*s, cy + 28*s), (cx + 36*s, cy + 28*s)], fill=(255, 255, 255, 65), width=max(1, int(3*s)))


def draw_solitary_boat(layer, cx, cy, scale=1.0, ink_rgb=(42, 52, 64), alpha=190):
    """Draw a classic Jiangxue (江雪) solitary ink skiff with bamboo canopy and subtle water ripples."""
    d = ImageDraw.Draw(layer)
    s = scale
    # hull
    d.polygon([
        (cx - 48*s, cy), (cx + 42*s, cy - 2*s),
        (cx + 26*s, cy + 12*s), (cx - 30*s, cy + 12*s)
    ], fill=(*ink_rgb, alpha))
    # bamboo woven canopy (篷)
    d.pieslice([cx - 18*s, cy - 19*s, cx + 16*s, cy + 11*s], start=180, end=360, fill=(*ink_rgb, int(alpha * 0.88)))
    # fishing figure silhouette & rod
    d.ellipse([cx - 30*s, cy - 16*s, cx - 22*s, cy - 8*s], fill=(*ink_rgb, alpha))
    d.polygon([(cx - 32*s, cy - 11*s), (cx - 18*s, cy - 11*s), (cx - 25*s, cy - 21*s)], fill=(*ink_rgb, alpha))
    d.line([(cx - 24*s, cy - 4*s), (cx - 64*s, cy - 20*s)], fill=(*ink_rgb, int(alpha * 0.72)), width=max(1, int(1.4*s)))
    d.line([(cx - 64*s, cy - 20*s), (cx - 62*s, cy + 24*s)], fill=(*ink_rgb, int(alpha * 0.35)), width=1)
    # water ripples
    for dy, rw, ra in [(17, 56, 70), (26, 38, 45), (34, 22, 28)]:
        d.line([(cx - rw*s, cy + dy*s), (cx + rw*s*0.9, cy + dy*s)], fill=(*ink_rgb, ra), width=1)


def draw_blossom(glow_draw, petal_draw, cx, cy, r, num_petals=5, outer_rgb=(242, 184, 192), inner_rgb=(218, 120, 134), center_rgb=(176, 56, 62), rot=0.0, alpha=228):
    """Draw a delicate gongbi-style five-petal blossom (peach or plum) with soft watercolor aura."""
    # watercolor halo
    glow_draw.ellipse([cx - r*1.35, cy - r*1.35, cx + r*1.35, cy + r*1.35], fill=(*outer_rgb, 48))
    for i in range(num_petals):
        ang = rot + i * (2 * math.pi / num_petals)
        px = cx + math.cos(ang) * r * 0.62
        py = cy + math.sin(ang) * r * 0.62
        pr = r * 0.54
        # layered soft petal
        petal_draw.ellipse([px - pr, py - pr, px + pr, py + pr], fill=(*outer_rgb, alpha))
        ipr = pr * 0.68
        ipx = cx + math.cos(ang) * r * 0.42
        ipy = cy + math.sin(ang) * r * 0.42
        petal_draw.ellipse([ipx - ipr, ipy - ipr, ipx + ipr, ipy + ipr], fill=(*inner_rgb, int(alpha * 0.55)))
    # stamen center
    cr = max(1.8, r * 0.22)
    petal_draw.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=(*center_rgb, 210))
    for i in range(6):
        ang = rot + i * (math.pi / 3) + 0.2
        sx = cx + math.cos(ang) * r * 0.34
        sy = cy + math.sin(ang) * r * 0.34
        petal_draw.line([(cx, cy), (sx, sy)], fill=(*center_rgb, 150), width=1)
        petal_draw.ellipse([sx - 1.4, sy - 1.4, sx + 1.4, sy + 1.4], fill=(235, 198, 102, 220))


def generate_spring():
    print("Generating spring.png (青绿山水与春花)...")
    canvas = make_xuan_paper("#F4F1E8", "#E6DFCB", seed=11)
    tex = fbm_2d(H, W, octaves=(18, 6), weights=(0.65, 0.35), seed=101)
    tex_vert = gaussian_filter(tex, sigma=(10, 1.5))

    # Receding blue-green mineral ridges (right-weighted, generous upper-left negative space)
    canvas = add_mountain_layer(
        canvas, "#9EB9B2", "#E4E5DC", "#6E908A",
        base_y_ratio=0.66, amp_ratio=0.28, left_fade_end=0.22, peak_bias_x=0.78,
        mist_strength=0.92, texture_field=tex_vert, seed=12, alpha_scale=0.62, outline_width=1
    )
    canvas = add_mist_band(canvas, "#F4F1E8", 0.67, 0.08, left_fade=0.10, opacity=0.65, seed=13)
    canvas = add_mountain_layer(
        canvas, "#53877F", "#CBD8CE", "#2F5E56",
        base_y_ratio=0.77, amp_ratio=0.33, left_fade_end=0.26, peak_bias_x=0.66,
        mist_strength=0.88, texture_field=tex_vert, seed=19, alpha_scale=0.82, outline_width=2
    )
    canvas = add_mist_band(canvas, "#F3F0E7", 0.77, 0.075, left_fade=0.05, opacity=0.60, seed=21)
    canvas = add_mountain_layer(
        canvas, "#3B7D67", "#89A996", "#23493E",
        base_y_ratio=0.88, amp_ratio=0.28, left_fade_end=0.30, peak_bias_x=0.84,
        mist_strength=0.80, texture_field=tex_vert, seed=27, alpha_scale=0.92, outline_width=2
    )
    # Subtle warm azurite low foreground hill on far right
    canvas = add_mountain_layer(
        canvas, "#4D6D8C", "#B4C4BE", "#2F485E",
        base_y_ratio=0.96, amp_ratio=0.19, left_fade_end=0.45, peak_bias_x=0.92,
        mist_strength=0.65, texture_field=tex_vert, seed=31, alpha_scale=0.76, outline_width=1
    )

    # Graceful peach blossom branch arching from upper-right edge
    branch_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(branch_layer)
    ink_branch = (58, 49, 44)
    main_pts = sample_bezier((1960, 120), (1710, 240), (1530, 195), (1245, 360), steps=50)
    sub1 = sample_bezier(main_pts[17], (1600, 320), (1495, 390), (1380, 485), steps=36)
    sub2 = sample_bezier(main_pts[28], (1435, 165), (1345, 130), (1210, 145), steps=34)
    sub3 = sample_bezier(main_pts[11], (1700, 95), (1620, 62), (1525, 42), steps=28)
    sub4 = sample_bezier(main_pts[36], (1370, 315), (1315, 340), (1245, 360), steps=24)

    draw_tapered_branch(bd, main_pts, 22, 3, ink_branch, alpha=215)
    draw_tapered_branch(bd, sub1, 12, 2, ink_branch, alpha=200)
    draw_tapered_branch(bd, sub2, 10, 2, ink_branch, alpha=195)
    draw_tapered_branch(bd, sub3, 9, 2, ink_branch, alpha=185)
    draw_tapered_branch(bd, sub4, 6, 1.5, ink_branch, alpha=180)
    branch_layer = branch_layer.filter(ImageFilter.GaussianBlur(0.5))
    canvas = Image.alpha_composite(canvas, branch_layer)

    # Delicate pale-pink peach blossoms & tender green buds along twigs
    glow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    petal_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    pd = ImageDraw.Draw(petal_layer)
    rng = np.random.default_rng(108)

    blossom_spots = [
        (1840, 175, 26), (1765, 206, 22), (1665, 225, 29), (1570, 228, 25),
        (1475, 258, 22), (1370, 305, 24), (1285, 344, 18), (1245, 362, 15),
        (1612, 306, 24), (1548, 360, 21), (1465, 420, 22), (1395, 472, 16),
        (1470, 188, 24), (1380, 148, 26), (1292, 136, 20), (1218, 145, 16),
        (1718, 118, 22), (1642, 74, 19), (1560, 52, 16),
        (1715, 265, 15), (1515, 298, 17), (1338, 245, 14),
    ]
    for (bx, by, br) in blossom_spots:
        jx = bx + rng.uniform(-8, 8)
        jy = by + rng.uniform(-8, 8)
        jr = br * rng.uniform(0.92, 1.12)
        rot = rng.uniform(0, 2 * math.pi)
        outer = (247, 214, 218) if rng.random() < 0.45 else (238, 176, 184)
        inner = (214, 118, 132)
        draw_blossom(gd, pd, jx, jy, jr, num_petals=5, outer_rgb=outer, inner_rgb=inner, center_rgb=(172, 54, 62), rot=rot, alpha=232)

    # Tiny tender willow-green spring leaves peeking near blossoms
    for (bx, by, br) in blossom_spots[::2]:
        ang = rng.uniform(-1.2, 1.2)
        lx = bx + math.cos(ang) * br * 1.1
        ly = by + math.sin(ang) * br * 0.9
        pd.ellipse([lx - 9, ly - 4, lx + 9, ly + 4], fill=(108, 154, 108, 165))

    # A few floating petals gently drifting into center-right mist
    for _ in range(14):
        px = rng.uniform(980, 1860)
        py = rng.uniform(220, 760)
        pr = rng.uniform(5, 9)
        pd.ellipse([px - pr, py - pr * 0.55, px + pr, py + pr * 0.55], fill=(241, 188, 196, int(rng.uniform(110, 185))))

    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(10))
    canvas = Image.alpha_composite(canvas, glow_layer)
    canvas = Image.alpha_composite(canvas, petal_layer)

    out_path = os.path.join(IMG_DIR, "spring.png")
    canvas.convert("RGB").save(out_path, optimize=True)
    return out_path


def generate_summer():
    print("Generating summer.png (荷风翠影)...")
    canvas = make_xuan_paper("#F2F4EE", "#DCE5DA", seed=22)
    tex = fbm_2d(H, W, octaves=(20, 7), weights=(0.65, 0.35), seed=202)

    # Distant soft turquoise horizon ridges & misty lakeside pavilion on far right
    canvas = add_mountain_layer(
        canvas, "#A2C2BD", "#E4ECE6", "#6D9690",
        base_y_ratio=0.58, amp_ratio=0.18, left_fade_end=0.32, peak_bias_x=0.80,
        mist_strength=0.95, texture_field=tex, seed=42, alpha_scale=0.50, outline_width=1
    )
    pav_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_ink_pavilion(pav_layer, 1665, 515, scale=1.25, color_rgb=(66, 98, 94), alpha=125)
    pav_layer = pav_layer.filter(ImageFilter.GaussianBlur(0.8))
    canvas = Image.alpha_composite(canvas, pav_layer)
    canvas = add_mist_band(canvas, "#F0F4EE", 0.57, 0.09, left_fade=0.05, opacity=0.72, seed=43)

    # Soft celadon-turquoise pond water reflection wash along lower third
    w, h = canvas.size
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    xx = np.linspace(0, 1, w, dtype=np.float32)[None, :]
    water_grad = np.clip((yy - 0.55) / 0.45, 0.0, 1.0)
    water_alpha = water_grad * (0.20 + 0.80 * np.clip((xx - 0.14) / 0.52, 0.0, 1.0)) * (0.72 + 0.28 * tex) * 0.52
    water_rgba = np.zeros((h, w, 4), dtype=np.uint8)
    c_top = np.array(hex_to_rgb("#9EC4BE"), dtype=np.float32)
    c_bot = np.array(hex_to_rgb("#3C7A75"), dtype=np.float32)
    wc = c_top[None, None, :] * (1 - water_grad[..., None]) + c_bot[None, None, :] * water_grad[..., None]
    water_rgba[..., :3] = np.clip(wc, 0, 255).astype(np.uint8)
    water_rgba[..., 3] = np.clip(water_alpha * 255, 0, 255).astype(np.uint8)
    canvas = Image.alpha_composite(canvas, Image.fromarray(water_rgba, mode="RGBA"))

    # Subtle horizontal pond ripples
    ripple_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ripple_layer)
    rng = np.random.default_rng(208)
    for _ in range(95):
        rx = rng.uniform(520, 1880)
        ry = rng.uniform(660, 1060)
        rl = rng.uniform(45, 190)
        rd.line([(rx - rl/2, ry), (rx + rl/2, ry)], fill=(238, 246, 240, int(rng.uniform(22, 62))), width=1)
    canvas = Image.alpha_composite(canvas, ripple_layer)

    # Lotus stems, painterly emerald lotus leaves, and delicate pale-crimson blossoms
    stem_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(stem_layer)
    leaf_glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    lgd = ImageDraw.Draw(leaf_glow)
    leaf_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(leaf_layer)

    def draw_lotus_leaf(cx, cy, rx, ry, col_dark, col_light, rot_deg=0, alpha=215):
        # Soft watercolor shadow underneath on pond
        lgd.ellipse([cx - rx*1.08, cy - ry*0.95 + 10, cx + rx*1.08, cy + ry*1.12 + 10], fill=(42, 86, 78, 52))
        tmp = Image.new("RGBA", (int(rx*2.5), int(ry*2.5)), (0, 0, 0, 0))
        td = ImageDraw.Draw(tmp)
        tcx, tcy = rx * 1.25, ry * 1.25
        # Wavy lotus leaf rim polygon
        pts = []
        steps = 44
        for i in range(steps):
            a = 2 * math.pi * i / steps
            wobble = 1.0 + 0.05 * math.sin(a * 9) + 0.03 * math.cos(a * 5)
            # notch on one side
            if 1.15 < a < 1.38:
                wobble *= 0.80
            pts.append((tcx + math.cos(a) * rx * wobble, tcy + math.sin(a) * ry * wobble))
        td.polygon(pts, fill=(*col_dark, alpha), outline=(42, 74, 62, int(alpha * 0.72)))
        # Inner lighter mineral highlight
        in_pts = [(tcx + (px - tcx) * 0.72, tcy + (py - tcy) * 0.72) for px, py in pts]
        td.polygon(in_pts, fill=(*col_light, int(alpha * 0.42)))
        # Delicate radial ink veins
        for i in range(14):
            a = 2 * math.pi * i / 14
            vx = tcx + math.cos(a) * rx * 0.86
            vy = tcy + math.sin(a) * ry * 0.86
            td.line([(tcx, tcy), (vx, vy)], fill=(214, 232, 206, 95), width=1)
        td.ellipse([tcx - 5, tcy - 5, tcx + 5, tcy + 5], fill=(64, 96, 66, 180))
        tmp = tmp.rotate(rot_deg, resample=Image.BICUBIC, expand=True)
        leaf_layer.alpha_composite(tmp, (int(cx - tmp.width/2), int(cy - tmp.height/2)))

    # Stems behind foreground leaves
    stems = [
        ((1515, 1085), (1490, 900), (1450, 770), (1420, 680)),
        ((1645, 1090), (1665, 920), (1690, 780), (1715, 650)),
        ((1265, 1090), (1245, 960), (1235, 860), (1215, 795)),
        ((1795, 1090), (1815, 945), (1835, 825), (1810, 735)),
        ((1115, 1095), (1105, 995), (1095, 920), (1075, 875)),
    ]
    for st in stems:
        pts = sample_bezier(*st, steps=32)
        draw_tapered_branch(sd, pts, 9, 4, (58, 92, 72), alpha=210)
    canvas = Image.alpha_composite(canvas, stem_layer)

    # Back-to-front layered emerald & celadon lotus leaves along bottom-right
    leaves = [
        (1060, 975, 125, 42, (62, 118, 102), (122, 168, 144), -6, 165),
        (1345, 945, 155, 52, (48, 108, 92), (108, 158, 132), 4, 188),
        (1690, 920, 175, 62, (42, 98, 84), (96, 148, 122), -5, 198),
        (1530, 845, 140, 48, (56, 122, 100), (126, 176, 148), 7, 205),
        (1220, 1020, 180, 58, (36, 88, 76), (88, 142, 116), 2, 224),
        (1560, 1015, 220, 68, (32, 82, 70), (86, 138, 112), -3, 232),
        (1840, 995, 185, 64, (34, 84, 72), (92, 144, 118), 5, 226),
        (890, 1045, 118, 34, (74, 126, 110), (138, 178, 156), 2, 142),
    ]
    for lf in leaves:
        draw_lotus_leaf(*lf)
    leaf_glow = leaf_glow.filter(ImageFilter.GaussianBlur(14))
    canvas = Image.alpha_composite(canvas, leaf_glow)
    canvas = Image.alpha_composite(canvas, leaf_layer)

    # Graceful gongbi lotus blossoms (pale silk pink tipped with soft rose)
    blos_glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    blos_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bgd = ImageDraw.Draw(blos_glow)
    bd = ImageDraw.Draw(blos_layer)

    def draw_lotus_flower(cx, cy, size, tilt=0.0):
        # Soft diffuse blush halo
        bgd.ellipse([cx - size*1.1, cy - size*0.9, cx + size*1.1, cy + size*0.9], fill=(238, 178, 188, 36))
        # Curved bezier lotus petals (back layer then front layer)
        def draw_petal(ang_deg, ln, pw, base_rgb, tip_rgb, alpha=230):
            ang = math.radians(ang_deg)
            ux, uy = math.cos(ang), math.sin(ang)
            nx, ny = -uy, ux
            bx, by = cx, cy + size * 0.14
            tx, ty = cx + ux * ln, cy + uy * ln
            left_pts = sample_bezier(
                (bx, by),
                (bx + ux * ln * 0.32 + nx * pw, by + uy * ln * 0.32 + ny * pw),
                (bx + ux * ln * 0.72 + nx * pw * 0.65, by + uy * ln * 0.72 + ny * pw * 0.65),
                (tx, ty),
                steps=14,
            )
            right_pts = sample_bezier(
                (tx, ty),
                (bx + ux * ln * 0.72 - nx * pw * 0.65, by + uy * ln * 0.72 - ny * pw * 0.65),
                (bx + ux * ln * 0.32 - nx * pw, by + uy * ln * 0.32 - ny * pw),
                (bx, by),
                steps=14,
            )
            poly = left_pts + right_pts
            bd.polygon(poly, fill=(*base_rgb, alpha), outline=(196, 108, 122, 115))
            # Soft rosy upper-petal wash
            tip_poly = left_pts[7:] + right_pts[:7]
            bd.polygon(tip_poly, fill=(*tip_rgb, 118))

        for offset in (-54, 54, -34, 34, -14, 14):
            draw_petal(-90 + offset + tilt, size * (0.98 - abs(offset) * 0.0025), size * 0.28, (248, 224, 227), (218, 116, 132), alpha=224)
        # Warm golden seedpod glimpsed subtly
        bd.ellipse([cx - size*0.17, cy - size*0.02, cx + size*0.17, cy + size*0.18], fill=(230, 194, 92, 215))
        # Front embracing petals
        for offset in (-26, 26, 0):
            draw_petal(-90 + offset + tilt, size * (0.86 if offset else 0.90), size * 0.27, (252, 238, 239), (222, 124, 138), alpha=232)

    draw_lotus_flower(1420, 682, 72, tilt=-6)
    draw_lotus_flower(1715, 646, 86, tilt=5)
    draw_lotus_flower(1215, 795, 58, tilt=-4)
    draw_lotus_flower(1812, 738, 46, tilt=9)  # half-open bud vibe
    draw_lotus_flower(1075, 875, 42, tilt=-8)

    blos_glow = blos_glow.filter(ImageFilter.GaussianBlur(14))
    canvas = Image.alpha_composite(canvas, blos_glow)
    canvas = Image.alpha_composite(canvas, blos_layer)

    out_path = os.path.join(IMG_DIR, "summer.png")
    canvas.convert("RGB").save(out_path, optimize=True)
    return out_path


def generate_autumn():
    print("Generating autumn.png (金桂丹枫)...")
    canvas = make_xuan_paper("#F6EFE2", "#E6D3B5", seed=33)
    tex = fbm_2d(H, W, octaves=(18, 6), weights=(0.65, 0.35), seed=303)
    tex_vert = gaussian_filter(tex, sigma=(9, 1.8))

    # Warm ochre, umber, and smoky ink ridges
    canvas = add_mountain_layer(
        canvas, "#C49A74", "#EDE0CB", "#8A6244",
        base_y_ratio=0.64, amp_ratio=0.29, left_fade_end=0.20, peak_bias_x=0.77,
        mist_strength=0.92, texture_field=tex_vert, seed=51, alpha_scale=0.64, outline_width=1
    )
    canvas = add_mist_band(canvas, "#F6EFE2", 0.65, 0.08, left_fade=0.08, opacity=0.66, seed=52)
    canvas = add_mountain_layer(
        canvas, "#9E5B3B", "#DEC3A2", "#5C3524",
        base_y_ratio=0.76, amp_ratio=0.33, left_fade_end=0.26, peak_bias_x=0.64,
        mist_strength=0.86, texture_field=tex_vert, seed=59, alpha_scale=0.84, outline_width=2
    )
    # Classic wooden pavilion anchored softly on the right autumn ridge slope
    pav_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_ink_pavilion(pav_layer, 1345, 650, scale=1.18, color_rgb=(76, 48, 36), alpha=185)
    pav_layer = pav_layer.filter(ImageFilter.GaussianBlur(0.5))
    canvas = Image.alpha_composite(canvas, pav_layer)

    canvas = add_mist_band(canvas, "#F5EBDC", 0.77, 0.075, left_fade=0.05, opacity=0.62, seed=61)
    canvas = add_mountain_layer(
        canvas, "#6F4332", "#C99F78", "#3F261C",
        base_y_ratio=0.90, amp_ratio=0.27, left_fade_end=0.30, peak_bias_x=0.85,
        mist_strength=0.78, texture_field=tex_vert, seed=67, alpha_scale=0.90, outline_width=2
    )

    # Expressive maple branch curving in from right margin
    branch_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(branch_layer)
    ink_branch = (62, 42, 32)
    m_main = sample_bezier((1960, 185), (1740, 290), (1540, 240), (1260, 390), steps=50)
    m_s1 = sample_bezier(m_main[18], (1590, 365), (1490, 445), (1385, 520), steps=36)
    m_s2 = sample_bezier(m_main[29], (1420, 195), (1330, 155), (1205, 165), steps=34)
    m_s3 = sample_bezier(m_main[10], (1715, 130), (1630, 88), (1525, 62), steps=28)

    draw_tapered_branch(bd, m_main, 24, 3, ink_branch, alpha=220)
    draw_tapered_branch(bd, m_s1, 13, 2, ink_branch, alpha=205)
    draw_tapered_branch(bd, m_s2, 11, 2, ink_branch, alpha=198)
    draw_tapered_branch(bd, m_s3, 10, 2, ink_branch, alpha=190)
    branch_layer = branch_layer.filter(ImageFilter.GaussianBlur(0.5))
    canvas = Image.alpha_composite(canvas, branch_layer)

    # Layered cinnabar/vermilion/amber maple leaves + golden osmanthus accents
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    leaves = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    ld = ImageDraw.Draw(leaves)
    rng = np.random.default_rng(308)

    def draw_maple(cx, cy, s, rgb, rot=0.0, alpha=220):
        gd.ellipse([cx - s*1.3, cy - s*1.3, cx + s*1.3, cy + s*1.3], fill=(*rgb, 42))
        shape = [
            (0, -1.0), (0.24, -0.36), (0.88, -0.52), (0.42, 0.06),
            (0.66, 0.56), (0.10, 0.36), (0, 0.90), (-0.10, 0.36),
            (-0.66, 0.56), (-0.42, 0.06), (-0.88, -0.52), (-0.24, -0.36),
        ]
        cos_r, sin_r = math.cos(rot), math.sin(rot)
        pts = [(cx + (x*cos_r - y*sin_r)*s, cy + (x*sin_r + y*cos_r)*s) for x, y in shape]
        ld.polygon(pts, fill=(*rgb, alpha))

    maple_spots = [
        (1855, 225, 42), (1770, 260, 38), (1680, 265, 45), (1590, 275, 40),
        (1495, 292, 34), (1395, 340, 36), (1295, 375, 28), (1625, 345, 38),
        (1545, 405, 35), (1465, 462, 32), (1395, 505, 26), (1470, 225, 38),
        (1385, 185, 40), (1295, 165, 32), (1220, 175, 24), (1735, 148, 36),
        (1652, 102, 34), (1565, 72, 26), (1760, 310, 30), (1645, 215, 32),
        (1815, 165, 30), (1495, 352, 28),
    ]
    maple_cols = [(168, 52, 36), (194, 78, 38), (206, 108, 42), (148, 44, 34), (218, 152, 54)]
    for (mx, my, ms) in maple_spots:
        for _ in range(2):
            jx = mx + rng.uniform(-22, 22)
            jy = my + rng.uniform(-18, 18)
            js = ms * rng.uniform(0.65, 1.15)
            col = maple_cols[int(rng.integers(0, len(maple_cols)))]
            draw_maple(jx, jy, js, col, rot=rng.uniform(0, 6.28), alpha=int(rng.uniform(185, 232)))

    # Delicate golden osmanthus clusters & drifting autumn specks
    for (mx, my, ms) in maple_spots[::2]:
        for _ in range(5):
            ox = mx + rng.uniform(-42, 42)
            oy = my + rng.uniform(-34, 34)
            r = rng.uniform(2.8, 5.2)
            ld.ellipse([ox - r, oy - r, ox + r, oy + r], fill=(224, 176, 62, int(rng.uniform(150, 220))))
    for _ in range(18):
        ox = rng.uniform(960, 1880)
        oy = rng.uniform(240, 820)
        draw_maple(ox, oy, rng.uniform(8, 15), maple_cols[int(rng.integers(0, 4))], rot=rng.uniform(0, 6.28), alpha=150)

    glow = glow.filter(ImageFilter.GaussianBlur(12))
    canvas = Image.alpha_composite(canvas, glow)
    canvas = Image.alpha_composite(canvas, leaves)

    out_path = os.path.join(IMG_DIR, "autumn.png")
    canvas.convert("RGB").save(out_path, optimize=True)
    return out_path


def generate_winter():
    print("Generating winter.png (寒梅映雪)...")
    canvas = make_xuan_paper("#F1F3F5", "#D6DDE6", seed=44)
    tex = fbm_2d(H, W, octaves=(18, 6), weights=(0.65, 0.35), seed=404)
    tex_vert = gaussian_filter(tex, sigma=(10, 1.6))

    # Cool silver-slate snow-capped ink peaks (classic Song Jiangxue)
    canvas = add_mountain_layer(
        canvas, "#7E8E9E", "#E6ECF1", "#4A5B6B",
        base_y_ratio=0.63, amp_ratio=0.28, left_fade_end=0.22, peak_bias_x=0.78,
        mist_strength=0.92, texture_field=tex_vert, seed=71, alpha_scale=0.66,
        snow_cap=True, snow_hex="#F5F7FA", outline_width=1
    )
    canvas = add_mist_band(canvas, "#F1F3F5", 0.65, 0.085, left_fade=0.06, opacity=0.70, seed=73)
    canvas = add_mountain_layer(
        canvas, "#47596B", "#CFD8E1", "#283542",
        base_y_ratio=0.77, amp_ratio=0.33, left_fade_end=0.28, peak_bias_x=0.66,
        mist_strength=0.88, texture_field=tex_vert, seed=79, alpha_scale=0.84,
        snow_cap=True, snow_hex="#F7F9FB", outline_width=2
    )
    canvas = add_mist_band(canvas, "#EEF1F4", 0.78, 0.08, left_fade=0.04, opacity=0.68, seed=83)
    canvas = add_mountain_layer(
        canvas, "#314252", "#AEBCC9", "#1E2832",
        base_y_ratio=0.92, amp_ratio=0.24, left_fade_end=0.34, peak_bias_x=0.88,
        mist_strength=0.76, texture_field=tex_vert, seed=89, alpha_scale=0.88,
        snow_cap=True, snow_hex="#F4F6F9", outline_width=2
    )

    # Classic solitary ink skiff (孤舟蓑笠翁) floating serenely on misty foreground river water
    canvas = add_mist_band(canvas, "#F1F3F5", 0.90, 0.08, left_fade=0.0, opacity=0.72, seed=85)
    boat_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_solitary_boat(boat_layer, 1185, 922, scale=1.22, ink_rgb=(42, 54, 68), alpha=190)
    canvas = Image.alpha_composite(canvas, boat_layer)

    # Expressive gnarled dark-ink winter plum branch with light snow caps
    branch_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    snow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(branch_layer)
    sd = ImageDraw.Draw(snow_layer)
    ink_plum = (40, 38, 42)
    p_main = sample_bezier((1960, 145), (1730, 290), (1560, 185), (1250, 355), steps=52)
    p_s1 = sample_bezier(p_main[18], (1605, 345), (1515, 420), (1410, 495), steps=36)
    p_s2 = sample_bezier(p_main[29], (1445, 160), (1345, 130), (1215, 148), steps=34)
    p_s3 = sample_bezier(p_main[11], (1705, 102), (1625, 65), (1520, 50), steps=28)

    for pts, ws, we in [(p_main, 23, 3), (p_s1, 12, 2), (p_s2, 10, 2), (p_s3, 9, 2)]:
        draw_tapered_branch(bd, pts, ws, we, ink_plum, alpha=225)
        # Soft snow caps hugging upper edge of the branches
        for i in range(0, len(pts) - 2, 2):
            if math.sin(i * 0.45) > -0.15:
                x0, y0 = pts[i]
                x1, y1 = pts[i + 1]
                t = i / max(1, len(pts) - 2)
                off = max(2.0, (ws * (1 - t) + we * t) * 0.42)
                sd.line([(x0, y0 - off), (x1, y1 - off)], fill=(248, 250, 253, 205), width=max(2, int(off * 0.95)))

    branch_layer = branch_layer.filter(ImageFilter.GaussianBlur(0.45))
    snow_layer = snow_layer.filter(ImageFilter.GaussianBlur(1.2))
    canvas = Image.alpha_composite(canvas, branch_layer)
    canvas = Image.alpha_composite(canvas, snow_layer)

    # Sparse deep-vermilion five-petal winter plum blossoms
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    petals = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    pd = ImageDraw.Draw(petals)
    rng = np.random.default_rng(409)

    plum_spots = [
        (1820, 195, 22), (1710, 240, 26), (1600, 225, 21), (1495, 248, 24),
        (1375, 298, 22), (1275, 342, 18), (1625, 322, 20), (1535, 398, 21),
        (1432, 476, 17), (1450, 178, 23), (1348, 140, 21), (1245, 146, 16),
        (1718, 118, 19), (1625, 72, 17), (1538, 52, 14),
    ]
    for (bx, by, br) in plum_spots:
        jx = bx + rng.uniform(-7, 7)
        jy = by + rng.uniform(-7, 7)
        rot = rng.uniform(0, 6.28)
        outer = (168, 46, 48) if rng.random() < 0.65 else (196, 68, 70)
        inner = (132, 28, 32)
        draw_blossom(gd, pd, jx, jy, br, num_petals=5, outer_rgb=outer, inner_rgb=inner, center_rgb=(218, 178, 92), rot=rot, alpha=232)

    # Subtle ambient falling snow dots baked lightly into distant sky
    for _ in range(110):
        sx = rng.uniform(220, 1890)
        sy = rng.uniform(30, 860)
        sr = rng.uniform(1.2, 3.6)
        pd.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(255, 255, 255, int(rng.uniform(75, 165))))

    glow = glow.filter(ImageFilter.GaussianBlur(10))
    canvas = Image.alpha_composite(canvas, glow)
    canvas = Image.alpha_composite(canvas, petals)

    out_path = os.path.join(IMG_DIR, "winter.png")
    canvas.convert("RGB").save(out_path, optimize=True)
    return out_path


def build_art_data_js(paths):
    """Encode 1600x900 quality-86 JPEG data URIs into js/art-data.js for zero-CORS offline use."""
    data = {}
    for season, path in paths.items():
        with Image.open(path) as im:
            im_resized = im.convert("RGB").resize((1600, 900), Image.Resampling.LANCZOS)
            buf = BytesIO()
            im_resized.save(buf, format="JPEG", quality=86, optimize=True)
            b64 = base64.b64encode(buf.getvalue()).decode("ascii")
            data[season] = f"data:image/jpeg;base64,{b64}"
            print(f"Encoded {season}: {len(b64)//1024} KB base64")

    js_content = (
        "/**\n"
        " * 内嵌四季算法宋画 Base64 资源（由 scripts/generate_scroll_art.py 自动生成）\n"
        " * 确保在 file:// 协议双击打开 index.html 时同样支持无跨域 Canvas 高清画笺导出\n"
        " */\n"
        f"window.SEASON_ART_DATA = {json.dumps(data, ensure_ascii=False)};\n"
    )
    with open(ART_DATA_PATH, "w", encoding="utf-8") as f:
        f.write(js_content)
    print(f"Wrote {ART_DATA_PATH} ({os.path.getsize(ART_DATA_PATH)//1024} KB)")


def main():
    paths = {
        "spring": generate_spring(),
        "summer": generate_summer(),
        "autumn": generate_autumn(),
        "winter": generate_winter(),
    }
    build_art_data_js(paths)
    print("All 4 seasonal artworks generated successfully!")


if __name__ == "__main__":
    main()
