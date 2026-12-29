---
description: Production rules, asset lookup workflow, and Photoshop .jsx invariants for Mannol marketplace covers.
---

# Mannol Studio — Cover Production Rules

## 1. Workflow Cadence & Folder Discipline
- Work **one SKU / product line at a time** unless the user explicitly asks for a batch.
- Keep `src/` as-is (Chrome downloads directly into `src/`; it is already in `.gitignore`). Never rename `src/` or commit heavy PNG/PSD/JPG assets to Git.
- Save custom category backgrounds to `output/`, `.jsx` scripts to `psd/`, and exported covers to `final/` (transmission oils to `final/transmission_oils/`).
- After finishing a `.jsx` script and running it in Photoshop, always include clickable `file://` links to each exported `.jpg` file in the final reply, followed by ready-to-copy marketplace product titles at the end of the reply in the exact format: `Brand Title Viscosity Category, Type, Volume, Code` using only the numeric product code without `MN` prefix or volume suffix (e.g., `MANNOL MTF-4 75W-80 Масло трансмиссионное, Синтетическое, 1 л, 8104`; omit Viscosity if the product has no SAE grade, e.g., ATF). Put **each title in its own separate fenced code block** (` ```text `) so every volume has its own one-click copy button.

## 2. Asset & Spec Verification (Mandatory Before Writing `.jsx`)
1. **Fast CLI Primary (`scripts/fetch_mannol.py`)**: Run `python scripts/fetch_mannol.py <SKU> <volumes...>` (e.g., `python scripts/fetch_mannol.py MN8219 4 20`) to fetch official specs, fluid color, and 1040×1200 new-design front-view PNGs (`src/MN<code>_<vol>_F.png`) directly from `https://www.mannol.de/ru` in ~1 sec without opening a browser.
   - Note: `mannol.de/ru` requires VPN — if it times out, alert the user to enable VPN.
2. **Fallback Canister PNGs (when missing on `mannol.de/ru` or when full originals are needed)**: Download transparent front-view PNGs (`MN<code>_<vol>_F.png`) via browser in this priority order:
   - **1st**: HiDrive `https://my.hidrive.com/share/4xc160g0n0#$/MANNOL/Products/Plastic/New%20color%20and%20design` (or `/MANNOL/Products/Plastic/PET` for `250ml`, `420ml`, `1L PET`)
   - **2nd (Last resort ONLY)**: HiDrive `/MANNOL/Products/Plastic/Old design` — never use `Old design` if a new-design image exists on `mannol.de/ru` or HiDrive.
   - **Skip** any file with `XG` (EU label) or `_B` (back view).
   - **Safe HiDrive selection (mandatory)**: Always stay in the folder file list view (never use the file preview Download button and never click `Download all`). Select **only** the target file(s) via their row checkbox (`selecticon icon-item-selector`), verify the top button changes from `Download all` to **`Download selection`**, and only then click **`Download selection`**.
   - **Multi-file HiDrive downloads**: HiDrive packs multi-file selections into `src/HiDrive-*.zip` — always extract the latest `.zip` into `src/` before inspecting PNGs.
3. **Visual label check (zero images in main context)**: Never call `read_file` on canister PNGs in the main conversation (it bloats context and slows down later turns). Instead, have the browser subagent report the exact printed label wording (`SAE`, `API`, `ACEA`, `ESTER` badge, base oil type) as plain text, or — if PNGs are already in `src/` — delegate checking 1 representative PNG to a `research` subagent that returns only the text summary.

## 3. `Mannol v9.psd` Layer Invariants (`1000 × 1334`, 3:4)
- **Active Template**: `Mannol v9.psd` (with Ozon safe zones in `ВЕРХНЯЯ ШАПКА` and `НИЖНЯЯ ШАПКА`). Always keep `ВЕРХНЯЯ ШАПКА` and `НИЖНЯЯ ШАПКА` ON. No `ЧЗ` (Честный Знак).
- **Top-Right SKU Badge (`V9_SKU_TEXT`)**: Template-owned text layer in `Mannol v9.psd` (at root or inside `ВЕРХНЯЯ ШАПКА`). `v9_engine.jsxinc` only updates its `textItem.contents` from `skuCode` (stripping the `MN` prefix, e.g. `MN7915` → `7915`, overridable via `PRODUCT_CONFIG.skuText`) and ensures it is visible, preserving the template's font, position, and effects.
- **Dynamic Header (`V9_HEADER_TEXT`, hide legacy `ТИП МАСЛА`)**:
  - Always write **`ESTER`** (singular, NOT `ESTERS`).
  - Line 1 (`14 pt`, `#FECC00`): `МАСЛО МОТОРНОЕ` / `МАСЛО ТРАНСМИССИОННОЕ`.
  - Line 2 (`10.5 pt`, `#FFFFFF`): match official page + canister label strictly:
    - `PAO + esters` → `СИНТЕТИЧЕСКОЕ (PAO + ESTER)`
    - `Fully Synthetic` (+ Esters) → `FULLY SYNTHETIC + ESTER` (or `FULLY SYNTHETIC`)
    - `Semi-synthetic` → `ПОЛУСИНТЕТИКА` (+ `ESTER` if present)
    - `Mineral` → `МИНЕРАЛЬНОЕ` (+ `ESTER` if `ESTER` badge is on the label)
    - **For transmission oils**, combine gearbox type directly into Line 2 whenever possible to keep a clean 2-line header: e.g., `СИНТЕТИЧЕСКОЕ ДЛЯ АКПП`, `СИНТЕТИЧЕСКОЕ ДЛЯ МКПП`, `ПОЛУСИНТЕТИКА ДЛЯ МКПП`, `МИНЕРАЛЬНОЕ ДЛЯ МКПП`, `СИНТЕТИЧЕСКОЕ ДЛЯ ВАРИАТОРОВ (CVT)`, `СИНТЕТИЧЕСКОЕ ДЛЯ КПП DSG / DCT`.
  - Line 3 (`8.5 pt`, `#4FC3F7`):
    - **Motor oils**: Always include Line 3 when the product has a specific OEM target (`HYUNDAI / KIA`, `FORD / VOLVO`, `RENAULT / NISSAN`, `PEUGEOT / CITROEN`, `OPEL / CHEVROLET / GM`, etc.), is for heavy trucks (`ДЛЯ ГРУЗОВЫХ АВТОМОБИЛЕЙ`), is 2T/4T (`ДЛЯ 2-T ДВИГАТЕЛЕЙ`, `ДЛЯ 4-T ДВИГАТЕЛЕЙ`), or has a key additive (`+ МОЛИБДЕН (MoS2)`, `+ КЕРАМИКА (h-BN)`). Omit (`null`) only for general-purpose passenger oils with no specific OEM or special callout.
    - **Transmission oils**: Include Line 3 when an OEM/special callout doesn't fit cleanly in Line 2 (e.g., `TOYOTA / LEXUS / AISIN AW`, `HYUNDAI / KIA / MITSUBISHI`, `VW / AUDI / BMW / ZF`, `ДЛЯ ВОДНОЙ ТЕХНИКИ`, `ДЛЯ СЕЛЬХОЗТЕХНИКИ И ТРАКТОРОВ`).
  - Auto-fit width within `x: 24..976` (`MAX_HEADER_W = 952`), add subtle `Drop Shadow` (`Multiply`, 60%, 10 px), and vertically center the group between `y = 153` and `y = 345`.
- **Volume Badge (`ОБЪЕМ`)**: Keep `V9_VOLUME_BADGE` ON and enable the matching volume text (`250 мл`, `420 мл`, `850 мл`, `950 мл`, `1 л`, `4 л`, `5 л`, `7 л`, `10 л`, `20 л`). (`850 мл` and `950 мл` reuse `PODIUM_1L` and the `1L` canister box.)
- **Dynamic 2D-Adaptive Approvals (`V9_APPROVALS`)**:
  - Corridor: `x: 24..344` (`TEXT_LEFT_X = 24`, `TEXT_MAX_W = 320`), `y: 525..1015` (strictly above the light concrete bevel).
  - Font: `Plateia-Bold`, base `13 pt`, min `8.5 pt`, internal leading `1.08×` (keeps lines of one approval tight), block gap `DEFAULT_GAP_Y = 26` (min `18 px`). Auto-scale width & auto-wrap by space/`/`, plus auto-step down base font size (`13 → 11 → 9.8 → 8.8 pt`) when 5 blocks are present.
  - Motor oils: up to 4 approvals max (`SAE`, `API`, `ACEA`/`ILSAC`/`JASO`/`ISO`, plus at most 1 key OEM approval). **Never enable `JASO MA2` on passenger car oils** unless it is a moto/agro oil or printed on the canister label.
  - Transmission oils: 3 key specs/OEM approvals + yellow `И ДР.` (`#FECC00`, **only when total specs > 3**; otherwise show all specs and omit `И ДР.`) + `ЦВЕТ:` (if stated on `mannol.de/ru`, sized at `Math.max(7.5, curBasePt * 0.72)`). Always use simple base color names (`КРАСНЫЙ` `[229,37,33]`, `ЖЕЛТЫЙ` `[254,204,0]`, `ЗЕЛЕНЫЙ`, `СИНИЙ`) — never compound shades like `ЖЕЛТО-КОРИЧНЕВЫЙ` (use `ЖЕЛТЫЙ`).
- **Backgrounds (`ФОН / V9_BACKGROUNDS`)**:
  - Passenger cars → `V9_BG_CAR`
  - Heavy trucks (`71xx`, UHPD/SHPD) → `V9_BG_TRUCK`
  - Agro / garden → `V9_BG_AGRO`
  - Transmission → `V9_BG_GEARBOX`
  - Marine / Outboard → `V9_BG_MARINE`
- **Left Glow (`ФОН / V9_GLOW`)**: Keep `Точки` ON + enable matching glow:
  - **Priority rule (all categories)**: If the fluid color is explicitly stated on `mannol.de/ru` (whether motor oil, transmission oil, etc.), **always** enable the matching `V9_GLOW_*` color (`V9_GLOW_RED`, `V9_GLOW_YELLOW`, `V9_GLOW_GREEN`, `V9_GLOW_BLUE`, etc.).
  - Defaults when color is not stated on the site:
    - Motor oils (passenger/truck) & Transmission → `V9_GLOW_YELLOW`
    - Agro / garden → `V9_GLOW_BLUE`
    - Marine / Outboard → `V9_GLOW_GREEN`
- **Podiums (`V9_PODIUMS`)**:
  - Always keep `PODIUM_VERTICAL` ON alongside the active `PODIUM_<vol>` (`PODIUM_250ML`, `PODIUM_420ML`, `PODIUM_1L`, `PODIUM_4L`, `PODIUM_5L`, `PODIUM_7L`, `PODIUM_10L`, `PODIUM_20L`).

## 4. Photoshop `.jsx` Technical Guardrails
- **Auto-run Photoshop via COM**: After creating a `.jsx` script, automatically run it in Photoshop via PowerShell COM (`(New-Object -ComObject Photoshop.Application).DoJavaScriptFile("<abs_path>")`) assuming `Mannol v9.psd` is open. No need to verify exported `.jpg` files afterwards. Keep `v9_engine.jsxinc` silent on success (no blocking completion `alert(...)`; keep error `alert` in `catch`).
- **Shared engine**: Always use `#include "../v9_engine.jsxinc"` so each SKU script (`psd/skus/build_v9_mnXXXX.jsx`) is a compact ~30-line config calling `runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MNXXXX")`.
- **Direct Canister Placement (`V9_CANISTER`) — NO `.psb` Smart Object**:
  - Hide legacy `КАНИСТРА` if present. Place canisters directly into group `V9_CANISTER` (positioned directly above `V9_PODIUMS`) using `fitLayerToBox` with `Math.max` scaling and bottom-center alignment to the exact pixel-measured `V9_CANISTER_BOXES`:
    - `250ML`: `{ x: 595, y: 553, w: 153, h: 547 }`
    - `420ML`: `{ x: 581, y: 455, w: 180, h: 645 }`
    - `1L`:    `{ x: 490, y: 337, w: 350, h: 756 }`
    - `4L`:    `{ x: 375, y: 412, w: 585, h: 701 }`
    - `5L`:    `{ x: 375, y: 340, w: 594, h: 770 }`
    - `7L`:    `{ x: 372, y: 485, w: 579, h: 617 }`
    - `10L`:   `{ x: 409, y: 410, w: 508, h: 701 }`
    - `20L`:   `{ x: 372, y: 320, w: 572, h: 787 }`
- **Whitespace-normalized layer lookup**: Always normalize spaces (collapse multiple spaces, trim, uppercase) in `findLayer` so `1 л` / `1л` and `API  SP` match reliably.
- **Visibility order**: Always call `hideAllChildren(group)` **after** placing/activating layers, then set target layer(s) `visible = true`.
