#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7207 (Outboard Marine: 1L, 4L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7207.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "ПОЛУСИНТЕТИКА",
    headerSub:   "ДЛЯ 2-T ДВИГАТЕЛЕЙ",
    bgLayer:     "V9_BG_MARINE",
    glowLayer:   "V9_GLOW_GREEN",
    showDots:    true,
    approvals: [
        { label: "API",  value: "TC" },
        { label: "JASO", value: "FC" },
        { label: "NMMA", value: "TC-W3" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7207_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN7207_1_F.png" },
    { sku: "MN7207_4L",  volText: "4 л",  boxKey: "4L",  podium: "PODIUM_4L",  file: SRC_DIR + "/MN7207_4_F.png" },
    { sku: "MN7207_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN7207_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7207");
