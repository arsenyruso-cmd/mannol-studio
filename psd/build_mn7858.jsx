#target photoshop
app.bringToFront();

/*
 * Mannol Cover Builder — MN7858 (Agro Formula S, 250ml / 420ml / 1L / 1L PET / 20L)
 * Run in Photoshop with "Mannol v8.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_mn7858.jsx
 */

var PROJECT_ROOT = "c:/Users/marketolog_td/Desktop/app/mannol-studio";
var SRC_DIR      = PROJECT_ROOT + "/src";
var OUTPUT_DIR   = PROJECT_ROOT + "/output";
var FINAL_DIR    = PROJECT_ROOT + "/final";

var VARIANTS = [
    {
        sku: "MN7858_250ml",
        volumeLayer: "250 мл",
        volumeTemplate: "950 мл",
        volumeText: "250\rмл",
        canisterName: "MN7858_250ml_F",
        canisterFile: SRC_DIR + "/MN7858_120.png",
        guideName: "1Л",
        scaleMultiplier: 0.85,
        shadowName: "950 мл"
    },
    {
        sku: "MN7858_420ml",
        volumeLayer: "420 мл",
        volumeTemplate: "950 мл",
        volumeText: "420\rмл",
        canisterName: "MN7858_420ml_F",
        canisterFile: SRC_DIR + "/MN7858_120.png",
        guideName: "1Л",
        scaleMultiplier: 1.0,
        shadowName: "950 мл"
    },
    {
        sku: "MN7858_1L",
        volumeLayer: "1л",
        canisterName: "MN7858_1_F",
        canisterFile: SRC_DIR + "/MN7858_1_F.png",
        guideName: "1Л",
        shadowName: "Тень 1л"
    },
    {
        sku: "MN7858_1L_PET",
        volumeLayer: "1л",
        canisterName: "MN7858_1_F_PET",
        canisterFile: SRC_DIR + "/MN7858_1_F PET.png",
        guideName: "1Л",
        shadowName: "Тень 1л"
    },
    {
        sku: "MN7858_20L",
        volumeLayer: "20л",
        canisterName: "MN7858_20_F",
        canisterFile: SRC_DIR + "/MN7858_20_F.png",
        guideName: "20Л",
        shadowName: "Тень 20л"
    }
];

var PRODUCT_CONFIG = {
    titleLayer: "МАСЛО МОТОРНОЕ СИНТЕТИЧЕСКОЕ + ESTERS",
    subtitleLayer: "для 2-T двигателей",
    approvalLayers: ["API   TC"],
    jasoLayerName: "JASO  FB",
    jasoLine1: "JASO ",
    jasoLine2: "FB",
    jasoTemplateLayer: "JASO  MA2",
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

function fitLayerToBox(layer, box, mode, scaleMult) {
    var cur = getBoundsPx(layer);
    if (cur.w <= 0 || cur.h <= 0) return;
    var scaleX = (box.w / cur.w) * 100;
    var scaleY = (box.h / cur.h) * 100;
    var scale = ((mode === "cover") ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY)) * (scaleMult || 1.0);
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
    if (extraApp)   extraApp.visible = false;

    if (motorGroup) {
        motorGroup.visible = true;
        hideAllChildren(motorGroup);
        var titleLyr = findLayer(motorGroup, cfg.titleLayer);
        var subLyr   = findLayer(motorGroup, cfg.subtitleLayer);
        if (titleLyr) titleLyr.visible = true;
        if (subLyr)   subLyr.visible = true;
    }

    var appGroup = findLayer(doc, "ДОПУСКИ");
    if (appGroup) {
        appGroup.visible = true;
        hideAllChildren(appGroup);

        for (var a = 0; a < cfg.approvalLayers.length; a++) {
            var name = cfg.approvalLayers[a];
            var al = findLayer(appGroup, name) || findLayer(appGroup, name.replace(/  +/g, " "));
            if (al) {
                al.visible = true;
            } else {
                alert("Внимание: слой '" + name + "' не найден в папке ДОПУСКИ!");
            }
        }

        // JASO FB
        var jasoLyr = findLayer(appGroup, cfg.jasoLayerName) || findLayer(appGroup, "JASO FB");
        if (!jasoLyr) {
            var jTpl = findLayer(appGroup, cfg.jasoTemplateLayer) || findLayer(appGroup, "JASO  MA/MA2");
            if (jTpl) {
                jasoLyr = jTpl.duplicate(appGroup, ElementPlacement.PLACEATEND);
                jasoLyr.name = cfg.jasoLayerName;
                setTwoLineSpecText(jasoLyr, cfg.jasoLine1, cfg.jasoLine2, 13, 13, 20);
            }
        }
        if (jasoLyr) {
            jasoLyr.visible = true;
        } else {
            alert("Внимание: слой 'JASO FB' не удалось создать в папке ДОПУСКИ!");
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

        var scr1 = findLayer(bgGroup, "Screenshot_1");
        var agroBg = findLayer(bgGroup, cfg.bgLayerName);
        if (!agroBg) {
            doc.activeLayer = scr1 ? scr1 : bgGroup.layers[bgGroup.layers.length - 1];
            agroBg = placeSmartObject(cfg.bgFile);
            agroBg.name = cfg.bgLayerName;
            if (scr1) agroBg.move(scr1, ElementPlacement.PLACEBEFORE);
            fitLayerToBox(agroBg, cfg.bgTargetBounds, "cover");
        }
        agroBg.visible = true;
        if (scr1) scr1.visible = false;
    }
}

function setVolumeBadge(doc, variant) {
    var volGroup = findLayer(doc, "ОБЪЕМ");
    if (!volGroup) return;
    volGroup.visible = true;

    var volNames = ["100 мл", "250 мл", "420 мл", "950 мл", "1л", "4л", "5л", "7л", "10л", "20л"];
    for (var i = 0; i < volNames.length; i++) {
        var vl = findLayer(volGroup, volNames[i]);
        if (vl) vl.visible = false;
    }

    var targetVol = findLayer(volGroup, variant.volumeLayer);
    if (!targetVol && variant.volumeTemplate) {
        var vTpl = findLayer(volGroup, variant.volumeTemplate);
        if (vTpl) {
            targetVol = vTpl.duplicate(volGroup, ElementPlacement.PLACEATBEGINNING);
            targetVol.name = variant.volumeLayer;
            targetVol.textItem.contents = variant.volumeText;
        }
    }
    if (targetVol) targetVol.visible = true;
}

function updateCanisterSmartObject(doc, variant) {
    var canisterSO = findLayer(doc, "КАНИСТРА");
    if (!canisterSO) throw new Error("Layer 'КАНИСТРА' not found.");
    var psbDoc = openSmartObject(doc, canisterSO);
    try {
        var guidesGroup   = findLayer(psbDoc, "РАЗМЕТКА");
        var canisterGroup = findLayer(psbDoc, "КАНИСТРА");
        var shadowGroup   = findLayer(psbDoc, "ТЕНЬ");

        var guideBox = { x: 154, y: 68, w: 315, h: 670 };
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
                fitLayerToBox(targetCan, guideBox, "contain-bottom", variant.scaleMultiplier || 1.0);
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
            setVolumeBadge(doc, v);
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
