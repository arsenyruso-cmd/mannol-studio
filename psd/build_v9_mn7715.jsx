#target photoshop
app.bringToFront();
#include "v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7715 (Longlife 504/507 5W-30: 1L, 5L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7715.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "FULLY SYNTHETIC",
    headerSub:   null,
    bgLayer:     "V9_BG_CAR",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE",  value: "5W-30" },
        { label: "API",  value: "SN" },
        { label: "ACEA", value: "C3" },
        { label: "VW",   value: "504 00 / 507 00" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7715_1L", volText: "1 л", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN7715_1_F.png" },
    { sku: "MN7715_5L", volText: "5 л", boxKey: "5L", podium: "PODIUM_5L", file: SRC_DIR + "/MN7715_5_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7715");
