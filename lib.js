// Shared helpers: math labels and line geometry.
//
// Graph coordinates match the slides rendered at 800 x 600: the vertical axis
// sits at x = AX and the horizontal axis at y = AY (y grows downward, as in SVG).

const AX = 127, AY = 492, AXIS_TOP = 205, AXIS_RIGHT = 550;

const COLORS = {
  D: "#439EB7",  // demand-type curves (D, MD, I): theme accent 1
  S: "#E28B55",  // supply-type curves (S, MS): theme accent 2
  IS: "#FF0000",
  LM: "#0070C0",
  FE: "#00B050"
};

// ---- Math labels ----
// "MP_1" -> MP with subscript 1, "S_1^d" -> S with sub 1 and sup d,
// "M_{1}/P" braces for multi-character scripts, "Ybar" -> Y with a bar.
function mathTokens(s) {
  s = s.replace(/Ybar/g, "Ȳ");
  const out = [];
  let buf = "", i = 0;
  const flush = () => { if (buf) { out.push({ k: "n", t: buf }); buf = ""; } };
  while (i < s.length) {
    const c = s[i];
    if (c === "_" || c === "^") {
      flush();
      let t;
      if (s[i + 1] === "{") { const j = s.indexOf("}", i); t = s.slice(i + 2, j); i = j + 1; }
      else { t = s[i + 1]; i += 2; }
      out.push({ k: c === "_" ? "sub" : "sup", t });
    } else { buf += c; i++; }
  }
  flush();
  return out;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Math label as HTML (for prose, buttons).
function M(s) {
  return '<span class="m">' + mathTokens(s).map(x =>
    x.k === "n" ? esc(x.t) : "<" + x.k + ">" + esc(x.t) + "</" + x.k + ">").join("") + "</span>";
}

// Math label as plain Unicode (for <select> options, which can't hold markup).
const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅" };
const SUP = { d: "ᵈ" };
function uni(s) {
  return mathTokens(s).map(x => {
    if (x.k === "n") return x.t;
    const map = x.k === "sub" ? SUB : SUP;
    return x.t.split("").map(c => map[c] || c).join("");
  }).join("");
}

// ---- Lines ----
// A line is a segment {x1,y1,x2,y2}. All shifts are horizontal (a parallel
// shift of a straight line is the same as a horizontal one), so shifting by h
// adds h to both x values. `lab` places the line's label: p = which end (1 or 2)
// plus an offset.

// Sloped line through (px,py) with slope m (SVG units), drawn from y = yA to y = yB.
function sl(id, label, kind, px, py, m, yA, yB, lab) {
  return { id, label, kind, x1: px + (yA - py) / m, y1: yA, x2: px + (yB - py) / m, y2: yB, lab };
}

// Vertical line at x from y = yA to y = yB.
function vl(id, label, kind, x, yA, yB, lab) {
  return { id, label, kind, x1: x, y1: yA, x2: x, y2: yB, lab };
}

function shiftLine(line, h, id, label) {
  return Object.assign({}, line, { id, label, x1: line.x1 + h, x2: line.x2 + h });
}

function slope(line) { return (line.y2 - line.y1) / (line.x2 - line.x1); }  // Infinity if vertical

function xAtY(line, y) {
  if (line.x1 === line.x2) return line.x1;
  return line.x1 + (y - line.y1) / slope(line);
}

// Horizontal shift that makes `line` pass through (x, y).
function hTo(line, x, y) { return x - xAtY(line, y); }

// Same line shifted so it passes through (x, y).
function shiftThrough(line, x, y, id, label) { return shiftLine(line, hTo(line, x, y), id, label); }

function intersect(a, b) {
  const d = (a.x1 - a.x2) * (b.y1 - b.y2) - (a.y1 - a.y2) * (b.x1 - b.x2);
  if (Math.abs(d) < 1e-9) return null;
  const p = a.x1 * a.y2 - a.y1 * a.x2, q = b.x1 * b.y2 - b.y1 * b.x2;
  return {
    x: (p * (b.x1 - b.x2) - (a.x1 - a.x2) * q) / d,
    y: (p * (b.y1 - b.y2) - (a.y1 - a.y2) * q) / d
  };
}
