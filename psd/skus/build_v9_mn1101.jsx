#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN1101 (Kettenoel Chainsaw Oil: 1L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn1101.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО ЦЕПНОЕ",
    headerLine2: "МИНЕРАЛЬНОЕ",
    headerSub:   "ДЛЯ БЕНЗО- И ЭЛЕКТРОПИЛ",
    bgLayer:     "V9_BG_AGRO",
    glowLayer:   "V9_GLOW_BLUE",
    showDots:    true,
    approvals: [
        { label: "ISO VG", value: "100" },
        { label: "ТИП",    value: "CHAINSAW OIL" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN1101_1L", volText: "1 л", boxKey: "1L", podium: "PODIUM_1L", file: SRC_DIR + "/MN1101_1_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN1101");
