#target photoshop
app.bringToFront();

/*
 * Inspect active PSD (Mannol v9.psd):
 *  - Exports full layer tree + inside "КАНИСТРА" Smart Object (*_NEW_POS bounds)
 *    to output/redesign_pack/v9_layers.txt
 *  - Exports JPG preview to output/redesign_pack/v9_preview.jpg
 *  - Does NOT modify or save the open PSD
 */

var OUT_DIR = "c:/Users/marketolog_td/Desktop/app/mannol-studio/output/redesign_pack";

function getBoundsStr(layer) {
    try {
        var b = layer.bounds;
        var x1 = Math.round(b[0].as("px"));
        var y1 = Math.round(b[1].as("px"));
        var x2 = Math.round(b[2].as("px"));
        var y2 = Math.round(b[3].as("px"));
        return " [" + x1 + "," + y1 + " " + (x2 - x1) + "x" + (y2 - y1) + "]";
    } catch (e) {
        return "";
    }
}

function findLayer(parent, name) {
    for (var i = 0; i < parent.layers.length; i++) {
        if (parent.layers[i].name === name) return parent.layers[i];
    }
    return null;
}

function dumpLayers(parent, indent, lines) {
    for (var i = 0; i < parent.layers.length; i++) {
        var lyr = parent.layers[i];
        var vis = lyr.visible ? "[ON] " : "[OFF]";
        var kind = (lyr.typename === "LayerSet") ? "GROUP" : String(lyr.kind).replace("LayerKind.", "");
        var bm = String(lyr.blendMode).replace("BlendMode.", "");
        var op = Math.round(lyr.opacity) + "%";
        var extra = (lyr.typename === "LayerSet") ? "" : (" (" + kind + ", " + bm + ", " + op + ")" + getBoundsStr(lyr));
        lines.push(indent + vis + " " + lyr.name + extra);
        if (lyr.typename === "LayerSet") {
            dumpLayers(lyr, indent + "  ", lines);
        }
    }
}

function dumpNewPosLayers(parent, indent, lines) {
    for (var i = 0; i < parent.layers.length; i++) {
        var lyr = parent.layers[i];
        if (lyr.typename === "LayerSet") {
            if (lyr.name.indexOf("_NEW_POS") !== -1) {
                lines.push(indent + "GROUP " + lyr.name);
                dumpLayers(lyr, indent + "  ", lines);
            } else {
                dumpNewPosLayers(lyr, indent, lines);
            }
        } else if (lyr.name.indexOf("_NEW_POS") !== -1) {
            lines.push(indent + lyr.name + getBoundsStr(lyr));
        }
    }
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
        var folder = new Folder(OUT_DIR);
        if (!folder.exists) folder.create();

        // 1. Dump main layer tree
        var lines = [];
        lines.push("Document: " + doc.name + " (" + Math.round(doc.width.as("px")) + "x" + Math.round(doc.height.as("px")) + ")");
        try { lines.push("Path: " + doc.fullName.fsName); } catch (e) {}
        lines.push("------------------------------------------------------------");
        dumpLayers(doc, "", lines);

        // 2. Inspect inside "КАНИСТРА" Smart Object (read-only)
        var canisterLayer = findLayer(doc, "КАНИСТРА");
        if (canisterLayer) {
            lines.push("");
            lines.push("================ INSIDE КАНИСТРА SMART OBJECT ================");
            doc.activeLayer = canisterLayer;
            executeAction(stringIDToTypeID("placedLayerEditContents"), new ActionDescriptor(), DialogModes.NO);
            var soDoc = app.activeDocument;
            lines.push("SO: " + soDoc.name + " (" + Math.round(soDoc.width.as("px")) + "x" + Math.round(soDoc.height.as("px")) + ")");
            dumpNewPosLayers(soDoc, "  ", lines);
            soDoc.close(SaveOptions.DONOTSAVECHANGES);
            app.activeDocument = doc;
        }

        var txtFile = new File(OUT_DIR + "/v9_layers.txt");
        txtFile.encoding = "UTF-8";
        txtFile.open("w");
        txtFile.write(lines.join("\n"));
        txtFile.close();

        // 3. Export JPG preview (as copy, non-destructive)
        var jpgFile = new File(OUT_DIR + "/v9_preview.jpg");
        var jpgOpts = new JPEGSaveOptions();
        jpgOpts.quality = 9;
        jpgOpts.embedColorProfile = true;
        jpgOpts.formatOptions = FormatOptions.STANDARDBASELINE;
        doc.saveAs(jpgFile, jpgOpts, true, Extension.LOWERCASE);

        alert("Готово!\nСохранены:\n- " + txtFile.fsName + "\n- " + jpgFile.fsName);
    } catch (e) {
        alert("Ошибка inspect_v9.jsx:\n" + e.message + " (line " + e.line + ")");
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
