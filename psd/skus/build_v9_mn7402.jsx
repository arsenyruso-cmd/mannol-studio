#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7402 (Diesel 15W-40: 1L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7402.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "МИНЕРАЛЬНОЕ + ESTER",
    headerSub:   null,
    bgLayer:     "V9_BG_CAR",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE",  value: "15W-40" },
        { label: "API",  value: "CH-4/SN" },
        { label: "ACEA", value: "A3/B4" },
        { label: "MB",   value: "229.1" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7402_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN7402_1_F.png" },
    { sku: "MN7402_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN7402_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7402");
