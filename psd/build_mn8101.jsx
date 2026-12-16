#target photoshop
app.bringToFront();

/*
 * Mannol Cover Builder — MN8101 (FWD 75W-85 GL-4: 1L, 4L, 20L)
 * Transmission category background (BG_TRANSMISSION), yellow dots, 3 approvals + "и др." + fluid color.
 * Run in Photoshop with "Mannol v8.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_mn8101.jsx
 */

var PROJECT_ROOT = "c:/Users/marketolog_td/Desktop/app/mannol-studio";
var SRC_DIR      = PROJECT_ROOT + "/src";
var OUTPUT_DIR   = PROJECT_ROOT + "/output";
var FINAL_DIR    = PROJECT_ROOT + "/final/transmission_oils";

var MAX_LEFT_WIDTH  = 415; // x=17 + 415 = 432 px (safe margin before canister)
var MAX_APP_HEIGHT  = 96;  // matches tuned VW G 052 162 height (98px)
var APP_START_Y     = 535;
var APP_GAP_Y       = 28;  // clean breathing room between approvals

var VARIANTS = [
    {
        sku: "MN8101_1L",
        volumeLayer: "1л",
        canisterName: "MN8101_1_F",
        canisterFile: SRC_DIR + "/MN8101_1_F.png",
        guideName: "1Л",
        shadowName: "Тень 1л"
    },
    {
        sku: "MN8101_4L",
        volumeLayer: "4л",
        canisterName: "MN8101_4_F",
        canisterFile: SRC_DIR + "/MN8101_4_F.png",
        guideName: "4Л",
        shadowName: "Тень 4л"
    },
    {
        sku: "MN8101_20L",
        volumeLayer: "20л",
        canisterName: "MN8101_20_F",
        canisterFile: SRC_DIR + "/MN8101_20_F.png",
        guideName: "20Л",
        shadowName: "Тень 20л"
    }
];

var PRODUCT_CONFIG = {
    titleLayer: "МАСЛО трансмиссионное ПОЛУСИНТЕТИКА",
    titleTemplate: "МАСЛО трансмиссионное СИНТЕТИЧЕСКОЕ",
    titleContents: "МАСЛО \rтрансмиссионное\rПОЛУСИНТЕТИКА",
    colorLayer: "ЦВЕТ: ЖЕЛТЫЙ",
    colorPos: { x: 21, y: 993 },
    approvals: [
        { name: "SAE 75W-85 (TR)",   line1: "SAE ", line2: "75W-85",      x: 17 },
        { name: "API GL-4 / MT-1",   line1: "API ", line2: "GL-4 / MT-1", x: 17 },
        { name: "MIL L 2105",        line1: "MIL ", line2: "L 2105",      x: 16 }
    ],
    etcLayerName: "и др.",
    dotsLayer: "Точки ЖЕЛТЫЙ",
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

function clampBox(layer, maxW, maxH) {
    var b = getBoundsPx(layer);
    var scale = 100;
    if (maxW && b.w > maxW && b.w > 0) scale = Math.min(scale, (maxW / b.w) * 100);
    if (maxH && b.h > maxH && b.h > 0) scale = Math.min(scale, (maxH / b.h) * 100);
    if (scale < 100) {
        layer.resize(scale, scale, AnchorPosition.TOPLEFT);
    }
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

function applyTwoToneText(doc, layer, line1, line2) {
    doc.activeLayer = layer;
    var fullText = line1 + "\r" + line2;
    var splitIdx = line1.length + 1;

    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putEnumerated(charIDToTypeID("TxLr"), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc.putReference(charIDToTypeID("null"), ref);

    var textDesc = new ActionDescriptor();
    textDesc.putString(charIDToTypeID("Txt "), fullText);

    var styleList = new ActionList();
    styleList.putObject(charIDToTypeID("Txtt"), makeStyleRange(0, splitIdx, 254, 204, 0, "Plateia-Bold", 13, 20));
    styleList.putObject(charIDToTypeID("Txtt"), makeStyleRange(splitIdx, fullText.length, 255, 255, 255, "Plateia-Bold", 13, 20));
    textDesc.putList(charIDToTypeID("Txtt"), styleList);

    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("TxLr"), textDesc);
    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);
}

function applyTwoToneTitle(doc, layer, topLines, bottomLine) {
    doc.activeLayer = layer;
    var fullText = topLines + "\r" + bottomLine;
    var splitIdx = topLines.length + 1;

    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putEnumerated(charIDToTypeID("TxLr"), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc.putReference(charIDToTypeID("null"), ref);

    var textDesc = new ActionDescriptor();
    textDesc.putString(charIDToTypeID("Txt "), fullText);

    var styleList = new ActionList();
    // Lines 1-2 ("МАСЛО \rтрансмиссионное"): #FECC00
    styleList.putObject(charIDToTypeID("Txtt"), makeStyleRange(0, splitIdx, 254, 204, 0, "Plateia-Bold", 18, 22));
    // Line 3 ("ПОЛУСИНТЕТИКА"): #FFFFFF
    styleList.putObject(charIDToTypeID("Txtt"), makeStyleRange(splitIdx, fullText.length, 255, 255, 255, "Plateia-Bold", 18, 22));
    textDesc.putList(charIDToTypeID("Txtt"), styleList);

    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("TxLr"), textDesc);
    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);
}

function applyTwoToneColorLabel(doc, layer, labelLine, valueLine, r, g, b) {
    doc.activeLayer = layer;
    var fullText = labelLine + "\r" + valueLine;
    var splitIdx = labelLine.length + 1;

    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putEnumerated(charIDToTypeID("TxLr"), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc.putReference(charIDToTypeID("null"), ref);

    var textDesc = new ActionDescriptor();
    textDesc.putString(charIDToTypeID("Txt "), fullText);

    var styleList = new ActionList();
    styleList.putObject(charIDToTypeID("Txtt"), makeStyleRange(0, splitIdx, 255, 255, 255, "ConthraxSb-Regular", 24, 30));
    styleList.putObject(charIDToTypeID("Txtt"), makeStyleRange(splitIdx, fullText.length, r, g, b, "ConthraxSb-Regular", 24, 30));
    textDesc.putList(charIDToTypeID("Txtt"), styleList);

    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("TxLr"), textDesc);
    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);
}

function ensureApprovalLayer(doc, targetGroup, templateLayer, spec, targetY) {
    var lyr = findLayer(targetGroup, spec.name);
    if (!lyr) {
        if (!templateLayer) throw new Error("Template layer not found for approval: " + spec.name);
        lyr = templateLayer.duplicate(targetGroup, ElementPlacement.INSIDE);
        lyr.name = spec.name;
        lyr.visible = true;
        applyTwoToneText(doc, lyr, spec.line1, spec.line2);
    }
    lyr.visible = true;
    clampBox(lyr, MAX_LEFT_WIDTH, MAX_APP_HEIGHT);
    var b = getBoundsPx(lyr);
    lyr.translate(spec.x - b.x, targetY - b.y);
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

        var fallbackSae = appGroup ? findLayer(appGroup, "SAE 10W-50") : null;
        if (appGroup) appGroup.visible = false;

        if (!transGroup) throw new Error("LayerSet 'ТРАНСМИССИЯ' not found.");
        transGroup.visible = true;
        hideAllChildren(transGroup);

        // Заголовок: МАСЛО трансмиссионное (жёлтый) / ПОЛУСИНТЕТИКА (белый)
        var titleLyr = findLayer(transGroup, PRODUCT_CONFIG.titleLayer);
        if (!titleLyr) {
            var titleTpl = findLayer(transGroup, PRODUCT_CONFIG.titleTemplate);
            if (!titleTpl) throw new Error("Template title layer not found: " + PRODUCT_CONFIG.titleTemplate);
            titleLyr = titleTpl.duplicate(transGroup, ElementPlacement.INSIDE);
            titleLyr.name = PRODUCT_CONFIG.titleLayer;
        }
        titleLyr.visible = true;
        applyTwoToneTitle(doc, titleLyr, "МАСЛО \rтрансмиссионное", "ПОЛУСИНТЕТИКА");

        // 3 допуска + "и др." в подпапке ТРАНСМИССИЯ -> ДОПУСКИ
        var transAppGroup = findLayer(transGroup, "ДОПУСКИ");
        if (!transAppGroup) {
            transAppGroup = transGroup.layerSets.add();
            transAppGroup.name = "ДОПУСКИ";
        }
        var templateApp = findLayer(transAppGroup, "VW G 052 162") || fallbackSae;
        transAppGroup.visible = true;
        hideAllChildren(transAppGroup);

        var curY = APP_START_Y;
        for (var a = 0; a < PRODUCT_CONFIG.approvals.length; a++) {
            var al = ensureApprovalLayer(doc, transAppGroup, templateApp, PRODUCT_CONFIG.approvals[a], curY);
            var ab = getBoundsPx(al);
            curY = ab.y + ab.h + APP_GAP_Y;
        }

        var etcLyr = findLayer(transAppGroup, PRODUCT_CONFIG.etcLayerName);
        if (etcLyr) {
            etcLyr.visible = true;
            var eb = getBoundsPx(etcLyr);
            etcLyr.translate(17 - eb.x, curY - eb.y);
        }

        // Цвет жидкости внизу: ЦВЕТ: (белый) / ЖЕЛТЫЙ (акцентный #FECC00)
        var colorLyr = findLayer(transGroup, PRODUCT_CONFIG.colorLayer);
        if (!colorLyr) {
            var colorTpl = findLayer(transGroup, "ЦВЕТ: КРАСНЫЙ");
            if (!colorTpl) throw new Error("Template color layer not found.");
            colorLyr = colorTpl.duplicate(transGroup, ElementPlacement.INSIDE);
            colorLyr.name = PRODUCT_CONFIG.colorLayer;
        }
        colorLyr.visible = true;
        applyTwoToneColorLabel(doc, colorLyr, "ЦВЕТ:", "ЖЕЛТЫЙ", 254, 204, 0);
        clampBox(colorLyr, MAX_LEFT_WIDTH, 70);
        var cb = getBoundsPx(colorLyr);
        colorLyr.translate(PRODUCT_CONFIG.colorPos.x - cb.x, PRODUCT_CONFIG.colorPos.y - cb.y);

        // 3. ФОН: BG_TRANSMISSION ON, остальные фоны OFF, Точки ЖЕЛТЫЙ ON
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

        // 4. Проход по всем объёмам MN8101 (1L, 4L, 20L)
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

        alert("Готово! Сохранены обложки MN8101:\n" + exported.join("\n"));
    } catch (err) {
        alert("Ошибка: " + err.message + " (line " + err.line + ")");
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
