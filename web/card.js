// The shareable "twin card": your place on top, its twin mirrored below, as a PNG.
const CARD_W = 1080, CARD_H = 1350;

// Largest font size (down to `min`) at which the text fits in `maxLines` lines of `width`.
function fitText(g, text, width, size, min, maxLines) {
  for (; ; size -= 4) {
    g.font = `700 ${size}px Fredoka, sans-serif`;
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
  try { await Promise.all([document.fonts.load("700 80px Fredoka", d.topName + d.botName), document.fonts.load("800 34px Nunito", d.topSub + d.botSub)]); } catch (e) {}
  const cv = Object.assign(document.createElement("canvas"), { width: CARD_W, height: CARD_H });
  const g = cv.getContext("2d");
  g.fillStyle = "#fffaf4"; g.fillRect(0, 0, CARD_W, CARD_H);
  g.textAlign = "center";

  g.fillStyle = "#2a2140"; g.font = "700 50px Fredoka, sans-serif";
  g.fillText(d.brand, CARD_W / 2, 100);

  const panel = (y, colours, cap, name, sub) => {
    const x = 60, w = CARD_W - 120, h = 440;
    const grad = g.createLinearGradient(x, y, x + w, y + h);
    colours.forEach((c, i) => grad.addColorStop(i, c));
    g.fillStyle = grad; g.beginPath(); g.roundRect(x, y, w, h, 64); g.fill();
    g.fillStyle = "#fff";
    const { lines, size } = fitText(g, name, w - 120, 112, 52, 2);
    const block = lines.length * size * 1.08;
    let ty = y + h / 2 - block / 2 + size * 0.82;
    for (const l of lines) { g.fillText(l, CARD_W / 2, ty); ty += size * 1.08; }
    g.font = "800 36px Nunito, sans-serif";
    g.fillText(cap, CARD_W / 2, y + 104);
    g.font = "800 44px Nunito, sans-serif";
    g.fillText(sub, CARD_W / 2, y + h - 82);
  };
  panel(150, ["#f59a1b", "#f0484e"], d.topCap, d.topName, d.topSub);
  panel(620, ["#6a48f2", "#2673e6"], d.botCap, d.botName, d.botSub);

  // The match, on the seam between the two halves.
  g.font = "700 60px Fredoka, sans-serif";
  const label = `${d.pct}%`, bw = g.measureText(label).width + 90;
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect((CARD_W - bw) / 2, 549, bw, 112, 56); g.fill();
  g.fillStyle = "#2a2140"; g.fillText(label, CARD_W / 2, 626);

  g.font = "800 38px Nunito, sans-serif";
  g.fillText(d.tags.join("   "), CARD_W / 2, 1146, CARD_W - 120);
  g.fillStyle = "#c93338"; g.font = "800 36px Nunito, sans-serif";
  g.fillText(d.url, CARD_W / 2, 1232, CARD_W - 120);
  g.fillStyle = "#6b6280"; g.font = "700 24px Nunito, sans-serif";
  g.fillText(d.credit, CARD_W / 2, 1290);
  return new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error("no image"))), "image/png"));
}
