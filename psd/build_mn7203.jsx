#target photoshop
app.bringToFront();

/*
 * Mannol Cover Builder — MN7203 (1L & 4L)
 * Run in Photoshop with "Mannol v8.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_mn7203.jsx
 */

var PROJECT_ROOT = "c:/Users/marketolog_td/Desktop/app/mannol-studio";
var SRC_DIR      = PROJECT_ROOT + "/src";
var OUTPUT_DIR   = PROJECT_ROOT + "/output";
var FINAL_DIR    = PROJECT_ROOT + "/final";

var VARIANTS = [
    {
        sku: "MN7203_1L",
        volumeLayer: "1л",
        canisterName: "MN7203_1_F",
        canisterFile: SRC_DIR + "/MN7203_1_F.png",
        guideName: "1Л",
        shadowName: "Тень 1л"
    },
    {
        sku: "MN7203_4L",
        volumeLayer: "4л",
        canisterName: "MN7203_4_F",
        canisterFile: SRC_DIR + "/MN7203_4_F.png",
        guideName: "4Л",
        shadowName: "Тень 4л"
    }
];

var PRODUCT_CONFIG = {
    categoryGroup: "МОТОРНОЕ",
    titleLayer: "МАСЛО МОТОРНОЕ МИНЕРАЛЬНОЕ",
    subtitleLayer: "для 4-T двигателей",
    saeLayerName: "SAE  30",
    saeText: "SAE \r30",
    saeTemplateLayer: "SAE  10W-50",
    approvalLayers: ["API   SL", "JASO  MA/MA2"],
    dotsLayer: "Точки СИНИЙ",
    bgLayerName: "BG_AGRO",
    bgFile: OUTPUT_DIR + "/bg_mannol_agro.jpg",
    bgTargetBounds: { x: 0, y: 0, w: 1000, h: 774 }
};

// -------------------- Helpers --------------------

function ensureFolder(pathStr) {
    var f = new Folder(pathStr);
    if (!f.exists) f.create();
    return f;
}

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
    if (!fileRef.exists) {
        throw new Error("File not found: " + filePath);
    }
    var desc = new ActionDescriptor();
    desc.putPath(charIDToTypeID("null"), fileRef);
    desc.putEnumerated(charIDToTypeID("FTcs"), charIDToTypeID("QCSt"), charIDToTypeID("Qcsa"));
    executeAction(charIDToTypeID("Plc "), desc, DialogModes.NO);
    return app.activeDocument.activeLayer;
}

function fitLayerToBox(layer, box, mode) {
    // mode: "contain-bottom" (for canisters) or "cover" (for backgrounds)
    var cur = getBoundsPx(layer);
    if (cur.w <= 0 || cur.h <= 0) return;

    var scaleX = (box.w / cur.w) * 100;
    var scaleY = (box.h / cur.h) * 100;
    var scale = (mode === "cover") ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);

    layer.resize(scale, scale, AnchorPosition.MIDDLECENTER);

    var after = getBoundsPx(layer);
    var targetCenterX = box.x + box.w / 2;
    var curCenterX = after.x + after.w / 2;
    var dx = targetCenterX - curCenterX;

    var dy;
    if (mode === "contain-bottom") {
        dy = (box.y + box.h) - (after.y + after.h);
    } else {
        var targetCenterY = box.y + box.h / 2;
        var curCenterY = after.y + after.h / 2;
        dy = targetCenterY - curCenterY;
    }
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

function setTwoLineSpecText(layer, line1, line2, size1, size2, leadingPt) {
    // Sets "line1\rline2" with line1 in #FECC00 (size1 pt) and line2 in #FFFFFF (size2 pt)
    app.activeDocument.activeLayer = layer;
    var fullText = line1 + "\r" + line2;
    var len1 = line1.length + 1; // include \r
    var lenTotal = fullText.length;

    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putEnumerated(charIDToTypeID("TxLr"), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc.putReference(charIDToTypeID("null"), ref);

    var txDesc = new ActionDescriptor();
    txDesc.putString(charIDToTypeID("Txt "), fullText);

    var styleList = new ActionList();

    // Style 1: Yellow (line 1)
    var r1 = new ActionDescriptor();
    r1.putInteger(charIDToTypeID("From"), 0);
    r1.putInteger(charIDToTypeID("T   "), len1);
    var s1 = new ActionDescriptor();
    s1.putString(stringIDToTypeID("fontPostScriptName"), "Plateia-Bold");
    s1.putUnitDouble(charIDToTypeID("Sz  "), charIDToTypeID("#Pnt"), size1);
    s1.putBoolean(stringIDToTypeID("autoLeading"), false);
    s1.putUnitDouble(charIDToTypeID("Ldng"), charIDToTypeID("#Pnt"), leadingPt);
    var c1 = new ActionDescriptor();
    c1.putDouble(charIDToTypeID("Rd  "), 254);
    c1.putDouble(charIDToTypeID("Grn "), 204);
    c1.putDouble(charIDToTypeID("Bl  "), 0);
    s1.putObject(charIDToTypeID("Clr "), charIDToTypeID("RGBC"), c1);
    r1.putObject(charIDToTypeID("TxtS"), charIDToTypeID("TxtS"), s1);
    styleList.putObject(charIDToTypeID("Txtt"), r1);

    // Style 2: White (line 2)
    var r2 = new ActionDescriptor();
    r2.putInteger(charIDToTypeID("From"), len1);
    r2.putInteger(charIDToTypeID("T   "), lenTotal);
    var s2 = new ActionDescriptor();
    s2.putString(stringIDToTypeID("fontPostScriptName"), "Plateia-Bold");
    s2.putUnitDouble(charIDToTypeID("Sz  "), charIDToTypeID("#Pnt"), size2);
    s2.putBoolean(stringIDToTypeID("autoLeading"), false);
    s2.putUnitDouble(charIDToTypeID("Ldng"), charIDToTypeID("#Pnt"), leadingPt);
    var c2 = new ActionDescriptor();
    c2.putDouble(charIDToTypeID("Rd  "), 255);
    c2.putDouble(charIDToTypeID("Grn "), 255);
    c2.putDouble(charIDToTypeID("Bl  "), 255);
    s2.putObject(charIDToTypeID("Clr "), charIDToTypeID("RGBC"), c2);
    r2.putObject(charIDToTypeID("TxtS"), charIDToTypeID("TxtS"), s2);
    styleList.putObject(charIDToTypeID("Txtt"), r2);

    txDesc.putList(charIDToTypeID("Txtt"), styleList);
    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("TxLr"), txDesc);
    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);
}

// -------------------- Main Assembly --------------------

function setupStaticProductLayers(doc, cfg) {
    // 1. Honest Sign (ЧЗ) — always OFF
    var cz = findLayer(doc, "ЧЗ");
    if (cz) cz.visible = false;

    // 2. Category groups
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
        var subLyr   = findLayer(motorGroup, cfg.subtitleLayer);
        if (titleLyr) titleLyr.visible = true;
        if (subLyr)   subLyr.visible = true;
    }

    // 3. Approvals (ДОПУСКИ)
    var appGroup = findLayer(doc, "ДОПУСКИ");
    if (appGroup) {
        appGroup.visible = true;
        hideAllChildren(appGroup);

        // SAE 30 (use existing if present; otherwise create with exact 2-tone styling)
        var saeLyr = findLayer(appGroup, cfg.saeLayerName) || findLayer(appGroup, "SAE 30");
        if (!saeLyr) {
            var tpl = findLayer(appGroup, cfg.saeTemplateLayer);
            if (tpl) {
                saeLyr = tpl.duplicate(appGroup, ElementPlacement.PLACEATBEGINNING);
                saeLyr.name = cfg.saeLayerName;
                setTwoLineSpecText(saeLyr, "SAE ", "30", 13, 18, 20);
            }
        }
        if (saeLyr) saeLyr.visible = true;

        // API SL, JASO MA/MA2
        for (var i = 0; i < cfg.approvalLayers.length; i++) {
            var lyr = findLayer(appGroup, cfg.approvalLayers[i]);
            if (lyr) lyr.visible = true;
        }
    }

    // 4. Background (ФОН)
    var bgGroup = findLayer(doc, "ФОН");
    if (bgGroup) {
        bgGroup.visible = true;

        // Dots color
        var dotNames = ["Точки КРАСНЫЙ", "Точки ЖЕЛТЫЙ", "Точки СИНЕЗЕЛЕНЫЙ", "Точки ЗЕЛЕНЫЙ", "Точки СИНИЙ"];
        for (var d = 0; d < dotNames.length; d++) {
            var dotLyr = findLayer(bgGroup, dotNames[d]);
            if (dotLyr) dotLyr.visible = (dotNames[d] === cfg.dotsLayer);
        }

        // Agro background image
        var scr1 = findLayer(bgGroup, "Screenshot_1");
        var agroBg = findLayer(bgGroup, cfg.bgLayerName);
        if (!agroBg) {
            doc.activeLayer = scr1 ? scr1 : bgGroup.layers[bgGroup.layers.length - 1];
            agroBg = placeSmartObject(cfg.bgFile);
            agroBg.name = cfg.bgLayerName;
            if (scr1) {
                agroBg.move(scr1, ElementPlacement.PLACEBEFORE);
            }
            fitLayerToBox(agroBg, cfg.bgTargetBounds, "cover");
        }
        agroBg.visible = true;
        if (scr1) scr1.visible = false;
    }
}

function setVolumeBadge(doc, volumeLayerName) {
    var volGroup = findLayer(doc, "ОБЪЕМ");
    if (!volGroup) return;
    volGroup.visible = true;

    var volNames = ["950 мл", "1л", "4л", "5л", "7л", "10л", "20л"];
    for (var i = 0; i < volNames.length; i++) {
        var lyr = findLayer(volGroup, volNames[i]);
        if (lyr) lyr.visible = (volNames[i] === volumeLayerName);
    }
}

function updateCanisterSmartObject(doc, variant) {
    var canisterSO = findLayer(doc, "КАНИСТРА");
    if (!canisterSO) throw new Error("Layer 'КАНИСТРА' not found in main PSD.");

    var psbDoc = openSmartObject(doc, canisterSO);
    try {
        var guidesGroup   = findLayer(psbDoc, "РАЗМЕТКА");
        var canisterGroup = findLayer(psbDoc, "КАНИСТРА");
        var shadowGroup   = findLayer(psbDoc, "ТЕНЬ");

        // 1. Target guide box
        var guideBox = { x: 40, y: 68, w: 550, h: 670 };
        if (guidesGroup) {
            var guideLyr = findLayer(guidesGroup, variant.guideName);
            if (guideLyr) {
                var wasVis = guideLyr.visible;
                guideLyr.visible = true;
                guideBox = getBoundsPx(guideLyr);
                guideLyr.visible = wasVis;
            }
        }

        // 2. Canister layer
        if (canisterGroup) {
            canisterGroup.visible = true;
            hideAllChildren(canisterGroup);

            var targetCan = findLayer(canisterGroup, variant.canisterName);
            if (!targetCan) {
                psbDoc.activeLayer = canisterGroup.layers[0];
                targetCan = placeSmartObject(variant.canisterFile);
                targetCan.name = variant.canisterName;
                targetCan.move(canisterGroup, ElementPlacement.INSIDE);
                fitLayerToBox(targetCan, guideBox, "contain-bottom");
            }
            targetCan.visible = true;
        }

        // 3. Shadow layer
        if (shadowGroup) {
            shadowGroup.visible = true;
            hideAllChildren(shadowGroup);
            var shLyr = findLayer(shadowGroup, variant.shadowName);
            if (shLyr) shLyr.visible = true;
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
