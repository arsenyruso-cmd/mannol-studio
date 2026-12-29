#target photoshop
app.bringToFront();
#include "../v9_engine.jsxinc"

/*
 * Mannol v9 Cover Builder — MN7103 (TS-3 UHPD Extra 10W-40: 5L, 10L, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_mn7103.jsx
 */

var FINAL_DIR = PROJECT_ROOT + "/final";

var PRODUCT_CONFIG = {
    headerLine1: "МАСЛО МОТОРНОЕ",
    headerLine2: "ПОЛУСИНТЕТИКА + ESTER",
    headerSub:   "ДЛЯ ГРУЗОВЫХ АВТОМОБИЛЕЙ",
    bgLayer:     "V9_BG_TRUCK",
    glowLayer:   "V9_GLOW_YELLOW",
    showDots:    true,
    approvals: [
        { label: "SAE",  value: "10W-40" },
        { label: "API",  value: "CI-4 Plus" },
        { label: "ACEA", value: "E7 / A3/B4" },
        { label: "MAN",  value: "M 3275-1" }
    ],
    andMore:    false,
    fluidColor: null
};

var VARIANTS = [
    { sku: "MN7103_5L",  volText: "5 л",  boxKey: "5L",  podium: "PODIUM_5L",  file: SRC_DIR + "/MN7103_5_F.png" },
    { sku: "MN7103_10L", volText: "10 л", boxKey: "10L", podium: "PODIUM_10L", file: SRC_DIR + "/MN7103_10_F.png" },
    { sku: "MN7103_20L", volText: "20 л", boxKey: "20L", podium: "PODIUM_20L", file: SRC_DIR + "/MN7103_20_F.png" }
];

runV9Build(PRODUCT_CONFIG, VARIANTS, FINAL_DIR, "MN7103");
