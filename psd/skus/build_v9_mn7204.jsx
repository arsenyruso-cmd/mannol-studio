#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7204 (2-Takt Plus: 1L, 4L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7204.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "ПОЛУСИНТЕТИКА",
    headerSub:   "ДЛЯ 2-T ДВИГАТЕЛЕЙ",
    bgLayer:     "V9_BG_CAR",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "API",  value: "TC" },
        { label: "JASO", value: "FD" },
        { label: "ISO",  value: "L-EGD" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7204_1L", volText: "1 л", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN7204_1_F.png" },
    { sku: "MN7204_4L", volText: "4 л", boxKey: "4L", podium: "PODIUM_4L", file: SRC_DIR + "/MN7204_4_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7204");
