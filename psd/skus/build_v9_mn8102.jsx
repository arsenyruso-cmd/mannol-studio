#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN8102 (Maxpower 4x4 75W-140 GL-5 LS: 1L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn8102.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final/transmission_oils";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО ТРАНСМИССИОННОЕ",
    headerLine2: "СИНТЕТИЧЕСКОЕ (PAO)",
    headerSub:   "ДЛЯ МОСТОВ И ДИФФЕРЕНЦИАЛОВ (LS)",
    bgLayer:     "V9_BG_GEARBOX",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE", value: "75W-140" },
        { label: "API", value: "GL-5 LS" },
        { label: "MIL", value: "L 2105 D" }
    ],
    andMore:    true,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN8102_1L",  volText: "1 л",  boxKey: "1L",  podium: "PODIUM_1L",  file: SRC_DIR + "/MN8102_1_F.png" },
    { sku: "MN8102_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN8102_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN8102");
