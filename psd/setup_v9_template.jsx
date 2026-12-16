#target photoshop
app.bringToFront();

/*
 * Mannol v9 Template Setup Script
 * Run in Photoshop with "Mannol v8.psd" open:
 *   File -> Scripts -> Browse... -> psd/setup_v9_template.jsx
 *
 * Sets up Step 1 (excluding shadows):
 *  - Imports 5 new category backgrounds into "ФОН" (V9_BG_*)
 *  - Creates 4 soft left-side color glow layers (V9_GLOW / Screen)
 *  - Imports new podium + header/footer/volume plates into "V9_LAYERS"
 *  - Saves as "Mannol v9.psd" next to "Mannol v8.psd" (original v8 stays untouched)
 */

var PROJECT_ROOT = "c:/Users/marketolog_td/Desktop/app/mannol-studio";
var LAYERS_DIR   = PROJECT_ROOT + "/output/redesign_pack/layers";

var BACKGROUNDS = [
    { name: "V9_BG_CAR",     file: LAYERS_DIR + "/02A_BG_CAR.jpg",     visible: true  },
    { name: "V9_BG_TRUCK",   file: LAYERS_DIR + "/02B_BG_TRUCK.jpg",   visible: false },
    { name: "V9_BG_AGRO",    file: LAYERS_DIR + "/02C_BG_AGRO.jpg",    visible: false },
    { name: "V9_BG_GEARBOX", file: LAYERS_DIR + "/02D_BG_GEARBOX.jpg", visible: false },
    { name: "V9_BG_MARINE",  file: LAYERS_DIR + "/02E_BG_MARINE.jpg",  visible: false }
];

var GLOWS = [
    { name: "V9_GLOW_YELLOW", r: 254, g: 204, b: 0,   visible: true  },
    { name: "V9_GLOW_RED",    r: 229, g: 37,  b: 33,  visible: false },
    { name: "V9_GLOW_BLUE",   r: 30,  g: 136, b: 229, visible: false },
    { name: "V9_GLOW_GREEN",  r: 46,  g: 204, b: 113, visible: false }
];

var UI_LAYERS = [
    { name: "V9_PODIUM_LIGHT", file: LAYERS_DIR + "/01_PODIUM_LIGHT.png",    visible: true },
    { name: "V9_HEADER_PLATE", file: LAYERS_DIR + "/03_HEADER_PLATE.jpg",    visible: true },
    { name: "V9_FOOTER_PLATE", file: LAYERS_DIR + "/04_FOOTER_PLATE.png",    visible: true },
    { name: "V9_VOLUME_BADGE", file: LAYERS_DIR + "/05_VOLUME_BADGE.png",    visible: true }
];

// -------------------- Helpers --------------------

function findLayer(parent, name) {
    for (var i = 0; i < parent.layers.length; i++) {
        if (parent.layers[i].name === name) return parent.layers[i];
    }
    return null;
}

function getOrCreateGroup(parent, name) {
    var existing = findLayer(parent, name);
    if (existing && existing.typename === "LayerSet") return existing;
    var grp = parent.layerSets.add();
    grp.name = name;
    return grp;
}

function getBoundsPx(layer) {
    var b = layer.bounds;
    var x1 = b[0].as("px");
    var y1 = b[1].as("px");
    var x2 = b[2].as("px");
    var y2 = b[3].as("px");
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

function placeSmartObject(filePath) {
    var fileRef = new File(filePath);
    if (!fileRef.exists) throw new Error("File not found: " + filePath);
    var desc = new ActionDescriptor();
    desc.putPath(charIDToTypeID("null"), fileRef);
    desc.putEnumerated(charIDToTypeID("FTcs"), charIDToTypeID("QCSt"), charIDToTypeID("Qcsa"));
    executeAction(charIDToTypeID("Plc "), desc, DialogModes.NO);
    return app.activeDocument.activeLayer;
}

function fitToCanvas(layer, docW, docH) {
    var cur = getBoundsPx(layer);
    if (cur.w <= 0 || cur.h <= 0) return;
    var scaleX = (docW / cur.w) * 100;
    var scaleY = (docH / cur.h) * 100;
    var scale = Math.max(scaleX, scaleY);
    layer.resize(scale, scale, AnchorPosition.MIDDLECENTER);
    var after = getBoundsPx(layer);
    var dx = (docW / 2) - (after.x + after.w / 2);
    var dy = (docH / 2) - (after.y + after.h / 2);
    layer.translate(dx, dy);
}

function createSoftGlowLayer(doc, parentGroup, cfg) {
    var old = findLayer(parentGroup, cfg.name);
    if (old) old.remove();

    var lyr = parentGroup.artLayers.add();
    lyr.name = cfg.name;
    doc.activeLayer = lyr;

    // Elliptical selection on the left approvals zone
    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putProperty(charIDToTypeID("Chnl"), charIDToTypeID("fsel"));
    desc.putReference(charIDToTypeID("null"), ref);

    var boundsDesc = new ActionDescriptor();
    boundsDesc.putUnitDouble(charIDToTypeID("Top "), charIDToTypeID("#Pxl"), 420);
    boundsDesc.putUnitDouble(charIDToTypeID("Left"), charIDToTypeID("#Pxl"), -120);
    boundsDesc.putUnitDouble(charIDToTypeID("Btom"), charIDToTypeID("#Pxl"), 1120);
    boundsDesc.putUnitDouble(charIDToTypeID("Rght"), charIDToTypeID("#Pxl"), 400);
    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("Elps"), boundsDesc);
    desc.putUnitDouble(charIDToTypeID("Fthr"), charIDToTypeID("#Pxl"), 130);
    desc.putBoolean(charIDToTypeID("AntA"), true);
    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);

    var col = new SolidColor();
    col.rgb.red = cfg.r;
    col.rgb.green = cfg.g;
    col.rgb.blue = cfg.b;

    doc.selection.fill(col);
    doc.selection.deselect();

    lyr.blendMode = BlendMode.SCREEN;
    lyr.opacity = 38;
    lyr.visible = cfg.visible;
    return lyr;
}

// -------------------- Main --------------------

function main() {
    if (app.documents.length === 0) {
        alert("Откройте Mannol v8.psd в Photoshop перед запуском скрипта.");
        return;
    }

    var origUnits = app.preferences.rulerUnits;
    app.preferences.rulerUnits = Units.PIXELS;

    try {
        var doc = app.activeDocument;
        var docW = doc.width.as("px");
        var docH = doc.height.as("px");

        // 1. Import 5 new category backgrounds into "ФОН"
        var bgGroup = getOrCreateGroup(doc, "ФОН");
        var v9BgGroup = getOrCreateGroup(bgGroup, "V9_BACKGROUNDS");

        for (var i = 0; i < BACKGROUNDS.length; i++) {
            var bg = BACKGROUNDS[i];
            var existingBg = findLayer(v9BgGroup, bg.name);
            if (existingBg) existingBg.remove();

            doc.activeLayer = v9BgGroup;
            var placed = placeSmartObject(bg.file);
            placed.name = bg.name;
            placed.move(v9BgGroup, ElementPlacement.INSIDE);
            fitToCanvas(placed, docW, docH);
            placed.visible = bg.visible;
        }

        // 2. Create 4 soft color glow layers (Screen) in "ФОН -> V9_GLOW"
        var glowGroup = getOrCreateGroup(bgGroup, "V9_GLOW");
        glowGroup.move(v9BgGroup, ElementPlacement.PLACEBEFORE);
        for (var g = 0; g < GLOWS.length; g++) {
            createSoftGlowLayer(doc, glowGroup, GLOWS[g]);
        }

        // 3. Import Podium + Header + Footer + Volume Badge into "V9_UI_PLATES"
        var uiGroup = getOrCreateGroup(doc, "V9_UI_PLATES");
        for (var u = 0; u < UI_LAYERS.length; u++) {
            var item = UI_LAYERS[u];
            var existingUi = findLayer(uiGroup, item.name);
            if (existingUi) existingUi.remove();

            doc.activeLayer = uiGroup;
            var uiPlaced = placeSmartObject(item.file);
            uiPlaced.name = item.name;
            uiPlaced.move(uiGroup, ElementPlacement.INSIDE);
            fitToCanvas(uiPlaced, docW, docH);
            uiPlaced.visible = item.visible;
        }

        // 4. Save as "Mannol v9.psd" next to the current document (without overwriting v8)
        var saveDir = doc.path ? doc.path.fsName : PROJECT_ROOT + "/psd";
        var v9File = new File(saveDir + "/Mannol v9.psd");
        var psdOpts = new PhotoshopSaveOptions();
        psdOpts.embedColorProfile = true;
        psdOpts.layers = true;
        doc.saveAs(v9File, psdOpts, false, Extension.LOWERCASE);

        alert(
            "Mannol v9.psd создан и сохранён:\n" + v9File.fsName + "\n\n" +
            "Добавлено:\n" +
            "- ФОН / V9_BACKGROUNDS (5 фонов)\n" +
            "- ФОН / V9_GLOW (4 свечения в режиме Screen)\n" +
            "- V9_UI_PLATES (подиум, шапка, футер, плашка объёма)\n\n" +
            "Тени не трогали. Можно спокойно дорабатывать по шагам!"
        );
    } catch (e) {
        alert("Ошибка setup_v9_template.jsx:\n" + e.message + " (line " + e.line + ")");
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
