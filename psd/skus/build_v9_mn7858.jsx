#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7858 (Agro Formula S 2T: 1L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7858.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "FULLY SYNTHETIC + ESTER",
    headerSub:   "ДЛЯ 2-T ДВИГАТЕЛЕЙ",
    bgLayer:     "V9_BG_AGRO",
    glowLayer:   "V9_GLOW_RED",
    showDots:    true,
    approvals: [
        { label: "API",  value: "TC" },
        { label: "JASO", value: "FB" },
        { label: "ISO",  value: "L-EGB" }
    ],
    andMore:    false,
    fluidColor: { text: "КРАСНЫЙ", rgb: [229, 37, 33] }
};

var VARIANTS = [
    { sku: "MN7858_250ML", volText: "250 мл", boxKey: "250ML", podium: "PODIUM_250ML", file: SRC_DIR + "/MN7858_120.png" },
    { sku: "MN7858_420ML", volText: "420 мл", boxKey: "420ML", podium: "PODIUM_420ML", file: SRC_DIR + "/MN7858_120.png" },
    { sku: "MN7858_1L",    volText: "1 л",    boxKey: "1L",    podium: "PODIUM_1L",    file: SRC_DIR + "/MN7858_1_F.png" },
    { sku: "MN7858_20L",   volText: "20 л",   boxKey: "20L",   podium: "PODIUM_20L",   file: SRC_DIR + "/MN7858_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7858");
