#target photoshop
app.bringToFront();

/*
 * Mannol v9 — Studio Canister Integration (Shadows, Back-Glow & Lighting)
 * Run in Photoshop with "Mannol v9.psd" open:
 *   File -> Scripts -> Browse... -> psd/add_v9_shadows_and_glow.jsx
 *
 * Non-destructive enhancements:
 *  1. V9_SHADOWS (below КАНИСТРА): Contact + Ambient shadows for PET, 1л, 4л, 5л, 7л, 10л, 20л
 *  2. V9_BACKGLOW (below V9_SHADOWS): Soft warm studio back-glow behind canister
 *  3. V9_CANISTER_LIGHT (clipped to КАНИСТРА): Directional right highlight + left shadow (Soft Light)
 *  4. Subtle warm Inner Glow Layer Style on КАНИСТРА for automatic rim highlight
 *
 * Does NOT auto-save — review, tweak opacities if desired, and Ctrl+S.
 */

var BASELINE_Y = 1129;

var SHADOW_PRESETS = [
    { name: "Тень PET", cx: 690, baseW: 220, visible: false },
    { name: "Тень 1л",  cx: 663, baseW: 325, visible: true  },
    { name: "Тень 4л",  cx: 705, baseW: 480, visible: false },
    { name: "Тень 5л",  cx: 705, baseW: 500, visible: false },
    { name: "Тень 7л",  cx: 705, baseW: 510, visible: false },
    { name: "Тень 10л", cx: 705, baseW: 490, visible: false },
    { name: "Тень 20л", cx: 705, baseW: 515, visible: false }
];

// -------------------- Helpers --------------------

function findLayer(parent, name) {
    for (var i = 0; i < parent.layers.length; i++) {
        if (parent.layers[i].name === name) return parent.layers[i];
    }
    return null;
}

function fillFeatheredEllipse(doc, layer, left, top, right, bottom, featherPx, r, g, b, opacity, blendMode) {
    doc.activeLayer = layer;

    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putProperty(charIDToTypeID("Chnl"), charIDToTypeID("fsel"));
    desc.putReference(charIDToTypeID("null"), ref);

    var boundsDesc = new ActionDescriptor();
    boundsDesc.putUnitDouble(charIDToTypeID("Top "), charIDToTypeID("#Pxl"), top);
    boundsDesc.putUnitDouble(charIDToTypeID("Left"), charIDToTypeID("#Pxl"), left);
    boundsDesc.putUnitDouble(charIDToTypeID("Btom"), charIDToTypeID("#Pxl"), bottom);
    boundsDesc.putUnitDouble(charIDToTypeID("Rght"), charIDToTypeID("#Pxl"), right);
    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("Elps"), boundsDesc);
    desc.putUnitDouble(charIDToTypeID("Fthr"), charIDToTypeID("#Pxl"), featherPx);
    desc.putBoolean(charIDToTypeID("AntA"), true);
    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);

    var col = new SolidColor();
    col.rgb.red = r;
    col.rgb.green = g;
    col.rgb.blue = b;

    doc.selection.fill(col);
    doc.selection.deselect();

    if (blendMode) layer.blendMode = blendMode;
    if (opacity !== null && opacity !== undefined) layer.opacity = opacity;
}

function applySubtleRimInnerGlow(doc, layer) {
    doc.activeLayer = layer;

    var desc = new ActionDescriptor();
    var ref = new ActionReference();
    ref.putProperty(charIDToTypeID("Prpr"), charIDToTypeID("Lefx"));
    ref.putEnumerated(charIDToTypeID("Lyr "), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc.putReference(charIDToTypeID("null"), ref);

    var fxDesc = new ActionDescriptor();
    fxDesc.putUnitDouble(charIDToTypeID("Scl "), charIDToTypeID("#Prc"), 100.0);

    var igDesc = new ActionDescriptor();
    igDesc.putBoolean(charIDToTypeID("enab"), true);
    igDesc.putEnumerated(charIDToTypeID("Md  "), charIDToTypeID("BlnM"), charIDToTypeID("Scrn"));

    var clrDesc = new ActionDescriptor();
    clrDesc.putDouble(charIDToTypeID("Rd  "), 255.0);
    clrDesc.putDouble(charIDToTypeID("Grn "), 244.0);
    clrDesc.putDouble(charIDToTypeID("Bl  "), 214.0); // #FFF4D6 warm studio rim
    igDesc.putObject(charIDToTypeID("Clr "), charIDToTypeID("RGBC"), clrDesc);

    igDesc.putUnitDouble(charIDToTypeID("Opct"), charIDToTypeID("#Prc"), 16.0);
    igDesc.putEnumerated(charIDToTypeID("GlwT"), charIDToTypeID("BETE"), charIDToTypeID("SfBL"));
    igDesc.putUnitDouble(charIDToTypeID("Ckmt"), charIDToTypeID("#Prc"), 0.0);
    igDesc.putUnitDouble(charIDToTypeID("blur"), charIDToTypeID("#Pxl"), 8.0);
    igDesc.putEnumerated(charIDToTypeID("glwS"), charIDToTypeID("IGSr"), charIDToTypeID("SrcE"));
    igDesc.putUnitDouble(charIDToTypeID("Inpr"), charIDToTypeID("#Prc"), 50.0);

    fxDesc.putObject(charIDToTypeID("IrGl"), charIDToTypeID("IrGl"), igDesc);
    desc.putObject(charIDToTypeID("T   "), charIDToTypeID("Lefx"), fxDesc);

    executeAction(charIDToTypeID("setd"), desc, DialogModes.NO);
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
        var canisterLayer = findLayer(doc, "КАНИСТРА");
        if (!canisterLayer) {
            throw new Error("Слой 'КАНИСТРА' не найден в " + doc.name);
        }

        // Clean up previous runs
        var oldShadows = findLayer(doc, "V9_SHADOWS");
        if (oldShadows) oldShadows.remove();
        var oldBackglow = findLayer(doc, "V9_BACKGLOW");
        if (oldBackglow) oldBackglow.remove();
        var oldLight = findLayer(doc, "V9_CANISTER_LIGHT");
        if (oldLight) oldLight.remove();

        // 1. V9_SHADOWS (right below КАНИСТРА)
        var shadowsGroup = doc.layerSets.add();
        shadowsGroup.name = "V9_SHADOWS";
        shadowsGroup.move(canisterLayer, ElementPlacement.PLACEAFTER);

        for (var i = 0; i < SHADOW_PRESETS.length; i++) {
            var p = SHADOW_PRESETS[i];
            var sub = shadowsGroup.layerSets.add();
            sub.name = p.name;

            // Ambient Shadow (shifted slightly left away from right studio light)
            var ambLayer = sub.artLayers.add();
            ambLayer.name = "Ambient";
            var ambW = p.baseW * 1.18;
            var ambCx = p.cx - 12;
            fillFeatheredEllipse(
                doc, ambLayer,
                ambCx - ambW / 2, BASELINE_Y - 22,
                ambCx + ambW / 2, BASELINE_Y + 24,
                26,
                24, 32, 44, // #18202C
                34,
                BlendMode.MULTIPLY
            );

            // Contact Shadow (tight, anchors canister base to podium)
            var cntLayer = sub.artLayers.add();
            cntLayer.name = "Contact";
            var cntW = p.baseW * 0.94;
            fillFeatheredEllipse(
                doc, cntLayer,
                p.cx - cntW / 2, BASELINE_Y - 12,
                p.cx + cntW / 2, BASELINE_Y + 9,
                7,
                10, 13, 20, // #0A0D14
                72,
                BlendMode.MULTIPLY
            );

            sub.visible = p.visible;
        }

        // 2. V9_BACKGLOW (right below V9_SHADOWS, separates dark canisters from dark backdrop)
        var backglowLayer = doc.artLayers.add();
        backglowLayer.name = "V9_BACKGLOW";
        backglowLayer.move(shadowsGroup, ElementPlacement.PLACEAFTER);
        fillFeatheredEllipse(
            doc, backglowLayer,
            500, 260, 1080, 960,
            150,
            255, 226, 153, // #FFE299 warm studio rim glow
            24,
            BlendMode.SCREEN
        );

        // 3. V9_CANISTER_LIGHT (clipped to КАНИСТРА: warm right highlight + subtle lower-left shadow)
        var lightLayer = doc.artLayers.add();
        lightLayer.name = "V9_CANISTER_LIGHT";
        lightLayer.move(canisterLayer, ElementPlacement.PLACEBEFORE);

        // Warm right-side studio key light
        fillFeatheredEllipse(
            doc, lightLayer,
            720, 280, 1120, 1060,
            110,
            255, 238, 195, // warm highlight
            100,
            null
        );
        // Subtle cool-dark shadow on lower-left side of canister
        fillFeatheredEllipse(
            doc, lightLayer,
            340, 620, 620, 1220,
            100,
            10, 16, 28,
            100,
            null
        );
        lightLayer.blendMode = BlendMode.SOFTLIGHT;
        lightLayer.opacity = 24;
        lightLayer.grouped = true; // Clipping Mask to КАНИСТРА

        // 4. Subtle warm Inner Glow on КАНИСТРА (auto rim highlight on any canister shape)
        applySubtleRimInnerGlow(doc, canisterLayer);

        alert(
            "Готово! Студийная интеграция канистры добавлена:\n\n" +
            "1. V9_SHADOWS (Contact + Ambient под все литражи, включена Тень 1л)\n" +
            "2. V9_BACKGLOW (мягкий контровой свет за канистрой, Screen 24%)\n" +
            "3. V9_CANISTER_LIGHT (Clipping Mask на канистру, Soft Light 24%)\n" +
            "4. Тонкий тёплый Inner Glow (16%) на слое КАНИСТРА\n\n" +
            "Покрути прозрачность слоёв на свой вкус и сохрани Mannol v9.psd (Ctrl+S)."
        );
    } catch (e) {
        alert("Ошибка add_v9_shadows_and_glow.jsx:\n" + e.message + " (line " + e.line + ")");
    } finally {
        app.preferences.rulerUnits = origUnits;
    }
}

main();
