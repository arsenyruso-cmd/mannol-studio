#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7107 (TS-7 UHPD Blue 10W-40: 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7107.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "FULLY SYNTHETIC",
    headerSub:   "ДЛЯ ГРУЗОВЫХ АВТОМОБИЛЕЙ",
    bgLayer:     "V9_BG_TRUCK",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE",   value: "10W-40" },
        { label: "API",   value: "CK-4/CJ-4" },
        { label: "ACEA",  value: "E8/E11" },
        { label: "VOLVO", value: "VDS-4.5" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7107_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN7107_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7107");
