#target photoshop
app.bringToFront();

/*
 * Export 4 transparent PNG assets from Mannol v9.psd for the HTML Studio:
 *  - studio/assets/top_header.png      (ВЕРХНЯЯ ШАПКА)
 *  - studio/assets/bottom_header.png   (НИЖНЯЯ ШАПКА)
 *  - studio/assets/podium_vertical.png (V9_PODIUMS / PODIUM_VERTICAL)
 *  - studio/assets/dots.png            (ФОН / V9_GLOW / Точки)
 *
 * Non-destructive: works on a temporary duplicate of the open document and closes it without saving.
 */

var OUT_DIR = "c:/Users/marketolog_td/Desktop/app/mannol-studio/studio/assets";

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

function hideAllTopLevel(doc) {
    for (var i = 0; i < doc.layers.length; i++) {
        var lyr = doc.layers[i];
        if (lyr.isBackgroundLayer) {
            lyr.isBackgroundLayer = false;
        }
        lyr.visible = false;
    }
}

function hideAllChildren(layerSet) {
    if (!layerSet) return;
    for (var i = 0; i < layerSet.layers.length; i++) {
        layerSet.layers[i].visible = false;
    }
}

function saveTransparentPng(doc, filename) {
    var f = new File(OUT_DIR + "/" + filename);
    var opts = new ExportOptionsSaveForWeb();
    opts.format = SaveDocumentType.PNG;
    opts.PNG8 = false;
    opts.transparency = true;
    opts.interlaced = false;
    opts.quality = 100;
    doc.exportDocument(f, ExportType.SAVEFORWEB, opts);
}

function main() {
    if (app.documents.length === 0) {
        alert("Откройте Mannol v9.psd в Photoshop перед запуском скрипта.");
        return;
    }

    var folder = new Folder(OUT_DIR);
    if (!folder.exists) folder.create();

    var origDoc = app.activeDocument;
    var dup = origDoc.duplicate("V9_STUDIO_EXPORT_TEMP", false);
    app.activeDocument = dup;

    try {
        var exported = [];

        // 1. ВЕРХНЯЯ ШАПКА
        hideAllTopLevel(dup);
        var topHdr = findLayer(dup, "ВЕРХНЯЯ ШАПКА");
        if (topHdr) {
            topHdr.visible = true;
            saveTransparentPng(dup, "top_header.png");
            exported.push("top_header.png");
        }

        // 2. НИЖНЯЯ ШАПКА
        hideAllTopLevel(dup);
        var botHdr = findLayer(dup, "НИЖНЯЯ ШАПКА");
        if (botHdr) {
            botHdr.visible = true;
            saveTransparentPng(dup, "bottom_header.png");
            exported.push("bottom_header.png");
        }

        // 3. PODIUM_VERTICAL
        hideAllTopLevel(dup);
        var podGrp = findLayer(dup, "V9_PODIUMS");
        if (podGrp) {
            podGrp.visible = true;
            hideAllChildren(podGrp);
            var podVert = findLayer(podGrp, "PODIUM_VERTICAL");
            if (podVert) {
                podVert.visible = true;
                saveTransparentPng(dup, "podium_vertical.png");
                exported.push("podium_vertical.png");
            }
        }

        // 4. Точки
        hideAllTopLevel(dup);
        var bgRoot = findLayer(dup, "ФОН");
        if (bgRoot) {
            bgRoot.visible = true;
            hideAllChildren(bgRoot);
            var glowGrp = findLayer(bgRoot, "V9_GLOW");
            if (glowGrp) {
                glowGrp.visible = true;
                hideAllChildren(glowGrp);
                var dots = findLayer(glowGrp, "Точки");
                if (dots) {
                    dots.visible = true;
                    saveTransparentPng(dup, "dots.png");
                    exported.push("dots.png");
                }
            }
        }

        dup.close(SaveOptions.DONOTSAVECHANGES);
        app.activeDocument = origDoc;

        alert("Готово! Ассеты для HTML-студии выгружены в studio/assets/:\n- " + exported.join("\n- "));
    } catch (e) {
        try { dup.close(SaveOptions.DONOTSAVECHANGES); } catch (ignore) {}
        alert("Ошибка export_v9_studio_assets.jsx:\n" + e.message + " (line " + e.line + ")");
    }
}

main();
