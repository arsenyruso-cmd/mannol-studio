#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN2701 (Multi UTTO WB 101 10W-30: 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn2701.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final/transmission_oils";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО ТРАНСМИССИОННОЕ",
    headerLine2: "МИНЕРАЛЬНОЕ (UTTO)",
    headerSub:   "ДЛЯ СЕЛЬХОЗТЕХНИКИ И ТРАКТОРОВ",
    bgLayer:     "V9_BG_AGRO",
    glowLayer:   "V9_GLOW_BLUE",
    showDots:    true,
    approvals: [
        { label: "SAE",   value: "10W-30" },
        { label: "API",   value: "GL-4" },
        { label: "VOLVO", value: "VCE WB 101" }
    ],
    andMore:    true,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN2701_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN2701_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN2701");
