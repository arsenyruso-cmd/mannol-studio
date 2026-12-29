#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7404 (Safari 20W-50: 1L, 4L, 5L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7404.jsx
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
        { label: "SAE", value: "20W-50" },
        { label: "API", value: "SN/CH-4" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7404_1L", volText: "1 л", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN7404_1_F.png" },
    { sku: "MN7404_4L", volText: "4 л", boxKey: "4L", podium: "PODIUM_4L", file: SRC_DIR + "/MN7404_4_F.png" },
    { sku: "MN7404_5L", volText: "5 л", boxKey: "5L", podium: "PODIUM_5L", file: SRC_DIR + "/MN7404_5_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7404");
