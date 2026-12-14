#target photoshop
app.bringToFront();

/*
 * Mannol Cover Builder — MN7501 (Classic 10W-40, 1L / 4L / 5L / 7L / 20L)
 * Run in Photoshop with "Mannol v8.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_mn7501.jsx
 */

var PROJECT_ROOT = "c:/Users/marketolog_td/Desktop/app/mannol-studio";
var SRC_DIR      = PROJECT_ROOT + "/src";
var FINAL_DIR    = PROJECT_ROOT + "/final";

var VARIANTS = [
    {
        sku: "MN7501_1L",
        volumeLayer: "1л",
        canisterName: "MN7501_1_F",
        canisterFile: SRC_DIR + "/MN7501_1_F.png",
        guideName: "1Л",
        shadowName: "Тень 1л"
    },
    {
        sku: "MN7501_4L",
        volumeLayer: "4л",
        canisterName: "MN7501_4_F",
        canisterFile: SRC_DIR + "/MN7501_4_F.png",
        guideName: "4Л",
        shadowName: "Тень 4л"
    },
    {
        sku: "MN7501_5L",
        volumeLayer: "5л",
        canisterName: "MN7501_5_F",
        canisterFile: SRC_DIR + "/MN7501_5_F.png",
        guideName: "5Л",
        shadowName: "Тень 5л"
    },
    {
        sku: "MN7501_7L",
        volumeLayer: "7л",
        canisterName: "MN7501_7_F",
        canisterFile: SRC_DIR + "/MN7501_7_F.png",
        guideName: null,
        customBox: { x: 68, y: 204, w: 485, h: 518 },
        shadowName: "Тень 7л"
    },
    {
        sku: "MN7501_20L",
        volumeLayer: "20л",
        canisterName: "MN7501_20_F",
        canisterFile: SRC_DIR + "/MN7501_20.png",
        guideName: "20Л",
        shadowName: "Тень 20л"
    }
];

var PRODUCT_CONFIG = {
    titleLayer: "МАСЛО МОТОРНОЕ ПОЛУСИНТЕТИКА + ESTERS",
    saeLayer: "SAE  10W-40",
    apiLayerName: "API   SP/CH-4",
    apiLine1: "API  ",
    apiLine2: "SP/CH-4",
    apiTemplateLayer: "API   SN/CH-4",
    aceaLayerName: "ACEA  A3/B4",
    aceaLine1: "ACEA ",
    aceaLine2: "A3/B4",
    aceaTemplateLayer: "ACEA  C3",
    extraApprovals: ["JASO MA2 "],
    dotsLayer: "Точки ЖЕЛТЫЙ"
};

// -------------------- Helpers --------------------

function ensureFolder(pathStr) {
    var f = new Folder(pathStr);
    if (!f.exists) f.create();
    return f;
}

function findLayer(parent, name) {
    if (!name) return null;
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

function fitLayerToBox(layer, box) {
    var cur = getBoundsPx(layer);
    if (cur.w <= 0 || cur.h <= 0) return;
    var scale = Math.min((box.w / cur.w) * 100, (box.h / cur.h) * 100);
    layer.resize(scale, scale, AnchorPosition.MIDDLECENTER);
    var after = getBoundsPx(layer);
    var dx = (box.x + box.w / 2) - (after.x + after.w / 2);
    var dy = (box.y + box.h) - (after.y + after.h);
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
    app.activeDocument.activeLayer = layer;
    var fullText = line1 + "\r" + line2;
    var len1 = line1.length + 1;
    var lenTotal = fullText.length;

    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putEnumerated(charIDToTypeID("TxLr"), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc.putReference(charIDToTypeID("null"), ref);

    var txDesc = new ActionDescriptor();
    txDesc.putString(charIDToTypeID("Txt "), fullText);

    var styleList = new ActionList();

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
    var cz = findLayer(doc, "ЧЗ");
    if (cz) cz.visible = false;

    var motorGroup = findLayer(doc, "МОТОРНОЕ");
    var transGroup = findLayer(doc, "ТРАНСМИССИЯ");
    var miscGroup  = findLayer(doc, "РАЗНОЕ");
    var extraApp   = findLayer(doc, "ДОПУСКИ допы");

    if (transGroup) transGroup.visible = false;
    if (miscGroup)  miscGroup.visible = false;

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

        // 1. SAE 10W-40
        var saeLyr = findLayer(appGroup, cfg.saeLayer) || findLayer(appGroup, "SAE 10W-40");
        if (saeLyr) {
            saeLyr.visible = true;
        } else {
            alert("Внимание: слой '" + cfg.saeLayer + "' не найден в папке ДОПУСКИ!");
        }

        // 2. API SP/CH-4
        var apiLyr = findLayer(appGroup, cfg.apiLayerName) || findLayer(appGroup, "API SP/CH-4");
        if (!apiLyr) {
            var apiTpl = findLayer(appGroup, cfg.apiTemplateLayer) || findLayer(appGroup, "API   SP");
            if (apiTpl) {
                apiLyr = apiTpl.duplicate(appGroup, ElementPlacement.PLACEATEND);
                apiLyr.name = cfg.apiLayerName;
                setTwoLineSpecText(apiLyr, cfg.apiLine1, cfg.apiLine2, 13, 13, 20);
            }
        }
        if (apiLyr) {
            apiLyr.visible = true;
        } else {
            alert("Внимание: слой '" + cfg.apiLayerName + "' не удалось создать в папке ДОПУСКИ!");
        }

        // 3. ACEA A3/B4
        var aceaLyr = findLayer(appGroup, cfg.aceaLayerName) || findLayer(appGroup, "ACEA A3/B4");
        if (!aceaLyr) {
            var aceaTpl = findLayer(appGroup, cfg.aceaTemplateLayer) || findLayer(appGroup, "ACEA  C2/C3") || findLayer(appGroup, "ACEA  A5/B5");
            if (aceaTpl) {
                aceaLyr = aceaTpl.duplicate(appGroup, ElementPlacement.PLACEATEND);
                aceaLyr.name = cfg.aceaLayerName;
                setTwoLineSpecText(aceaLyr, cfg.aceaLine1, cfg.aceaLine2, 13, 13, 20);
            }
        }
        if (aceaLyr) {
            aceaLyr.visible = true;
        } else {
            alert("Внимание: слой '" + cfg.aceaLayerName + "' не удалось создать в папке ДОПУСКИ!");
        }
    }

    // 4. JASO MA2 (ДОПУСКИ допы)
    if (extraApp) {
        if (cfg.extraApprovals && cfg.extraApprovals.length > 0) {
            extraApp.visible = true;
            hideAllChildren(extraApp);
            for (var e = 0; e < cfg.extraApprovals.length; e++) {
                var el = findLayer(extraApp, cfg.extraApprovals[e]) || findLayer(extraApp, cfg.extraApprovals[e].replace(/\s+$/, ""));
                if (el) {
                    el.visible = true;
                } else {
                    alert("Внимание: слой '" + cfg.extraApprovals[e] + "' не найден в папке ДОПУСКИ допы!");
                }
            }
        } else {
            extraApp.visible = false;
        }
    }

    // ФОН: легковой Screenshot_1 ON, BG_AGRO & BG_TRUCK OFF, Точки ЖЕЛТЫЙ ON
    var bgGroup = findLayer(doc, "ФОН");
    if (bgGroup) {
        bgGroup.visible = true;
        var dotNames = ["Точки КРАСНЫЙ", "Точки ЖЕЛТЫЙ", "Точки СИНЕЗЕЛЕНЫЙ", "Точки ЗЕЛЕНЫЙ", "Точки СИНИЙ"];
        for (var d = 0; d < dotNames.length; d++) {
            var dl = findLayer(bgGroup, dotNames[d]);
            if (dl) dl.visible = (dotNames[d] === cfg.dotsLayer);
        }
        var agroBg  = findLayer(bgGroup, "BG_AGRO");
        var truckBg = findLayer(bgGroup, "BG_TRUCK");
        if (agroBg)  agroBg.visible = false;
        if (truckBg) truckBg.visible = false;
        var scr1 = findLayer(bgGroup, "Screenshot_1");
        if (scr1) scr1.visible = true;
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

        var guideBox = variant.customBox ? variant.customBox : { x: 40, y: 68, w: 550, h: 670 };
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
                fitLayerToBox(targetCan, guideBox);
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
