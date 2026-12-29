#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN8211 (ATF AG52: 1L, 10L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn8211.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final/transmission_oils";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО ТРАНСМИССИОННОЕ",
    headerLine2: "СИНТЕТИЧЕСКОЕ ДЛЯ АКПП",
    headerSub:   "VW / AUDI / BMW / ZF",
    bgLayer:     "V9_BG_GEARBOX",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "ZF",    value: "LT 71141" },
        { label: "AUDI",  value: "G 052 025-A2" },
        { label: "AISIN", value: "JWS 3309" }
    ],
    andMore:    true,
    fluidColor: { text: "ЖЕЛТЫЙ", rgb: [254, 204, 0] }
};

var VARIANTS = [
    { sku: "MN8211_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN8211_1_F.png" },
    { sku: "MN8211_10L", volText: "10 л", boxKey: "10L", podium: "PODIUM_10L", file: SRC_DIR + "/MN8211_10_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN8211");
