#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7812 (4-Takt Motorbike 10W-40: 1L, 4L, 10L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7812.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "FULLY SYNTHETIC + ESTER",
    headerSub:   "ДЛЯ 4-T ДВИГАТЕЛЕЙ",
    bgLayer:     "V9_BG_CAR",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE",  value: "10W-40" },
        { label: "API",  value: "SP" },
        { label: "JASO", value: "MA/MA2" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7812_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN7812_1_F.png" },
    { sku: "MN7812_4L",  volText: "4 л",  boxKey: "4L",  podium: "PODIUM_4L",  file: SRC_DIR + "/MN7812_4_F.png" },
    { sku: "MN7812_10L", volText: "10 л", boxKey: "10L", podium: "PODIUM_10L", file: SRC_DIR + "/MN7812_10_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7812");
