#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7919 (Legend Extra 0W-30: 1L, 5L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7919.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "СИНТЕТИЧЕСКОЕ (PAO + ESTER)",
    headerSub:   null,
    bgLayer:     "V9_BG_CAR",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE",   value: "0W-30" },
        { label: "API",   value: "SQ / SP" },
        { label: "ACEA",  value: "C2 / C3" },
        { label: "ILSAC", value: "GF-7A" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7919_1L", volText: "1 л", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN7919_1_F.png" },
    { sku: "MN7919_5L", volText: "5 л", boxKey: "5L", podium: "PODIUM_5L", file: SRC_DIR + "/MN7919_5_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7919");
