#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7906 (Energy Ultra JP 5W-20: 1L, 4L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7906.jsx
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
        { label: "SAE",   value: "5W-20" },
        { label: "API",   value: "SP (RC)" },
        { label: "ILSAC", value: "GF-6A" },
        { label: "ACEA",  value: "C5" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7906_1L", volText: "1 л", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN7906_1_F.png" },
    { sku: "MN7906_4L", volText: "4 л", boxKey: "4L", podium: "PODIUM_4L", file: SRC_DIR + "/MN7906_4_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7906");
