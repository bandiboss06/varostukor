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

// d: { brand, topCap, topName, topSub, botCap, botName, botSub, pct, tags: [..], credit, url }
async function drawCard(d) {
  try { await Promise.all([document.fonts.load(`600 80px ${CARD_DISPLAY}`, d.topName + d.botName), document.fonts.load(`500 34px ${CARD_BODY}`, d.topSub + d.botSub)]); } catch (e) {}
  const cv = Object.assign(document.createElement("canvas"), { width: CARD_W, height: CARD_H });
  const g = cv.getContext("2d"), X = 84, MID = 590, END = 1180, W = CARD_W - 2 * X;
  const spacing = v => { if ("letterSpacing" in g) g.letterSpacing = v; };  // older browsers draw it a little wider
  g.fillStyle = "#fff"; g.fillRect(0, 0, CARD_W, CARD_H);

  // Two full-width halves meet at the mirror line. The names stand on it, one on each side.
  const half = (y, h, fill, ink, cap, name, sub) => {
    g.fillStyle = fill; g.fillRect(0, y, CARD_W, h);
    g.fillStyle = ink; g.textAlign = "left";
    spacing("0px"); g.font = `500 36px ${CARD_BODY}`;
    g.fillText(cap, X, y + 104);
    spacing("-2px");
    const { lines, size } = fitText(g, name, W, 124, 56, 2);
    let ty = y + h / 2 + 34 - (lines.length - 1) * size * 0.5 + size * 0.3;
    for (const l of lines) { g.fillText(l, X, ty); ty += size; }
    spacing("0px"); g.font = `500 42px ${CARD_BODY}`;
    g.fillText(sub, X, y + h - 72);
  };
  half(0, MID, "#ff7a59", "#1b1724", d.topCap, d.topName, d.topSub);
  half(MID, END - MID, "#5b3fd6", "#ffffff", d.botCap, d.botName, d.botSub);

  // The match, on the seam between the two halves.
  spacing("-1.5px"); g.font = `600 62px ${CARD_DISPLAY}`;
  const label = `${d.pct}%`, bw = g.measureText(label).width + 88;
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(CARD_W - X - bw, MID - 62, bw, 124, 62); g.fill();
  g.fillStyle = "#1b1724"; g.textAlign = "center"; g.fillText(label, CARD_W - X - bw / 2, MID + 22);

  g.textAlign = "left"; spacing("-0.5px"); g.font = `600 40px ${CARD_DISPLAY}`;
  g.fillText(d.brand, X, 1252);
  const bx = X + g.measureText(d.brand).width + 40;
  spacing("0px"); g.textAlign = "right"; g.fillStyle = "#676272"; g.font = `500 30px ${CARD_BODY}`;
  g.fillText(d.tags.join("  ·  "), CARD_W - X, 1250, CARD_W - X - bx);
  g.textAlign = "left"; g.font = `500 24px ${CARD_BODY}`;
  g.fillStyle = "#5b3fd6"; g.fillText(d.url, X, 1300, W / 2);
  g.textAlign = "right"; g.fillStyle = "#676272"; g.fillText(d.credit, CARD_W - X, 1300, W / 2 - 20);
  return new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error("no image"))), "image/png"));
}
