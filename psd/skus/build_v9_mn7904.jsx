#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7904 (Diesel Turbo 5W-40: 1L, 5L, 10L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7904.jsx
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
        { label: "SAE",  value: "5W-40" },
        { label: "API",  value: "CI-4/SN" },
        { label: "ACEA", value: "A3/B4" },
        { label: "MB",   value: "229.5" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7904_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN7904_1_F.png" },
    { sku: "MN7904_5L",  volText: "5 л",  boxKey: "5L",  podium: "PODIUM_5L",  file: SRC_DIR + "/MN7904_5_F.png" },
    { sku: "MN7904_10L", volText: "10 л", boxKey: "10L", podium: "PODIUM_10L", file: SRC_DIR + "/MN7904_10_F.png" },
    { sku: "MN7904_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN7904_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7904");
