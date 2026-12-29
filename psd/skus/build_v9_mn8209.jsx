#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN8209 (ATF SP-III: 1L, 4L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn8209.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final/transmission_oils";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО ТРАНСМИССИОННОЕ",
    headerLine2: "СИНТЕТИЧЕСКОЕ ДЛЯ АКПП",
    headerSub:   "HYUNDAI / KIA / MITSUBISHI",
    bgLayer:     "V9_BG_GEARBOX",
    glowLayer:   "V9_GLOW_RED",
    showDots:    true,
    approvals: [
        { label: "HYUNDAI / KIA", value: "ATF SP-III" },
        { label: "MITSUBISHI",    value: "ATF SP-III" },
        { label: "JASO",          value: "M315 Type 1A" }
    ],
    andMore:    true,
    fluidColor: { text: "КРАСНЫЙ", rgb: [229, 37, 33] }
};

var VARIANTS = [
    { sku: "MN8209_1L", volText: "1 л", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN8209_1_F.png" },
    { sku: "MN8209_4L", volText: "4 л", boxKey: "4L", podium: "PODIUM_4L", file: SRC_DIR + "/MN8209_4_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN8209");
