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

## 3. `Mannol v9.psd` Layer Invariants (`1000 × 1334`, 3:4)
- **Active Template**: `Mannol v9.psd` (with Ozon safe zones in `ВЕРХНЯЯ ШАПКА` and `НИЖНЯЯ ШАПКА`). Always keep `ВЕРХНЯЯ ШАПКА` and `НИЖНЯЯ ШАПКА` ON. No `ЧЗ` (Честный Знак).
- **Dynamic Header (`V9_HEADER_TEXT`, hide legacy `ТИП МАСЛА`)**:
  - Always write **`ESTER`** (singular, NOT `ESTERS`).
  - Line 1 (`14 pt`, `#FECC00`): `МАСЛО МОТОРНОЕ` / `МАСЛО ТРАНСМИССИОННОЕ`.
  - Line 2 (`10.5 pt`, `#FFFFFF`): match official page + canister label strictly:
    - `PAO + esters` → `СИНТЕТИЧЕСКОЕ (PAO + ESTER)`
    - `Fully Synthetic` (+ Esters) → `FULLY SYNTHETIC + ESTER` (or `FULLY SYNTHETIC`)
    - `Semi-synthetic` → `ПОЛУСИНТЕТИКА` (+ `ESTER` if present)
    - `Mineral` → `МИНЕРАЛЬНОЕ` (+ `ESTER` if `ESTER` badge is on the label)
  - Optional Line 3 (`8.5 pt`, `#4FC3F7`): `ДЛЯ 2-T ДВИГАТЕЛЕЙ`, `ДЛЯ 4-T ДВИГАТЕЛЕЙ`, `+ МОЛИБДЕН (MoS2)`, etc.
  - Auto-fit width within `x: 24..976` (`MAX_HEADER_W = 952`), add subtle `Drop Shadow` (`Multiply`, 60%, 10 px), and vertically center the group between `y = 153` and `y = 345`.
- **Volume Badge (`ОБЪЕМ`)**: Keep `V9_VOLUME_BADGE` ON and enable the matching volume text (`250 мл`, `420 мл`, `950 мл`, `1 л`, `4 л`, `5 л`, `7 л`, `10 л`, `20 л`).
- **Dynamic 2D-Adaptive Approvals (`V9_APPROVALS`)**:
  - Corridor: `x: 24..344` (`TEXT_LEFT_X = 24`, `TEXT_MAX_W = 320`), `y: 525..1015` (strictly above the light concrete bevel).
  - Font: `Plateia-Bold`, base `13 pt`, min `8.5 pt`. Auto-scale width & auto-wrap by space/`/`, plus auto-step down base font size (`13 → 11 → 9.8 → 8.8 pt`) when 5 blocks are present (transmission oils: 3 OEM approvals + `И ДР.` + `ЦВЕТ:`).
  - Motor oils: up to 4 approvals max (`SAE`, `API`, `ACEA`/`ILSAC`/`JASO`/`ISO`, plus at most 1 key OEM approval). **Never enable `JASO MA2` on passenger car oils** unless it is a moto/agro oil or printed on the canister label.
  - Transmission oils: 3 OEM approvals + `И ДР.` + `ЦВЕТ:` (color matching `mannol.de/ru`, e.g., `КРАСНЫЙ` `[229,37,33]`, `ЖЕЛТЫЙ` `[254,204,0]`).
- **Backgrounds (`ФОН / V9_BACKGROUNDS`)**:
  - Passenger cars → `V9_BG_CAR`
  - Heavy trucks (`71xx`, UHPD/SHPD) → `V9_BG_TRUCK`
  - Agro / garden → `V9_BG_AGRO`
  - Transmission → `V9_BG_GEARBOX`
  - Marine / Outboard → `V9_BG_MARINE`
- **Left Glow (`ФОН / V9_GLOW`)**: Keep `Точки` ON + enable matching glow:
  - Motor oils (passenger/truck) → `V9_GLOW_YELLOW`
  - Agro / garden → `V9_GLOW_BLUE`
  - Marine / Outboard → `V9_GLOW_GREEN`
  - Transmission → match oil color (`V9_GLOW_RED`, `V9_GLOW_YELLOW`, etc.)
- **Podiums (`V9_PODIUMS`)**:
  - Always keep `PODIUM_VERTICAL` ON alongside the active `PODIUM_<vol>` (`PODIUM_250ML`, `PODIUM_420ML`, `PODIUM_1L`, `PODIUM_4L`, `PODIUM_5L`, `PODIUM_7L`, `PODIUM_10L`, `PODIUM_20L`).

## 4. Photoshop `.jsx` Technical Guardrails
- **Never auto-run Photoshop via COM** unless the user explicitly asks — write the `.jsx` script and let the user run it.
- **Direct Canister Placement (`V9_CANISTER`) — NO `.psb` Smart Object**:
  - Hide legacy `КАНИСТРА` if present. Place canisters directly into group `V9_CANISTER` (positioned directly above `V9_PODIUMS`) using `fitLayerToBox` with `Math.max` scaling and bottom-center alignment to the exact pixel-measured `V9_CANISTER_BOXES`:
    - `250ML`: `{ x: 595, y: 553, w: 153, h: 547 }`
    - `420ML`: `{ x: 581, y: 455, w: 180, h: 645 }`
    - `1L`:    `{ x: 490, y: 337, w: 350, h: 756 }`
    - `4L`:    `{ x: 375, y: 412, w: 585, h: 701 }`
    - `5L`:    `{ x: 374, y: 346, w: 595, h: 759 }`
    - `7L`:    `{ x: 372, y: 485, w: 579, h: 617 }`
    - `10L`:   `{ x: 409, y: 410, w: 508, h: 701 }`
    - `20L`:   `{ x: 372, y: 320, w: 572, h: 787 }`
- **Whitespace-normalized layer lookup**: Always normalize spaces (collapse multiple spaces, trim, uppercase) in `findLayer` so `1 л` / `1л` and `API  SP` match reliably.
- **Visibility order**: Always call `hideAllChildren(group)` **after** placing/activating layers, then set target layer(s) `visible = true`.
