#!/usr/bin/env python3
"""
Fast GUI-free CLI to fetch official specs and 1200px front-view canister PNGs
directly from mannol.de/ru into src/.

Usage:
    python scripts/fetch_mannol.py MN8219 4 20
    python scripts/fetch_mannol.py 8100 085
    python scripts/fetch_mannol.py 8216 1 4 --dry-run
"""

import argparse
import html as html_lib
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE_URL = "https://www.mannol.de"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(PROJECT_ROOT, "src")


def http_get(url: str, timeout: int = 15) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def strip_tags(text: str) -> str:
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = html_lib.unescape(text)
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


CATEGORY_URLS = [
    "/ru/produkty/transmissionnye-masla-i-zhidkosti",
    "/ru/produkty/motornye-masla-dlya-legkovykh-avtomobilei",
    "/ru/produkty/motornye-masla-dlya-gruzovogo-i-avtobusnogo-parka",
    "/ru/produkty/masla-dlya-selskokhozyaistvennoi-i-stroitelnoi-tekhniki",
    "/ru/produkty/masla-dlya-mototekhniki-i-navesnykh-motorov",
    "/ru/produkty/sudovye-masla",
    "/ru/produkty/industrialnye-masla",
    "/ru/produkty/avtomobilnye-tekhnicheskie-zhidkosti",
]


def find_product_url(code_num: str) -> tuple[str, str]:
    # Prioritize likely category by code prefix for instant 1-request lookup
    ordered = list(CATEGORY_URLS)
    if code_num.startswith("7"):
        ordered[0], ordered[1] = ordered[1], ordered[0]
    elif code_num.startswith("2"):
        ordered.insert(0, ordered.pop(3))

    for cat in ordered:
        try:
            body = http_get(BASE_URL + cat).decode("utf-8", "ignore")
        except Exception:
            continue
        # Find product card containing MN<code> or ><code><
        m = re.search(
            rf'<a[^>]+href="([^"]+)"[^>]*>(?:(?!</a>).)*?(?:MN{re.escape(code_num)}[\b_\-]|>{re.escape(code_num)}<)',
            body,
            re.S | re.I,
        )
        if m:
            href = m.group(1)
            prod_url = href if href.startswith("http") else BASE_URL + href
            page = http_get(prod_url).decode("utf-8", "ignore")
            return prod_url, page

    raise RuntimeError(
        f"Product {code_num} not found on mannol.de/ru (check VPN or product code)."
    )


def parse_product_page(page_html: str, code_num: str) -> dict:
    title_m = re.search(r"<h1[^>]*>(.*?)</h1>", page_html, re.S | re.I)
    title = strip_tags(title_m.group(1)) if title_m else f"MANNOL {code_num}"

    # Extract color if mentioned in Russian text
    plain = strip_tags(page_html)
    color_m = re.search(r"Цвет[:\s]+([А-Яа-яЁё\-]+)", plain)
    color = color_m.group(1).strip() if color_m else None

    # Extract specifications / approvals / recommendations blocks
    specs = []
    for m in re.finditer(
        r"(Specifications|Approval|Recommendation|Спецификации|Допуски|Рекомендации)\s*</[^>]+>\s*(.*?)</(?:ul|div|td|section)",
        page_html,
        re.S | re.I,
    ):
        section = m.group(1)
        items = [strip_tags(li) for li in re.findall(r"<li[^>]*>(.*?)</li>", m.group(2), re.S | re.I)]
        items = [it for it in items if it]
        if items:
            specs.append((section, items))

    # Extract gallery PNGs for this product
    raw_imgs = re.findall(
        r'(/file/repository/products/gallery/pictures_png_[^"\']+\.png)',
        page_html,
        re.I,
    )
    imgs = list(dict.fromkeys(raw_imgs))
    return {
        "title": title,
        "color": color,
        "specs": specs,
        "images": imgs,
    }


def normalize_vol(v: str) -> str:
    v = v.strip().upper().replace("L", "").replace("ML", "").replace("Л", "").replace("МЛ", "")
    return v


def match_volume_image(images: list, code_num: str, vol: str) -> str | None:
    vol_clean = normalize_vol(vol)
    # Prefer front_1200.png without XG or back
    patterns = [
        rf"MN{re.escape(code_num)}-{re.escape(vol_clean)}_[^/]*front[^/]*\.png$",
        rf"MN{re.escape(code_num)}-{re.escape(vol_clean)}[^/]*\.png$",
    ]
    for pat in patterns:
        for img in images:
            name = os.path.basename(img)
            if re.search(r"(_back_|_B\.|XG)", name, re.I):
                continue
            if re.search(pat, name, re.I):
                return img
    return None


def main():
    parser = argparse.ArgumentParser(description="Fetch MANNOL specs and 1200px PNGs from mannol.de/ru")
    parser.add_argument("sku", help="Product code, e.g. MN8219 or 8219")
    parser.add_argument("volumes", nargs="*", help="Volumes to download, e.g. 1 4 20 085")
    parser.add_argument("--dry-run", action="store_true", help="Print specs and matched URLs without downloading")
    args = parser.parse_args()

    code_num = re.sub(r"^MN", "", args.sku.strip().upper())
    url, page_html = find_product_url(code_num)
    info = parse_product_page(page_html, code_num)

    print(f"URL:   {url}")
    print(f"Title: {info['title']}")
    print(f"Color: {info['color'] or 'Not stated'}")
    if info["specs"]:
        for sec, items in info["specs"]:
            print(f"{sec}: {', '.join(items[:10])}{' ...' if len(items) > 10 else ''}")

    front_imgs = [i for i in info["images"] if "front" in i.lower() and "xg" not in i.lower()]
    print(f"Available front PNGs ({len(front_imgs)}):")
    for img in front_imgs:
        print(f"  - {os.path.basename(img)}")

    if not args.volumes:
        return

    os.makedirs(SRC_DIR, exist_ok=True)
    for vol in args.volumes:
        vol_clean = normalize_vol(vol)
        img_path = match_volume_image(info["images"], code_num, vol_clean)
        if not img_path:
            print(f"[MISS] Volume {vol}: no matching front PNG found on mannol.de/ru")
            continue
        full_url = BASE_URL + img_path
        out_name = f"MN{code_num}_{vol_clean}_F.png"
        out_path = os.path.join(SRC_DIR, out_name)
        if args.dry_run:
            print(f"[DRY] {out_name} <- {full_url}")
        else:
            data = http_get(full_url, timeout=30)
            with open(out_path, "wb") as f:
                f.write(data)
            print(f"[OK]  {out_name} ({len(data):,} bytes) -> src/{out_name}")


if __name__ == "__main__":
    main()
