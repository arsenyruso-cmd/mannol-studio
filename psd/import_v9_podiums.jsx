#target photoshop
app.bringToFront();

/*
 * Mannol v9 — Import All 8 Podium+Shadow Layers into Group "V9_PODIUMS"
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/import_v9_podiums.jsx
 *
 * Places all 8 PODIUM_SHADOW_*.png files right below "КАНИСТРА" (above "ФОН").
 * Does NOT auto-save — review and press Ctrl+S.
 */

var LAYERS_DIR = "c:/Users/marketolog_td/Desktop/app/mannol-studio/output/redesign_pack/layers";

var PODIUMS = [
    { name: "PODIUM_250ML", file: LAYERS_DIR + "/PODIUM_SHADOW_PET.png",   visible: false },
    { name: "PODIUM_420ML", file: LAYERS_DIR + "/PODIUM_SHADOW_420ML.png", visible: false },
    { name: "PODIUM_1L",    file: LAYERS_DIR + "/PODIUM_SHADOW_1L.png",    visible: false },
    { name: "PODIUM_4L",    file: LAYERS_DIR + "/PODIUM_SHADOW_4L.png",    visible: false },
    { name: "PODIUM_5L",    file: LAYERS_DIR + "/PODIUM_SHADOW_5L.png",    visible: false },
    { name: "PODIUM_7L",    file: LAYERS_DIR + "/PODIUM_SHADOW_7L.png",    visible: false },
    { name: "PODIUM_10L",   file: LAYERS_DIR + "/PODIUM_SHADOW_10L.png",   visible: false },
    { name: "PODIUM_20L",   file: LAYERS_DIR + "/PODIUM_SHADOW_20L.png",   visible: true  }
];

function findLayer(parent, name) {
    for (var i = 0; i < parent.layers.length; i++) {
        if (parent.layers[i].name === name) return parent.layers[i];
    }
    return null;
}

function hideAllChildren(layerSet) {
    for (var i = 0; i < layerSet.layers.length; i++) {
        layerSet.layers[i].visible = false;
    }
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

function main() {
    if (app.documents.length === 0) {
        alert("Откройте Mannol v9.psd в Photoshop перед запуском скрипта.");
        return;
    }

    var origUnits = app.preferences.rulerUnits;
    app.preferences.rulerUnits = Units.PIXELS;

    try {
        var doc = app.activeDocument;
        var docW = doc.width.as("px");
        var docH = doc.height.as("px");

        var oldGroup = findLayer(doc, "V9_PODIUMS");
        if (oldGroup) oldGroup.remove();

        var podiumGroup = doc.layerSets.add();
        podiumGroup.name = "V9_PODIUMS";

        var canisterLayer = findLayer(doc, "КАНИСТРА");
        var bgGroup = findLayer(doc, "ФОН");
        if (canisterLayer) {
            podiumGroup.move(canisterLayer, ElementPlacement.PLACEAFTER);
        } else if (bgGroup) {
            podiumGroup.move(bgGroup, ElementPlacement.PLACEBEFORE);
        }

        for (var i = 0; i < PODIUMS.length; i++) {
            var item = PODIUMS[i];
            doc.activeLayer = podiumGroup;
            var placed = placeSmartObject(item.file);
            placed.name = item.name;
            placed.move(podiumGroup, ElementPlacement.INSIDE);
            fitToCanvas(placed, docW, docH);
        }

        // Hide all after placing, then enable target visibility
        hideAllChildren(podiumGroup);
        for (var j = 0; j < PODIUMS.length; j++) {
            var lyr = findLayer(podiumGroup, PODIUMS[j].name);
            if (lyr) lyr.visible = PODIUMS[j].visible;
        }

        // Hide old standalone podium layers to avoid overlap
        var oldSingle = findLayer(doc, "PODIUM_SHADOW_1L_v3");
        if (oldSingle) oldSingle.visible = false;
        if (bgGroup) {
            var oldPodium = findLayer(bgGroup, "V9_PODIUM_LIGHT copy");
            if (oldPodium) oldPodium.visible = false;
        }

        alert(
            "Готово! В группу V9_PODIUMS (под КАНИСТРА) загружены все 8 подиумов:\n" +
            "PODIUM_250ML, PODIUM_420ML, PODIUM_1L, PODIUM_4L,\n" +
            "PODIUM_5L, PODIUM_7L, PODIUM_10L, PODIUM_20L (вкл).\n\n" +
            "Проверь и сохрани Mannol v9.psd (Ctrl+S)."
        );
    } catch (e) {
        alert("Ошибка import_v9_podiums.jsx:\n" + e.message + " (line " + e.line + ")");
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
