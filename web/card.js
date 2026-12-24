// The shareable "twin card": your place on top, its twin mirrored below, as a PNG.
const CARD_W = 1080, CARD_H = 1350;
const CARD_DISPLAY = '"Bricolage Grotesque", sans-serif', CARD_BODY = '"Instrument Sans", sans-serif';

// Largest font size (down to `min`) at which the text fits in `maxLines` lines of `width`.
function fitText(g, text, width, size, min, maxLines) {
  for (; ; size -= 4) {
    g.font = `600 ${size}px ${CARD_DISPLAY}`;
    const lines = [];
    let line = "";
    for (const w of text.split(" ")) {
      const next = line ? `${line} ${w}` : w;
      if (line && g.measureText(next).width > width) { lines.push(line); line = w; } else line = next;
    }
    lines.push(line);
    if ((lines.length <= maxLines && lines.every(l => g.measureText(l).width <= width)) || size <= min) return { lines, size };
  }
}

// d: { brand, topCap, topName, topSub, botCap, botName, botSub, home, trip (city keys), pct, tags: [..], credit, url }
async function drawCard(d) {
  try { await Promise.all([document.fonts.load(`600 80px ${CARD_DISPLAY}`, d.topName + d.botName), document.fonts.load(`500 34px ${CARD_BODY}`, d.topSub + d.botSub)]); } catch (e) {}
  const cv = Object.assign(document.createElement("canvas"), { width: CARD_W, height: CARD_H });
  const g = cv.getContext("2d"), X = 84, MID = 590, END = 1180, W = CARD_W - 2 * X;
  const spacing = v => { if ("letterSpacing" in g) g.letterSpacing = v; };  // older browsers draw it a little wider
  g.fillStyle = "#fff"; g.fillRect(0, 0, CARD_W, CARD_H);

  // Home stands on the waterline, its twin shows in the water. The names keep to the open sky and the deep water.
  const art = new Image();
  art.src = `data:image/svg+xml,${encodeURIComponent(sceneArt("cd", d.home, d.trip).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1180" ').replace('viewBox="0 0 400 300"', 'viewBox="-60 -91 440 481"').replace(/<circle class="pebble".*?\/>|<g class="rings".*?<\/g>/g, ""))}`;
  await art.decode();
  g.drawImage(art, 0, 0, CARD_W, END);
  const names = (ink, cap, name, sub, y) => {
    g.fillStyle = ink; g.textAlign = "left";
    spacing("0px"); g.font = `500 36px ${CARD_BODY}`; g.fillText(cap, X, y);
    spacing("-2px");
    const { lines, size } = fitText(g, name, W, 104, 52, 2);
    let ty = y + 18 + size * .9;
    for (const l of lines) { g.fillText(l, X, ty); ty += size; }
    spacing("0px"); g.font = `500 42px ${CARD_BODY}`; g.fillText(sub, X, ty - size * .28);
  };
  names("#10233a", d.topCap, d.topName, d.topSub, 100);
  names("#ffffff", d.botCap, d.botName, d.botSub, 850);

  // The match, on the waterline.
  spacing("-1.5px"); g.font = `600 62px ${CARD_DISPLAY}`;
  const label = `${d.pct}%`, bw = g.measureText(label).width + 88;
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(X, MID - 62, bw, 124, 62); g.fill();
  g.fillStyle = "#0a5fb4"; g.textAlign = "center"; g.fillText(label, X + bw / 2, MID + 22);

  g.textAlign = "left"; spacing("-0.5px"); g.font = `600 40px ${CARD_DISPLAY}`;
  g.fillText(d.brand, X, 1252);
  const bx = X + g.measureText(d.brand).width + 40;
  spacing("0px"); g.textAlign = "right"; g.fillStyle = "#536275"; g.font = `500 30px ${CARD_BODY}`;
  g.fillText(d.tags.join("  ·  "), CARD_W - X, 1250, CARD_W - X - bx);
  g.textAlign = "left"; g.font = `500 24px ${CARD_BODY}`;
  g.fillStyle = "#0a5fb4"; g.fillText(d.url, X, 1300, W / 2);
  g.textAlign = "right"; g.fillStyle = "#536275"; g.fillText(d.credit, CARD_W - X, 1300, W / 2 - 20);
  return new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error("no image"))), "image/png"));
}
