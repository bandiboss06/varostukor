// A calm, minimal base map in the spirit of Apple Maps: warm cream land, soft green
// parks, light blue water, white streets and quiet labels.
// Built on OpenFreeMap's free "positron" vector style (no API key needed).

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

const PALETTE = {
  land: "#f7f3ec",
  residential: "#f2ede4",
  park: "#d3eac4",
  wood: "#cbe4bb",
  water: "#a9d6f3",
  waterLabel: "#4f8fbf",
  building: "#ece6dc",
  buildingLine: "#e2dbcf",
  street: "#ffffff",
  streetCasing: "#ebe4d8",
  major: "#ffffff",
  majorCasing: "#e6ddcf",
  motorway: "#fde3a1",
  motorwayCasing: "#f2cf7c",
  rail: "#ddd5c8",
  label: "#7d7590",
  placeLabel: "#4e4762",
  halo: "#fbf8f3",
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
        else if (/boundary/.test(id)) { p["line-color"] = "#d9cfe0"; p["line-opacity"] = 0.6; }

        if (l.type === "symbol") {
          const isPlace = /^label_/.test(id), isWater = /water/.test(id);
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
