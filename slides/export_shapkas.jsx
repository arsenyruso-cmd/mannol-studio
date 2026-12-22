#target photoshop
var doc = app.activeDocument;
var outDir = new Folder("c:/Users/marketolog_td/Desktop/app/mannol-studio/slides/assets");
if (!outDir.exists) outDir.create();

function norm(s) { return s.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "").toUpperCase(); }
function findTop(name) {
    var t = norm(name);
    for (var i = 0; i < doc.layers.length; i++) {
        if (norm(doc.layers[i].name) === t) return doc.layers[i];
    }
    return null;
}

// Save original visibility of top-level layers
var vis = [];
for (var i = 0; i < doc.layers.length; i++) {
    vis.push(doc.layers[i].visible);
    doc.layers[i].visible = false;
}

function exportLayerPNG(layerName, fileName) {
    var lyr = findTop(layerName);
    if (!lyr) return false;
    lyr.visible = true;
    var opts = new ExportOptionsSaveForWeb();
    opts.format = SaveDocumentType.PNG;
    opts.PNG8 = false;
    opts.transparency = true;
    opts.interlaced = false;
    var f = new File(outDir.fsName + "/" + fileName);
    doc.exportDocument(f, ExportType.SAVEFORWEB, opts);
    lyr.visible = false;
    return true;
}

var ok1 = exportLayerPNG("ВЕРХНЯЯ ШАПКА", "top_shapka.png");
var ok2 = exportLayerPNG("НИЖНЯЯ ШАПКА", "bottom_shapka.png");

// Restore visibility
for (var i = 0; i < doc.layers.length; i++) {
    doc.layers[i].visible = vis[i];
}