// Line icons (sprite in index.html, from Lucide, ISC licence) and round flags (web/flags, circle-flags, MIT licence).
// Flags are pictures because Windows shows flag emoji as two letters.
const ico = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const flag = cc => `<img class="flag" src="flags/${cc.toLowerCase()}.svg" alt="" width="20" height="20">`;

// The data files mark places with an emoji; the page shows one of our own icons for it.
const DATA_ICON = {
  "☕": "coffee", "🍸": "bar", "🍻": "bar", "🍜": "food", "🥟": "food", "🥔": "food", "🍝": "food", "🍟": "food", "🍅": "food", "🧀": "food",
  "🥪": "snack", "🍪": "cookie", "🍫": "cookie", "🥐": "croissant", "🍨": "icecream", "🧊": "icecream", "🍋": "icecream",
  "📚": "book", "🎨": "art", "🖼️": "art", "🏛️": "history", "🦕": "history", "🏰": "castle", "⛪": "church",
  "🛍️": "bag", "🧴": "bag", "🌳": "tree", "🌊": "waves", "⛰️": "mountain", "🌄": "mountain", "🌕": "mountain",
  "🚡": "cablecar", "🚇": "tram", "🚦": "tram", "💡": "bulb", "🛼": "star",
  "📸": "camera", "🌉": "camera", "🌇": "camera", "🌆": "camera", "🌅": "camera", "🗼": "camera", "💗": "camera", "💙": "camera",
  "🛗": "camera", "⛲": "camera", "🌈": "camera", "🌺": "camera",
};
const iconOf = e => DATA_ICON[e] || (/^[a-z]+$/.test(e || "") ? e : "pin");
if (typeof module !== "undefined") module.exports = { ico, flag, iconOf, DATA_ICON };
