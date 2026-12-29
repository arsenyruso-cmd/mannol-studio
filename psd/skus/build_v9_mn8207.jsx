#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN8207 (Dexron VI: 1L, 4L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn8207.jsx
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
        { label: "GM",     value: "DEXRON VI" },
        { label: "FORD",   value: "MERCON LV" },
        { label: "TOYOTA", value: "ATF WS" }
    ],
    andMore:    true,
    fluidColor: { text: "КРАСНЫЙ", rgb: [229, 37, 33] }
};

var VARIANTS = [
    { sku: "MN8207_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN8207_1_F.png" },
    { sku: "MN8207_4L",  volText: "4 л",  boxKey: "4L",  podium: "PODIUM_4L",  file: SRC_DIR + "/MN8207_4_F.png" },
    { sku: "MN8207_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN8207_20.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN8207");
