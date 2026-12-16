#target photoshop
app.bringToFront();

/*
 * Mannol v9 Cover Builder — Remaining Volumes Test (250ML, 420ML, 20L)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/build_v9_extra_vols_test.jsx
 *
 * Tests:
 *  - 250ML & 420ML (Agro 2T, V9_BG_AGRO, V9_GLOW_BLUE, 3-line header with sub)
 *  - 20L (Truck UHPD MN7105, V9_BG_TRUCK, V9_GLOW_YELLOW)
 * Exports to final/v9_test/
 */

var PROJECT_ROOT = "c:/Users/marketolog_td/Desktop/app/mannol-studio";
var SRC_DIR      = PROJECT_ROOT + "/src";
var FINAL_DIR    = PROJECT_ROOT + "/final/v9_test";

var V9_CANISTER_BOXES = {
    "250ML": { x: 595, y: 553, w: 153, h: 547 },
    "420ML": { x: 581, y: 455, w: 180, h: 645 },
    "1L":    { x: 490, y: 337, w: 350, h: 756 },
    "4L":    { x: 375, y: 412, w: 585, h: 701 },
    "5L":    { x: 374, y: 346, w: 595, h: 759 },
    "7L":    { x: 372, y: 485, w: 579, h: 617 },
    "10L":   { x: 409, y: 410, w: 508, h: 701 },
    "20L":   { x: 372, y: 320, w: 572, h: 787 }
};

var TEXT_LEFT_X   = 24;
var TEXT_MAX_W    = 320;
var TEXT_TOP_Y    = 525;
var TEXT_BOTTOM_Y = 1015;
var BASE_FONT     = "Plateia-Bold";
var BASE_SIZE_PT  = 13;
var MIN_SIZE_PT   = 8.5;
var DEFAULT_GAP_Y = 24;

var TESTS = [
    {
        sku: "TEST_250ML_v9",
        volText: "250 мл",
        boxKey: "250ML",
        podium: "PODIUM_250ML",
        file: SRC_DIR + "/MN7858_120.png",
        cfg: {
            headerLine1: "МАСЛО МОТОРНОЕ",
            headerLine2: "СИНТЕТИЧЕСКОЕ + ESTER",
            headerSub:   "ДЛЯ 2-T ДВИГАТЕЛЕЙ",
            bgLayer:     "V9_BG_AGRO",
            glowLayer:   "V9_GLOW_BLUE",
            showDots:    true,
            approvals: [
                { label: "API",  value: "TC" },
                { label: "JASO", value: "FB" },
                { label: "ISO",  value: "L-EGB" }
            ],
            andMore: false,
            fluidColor: null
        }
    },
    {
        sku: "TEST_420ML_v9",
        volText: "420 мл",
        boxKey: "420ML",
        podium: "PODIUM_420ML",
        file: SRC_DIR + "/MN7858_120.png",
        cfg: {
            headerLine1: "МАСЛО МОТОРНОЕ",
            headerLine2: "СИНТЕТИЧЕСКОЕ + ESTER",
            headerSub:   "ДЛЯ 2-T ДВИГАТЕЛЕЙ",
            bgLayer:     "V9_BG_AGRO",
            glowLayer:   "V9_GLOW_BLUE",
            showDots:    true,
            approvals: [
                { label: "API",  value: "TC" },
                { label: "JASO", value: "FB" },
                { label: "ISO",  value: "L-EGB" }
            ],
            andMore: false,
            fluidColor: null
        }
    },
    {
        sku: "TEST_20L_MN7105_v9",
        volText: "20 л",
        boxKey: "20L",
        podium: "PODIUM_20L",
        file: SRC_DIR + "/MN7105_20_F.png",
        cfg: {
            headerLine1: "МАСЛО МОТОРНОЕ",
            headerLine2: "ПОЛУСИНТЕТИКА + ESTER",
            headerSub:   null,
            bgLayer:     "V9_BG_TRUCK",
            glowLayer:   "V9_GLOW_YELLOW",
            showDots:    true,
            approvals: [
                { label: "SAE",  value: "10W-40" },
                { label: "API",  value: "CI-4 PLUS / CH-4" },
                { label: "ACEA", value: "E7 / A3/B4" }
            ],
            andMore: false,
            fluidColor: null
        }
    }
];

// -------------------- Helpers --------------------

function normName(s) {
    return String(s).replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "").toUpperCase();
}

function findLayer(parent, name) {
    if (!parent || !name) return null;
    var target = normName(name);
    for (var i = 0; i < parent.layers.length; i++) {
        if (normName(parent.layers[i].name) === target) return parent.layers[i];
    }
    return null;
}

function hideAllChildren(layerSet) {
    if (!layerSet) return;
    for (var i = 0; i < layerSet.layers.length; i++) {
        layerSet.layers[i].visible = false;
    }
}

function ensureFolder(pathStr) {
    var f = new Folder(pathStr);
    if (!f.exists) f.create();
    return f;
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
    var scale = Math.max((box.w / cur.w) * 100, (box.h / cur.h) * 100);
    layer.resize(scale, scale, AnchorPosition.MIDDLECENTER);
    var after = getBoundsPx(layer);
    var dx = (box.x + box.w / 2) - (after.x + after.w / 2);
    var dy = (box.y + box.h) - (after.y + after.h);
    layer.translate(dx, dy);
}

// -------------------- Typography Engine --------------------

function setTwoToneTextStyle(layer, line1, line2, size1Pt, size2Pt, rgb1, rgb2) {
    app.activeDocument.activeLayer = layer;
    var fullText = line2 ? (line1 + "\r" + line2) : line1;
    var len1 = line1.length + (line2 ? 1 : 0);
    var lenTotal = fullText.length;
    var leading1 = Math.round(size1Pt * 1.42);
    var leading2 = Math.round(size2Pt * 1.42);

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
    s1.putString(stringIDToTypeID("fontPostScriptName"), BASE_FONT);
    s1.putUnitDouble(charIDToTypeID("Sz  "), charIDToTypeID("#Pnt"), size1Pt);
    s1.putBoolean(stringIDToTypeID("autoLeading"), false);
    s1.putUnitDouble(charIDToTypeID("Ldng"), charIDToTypeID("#Pnt"), leading1);
    var c1 = new ActionDescriptor();
    c1.putDouble(charIDToTypeID("Rd  "), rgb1[0]);
    c1.putDouble(charIDToTypeID("Grn "), rgb1[1]);
    c1.putDouble(charIDToTypeID("Bl  "), rgb1[2]);
    s1.putObject(charIDToTypeID("Clr "), charIDToTypeID("RGBC"), c1);
    r1.putObject(charIDToTypeID("TxtS"), charIDToTypeID("TxtS"), s1);
    styleList.putObject(charIDToTypeID("Txtt"), r1);

    if (line2) {
        var r2 = new ActionDescriptor();
        r2.putInteger(charIDToTypeID("From"), len1);
        r2.putInteger(charIDToTypeID("T   "), lenTotal);
        var s2 = new ActionDescriptor();
        s2.putString(stringIDToTypeID("fontPostScriptName"), BASE_FONT);
        s2.putUnitDouble(charIDToTypeID("Sz  "), charIDToTypeID("#Pnt"), size2Pt);
        s2.putBoolean(stringIDToTypeID("autoLeading"), false);
        s2.putUnitDouble(charIDToTypeID("Ldng"), charIDToTypeID("#Pnt"), leading2);
        var c2 = new ActionDescriptor();
        c2.putDouble(charIDToTypeID("Rd  "), rgb2[0]);
        c2.putDouble(charIDToTypeID("Grn "), rgb2[1]);
        c2.putDouble(charIDToTypeID("Bl  "), rgb2[2]);
        s2.putObject(charIDToTypeID("Clr "), charIDToTypeID("RGBC"), c2);
        r2.putObject(charIDToTypeID("TxtS"), charIDToTypeID("TxtS"), s2);
        styleList.putObject(charIDToTypeID("Txtt"), r2);
    }

    txDesc.putList(charIDToTypeID("Txtt"), styleList);
    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("TxLr"), txDesc);
    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);
}

function applySubtleDropShadow(doc, layer) {
    doc.activeLayer = layer;
    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putProperty(charIDToTypeID("Prpr"), charIDToTypeID("Lefx"));
    ref.putEnumerated(charIDToTypeID("Lyr "), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc.putReference(charIDToTypeID("null"), ref);

    var fxDesc = new ActionDescriptor();
    fxDesc.putUnitDouble(charIDToTypeID("Scl "), charIDToTypeID("#Prc"), 100.0);

    var ds = new ActionDescriptor();
    ds.putBoolean(charIDToTypeID("enab"), true);
    ds.putEnumerated(charIDToTypeID("Md  "), charIDToTypeID("BlnM"), charIDToTypeID("Mltp"));
    var clr = new ActionDescriptor();
    clr.putDouble(charIDToTypeID("Rd  "), 0.0);
    clr.putDouble(charIDToTypeID("Grn "), 0.0);
    clr.putDouble(charIDToTypeID("Bl  "), 0.0);
    ds.putObject(charIDToTypeID("Clr "), charIDToTypeID("RGBC"), clr);
    ds.putUnitDouble(charIDToTypeID("Opct"), charIDToTypeID("#Prc"), 60.0);
    ds.putBoolean(charIDToTypeID("uglg"), false);
    ds.putUnitDouble(charIDToTypeID("lagl"), charIDToTypeID("#Ang"), 120.0);
    ds.putUnitDouble(charIDToTypeID("Dstn"), charIDToTypeID("#Pxl"), 3.0);
    ds.putUnitDouble(charIDToTypeID("Ckmt"), charIDToTypeID("#Pxl"), 0.0);
    ds.putUnitDouble(charIDToTypeID("blur"), charIDToTypeID("#Pxl"), 10.0);

    fxDesc.putObject(charIDToTypeID("DrSh"), charIDToTypeID("DrSh"), ds);
    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("Lefx"), fxDesc);
    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);
}

function buildAdaptiveHeader(doc, cfg) {
    var oldTitleGrp = findLayer(doc, "ТИП МАСЛА");
    if (oldTitleGrp) oldTitleGrp.visible = false;

    var oldHdr = findLayer(doc, "V9_HEADER_TEXT");
    if (oldHdr) oldHdr.remove();

    var grp = doc.layerSets.add();
    grp.name = "V9_HEADER_TEXT";
    var topHdr = findLayer(doc, "ВЕРХНЯЯ ШАПКА");
    if (topHdr) grp.move(topHdr, ElementPlacement.PLACEAFTER);

    var MAX_HEADER_W = 952;
    var YELLOW = [254, 204, 0];
    var WHITE  = [255, 255, 255];
    var CYAN   = [79, 195, 247];

    var l1 = grp.artLayers.add();
    l1.kind = LayerKind.TEXT;
    l1.name = "Header_Line1";
    l1.textItem.justification = Justification.LEFT;
    l1.textItem.position = [TEXT_LEFT_X, 168];
    var s1 = 14;
    setTwoToneTextStyle(l1, cfg.headerLine1, null, s1, s1, YELLOW, YELLOW);
    var b1 = getBoundsPx(l1);
    if (b1.w > MAX_HEADER_W) {
        s1 = s1 * (MAX_HEADER_W / b1.w);
        setTwoToneTextStyle(l1, cfg.headerLine1, null, s1, s1, YELLOW, YELLOW);
        b1 = getBoundsPx(l1);
    }
    l1.translate(TEXT_LEFT_X - b1.x, 168 - b1.y);
    applySubtleDropShadow(doc, l1);
    b1 = getBoundsPx(l1);

    var nextY = b1.y + b1.h + 12;

    if (cfg.headerLine2) {
        var l2 = grp.artLayers.add();
        l2.kind = LayerKind.TEXT;
        l2.name = "Header_Line2";
        l2.textItem.justification = Justification.LEFT;
        l2.textItem.position = [TEXT_LEFT_X, nextY];
        var s2 = 10.5;
        setTwoToneTextStyle(l2, cfg.headerLine2, null, s2, s2, WHITE, WHITE);
        var b2 = getBoundsPx(l2);
        if (b2.w > MAX_HEADER_W) {
            s2 = s2 * (MAX_HEADER_W / b2.w);
            setTwoToneTextStyle(l2, cfg.headerLine2, null, s2, s2, WHITE, WHITE);
            b2 = getBoundsPx(l2);
        }
        l2.translate(TEXT_LEFT_X - b2.x, nextY - b2.y);
        applySubtleDropShadow(doc, l2);
        b2 = getBoundsPx(l2);
        nextY = b2.y + b2.h + 10;
    }

    if (cfg.headerSub) {
        var l3 = grp.artLayers.add();
        l3.kind = LayerKind.TEXT;
        l3.name = "Header_Sub";
        l3.textItem.justification = Justification.LEFT;
        l3.textItem.position = [TEXT_LEFT_X, nextY];
        var s3 = 8.5;
        setTwoToneTextStyle(l3, cfg.headerSub, null, s3, s3, CYAN, CYAN);
        var b3 = getBoundsPx(l3);
        if (b3.w > MAX_HEADER_W) {
            s3 = s3 * (MAX_HEADER_W / b3.w);
            setTwoToneTextStyle(l3, cfg.headerSub, null, s3, s3, CYAN, CYAN);
            b3 = getBoundsPx(l3);
        }
        l3.translate(TEXT_LEFT_X - b3.x, nextY - b3.y);
        applySubtleDropShadow(doc, l3);
    }

    var ZONE_TOP = 153;
    var ZONE_BOT = 345;
    var grpBounds = getBoundsPx(grp);
    var targetTop = ZONE_TOP + Math.round(((ZONE_BOT - ZONE_TOP) - grpBounds.h) / 2);
    var dyCenter = targetTop - grpBounds.y;
    for (var m = 0; m < grp.layers.length; m++) {
        grp.layers[m].translate(0, dyCenter);
    }
}

function wrapValueInTwo(val) {
    var mid = Math.floor(val.length / 2);
    var bestIdx = -1;
    var bestDist = 999;
    for (var i = 1; i < val.length - 1; i++) {
        var ch = val.charAt(i);
        if (ch === " " || ch === "/") {
            var d = Math.abs(i - mid);
            if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
    }
    if (bestIdx === -1) return val;
    if (val.charAt(bestIdx) === "/") {
        return val.substring(0, bestIdx + 1) + "\r" + val.substring(bestIdx + 1).replace(/^\s+/, "");
    }
    return val.substring(0, bestIdx) + "\r" + val.substring(bestIdx + 1);
}

function createAdaptiveBlock(doc, parentGroup, name, line1, line2, rgb1, rgb2, basePt) {
    var lyr = parentGroup.artLayers.add();
    lyr.kind = LayerKind.TEXT;
    lyr.name = name;
    lyr.textItem.justification = Justification.LEFT;
    lyr.textItem.position = [TEXT_LEFT_X, TEXT_TOP_Y];

    var sz1 = basePt;
    var sz2 = basePt;
    var valText = line2;

    setTwoToneTextStyle(lyr, line1, valText, sz1, sz2, rgb1, rgb2);
    var curW = getBoundsPx(lyr).w;

    if (curW > TEXT_MAX_W) {
        var scaled = sz2 * (TEXT_MAX_W / curW);
        if (scaled >= MIN_SIZE_PT) {
            sz1 = Math.max(MIN_SIZE_PT, Math.min(basePt, scaled));
            sz2 = scaled;
            setTwoToneTextStyle(lyr, line1, valText, sz1, sz2, rgb1, rgb2);
        } else if (valText && valText.indexOf("\r") === -1) {
            valText = wrapValueInTwo(valText);
            setTwoToneTextStyle(lyr, line1, valText, basePt, basePt, rgb1, rgb2);
            curW = getBoundsPx(lyr).w;
            if (curW > TEXT_MAX_W) {
                var s2 = Math.max(MIN_SIZE_PT, basePt * (TEXT_MAX_W / curW));
                setTwoToneTextStyle(lyr, line1, valText, Math.min(basePt, s2), s2, rgb1, rgb2);
            }
        }
    }
    return lyr;
}

function buildAdaptiveApprovals(doc, cfg) {
    var YELLOW = [254, 204, 0];
    var WHITE  = [255, 255, 255];
    var availH = TEXT_BOTTOM_Y - TEXT_TOP_Y;

    var trySizes = [BASE_SIZE_PT, 11.0, 9.8, 8.8];
    for (var t = 0; t < trySizes.length; t++) {
        var oldGrp = findLayer(doc, "V9_APPROVALS");
        if (oldGrp) oldGrp.remove();

        var grp = doc.layerSets.add();
        grp.name = "V9_APPROVALS";
        var volGroup = findLayer(doc, "ОБЪЕМ");
        if (volGroup) grp.move(volGroup, ElementPlacement.PLACEAFTER);

        var blocks = [];
        var curBasePt = trySizes[t];

        for (var i = 0; i < cfg.approvals.length; i++) {
            var a = cfg.approvals[i];
            blocks.push(createAdaptiveBlock(doc, grp, a.label + " " + a.value, a.label, a.value, YELLOW, WHITE, curBasePt));
        }
        if (cfg.andMore) {
            blocks.push(createAdaptiveBlock(doc, grp, "и др.", "И ДР.", null, WHITE, WHITE, Math.max(MIN_SIZE_PT, curBasePt * 0.85)));
        }
        if (cfg.fluidColor) {
            blocks.push(createAdaptiveBlock(doc, grp, "ЦВЕТ", "ЦВЕТ:", cfg.fluidColor.text, WHITE, cfg.fluidColor.rgb, curBasePt));
        }

        var totalH = 0;
        for (var b = 0; b < blocks.length; b++) {
            totalH += getBoundsPx(blocks[b]).h;
        }
        var minNeeded = totalH + 14 * Math.max(0, blocks.length - 1);
        if (minNeeded <= availH || t === trySizes.length - 1) {
            var gapY = DEFAULT_GAP_Y;
            if (blocks.length > 1 && (totalH + gapY * (blocks.length - 1)) > availH) {
                gapY = Math.max(12, Math.floor((availH - totalH) / (blocks.length - 1)));
            }
            var curY = TEXT_TOP_Y;
            for (var k = 0; k < blocks.length; k++) {
                var bnd = getBoundsPx(blocks[k]);
                blocks[k].translate(TEXT_LEFT_X - bnd.x, curY - bnd.y);
                curY += bnd.h + gapY;
            }
            break;
        }
    }
}

function saveJpeg(doc, outPath) {
    var outFile = new File(outPath);
    var opts = new JPEGSaveOptions();
    opts.quality = 10;
    opts.embedColorProfile = true;
    opts.formatOptions = FormatOptions.STANDARDBASELINE;
    doc.saveAs(outFile, opts, true, Extension.LOWERCASE);
}

// -------------------- Main --------------------

function main() {
    if (app.documents.length === 0) {
        alert("Откройте Mannol v9.psd в Photoshop перед запуском скрипта.");
        return;
    }

    var origUnits = app.preferences.rulerUnits;
    app.preferences.rulerUnits = Units.PIXELS;

    try {
        var doc = app.activeDocument;
        ensureFolder(FINAL_DIR);

        var topHdr = findLayer(doc, "ВЕРХНЯЯ ШАПКА");
        if (topHdr) topHdr.visible = true;
        var botHdr = findLayer(doc, "НИЖНЯЯ ШАПКА");
        if (botHdr) botHdr.visible = true;

        var volGroup    = findLayer(doc, "ОБЪЕМ");
        var podiumGroup = findLayer(doc, "V9_PODIUMS");
        var bgRoot      = findLayer(doc, "ФОН");

        var legacyCan = findLayer(doc, "КАНИСТРА");
        if (legacyCan) legacyCan.visible = false;

        var oldCanGrp = findLayer(doc, "V9_CANISTER");
        if (oldCanGrp) oldCanGrp.remove();
        var canGroup = doc.layerSets.add();
        canGroup.name = "V9_CANISTER";
        if (podiumGroup) {
            canGroup.move(podiumGroup, ElementPlacement.PLACEBEFORE);
        }

        var exported = [];
        for (var i = 0; i < TESTS.length; i++) {
            var item = TESTS[i];
            var cfg = item.cfg;

            buildAdaptiveHeader(doc, cfg);
            buildAdaptiveApprovals(doc, cfg);

            if (bgRoot) {
                bgRoot.visible = true;
                var bgGroup = findLayer(bgRoot, "V9_BACKGROUNDS");
                if (bgGroup) {
                    bgGroup.visible = true;
                    hideAllChildren(bgGroup);
                    var targetBg = findLayer(bgGroup, cfg.bgLayer);
                    if (targetBg) targetBg.visible = true;
                }
                var glowGroup = findLayer(bgRoot, "V9_GLOW");
                if (glowGroup) {
                    glowGroup.visible = true;
                    hideAllChildren(glowGroup);
                    var targetGlow = findLayer(glowGroup, cfg.glowLayer);
                    if (targetGlow) targetGlow.visible = true;
                    var dots = findLayer(glowGroup, "Точки");
                    if (dots) dots.visible = cfg.showDots;
                }
            }

            if (volGroup) {
                volGroup.visible = true;
                hideAllChildren(volGroup);
                var badge = findLayer(volGroup, "V9_VOLUME_BADGE");
                if (badge) badge.visible = true;
                var vTxt = findLayer(volGroup, item.volText);
                if (vTxt) vTxt.visible = true;
            }

            if (podiumGroup) {
                podiumGroup.visible = true;
                hideAllChildren(podiumGroup);
                var podVert = findLayer(podiumGroup, "PODIUM_VERTICAL");
                if (podVert) podVert.visible = true;
                var pod = findLayer(podiumGroup, item.podium);
                if (pod) pod.visible = true;
            }

            while (canGroup.layers.length > 0) {
                canGroup.layers[0].remove();
            }
            doc.activeLayer = canGroup;
            var placed = placeSmartObject(item.file);
            placed.name = item.sku;
            placed.move(canGroup, ElementPlacement.INSIDE);
            fitLayerToBox(placed, V9_CANISTER_BOXES[item.boxKey]);

            var outPath = FINAL_DIR + "/" + item.sku + ".jpg";
            saveJpeg(doc, outPath);
            exported.push(item.sku + ".jpg");
        }

        alert("Готово! Экспортированы тесты (250мл, 420мл, 20л) в final/v9_test/:\n- " + exported.join("\n- "));
    } catch (e) {
        alert("Ошибка build_v9_extra_vols_test.jsx:\n" + e.message + " (line " + e.line + ")");
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
