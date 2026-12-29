#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN8205 (Automatic ATF Dexron II: 1L, 4L, 10L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn8205.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final/transmission_oils";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО ТРАНСМИССИОННОЕ",
    headerLine2: "МИНЕРАЛЬНОЕ ДЛЯ АКПП",
    headerSub:   null,
    bgLayer:     "V9_BG_GEARBOX",
    glowLayer:   "V9_GLOW_RED",
    showDots:    true,
    approvals: [
        { label: "GM",      value: "DEXRON II D" },
        { label: "MB",      value: "236.5 / 236.7" },
        { label: "ALLISON", value: "C4" }
    ],
    andMore:    true,
    fluidColor: { text: "КРАСНЫЙ", rgb: [229, 37, 33] }
};

var VARIANTS = [
    { sku: "MN8205_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN8205_1_F.png" },
    { sku: "MN8205_4L",  volText: "4 л",  boxKey: "4L",  podium: "PODIUM_4L",  file: SRC_DIR + "/MN8205_4_F.png" },
    { sku: "MN8205_10L", volText: "10 л", boxKey: "10L", podium: "PODIUM_10L", file: SRC_DIR + "/MN8205_10_F.png" },
    { sku: "MN8205_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN8205_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN8205");
