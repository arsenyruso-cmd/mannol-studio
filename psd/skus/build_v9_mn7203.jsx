#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7203 (4-Takt Agro SAE 30: 1L, 4L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7203.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "МИНЕРАЛЬНОЕ",
    headerSub:   "ДЛЯ 4-T ДВИГАТЕЛЕЙ",
    bgLayer:     "V9_BG_AGRO",
    glowLayer:   "V9_GLOW_BLUE",
    showDots:    true,
    approvals: [
        { label: "SAE",  value: "30" },
        { label: "API",  value: "SL" },
        { label: "JASO", value: "MA/MA2" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7203_1L", volText: "1 л", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN7203_1_F.png" },
    { sku: "MN7203_4L", volText: "4 л", boxKey: "4L", podium: "PODIUM_4L", file: SRC_DIR + "/MN7203_4_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7203");
