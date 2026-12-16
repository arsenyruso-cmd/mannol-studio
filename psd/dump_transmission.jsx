#target photoshop
app.bringToFront();

/*
 * Dumps all layers inside "ТРАНСМИССИЯ" from the active PSD to transmission_layout.json
 * Run in Photoshop: File -> Scripts -> Browse... -> psd/dump_transmission.jsx
 */

var OUT_FILE = "c:/Users/marketolog_td/Desktop/app/mannol-studio/transmission_layout.json";

function esc(s) {
    return String(s)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/\r/g, "\\r")
        .replace(/\n/g, "\\n");
}

function getBoundsPx(layer) {
    var b = layer.bounds;
    var x1 = Math.round(b[0].as("px"));
    var y1 = Math.round(b[1].as("px"));
    var x2 = Math.round(b[2].as("px"));
    var y2 = Math.round(b[3].as("px"));
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

function dumpLayer(lyr) {
    var b = getBoundsPx(lyr);
    var parts = [];
    parts.push('"name":"' + esc(lyr.name) + '"');
    parts.push('"typename":"' + lyr.typename + '"');
    parts.push('"visible":' + (lyr.visible ? "true" : "false"));
    parts.push('"bounds":{"x":' + b.x + ',"y":' + b.y + ',"w":' + b.w + ',"h":' + b.h + '}');

    if (lyr.typename === "LayerSet") {
        var kids = [];
        for (var i = 0; i < lyr.layers.length; i++) {
            kids.push(dumpLayer(lyr.layers[i]));
        }
        parts.push('"children":[' + kids.join(",\n") + ']');
    } else if (lyr.kind === LayerKind.TEXT) {
        var ti = lyr.textItem;
        var font = "";
        var size = "";
        var hex  = "";
        try { font = ti.font; } catch (e) {}
        try { size = ti.size.as("pt"); } catch (e) {}
        try { hex = "#" + ti.color.rgb.hexValue; } catch (e) {}
        parts.push('"text":{"contents":"' + esc(ti.contents) + '","font":"' + esc(font) + '","sizePt":' + (size !== "" ? Math.round(size * 10) / 10 : "null") + ',"color":"' + hex + '"}');
    }
    return "{" + parts.join(",") + "}";
}

function main() {
    if (app.documents.length === 0) {
        alert("Откройте Mannol v8.psd перед запуском.");
        return;
    }
    var origUnits = app.preferences.rulerUnits;
    app.preferences.rulerUnits = Units.PIXELS;
    try {
        var doc = app.activeDocument;
        var trans = null;
        for (var i = 0; i < doc.layers.length; i++) {
            if (doc.layers[i].name === "ТРАНСМИССИЯ") {
                trans = doc.layers[i];
                break;
            }
        }
        if (!trans) throw new Error("Папка 'ТРАНСМИССИЯ' не найдена.");

        var json = dumpLayer(trans);
        var f = new File(OUT_FILE);
        f.encoding = "UTF-8";
        f.open("w");
        f.write(json);
        f.close();
        alert("Готово! Сохранено в:\n" + OUT_FILE);
    } catch (err) {
        alert("Ошибка: " + err.message);
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
