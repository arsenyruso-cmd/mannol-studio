#target photoshop
app.bringToFront();

/*
 * Mannol v9 — Place Real Test Canisters using EXACT v8 РАЗМЕТКА positions & scales
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/place_v9_test_canisters.jsx
 *
 * Opens the "КАНИСТРА" Smart Object, reads the exact v8 "РАЗМЕТКА" guides,
 * and places all 8 test canisters (250ML, 420ML, 1L, 4L, 5L, 7L, 10L, 20L)
 * at their EXACT v8 position & scale into group "V9_TEST_CANISTERS".
 */

var SRC_DIR = "c:/Users/marketolog_td/Desktop/app/mannol-studio/src";

var TEST_CANISTERS = [
    { name: "TEST_250ML", file: SRC_DIR + "/MN7858_120.png", guideName: "1Л",  scaleFactor: 0.86, visible: false },
    { name: "TEST_420ML", file: SRC_DIR + "/MN7858_120.png", guideName: "1Л",  scaleFactor: 0.93, visible: false },
    { name: "TEST_1L",    file: SRC_DIR + "/MN7501_1_F.png", guideName: "1Л",  scaleFactor: 1.00, visible: false },
    { name: "TEST_4L",    file: SRC_DIR + "/MN7501_4_F.png", guideName: "4Л",  scaleFactor: 1.00, visible: true  },
    { name: "TEST_5L",    file: SRC_DIR + "/MN7501_5_F.png", guideName: "5Л",  scaleFactor: 1.00, visible: false },
    { name: "TEST_7L",    file: SRC_DIR + "/MN7501_7_F.png", guideName: null,  customBox: { x: 68, y: 204, w: 485, h: 518 }, visible: false },
    { name: "TEST_10L",   file: SRC_DIR + "/MN7104_10_F.png", guideName: "10Л", scaleFactor: 1.00, visible: false },
    { name: "TEST_20L",   file: SRC_DIR + "/MN7105_20_F.png", guideName: "20Л", scaleFactor: 1.00, visible: false }
];

function findLayer(parent, name) {
    if (!name) return null;
    for (var i = 0; i < parent.layers.length; i++) {
        if (parent.layers[i].name === name) return parent.layers[i];
    }
    return null;
}

function hideAllChildren(parent) {
    for (var i = 0; i < parent.layers.length; i++) {
        parent.layers[i].visible = false;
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

function openSmartObject(doc, layer) {
    doc.activeLayer = layer;
    executeAction(stringIDToTypeID("placedLayerEditContents"), new ActionDescriptor(), DialogModes.NO);
    return app.activeDocument;
}

function fitLayerToBox(layer, box, scaleFactor) {
    var cur = getBoundsPx(layer);
    if (cur.w <= 0 || cur.h <= 0) return;
    var factor = scaleFactor || 1.0;
    var scale = Math.min((box.w / cur.w) * 100, (box.h / cur.h) * 100) * factor;
    layer.resize(scale, scale, AnchorPosition.MIDDLECENTER);
    var after = getBoundsPx(layer);
    var dx = (box.x + box.w / 2) - (after.x + after.w / 2);
    var dy = (box.y + box.h) - (after.y + after.h);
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
        var mainDoc = app.activeDocument;
        var canisterLayer = findLayer(mainDoc, "КАНИСТРА");
        if (!canisterLayer) {
            throw new Error("Слой 'КАНИСТРА' не найден в " + mainDoc.name);
        }
        canisterLayer.visible = true;

        // Open Smart Object "КАНИСТРА"
        var soDoc = openSmartObject(mainDoc, canisterLayer);
        var guideGroup = findLayer(soDoc, "РАЗМЕТКА");
        if (!guideGroup) {
            throw new Error("Группа 'РАЗМЕТКА' не найдена внутри смарт-объекта КАНИСТРА.");
        }

        // Remove previous V9_TEST_CANISTERS if re-running
        var oldTest = findLayer(soDoc, "V9_TEST_CANISTERS");
        if (oldTest) oldTest.remove();

        var testGroup = soDoc.layerSets.add();
        testGroup.name = "V9_TEST_CANISTERS";

        for (var i = 0; i < TEST_CANISTERS.length; i++) {
            var item = TEST_CANISTERS[i];
            var box = item.customBox;
            if (!box && item.guideName) {
                var guideLyr = findLayer(guideGroup, item.guideName);
                if (!guideLyr) throw new Error("Направляющая '" + item.guideName + "' не найдена в РАЗМЕТКА.");
                box = getBoundsPx(guideLyr);
            }

            soDoc.activeLayer = testGroup;
            var placed = placeSmartObject(item.file);
            placed.name = item.name;
            placed.move(testGroup, ElementPlacement.INSIDE);
            fitLayerToBox(placed, box, item.scaleFactor);
        }

        // Hide all other top-level layers in SO except V9_TEST_CANISTERS
        hideAllChildren(soDoc);
        testGroup.visible = true;

        // Apply target visibility inside V9_TEST_CANISTERS (after placing all!)
        hideAllChildren(testGroup);
        for (var j = 0; j < TEST_CANISTERS.length; j++) {
            var lyr = findLayer(testGroup, TEST_CANISTERS[j].name);
            if (lyr) lyr.visible = TEST_CANISTERS[j].visible;
        }

        soDoc.save();
        soDoc.close(SaveOptions.SAVECHANGES);

        alert(
            "Готово! Все 8 тестовых канистр вставлены внутрь смарт-объекта КАНИСТРА\n" +
            "РОВНО по позициям и масштабам из v8 (РАЗМЕТКА)!\n\n" +
            "Сейчас включена TEST_4L. Открой двойным кликом КАНИСТРА, чтобы переключать/двигать литражи."
        );
    } catch (e) {
        alert("Ошибка place_v9_test_canisters.jsx:\n" + e.message + " (line " + e.line + ")");
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
