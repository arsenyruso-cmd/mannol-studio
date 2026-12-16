#target photoshop
app.bringToFront();

/*
 * Mannol Cover Builder — MN8206 (Automatic Plus ATF Dexron III: 1L, 4L, 10L, 20L)
 * Transmission category background (BG_TRANSMISSION), red dots, 3 approvals + fluid color.
 * Run in Photoshop with "Mannol v8.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_mn8206.jsx
 */

var PROJECT_ROOT = "c:/Users/marketolog_td/Desktop/app/mannol-studio";
var SRC_DIR      = PROJECT_ROOT + "/src";
var OUTPUT_DIR   = PROJECT_ROOT + "/output";
var FINAL_DIR    = PROJECT_ROOT + "/final/transmission_oils";

var VARIANTS = [
    {
        sku: "MN8206_1L",
        volumeLayer: "1л",
        canisterName: "MN8206_1_F",
        canisterFile: SRC_DIR + "/MN8206_1_F.png",
        guideName: "1Л",
        shadowName: "Тень 1л"
    },
    {
        sku: "MN8206_4L",
        volumeLayer: "4л",
        canisterName: "MN8206_4_F",
        canisterFile: SRC_DIR + "/MN8206_4_F.png",
        guideName: "4Л",
        shadowName: "Тень 4л"
    },
    {
        sku: "MN8206_10L",
        volumeLayer: "10л",
        canisterName: "MN8206_10_F",
        canisterFile: SRC_DIR + "/MN8206_10_F.png",
        guideName: "10Л",
        shadowName: "Тень 10л"
    },
    {
        sku: "MN8206_20L",
        volumeLayer: "20л",
        canisterName: "MN8206_20",
        canisterFile: SRC_DIR + "/MN8206_20.png",
        guideName: "20Л",
        shadowName: "Тень 20л"
    }
];

var PRODUCT_CONFIG = {
    titleLayer: "МАСЛО трансмиссионное СИНТЕТИЧЕСКОЕ",
    colorLayer: "ЦВЕТ: КРАСНЫЙ",
    approvals: [
        { name: "GM DEXRON III H/G/F", line1: "GM ",       rest: "DEXRON III\rH/G/F", x: 16, y: 555 },
        { name: "FORD MERCON V",       line1: "FORD ",     rest: "MERCON V",          x: 16, y: 740 },
        { name: "ALLISON C4 (TR)",     line1: "ALLISON ",  rest: "C4",                x: 16, y: 870 }
    ],
    dotsLayer: "Точки КРАСНЫЙ",
    bgLayerName: "BG_TRANSMISSION",
    bgFile: OUTPUT_DIR + "/bg_mannol_transmission.jpg",
    bgTargetBounds: { x: 0, y: 0, w: 1000, h: 774 }
};

// -------------------- Helpers --------------------

function ensureFolder(pathStr) {
    var f = new Folder(pathStr);
    if (!f.exists) f.create();
    return f;
}

function normalizeName(s) {
    if (!s) return "";
    return s.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function findLayer(parent, name) {
    if (!name || !parent) return null;
    var target = normalizeName(name);
    for (var i = 0; i < parent.layers.length; i++) {
        if (normalizeName(parent.layers[i].name) === target) {
            return parent.layers[i];
        }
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

function makeRgbColorDesc(r, g, b) {
    var c = new ActionDescriptor();
    c.putDouble(charIDToTypeID("Rd  "), r);
    c.putDouble(charIDToTypeID("Grn "), g);
    c.putDouble(charIDToTypeID("Bl  "), b);
    return c;
}

function makeStyleRange(fromIdx, toIdx, r, g, b, fontName, sizePt, leadingPt) {
    var style = new ActionDescriptor();
    style.putString(stringIDToTypeID("fontPostScriptName"), fontName);
    style.putUnitDouble(charIDToTypeID("Sz  "), charIDToTypeID("#Pnt"), sizePt);
    style.putBoolean(stringIDToTypeID("autoLeading"), false);
    style.putUnitDouble(charIDToTypeID("Ldng"), charIDToTypeID("#Pnt"), leadingPt);
    style.putObject(charIDToTypeID("Clr "), charIDToTypeID("RGBC"), makeRgbColorDesc(r, g, b));

    var range = new ActionDescriptor();
    range.putInteger(charIDToTypeID("From"), fromIdx);
    range.putInteger(charIDToTypeID("T   "), toIdx);
    range.putObject(charIDToTypeID("TxtS"), charIDToTypeID("TxtS"), style);
    return range;
}

function applyTwoToneText(doc, layer, line1, rest) {
    doc.activeLayer = layer;
    var fullText = line1 + "\r" + rest;
    var splitIdx = line1.length + 1;

    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putEnumerated(charIDToTypeID("TxLr"), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc.putReference(charIDToTypeID("null"), ref);

    var textDesc = new ActionDescriptor();
    textDesc.putString(charIDToTypeID("Txt "), fullText);

    var styleList = new ActionList();
    // Line 1: #FECC00 (254, 204, 0), Plateia-Bold 13pt, leading 20pt
    styleList.putObject(charIDToTypeID("Txtt"), makeStyleRange(0, splitIdx, 254, 204, 0, "Plateia-Bold", 13, 20));
    // Line 2+: #FFFFFF (255, 255, 255), Plateia-Bold 13pt, leading 20pt
    styleList.putObject(charIDToTypeID("Txtt"), makeStyleRange(splitIdx, fullText.length, 255, 255, 255, "Plateia-Bold", 13, 20));
    textDesc.putList(charIDToTypeID("Txtt"), styleList);

    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("TxLr"), textDesc);
    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);
}

function ensureApprovalLayer(doc, targetGroup, templateLayer, spec) {
    var lyr = findLayer(targetGroup, spec.name);
    if (!lyr) {
        if (!templateLayer) throw new Error("Template layer not found for approval: " + spec.name);
        lyr = templateLayer.duplicate(targetGroup, ElementPlacement.INSIDE);
        lyr.name = spec.name;
        lyr.visible = true;
        applyTwoToneText(doc, lyr, spec.line1, spec.rest);
        var b = getBoundsPx(lyr);
        lyr.translate(spec.x - b.x, spec.y - b.y);
    }
    return lyr;
}

// -------------------- Main Assembly --------------------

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
        var exported = [];

        // 1. ЧЗ — всегда OFF
        var cz = findLayer(doc, "ЧЗ");
        if (cz) cz.visible = false;

        // 2. Категория: ТРАНСМИССИЯ ON; МОТОРНОЕ, РАЗНОЕ, ДОПУСКИ, ДОПУСКИ допы OFF
        var motorGroup = findLayer(doc, "МОТОРНОЕ");
        var transGroup = findLayer(doc, "ТРАНСМИССИЯ");
        var miscGroup  = findLayer(doc, "РАЗНОЕ");
        var appGroup   = findLayer(doc, "ДОПУСКИ");
        var extraApp   = findLayer(doc, "ДОПУСКИ допы");

        if (motorGroup) motorGroup.visible = false;
        if (miscGroup)  miscGroup.visible = false;
        if (extraApp)   extraApp.visible = false;

        var templateSae = appGroup ? findLayer(appGroup, "SAE 10W-50") : null;
        if (appGroup) appGroup.visible = false;

        if (!transGroup) throw new Error("LayerSet 'ТРАНСМИССИЯ' not found.");
        transGroup.visible = true;
        hideAllChildren(transGroup);

        var titleLyr = findLayer(transGroup, PRODUCT_CONFIG.titleLayer);
        if (titleLyr) {
            titleLyr.visible = true;
        } else {
            alert("Внимание: слой заголовка '" + PRODUCT_CONFIG.titleLayer + "' не найден в ТРАНСМИССИЯ!");
        }

        // 3 допуска в подпапке ТРАНСМИССИЯ -> ДОПУСКИ (GM DEXRON III H/G/F, FORD MERCON V, ALLISON C4)
        var transAppGroup = findLayer(transGroup, "ДОПУСКИ");
        if (!transAppGroup) {
            transAppGroup = transGroup.layerSets.add();
            transAppGroup.name = "ДОПУСКИ";
        }
        transAppGroup.visible = true;
        hideAllChildren(transAppGroup);
        for (var a = 0; a < PRODUCT_CONFIG.approvals.length; a++) {
            var al = ensureApprovalLayer(doc, transAppGroup, templateSae, PRODUCT_CONFIG.approvals[a]);
            al.visible = true;
        }

        // Цвет жидкости внизу всех допусков
        var colorLyr = findLayer(transGroup, PRODUCT_CONFIG.colorLayer);
        if (colorLyr) {
            colorLyr.visible = true;
        } else {
            alert("Внимание: слой '" + PRODUCT_CONFIG.colorLayer + "' не найден в ТРАНСМИССИЯ!");
        }

        // 3. ФОН: BG_TRANSMISSION ON, остальные фоны OFF, Точки КРАСНЫЙ ON
        var bgGroup = findLayer(doc, "ФОН");
        if (bgGroup) {
            bgGroup.visible = true;
            var dotNames = ["Точки КРАСНЫЙ", "Точки ЖЕЛТЫЙ", "Точки СИНЕЗЕЛЕНЫЙ", "Точки ЗЕЛЕНЫЙ", "Точки СИНИЙ"];
            for (var d = 0; d < dotNames.length; d++) {
                var dl = findLayer(bgGroup, dotNames[d]);
                if (dl) dl.visible = (dotNames[d] === PRODUCT_CONFIG.dotsLayer);
            }
            var otherBgs = ["Screenshot_1", "BG_AGRO", "BG_TRUCK"];
            for (var bIdx = 0; bIdx < otherBgs.length; bIdx++) {
                var ob = findLayer(bgGroup, otherBgs[bIdx]);
                if (ob) ob.visible = false;
            }
            var scr1 = findLayer(bgGroup, "Screenshot_1");
            var transBg = findLayer(bgGroup, PRODUCT_CONFIG.bgLayerName);
            if (!transBg) {
                doc.activeLayer = scr1 ? scr1 : bgGroup.layers[bgGroup.layers.length - 1];
                transBg = placeSmartObject(PRODUCT_CONFIG.bgFile);
                transBg.name = PRODUCT_CONFIG.bgLayerName;
                if (scr1) transBg.move(scr1, ElementPlacement.PLACEBEFORE);
                fitLayerToBox(transBg, PRODUCT_CONFIG.bgTargetBounds, "cover");
            }
            transBg.visible = true;
            if (scr1) scr1.visible = false;
        }

        // 4. Проход по всем объёмам MN8206 (1L, 4L, 10L, 20L)
        var volGroup = findLayer(doc, "ОБЪЕМ");
        var volNames = ["100 мл", "250 мл", "420 мл", "950 мл", "1л", "4л", "5л", "7л", "10л", "20л"];
        var canisterSO = findLayer(doc, "КАНИСТРА");
        if (!canisterSO) throw new Error("Layer 'КАНИСТРА' not found.");

        for (var v = 0; v < VARIANTS.length; v++) {
            var variant = VARIANTS[v];

            if (volGroup) {
                volGroup.visible = true;
                for (var i = 0; i < volNames.length; i++) {
                    var vl = findLayer(volGroup, volNames[i]);
                    if (vl) vl.visible = (volNames[i] === variant.volumeLayer);
                }
            }

            var psbDoc = openSmartObject(doc, canisterSO);
            try {
                var guidesGroup   = findLayer(psbDoc, "РАЗМЕТКА");
                var canisterGroup = findLayer(psbDoc, "КАНИСТРА");
                var shadowGroup   = findLayer(psbDoc, "ТЕНЬ");

                var guideBox = { x: 65, y: 60, w: 485, h: 665 };
                if (guidesGroup) {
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

            var outPath = FINAL_DIR + "/" + variant.sku + ".jpg";
            saveJpeg(doc, outPath, 10);
            exported.push(outPath);
        }

        alert("Готово! Сохранены обложки MN8206:\n" + exported.join("\n"));
    } catch (err) {
        alert("Ошибка: " + err.message + " (line " + err.line + ")");
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
