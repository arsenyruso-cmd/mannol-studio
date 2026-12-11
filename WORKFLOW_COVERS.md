# Marketplace Product Covers Production Workflow

A repeatable, high-consistency workflow for designing **Ozon / marketplace product covers (cards & infographics)** with strict AI quota discipline, 100% editable Photoshop `.jsx` templates, and fast batch scaling across SKUs.

---

## 1. Project Folder Structure
- `refs/` — source assets: real high-res product photos (`.970.jpg` / studio cutouts), brand logos (`refs/brands/` as `SVG`/`PNG`), icons (`refs/icons/`), and competitor/style references.
- `output/` — clean AI-generated backgrounds/scenes **without text, badges, or gradients** (named with brand/line postfix, e.g., `bg_ravenol_5w30.jpg`).
- `psd/` — working `.psd` master templates, Photoshop `.jsx` builder scripts, `export_layout_info.jsx`, and exported `*_layout.json` layout specs.
- `final/` — exported final covers (JPG/PNG, optimized for marketplace size & weight limits) ready for upload.

---

## 2. Ozon Product Cover Specs & Safe Zones
*(Always verify latest category requirements via `mp-docs` before starting a new niche.)*
- **Standard Aspect Ratio**: `3:4` vertical (`900 × 1200 px` or `1200 × 1600 px` Retina) — or `1:1` (`1000 × 1000 px`) for categories that require square.
- **Format**: `JPG` or `PNG`, high quality, clean edges.
- **UI Safe Zones (keep text & key badges clear of these)**:
  - **Top-right corner**: Ozon favorites heart icon (`♡`).
  - **Bottom-left corner**: Ozon discount / promo / "Распродажа" badges.
  - **Bottom edge**: Pagination dots & Ozon card overlay tags.

---

## 3. AI Generation Rules (Zero Wasted Quota + Real Product Accuracy)
1. **Strictly 1 generation per step** — always instruct `image-generator`: `STRICTLY 1 GENERATION ONLY — NO retries, NO v2/v3`. Stop and review after every single image.
2. **Keep SKU typography editable, use AI freely for visuals & graphic elements** — keep repeatable Russian/SKU text (`5W-30`, `4L`, OEM approvals, titles) as live editable text layers in Photoshop so you can swap them across SKUs in seconds. For rich visual assets — **backgrounds, lighting gradients, custom badges, icons, emblems, and effects on transparent backgrounds** — feel free to generate them with AI (e.g., Nano Banana 3 transparent PNGs) and place them as Smart Objects.
3. **Real packaging = real photos** — never invent real product canisters, bottles, or filter boxes from text alone. Either composite the real high-res studio product photo as a Smart Object in Photoshop, or pass real high-res reference images (`.970.jpg`+) via `ImagePaths` (max 3 files; stitch into 1 ref sheet if more).
4. **Style Anchor for SKU Series** — lock 1 approved master background/scene first, then pass it as a style reference when generating matching backgrounds for other viscosities or product lines so lighting, color temperature, and contrast stay 100% unified across the catalog.
5. **Visual variety without clutter** — keep the cover instantly readable at mobile search-grid thumbnail size (large bold viscosity/key spec, crisp product silhouette, max 2–3 high-contrast benefit badges).

---

## 4. Photoshop `.jsx` Assembly & Bidirectional Sync
- **Run in Photoshop (EN):** **File → Scripts → Browse...** → select the `.jsx` script from `psd/`.
- **Layer Standards**:
  - **Backgrounds, product cutouts, logos (`SVG`/`PNG`), icons** → placed as **Smart Objects** (freely scalable & movable).
  - **Gradients / vignettes** → **Solid Fill Layer + Layer Mask** (white → black) for 100% reliable transparency.
  - **Badges, pills, spec cards, accent bars** → either **AI-generated transparent PNG graphics** (placed as Smart Objects) or **true Vector Shape Layers** (`contentLayer` + `Rctn` + `Rds`) when drawn by `.jsx` — never use raster `selection.smooth()`.
  - **Typography** → live editable text layers (`Montserrat-Bold` / `Montserrat-Regular`, etc.).
- **Syncing Manual Tweaks (`psd/export_layout_info.jsx` + `final/` audit)**:
  1. **Always visually inspect `final/` images first** before writing any derivative or batch `.jsx` scripts so manual copy, color, and layout tweaks are never overwritten.
  2. After polishing 1 master `.psd` cover in Photoshop, run `psd/export_layout_info.jsx` on the active document.
  3. It exports `psd/<docname>_layout.json` with exact pixel bounds, font families, sizes, colors, opacity, and text contents.
  4. In the next turn (or batch), the agent reads `*_layout.json` and replicates your exact master grid across all remaining SKUs automatically.
