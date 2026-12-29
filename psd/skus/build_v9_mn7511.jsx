#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7511 (Energy 5W-30: 1L, 4L, 5L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7511.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "FULLY SYNTHETIC + ESTER",
    headerSub:   null,
    bgLayer:     "V9_BG_CAR",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE",  value: "5W-30" },
        { label: "API",  value: "SP / CH-4" },
        { label: "ACEA", value: "A3 / B4" },
        { label: "VW",   value: "502.00 / 505.00" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7511_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN7511_1_F.png" },
    { sku: "MN7511_4L",  volText: "4 л",  boxKey: "4L",  podium: "PODIUM_4L",  file: SRC_DIR + "/MN7511_4_F.png" },
    { sku: "MN7511_5L",  volText: "5 л",  boxKey: "5L",  podium: "PODIUM_5L",  file: SRC_DIR + "/MN7511_5_F.png" },
    { sku: "MN7511_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN7511_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7511");
