// A quiet base map: near-white land, soft green parks, pale blue water, white streets and
// grey labels, so that the pins, the photos and the walk are the only strong colours.
// Built on OpenFreeMap's free "positron" vector style (no API key needed).

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

const PALETTE = {
  land: "#f5f4f1",
  residential: "#f1f0ec",
  park: "#dcead0",
  wood: "#d3e4c6",
  water: "#b9d9ea",
  waterLabel: "#54849f",
  building: "#ebe9e4",
  buildingLine: "#e2e0da",
  street: "#ffffff",
  streetCasing: "#e8e6e0",
  major: "#ffffff",
  majorCasing: "#e2dfd8",
  motorway: "#f7ecd2",
  motorwayCasing: "#e6d9ba",
  rail: "#dcdad4",
  label: "#6f7b89",
  placeLabel: "#39495c",
  halo: "#faf9f7",
};

// Layers that add clutter without helping here.
const HIDE = /shield|airport|aeroway|boundary_disputed|label_state|label_country|railway.*dash|road_shield|tunnel|landcover_(ice|glacier)/;

let stylePromise = null;

function loadBaseStyle() {
  if (!stylePromise) {
    stylePromise = fetch(STYLE_URL).then(r => r.json()).then(style => {
      const P = PALETTE;
      style.layers = style.layers.filter(l => !HIDE.test(l.id));
      for (const l of style.layers) {
        const id = l.id, p = (l.paint = l.paint || {});
        if (id === "background") p["background-color"] = P.land;
        else if (id === "park") { p["fill-color"] = P.park; p["fill-opacity"] = 1; }
        else if (id === "landcover_wood") { p["fill-color"] = P.wood; p["fill-opacity"] = ["interpolate", ["linear"], ["zoom"], 8, 0.4, 12, 1]; }
        else if (id === "landuse_residential") { p["fill-color"] = P.residential; p["fill-opacity"] = 0.6; }
        else if (id === "water") p["fill-color"] = P.water;
        else if (id === "waterway") p["line-color"] = P.water;
        else if (id === "building") { p["fill-color"] = P.building; p["fill-outline-color"] = P.buildingLine; }
        else if (l.type !== "line") { /* fall through to label styling */ }
        else if (/motorway.*casing/.test(id)) p["line-color"] = P.motorwayCasing;
        else if (/motorway/.test(id)) p["line-color"] = P.motorway;
        else if (/major.*casing/.test(id)) p["line-color"] = P.majorCasing;
        else if (/major/.test(id)) p["line-color"] = P.major;
        else if (/highway_minor|highway_path|road_pier/.test(id)) { p["line-color"] = P.street; p["line-opacity"] = 1; }
        else if (/railway/.test(id)) p["line-color"] = P.rail;
        else if (/boundary/.test(id)) { p["line-color"] = "#cdd6e0"; p["line-opacity"] = 0.6; }

        if (l.type === "symbol") {
          const isPlace = /^label_/.test(id), isWater = /water/.test(id);
          // One name per place, in Latin letters: the second script only doubles the clutter.
          if (/nonlatin/.test(JSON.stringify(l.layout?.["text-field"] || ""))) l.layout["text-field"] = ["coalesce", ["get", "name:latin"], ["get", "name"]];
          p["text-color"] = isWater ? P.waterLabel : isPlace ? P.placeLabel : P.label;
          p["text-halo-color"] = P.halo;
          p["text-halo-width"] = 1.4;
          p["text-halo-blur"] = 0.4;
          if (id === "label_other") p["text-opacity"] = 0.85;
        }
      }
      return style;
    });
  }
  // Each map needs its own copy of the style object.
  return stylePromise.then(s => JSON.parse(JSON.stringify(s)));
}

const BASE_ATTRIBUTION =
  '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> ' +
  '<a href="https://www.openmaptiles.org/" target="_blank">&copy; OpenMapTiles</a> ' +
  'Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>';

// Add the soft vector base map underneath a Leaflet map.
async function addBaseMap(leafletMap, { interactiveLabels = true } = {}) {
  const style = await loadBaseStyle();
  if (!interactiveLabels) {
    // Mini map: only big place names, no street labels.
    style.layers = style.layers.filter(l => l.type !== "symbol" || /^label_(city|town|other)/.test(l.id) || /water_name/.test(l.id));
  }
  L.maplibreGL({ style, attribution: BASE_ATTRIBUTION, interactive: false }).addTo(leafletMap);
}
