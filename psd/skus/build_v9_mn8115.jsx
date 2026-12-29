#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN8115 (MTF-3 75W GL-4: 1L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn8115.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final/transmission_oils";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО ТРАНСМИССИОННОЕ",
    headerLine2: "СИНТЕТИЧЕСКОЕ ДЛЯ МКПП",
    headerSub:   null,
    bgLayer:     "V9_BG_GEARBOX",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE",    value: "75W" },
        { label: "API",    value: "GL-4" },
        { label: "TOYOTA", value: "LV" }
    ],
    andMore:    true,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN8115_1L", volText: "1 л", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN8115_1_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN8115");
