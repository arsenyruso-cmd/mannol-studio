---
description: Production rules, asset lookup workflow, and Photoshop .jsx invariants for Mannol marketplace covers.
---

# Mannol Studio — Cover Production Rules

## 1. Workflow Cadence & Folder Discipline
- Work **one SKU / product line at a time** unless the user explicitly asks for a batch.
- Keep `src/` as-is (Chrome downloads directly into `src/`; it is already in `.gitignore`). Never rename `src/` or commit heavy PNG/PSD/JPG assets to Git.
- Save custom category backgrounds to `output/`, `.jsx` scripts to `psd/`, and exported covers to `final/`.

## 2. Asset & Spec Verification (Mandatory Before Writing `.jsx`)
1. **Official specs**: Check the product page directly on `https://www.mannol.de/ru` via browser (do not rely solely on web search summaries).
   - Note: `mannol.de/ru` requires VPN — if it times out, alert the user to enable VPN.
2. **Canister PNGs**: Download transparent front-view PNGs (`MN<code>_<vol>_F.png`) in this strict priority order:
   - **1st (Primary)**: HiDrive `https://my.hidrive.com/share/4xc160g0n0#$/MANNOL/Products/Plastic/New%20color%20and%20design`
   - **PET bottles (`250ml`, `420ml`, `1L PET`)**: HiDrive `/MANNOL/Products/Plastic/PET`
   - **2nd (Before `Old design`)**: Check the official product page on `https://www.mannol.de/ru` for the new-design canister image.
   - **3rd (Last resort ONLY)**: HiDrive `/MANNOL/Products/Plastic/Old design` — never use `Old design` if a new-design image exists on HiDrive or `mannol.de/ru`.
   - **Skip** any file with `XG` (EU label) or `_B` (back view).
   - **Multi-file HiDrive downloads**: HiDrive packs multi-file selections into `src/HiDrive-*.zip` — always extract the latest `.zip` into `src/` before inspecting PNGs.
3. **Visual label check**: Always inspect the downloaded canister PNG (`read_file`) before writing `.jsx` to verify exact `SAE`, `API`, `ACEA`, `ESTER` badge, and base oil wording.

## 3. `Mannol v8.psd` Layer Invariants
- **`ЧЗ` (Честный Знак)**: Always `visible = false`.
- **Title (`МОТОРНОЕ`)**: Match official page + canister label strictly:
  - `PAO + esters` → `МАСЛО МОТОРНОЕ СИНТЕТИЧЕСКОЕ (PAO + ESTERS)`
  - `Fully Synthetic` (+ Esters) → `МАСЛО МОТОРНОЕ FULLY SYNTHETIC + ESTERS` (or `МАСЛО МОТОРНОЕ FULLY SYNTHETIC`)
  - `Semi-synthetic` → `МАСЛО МОТОРНОЕ ПОЛУСИНТЕТИКА` (+ `ESTERS` if present)
  - `Mineral` → `МАСЛО МОТОРНОЕ МИНЕРАЛЬНОЕ` (+ `ESTERS` if `ESTER` badge is on the label)
- **Dots (`ФОН`)**:
  - Motor oils (passenger) → `Точки ЖЕЛТЫЙ`
  - Agro / garden (`4-Takt Agro`, etc.) → `Точки СИНИЙ`
  - Marine / Outboard → `Точки ЗЕЛЕНЫЙ`
  - Transmission → match oil color from `mannol.de/ru`
- **Approvals (`ДОПУСКИ` & `ДОПУСКИ допы`)**:
  - Show **up to 4 approvals max** (key specs: `SAE`, `API`, `ACEA`/`ILSAC`/`JASO`/`ISO`, plus at most 1 key OEM approval if relevant). Never drop key specs down to 2 when 3–4 exist.
  - **Never enable `JASO MA2` on passenger car oils** (even if listed in Recommendations on `mannol.de/ru`) unless it is a moto/agro oil or printed on the canister label. Keep `ДОПУСКИ допы` OFF when unused.
- **Background (`ФОН`)**:
  - Passenger cars → `Screenshot_1` ON, `BG_AGRO` and `BG_TRUCK` OFF.
  - Agro / garden → `BG_AGRO` (`output/bg_mannol_agro.jpg`) ON, `Screenshot_1` and `BG_TRUCK` OFF.
  - Heavy trucks (`71xx`, UHPD/SHPD) → `BG_TRUCK` (`output/bg_mannol_truck.jpg`) ON, `Screenshot_1` and `BG_AGRO` OFF.
  - New category backgrounds: `4:3` (`0, 0, 1000×774`), bright/vivid subject positioned **center to upper-center** so it stays clearly visible under the 46% dark overlay.

## 4. Photoshop `.jsx` Technical Guardrails
- **Canister Smart Object (`Прямоугольник 6.psb`)**: Always call `hideAllChildren(canisterGroup)` **AFTER** placing the new canister Smart Object, then set `targetCan.visible = true`. *(Setting `activeLayer` on a hidden layer in Photoshop automatically turns it visible.)*
- **Missing approval layers (`ДОПУСКИ`)**: Never silently skip a missing layer. If an expected `API`/`ACEA`/`SAE` layer is not found in `Mannol v8.psd`, either auto-create it from a template layer with two-tone styling or report it explicitly in the final `alert(...)`.
- **Whitespace-normalized layer lookup**: Always normalize spaces (collapse multiple spaces & trim) in `findLayer` so `API  SP` / `API   SP` / `ACEA A3/B4` match reliably.
- **7L canister guide**: `РАЗМЕТКА` in `Прямоугольник 6.psb` has no `7Л` layer — use `{ x: 68, y: 204, w: 485, h: 518 }` + `Тень 7л`.
- **Two-tone `SAE` text layers**: Never overwrite an existing styled layer with plain `textItem.contents = ...`. When creating a new `SAE` layer (e.g., `SAE 30`, `SAE 10W-60`), check for both 1-space and 2-space names first; if missing, duplicate `SAE  10W-50` and apply ActionDescriptor `textStyleRange`:
  - Font: `Plateia-Bold`
  - Line 1 (`SAE `): `13 pt`, `#FECC00`
  - Line 2 (viscosity): `13 pt`, `#FFFFFF`
  - Leading: `20 pt` (`autoLeading: false`)
