#target photoshop
app.bringToFront();

/*
 * Mannol Cover Builder — MN7104 (TS-4 SHPD 15W-40, 10L & 20L, Truck BG)
 * Run in Photoshop with "Mannol v8.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_mn7104.jsx
 */

var PROJECT_ROOT = "c:/Users/marketolog_td/Desktop/app/mannol-studio";
var SRC_DIR      = PROJECT_ROOT + "/src";
var OUTPUT_DIR   = PROJECT_ROOT + "/output";
var FINAL_DIR    = PROJECT_ROOT + "/final";

var VARIANTS = [
    {
        sku: "MN7104_10L",
        volumeLayer: "10л",
        canisterName: "MN7104_10_F",
        canisterFile: SRC_DIR + "/MN7104_10_F.png",
        guideName: "10Л",
        shadowName: "Тень 10л"
    },
    {
        sku: "MN7104_20L",
        volumeLayer: "20л",
        canisterName: "MN7104_20_F",
        canisterFile: SRC_DIR + "/MN7104_20_F.png",
        guideName: "20Л",
        shadowName: "Тень 20л"
    }
];

var PRODUCT_CONFIG = {
    titleLayer: "МАСЛО МОТОРНОЕ ПОЛУСИНТЕТИКА + ESTERS",
    approvalLayers: ["SAE  15W-40", "API   CI-4Plus CH-4", "ACEA  E7 A3/B4"],
    dotsLayer: "Точки ЖЕЛТЫЙ",
    bgLayerName: "BG_TRUCK",
    bgFile: OUTPUT_DIR + "/bg_mannol_truck.jpg",
    bgTargetBounds: { x: 0, y: 0, w: 1000, h: 774 }
};

// -------------------- Helpers --------------------

function ensureFolder(pathStr) {
    var f = new Folder(pathStr);
    if (!f.exists) f.create();
    return f;
}

function normalizeSpaces(s) {
    return s.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function findLayer(parent, name) {
    if (!name) return null;
    for (var i = 0; i < parent.layers.length; i++) {
        if (parent.layers[i].name === name) return parent.layers[i];
    }
    var targetNorm = normalizeSpaces(name);
    for (var j = 0; j < parent.layers.length; j++) {
        if (normalizeSpaces(parent.layers[j].name) === targetNorm) return parent.layers[j];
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

function fitLayerToBox(layer, box, mode) {
    var cur = getBoundsPx(layer);
    if (cur.w <= 0 || cur.h <= 0) return;
    var scaleX = (box.w / cur.w) * 100;
    var scaleY = (box.h / cur.h) * 100;
    var scale = (mode === "cover") ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
    layer.resize(scale, scale, AnchorPosition.MIDDLECENTER);
    var after = getBoundsPx(layer);
    var dx = (box.x + box.w / 2) - (after.x + after.w / 2);
    var dy = (mode === "cover")
        ? ((box.y + box.h / 2) - (after.y + after.h / 2))
        : ((box.y + box.h) - (after.y + after.h));
    layer.translate(dx, dy);
}

function openSmartObject(doc, layer) {
    doc.activeLayer = layer;
    executeAction(stringIDToTypeID("placedLayerEditContents"), new ActionDescriptor(), DialogModes.NO);
    return app.activeDocument;
}

function saveJpeg(doc, outPath, quality) {
    var outFile = new File(outPath);
    var opts = new JPEGSaveOptions();
    opts.quality = quality || 10;
    opts.embedColorProfile = true;
    opts.formatOptions = FormatOptions.STANDARDBASELINE;
    doc.saveAs(outFile, opts, true, Extension.LOWERCASE);
}

// -------------------- Main Assembly --------------------

function setupStaticProductLayers(doc, cfg) {
    var cz = findLayer(doc, "ЧЗ");
    if (cz) cz.visible = false;

    var motorGroup = findLayer(doc, "МОТОРНОЕ");
    var transGroup = findLayer(doc, "ТРАНСМИССИЯ");
    var miscGroup  = findLayer(doc, "РАЗНОЕ");
    var extraApp   = findLayer(doc, "ДОПУСКИ допы");

    if (transGroup) transGroup.visible = false;
    if (miscGroup)  miscGroup.visible = false;
    if (extraApp)   extraApp.visible = false;

    if (motorGroup) {
        motorGroup.visible = true;
        hideAllChildren(motorGroup);
        var titleLyr = findLayer(motorGroup, cfg.titleLayer);
        if (titleLyr) titleLyr.visible = true;
    }

    var appGroup = findLayer(doc, "ДОПУСКИ");
    if (appGroup) {
        appGroup.visible = true;
        hideAllChildren(appGroup);
        for (var a = 0; a < cfg.approvalLayers.length; a++) {
            var name = cfg.approvalLayers[a];
            var al = findLayer(appGroup, name);
            if (!al && name.indexOf("CI-4Plus") !== -1) {
                for (var k = 0; k < appGroup.layers.length; k++) {
                    if (appGroup.layers[k].name.indexOf("CI-4Plus") !== -1) {
                        al = appGroup.layers[k];
                        break;
                    }
                }
            }
            if (al) {
                al.visible = true;
            } else {
                alert("Внимание: слой '" + name + "' не найден в папке ДОПУСКИ!");
            }
        }
    }

    var bgGroup = findLayer(doc, "ФОН");
    if (bgGroup) {
        bgGroup.visible = true;
        var dotNames = ["Точки КРАСНЫЙ", "Точки ЖЕЛТЫЙ", "Точки СИНЕЗЕЛЕНЫЙ", "Точки ЗЕЛЕНЫЙ", "Точки СИНИЙ"];
        for (var d = 0; d < dotNames.length; d++) {
            var dl = findLayer(bgGroup, dotNames[d]);
            if (dl) dl.visible = (dotNames[d] === cfg.dotsLayer);
        }
        var agroBg = findLayer(bgGroup, "BG_AGRO");
        if (agroBg) agroBg.visible = false;
        var scr1 = findLayer(bgGroup, "Screenshot_1");
        var truckBg = findLayer(bgGroup, cfg.bgLayerName);
        if (!truckBg) {
            doc.activeLayer = scr1 ? scr1 : bgGroup.layers[bgGroup.layers.length - 1];
            truckBg = placeSmartObject(cfg.bgFile);
            truckBg.name = cfg.bgLayerName;
            if (scr1) truckBg.move(scr1, ElementPlacement.PLACEBEFORE);
            fitLayerToBox(truckBg, cfg.bgTargetBounds, "cover");
        }
        truckBg.visible = true;
        if (scr1) scr1.visible = false;
    }
}

function setVolumeBadge(doc, volumeLayerName) {
    var volGroup = findLayer(doc, "ОБЪЕМ");
    if (!volGroup) return;
    volGroup.visible = true;
    var volNames = ["100 мл", "250 мл", "420 мл", "950 мл", "1л", "4л", "5л", "7л", "10л", "20л"];
    for (var i = 0; i < volNames.length; i++) {
        var vl = findLayer(volGroup, volNames[i]);
        if (vl) vl.visible = (volNames[i] === volumeLayerName);
    }
}

function updateCanisterSmartObject(doc, variant) {
    var canisterSO = findLayer(doc, "КАНИСТРА");
    if (!canisterSO) throw new Error("Layer 'КАНИСТРА' not found.");
    var psbDoc = openSmartObject(doc, canisterSO);
    try {
        var guidesGroup   = findLayer(psbDoc, "РАЗМЕТКА");
        var canisterGroup = findLayer(psbDoc, "КАНИСТРА");
        var shadowGroup   = findLayer(psbDoc, "ТЕНЬ");

        var guideBox = { x: 65, y: 60, w: 486, h: 666 };
        if (guidesGroup && variant.guideName) {
            var gl = findLayer(guidesGroup, variant.guideName);
            if (gl) {
                var wasVis = gl.visible;
                gl.visible = true;
                guideBox = getBoundsPx(gl);
                gl.visible = wasVis;
            }
        }

        if (canisterGroup) {
            canisterGroup.visible = true;
            var targetCan = findLayer(canisterGroup, variant.canisterName);
            if (!targetCan) {
                psbDoc.activeLayer = canisterGroup.layers[0];
                targetCan = placeSmartObject(variant.canisterFile);
                targetCan.name = variant.canisterName;
                targetCan.move(canisterGroup, ElementPlacement.INSIDE);
                fitLayerToBox(targetCan, guideBox, "contain-bottom");
            }
            hideAllChildren(canisterGroup);
            targetCan.visible = true;
        }

        if (shadowGroup) {
            shadowGroup.visible = true;
            hideAllChildren(shadowGroup);
            var sh = findLayer(shadowGroup, variant.shadowName);
            if (sh) sh.visible = true;
        }

        psbDoc.close(SaveOptions.SAVECHANGES);
    } catch (e) {
        psbDoc.close(SaveOptions.DONOTSAVECHANGES);
        throw e;
    }
    app.activeDocument = doc;
}

function main() {
    if (app.documents.length === 0) {
        alert("Откройте Mannol v8.psd перед запуском скрипта.");
        return;
    }

    var origUnits = app.preferences.rulerUnits;
    app.preferences.rulerUnits = Units.PIXELS;

    try {
        ensureFolder(FINAL_DIR);
        var doc = app.activeDocument;

        setupStaticProductLayers(doc, PRODUCT_CONFIG);

        var exported = [];
        for (var i = 0; i < VARIANTS.length; i++) {
            var v = VARIANTS[i];
            setVolumeBadge(doc, v.volumeLayer);
            updateCanisterSmartObject(doc, v);

            var outPath = FINAL_DIR + "/" + v.sku + ".jpg";
            saveJpeg(doc, outPath, 10);
            exported.push(outPath);
        }

        alert("Готово! Сохранены обложки:\n" + exported.join("\n"));
    } catch (err) {
        alert("Ошибка: " + err.message + " (line " + err.line + ")");
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
