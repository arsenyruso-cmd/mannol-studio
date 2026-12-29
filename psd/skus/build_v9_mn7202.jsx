#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7202 (4-Takt Plus 10W-40: 1L, 4L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7202.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "ПОЛУСИНТЕТИКА + ESTER",
    headerSub:   "ДЛЯ 4-T ДВИГАТЕЛЕЙ",
    bgLayer:     "V9_BG_CAR",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE",  value: "10W-40" },
        { label: "API",  value: "SL" },
        { label: "JASO", value: "MA/MA2" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7202_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN7202_1_F.png" },
    { sku: "MN7202_4L",  volText: "4 л",  boxKey: "4L",  podium: "PODIUM_4L",  file: SRC_DIR + "/MN7202_4_F.png" },
    { sku: "MN7202_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN7202_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7202");
