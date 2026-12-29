#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN8206 (Automatic Plus ATF Dexron III: 1L, 4L, 10L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn8206.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final/transmission_oils";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО ТРАНСМИССИОННОЕ",
    headerLine2: "СИНТЕТИЧЕСКОЕ ДЛЯ АКПП",
    headerSub:   null,
    bgLayer:     "V9_BG_GEARBOX",
    glowLayer:   "V9_GLOW_RED",
    showDots:    true,
    approvals: [
        { label: "GM",      value: "DEXRON III H" },
        { label: "FORD",    value: "MERCON V" },
        { label: "ALLISON", value: "C4" }
    ],
    andMore:    true,
    fluidColor: { text: "КРАСНЫЙ", rgb: [229, 37, 33] }
};

var VARIANTS = [
    { sku: "MN8206_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN8206_1_F.png" },
    { sku: "MN8206_4L",  volText: "4 л",  boxKey: "4L",  podium: "PODIUM_4L",  file: SRC_DIR + "/MN8206_4_F.png" },
    { sku: "MN8206_10L", volText: "10 л", boxKey: "10L", podium: "PODIUM_10L", file: SRC_DIR + "/MN8206_10_F.png" },
    { sku: "MN8206_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN8206_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN8206");
