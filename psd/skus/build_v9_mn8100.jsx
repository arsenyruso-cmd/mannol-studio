#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN8100 (AWD Gear Oil / Haldex: 850 ml)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn8100.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final/transmission_oils";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО ТРАНСМИССИОННОЕ",
    headerLine2: "СИНТЕТИЧЕСКОЕ ДЛЯ МУФТ HALDEX",
    headerSub:   null,
    bgLayer:     "V9_BG_GEARBOX",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "VW",    value: "G 060 175 A2" },
        { label: "VW",    value: "G 055 175 A2" },
        { label: "VOLVO", value: "31367940" }
    ],
    andMore:    true,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN8100_850ML", volText: "850 мл", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN8100_085_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN8100");
