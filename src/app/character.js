// MindPop character generator — original "soft vinyl art-toy" figures drawn as SVG.
// Every result type has a spec (see content/tests/*.js `art`). The same SVG is used
// on screen and inside exported PNG cards. To swap in a rendered/commissioned image,
// set `image` on the spec (see docs/DESIGN_SYSTEM.md → Character assets).

// ---------- colour helpers ----------
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0; const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}
function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
}
export function shade(hex, dl = 0, ds = 0, dh = 0) {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex((h + dh + 360) % 360, Math.max(0, Math.min(100, s + ds)), Math.max(0, Math.min(100, l + dl)));
}

const INK = '#2b2140';

// ---------- bodies ----------
// face: [x,y] centre of face; arms: shoulder points; top: y of head top; hw: half width at eye level; ears: anchors
const BODIES = {
  bean: { d: 'M100 70C132 70 148 96 148 130V160C148 180 130 190 100 190C70 190 52 180 52 160V130C52 96 68 70 100 70Z', face: [100, 124], arms: [[55, 148], [145, 148]], top: 70, hw: 47, ears: [[72, 84], [128, 84]] },
  gumdrop: { d: 'M100 74C136 74 156 108 161 148C165 182 140 190 100 190C60 190 35 182 39 148C44 108 64 74 100 74Z', face: [100, 130], arms: [[44, 152], [156, 152]], top: 74, hw: 52, ears: [[74, 88], [126, 88]] },
  egg: { d: 'M100 62C134 62 152 106 152 140C152 172 130 190 100 190C70 190 48 172 48 140C48 106 66 62 100 62Z', face: [100, 126], arms: [[51, 150], [149, 150]], top: 62, hw: 48, ears: [[76, 76], [124, 76]] },
  mochi: { d: 'M100 96C146 96 170 128 170 158C170 184 146 191 100 191C54 191 30 184 30 158C30 128 54 96 100 96Z', face: [100, 142], arms: [[36, 165], [164, 165]], top: 96, hw: 64, ears: [[66, 108], [134, 108]] },
  tall: { d: 'M100 52C124 52 135 72 135 96V166C135 182 121 190 100 190C79 190 65 182 65 166V96C65 72 76 52 100 52Z', face: [100, 100], arms: [[67, 138], [133, 138]], top: 52, hw: 35, ears: [[80, 62], [120, 62]] },
  drop: { d: 'M100 56C114 80 152 108 152 144C152 174 130 190 100 190C70 190 48 174 48 144C48 108 86 80 100 56Z', face: [100, 140], arms: [[50, 156], [150, 156]], top: 64, hw: 50, ears: [[80, 84], [120, 84]] },
  cube: { d: 'M78 82H122Q150 82 150 110V164Q150 190 122 190H78Q50 190 50 164V110Q50 82 78 82Z', face: [100, 132], arms: [[52, 154], [148, 154]], top: 82, hw: 50, ears: [[70, 86], [130, 86]] },
  ghost: { d: 'M100 64C134 64 152 92 152 126V178Q144 194 134 182Q126 172 117 184Q108 195 100 183Q92 172 83 184Q74 195 66 182Q56 172 48 180V126C48 92 66 64 100 64Z', face: [100, 120], arms: [[50, 140], [150, 140]], top: 64, hw: 52, ears: [[72, 76], [128, 76]], nofeet: true },
  pear: { d: 'M100 64C124 64 135 86 135 106C135 122 160 134 160 160C160 184 136 190 100 190C64 190 40 184 40 160C40 134 65 122 65 106C65 86 76 64 100 64Z', face: [100, 110], arms: [[46, 160], [154, 160]], top: 64, hw: 36, ears: [[80, 72], [120, 72]] },
  cloud: { d: 'M58 124A22 22 0 0 1 80 90A27 27 0 0 1 126 86A23 23 0 0 1 150 118A20 20 0 0 1 158 150V168C158 184 140 190 100 190C60 190 42 184 42 168V150A20 20 0 0 1 58 124Z', face: [100, 136], arms: [[45, 156], [155, 156]], top: 70, hw: 54, ears: [[80, 82], [124, 80]] },
  flame: { d: 'M100 48C108 66 122 70 126 86C132 76 141 80 143 92C156 110 156 134 154 150C152 176 132 190 100 190C68 190 48 176 46 150C44 128 52 110 66 98C66 84 78 82 82 92C86 74 96 70 100 48Z', face: [100, 140], arms: [[49, 156], [151, 156]], top: 70, hw: 52, ears: [[78, 96], [122, 96]] },
  bell: { d: 'M100 66C126 66 140 88 142 116C144 144 150 160 162 176C168 186 150 190 100 190C50 190 32 186 38 176C50 160 56 144 58 116C60 88 74 66 100 66Z', face: [100, 122], arms: [[50, 154], [150, 154]], top: 66, hw: 42, ears: [[78, 78], [122, 78]] },
};

// ---------- ears / head shapes behind body ----------
function ears(kind, b, fill, inner) {
  if (!kind) return '';
  const [[lx, ly], [rx, ry]] = b.ears;
  const one = (x, y, flip) => {
    const s = flip ? -1 : 1;
    if (kind === 'cat') return `<path d="M${x - 16 * s} ${y + 12}L${x - 6 * s} ${y - 22}Q${x - 2 * s} ${y - 28} ${x + 3 * s} ${y - 22}L${x + 16 * s} ${y + 6}Z" fill="${fill}"/><path d="M${x - 8 * s} ${y + 6}L${x - 3 * s} ${y - 12}L${x + 7 * s} ${y + 4}Z" fill="${inner}"/>`;
    if (kind === 'bear') return `<circle cx="${x - 4 * s}" cy="${y - 4}" r="15" fill="${fill}"/><circle cx="${x - 4 * s}" cy="${y - 4}" r="8" fill="${inner}"/>`;
    if (kind === 'bunny') return `<g transform="rotate(${-14 * s} ${x} ${y})"><ellipse cx="${x}" cy="${y - 28}" rx="11" ry="30" fill="${fill}"/><ellipse cx="${x}" cy="${y - 26}" rx="5" ry="20" fill="${inner}"/></g>`;
    if (kind === 'fox') return `<path d="M${x - 18 * s} ${y + 10}L${x - 10 * s} ${y - 30}L${x + 16 * s} ${y + 2}Z" fill="${fill}"/><path d="M${x - 10 * s} ${y + 4}L${x - 8 * s} ${y - 16}L${x + 6 * s} ${y + 2}Z" fill="${inner}"/>`;
    if (kind === 'floppy') return `<path d="M${x + 4 * s} ${y - 6}C${x - 22 * s} ${y - 10} ${x - 30 * s} ${y + 18} ${x - 22 * s} ${y + 40}C${x - 14 * s} ${y + 46} ${x - 6 * s} ${y + 30} ${x + 2 * s} ${y + 14}Z" fill="${fill}"/>`;
    if (kind === 'horn') return `<path d="M${x - 9 * s} ${y + 6}C${x - 12 * s} ${y - 10} ${x - 14 * s} ${y - 22} ${x - 22 * s} ${y - 30}C${x - 4 * s} ${y - 24} ${x + 6 * s} ${y - 10} ${x + 8 * s} ${y + 4}Z" fill="${inner}"/>`;
    return '';
  };
  return one(lx, ly, false) + one(rx, ry, true);
}

// ---------- eyes ----------
function eye(kind, x, y, side, u, c, body) {
  const s = side; // -1 left, 1 right
  switch (kind) {
    case 'happy': return `<path d="M${x - 7} ${y + 2}Q${x} ${y - 9} ${x + 7} ${y + 2}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'closed': return `<path d="M${x - 7} ${y - 1}Q${x} ${y + 7} ${x + 7} ${y - 1}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'line': return `<path d="M${x - 7} ${y}H${x + 7}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    case 'sleepy': return `<path d="M${x - 8} ${y - 1}H${x + 8}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M${x - 6} ${y}Q${x} ${y + 8} ${x + 6} ${y}Z" fill="${INK}"/>`;
    case 'wink': return s < 0 ? eye('dot', x, y, s, u, c) : `<path d="M${x - 7} ${y + 1}L${x + 5} ${y - 3}M${x - 7} ${y + 1}L${x + 5} ${y + 5}" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
    case 'sharp': return `<path d="M${x - 8} ${y - (s < 0 ? 4 : 1)}L${x + 8} ${y - (s < 0 ? 1 : 4)}L${x + 6} ${y + 5}Q${x} ${y + 8} ${x - 6} ${y + 5}Z" fill="${INK}"/><circle cx="${x + 2 * s}" cy="${y + 1}" r="1.8" fill="#fff"/>`;
    case 'side': return `<ellipse cx="${x}" cy="${y}" rx="8" ry="8.5" fill="#fff"/><ellipse cx="${x + 4}" cy="${y + 1}" rx="4.6" ry="5.6" fill="${INK}"/><circle cx="${x + 5.5}" cy="${y - 1}" r="1.5" fill="#fff"/>`;
    case 'big': return `<ellipse cx="${x}" cy="${y}" rx="9" ry="11" fill="${INK}"/><ellipse cx="${x}" cy="${y + 4}" rx="6" ry="5" fill="${c}" opacity=".55"/><circle cx="${x - 3}" cy="${y - 4}" r="3.2" fill="#fff"/><circle cx="${x + 3.5}" cy="${y + 4}" r="1.5" fill="#fff"/>`;
    case 'star': return `<path d="M${x} ${y - 9}L${x + 2.6} ${y - 2.6}L${x + 9} ${y}L${x + 2.6} ${y + 2.6}L${x} ${y + 9}L${x - 2.6} ${y + 2.6}L${x - 9} ${y}L${x - 2.6} ${y - 2.6}Z" fill="#ffd34d" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case 'heart': return `<path d="M${x} ${y + 7}C${x - 11} ${y} ${x - 9} ${y - 9} ${x - 4} ${y - 8}C${x - 2} ${y - 8} ${x} ${y - 6} ${x} ${y - 4}C${x} ${y - 6} ${x + 2} ${y - 8} ${x + 4} ${y - 8}C${x + 9} ${y - 9} ${x + 11} ${y} ${x} ${y + 7}Z" fill="#ff4f8b" stroke="${INK}" stroke-width="1.4"/><circle cx="${x - 4}" cy="${y - 4}" r="1.6" fill="#fff"/>`;
    case 'spiral': return `<path d="M${x} ${y}m-1 0a1 1 0 1 1 2 0a3 3 0 1 1 -6 0a5 5 0 1 1 10 0a7 7 0 1 1 -14 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    case 'glint': return `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="9" fill="${INK}"/><circle cx="${x - 2.4}" cy="${y - 3.4}" r="3" fill="#fff"/><circle cx="${x + 2.8}" cy="${y + 3}" r="1.3" fill="#fff"/>`;
    case 'focus': return `<ellipse cx="${x}" cy="${y + 1}" rx="6" ry="6.5" fill="${INK}"/><path d="M${x - 9} ${y - 5}L${x + 9} ${y - 5 + (s < 0 ? 3 : -0)}" stroke="${INK}" stroke-width="0"/><circle cx="${x - 2}" cy="${y - 1}" r="1.8" fill="#fff"/><path d="M${x - 9} ${y - 2}Q${x} ${y - 6} ${x + 9} ${y - 2}V${y - 9}H${x - 9}Z" fill="${body || c}"/>`;
    default: return `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="7.6" fill="${INK}"/><circle cx="${x - 2}" cy="${y - 2.8}" r="2.2" fill="#fff"/>`;
  }
}
function brows(kind, x1, x2, y) {
  if (!kind) return '';
  const st = `stroke="${INK}" stroke-width="3.4" stroke-linecap="round" fill="none"`;
  if (kind === 'angry') return `<path d="M${x1 - 8} ${y - 6}L${x1 + 7} ${y - 1}M${x2 + 8} ${y - 6}L${x2 - 7} ${y - 1}" ${st}/>`;
  if (kind === 'worried') return `<path d="M${x1 - 8} ${y - 1}L${x1 + 6} ${y - 6}M${x2 + 8} ${y - 1}L${x2 - 6} ${y - 6}" ${st}/>`;
  if (kind === 'raised') return `<path d="M${x1 - 7} ${y - 3}Q${x1} ${y - 6} ${x1 + 7} ${y - 3}M${x2 - 7} ${y - 8}Q${x2} ${y - 12} ${x2 + 7} ${y - 8}" ${st}/>`;
  if (kind === 'soft') return `<path d="M${x1 - 7} ${y - 4}Q${x1} ${y - 8} ${x1 + 7} ${y - 4}M${x2 - 7} ${y - 4}Q${x2} ${y - 8} ${x2 + 7} ${y - 4}" ${st}/>`;
  if (kind === 'flat') return `<path d="M${x1 - 8} ${y - 4}H${x1 + 7}M${x2 - 7} ${y - 4}H${x2 + 8}" ${st}/>`;
  return '';
}
function mouth(kind, x, y, c) {
  const st = `stroke="${INK}" stroke-width="3.6" stroke-linecap="round" fill="none"`;
  switch (kind) {
    case 'grin': return `<path d="M${x - 10} ${y - 2}Q${x} ${y - 1} ${x + 10} ${y - 2}Q${x + 9} ${y + 11} ${x} ${y + 11}Q${x - 9} ${y + 11} ${x - 10} ${y - 2}Z" fill="${INK}"/><path d="M${x - 5} ${y + 7}Q${x} ${y + 3} ${x + 5} ${y + 7}Q${x} ${y + 11} ${x - 5} ${y + 7}Z" fill="#ff7a9a"/>`;
    case 'smirk': return `<path d="M${x - 8} ${y + 2}Q${x + 2} ${y + 6} ${x + 9} ${y - 3}" ${st}/>`;
    case 'o': return `<ellipse cx="${x}" cy="${y + 3}" rx="4.5" ry="5.5" fill="${INK}"/>`;
    case 'flat': return `<path d="M${x - 7} ${y + 2}H${x + 7}" ${st}/>`;
    case 'cat': return `<path d="M${x - 9} ${y}Q${x - 4.5} ${y + 6} ${x} ${y}Q${x + 4.5} ${y + 6} ${x + 9} ${y}" ${st}/>`;
    case 'fang': return `<path d="M${x - 9} ${y}Q${x} ${y + 9} ${x + 9} ${y}" ${st}/><path d="M${x + 2} ${y + 3.5}L${x + 4.5} ${y + 9}L${x + 6.5} ${y + 2.5}Z" fill="#fff" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
    case 'tiny': return `<path d="M${x - 4} ${y + 1}Q${x} ${y + 5} ${x + 4} ${y + 1}" ${st}/>`;
    case 'wobble': return `<path d="M${x - 10} ${y + 3}Q${x - 6} ${y - 1} ${x - 3} ${y + 3}Q${x} ${y + 7} ${x + 3} ${y + 3}Q${x + 6} ${y - 1} ${x + 10} ${y + 3}" ${st}/>`;
    case 'tongue': return `<path d="M${x - 9} ${y}Q${x} ${y + 9} ${x + 9} ${y}" ${st}/><path d="M${x + 1} ${y + 4}Q${x + 2} ${y + 13} ${x + 7} ${y + 11}Q${x + 9} ${y + 6} ${x + 7} ${y + 2}Z" fill="#ff7a9a" stroke="${INK}" stroke-width="1.6"/>`;
    case 'frown': return `<path d="M${x - 8} ${y + 5}Q${x} ${y - 3} ${x + 8} ${y + 5}" ${st}/>`;
    default: return `<path d="M${x - 9} ${y}Q${x} ${y + 9} ${x + 9} ${y}" ${st}/>`;
  }
}

// ---------- face accessories ----------
function faceAcc(kind, fx, ey, gap, color) {
  const lx = fx - gap / 2, rx = fx + gap / 2;
  switch (kind) {
    case 'glasses': return `<g fill="#ffffff22" stroke="${INK}" stroke-width="3"><circle cx="${lx}" cy="${ey}" r="12"/><circle cx="${rx}" cy="${ey}" r="12"/></g><path d="M${lx + 12} ${ey - 1}Q${fx} ${ey - 6} ${rx - 12} ${ey - 1}" stroke="${INK}" stroke-width="3" fill="none"/>`;
    case 'square': return `<g fill="#ffffff22" stroke="${INK}" stroke-width="3"><rect x="${lx - 12}" y="${ey - 9}" width="24" height="18" rx="5"/><rect x="${rx - 12}" y="${ey - 9}" width="24" height="18" rx="5"/></g><path d="M${lx + 12} ${ey - 2}H${rx - 12}" stroke="${INK}" stroke-width="3"/>`;
    case 'shades': return `<path d="M${lx - 15} ${ey - 8}H${rx + 15}V${ey - 4}Q${rx + 14} ${ey + 10} ${rx} ${ey + 10}Q${fx + 4} ${ey + 10} ${fx + 3} ${ey - 2}H${fx - 3}Q${fx - 4} ${ey + 10} ${lx} ${ey + 10}Q${lx - 14} ${ey + 10} ${lx - 15} ${ey - 4}Z" fill="${INK}"/><path d="M${lx - 8} ${ey - 3}L${lx - 2} ${ey - 3}M${rx - 8} ${ey - 3}L${rx - 2} ${ey - 3}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
    case 'monocle': return `<circle cx="${rx}" cy="${ey}" r="12" fill="#ffffff2a" stroke="#d9a520" stroke-width="3"/><path d="M${rx + 10} ${ey + 7}Q${rx + 16} ${ey + 26} ${rx + 6} ${ey + 40}" stroke="#d9a520" stroke-width="1.6" fill="none"/>`;
    case 'mask': return `<path d="M${lx - 17} ${ey - 4}Q${lx - 14} ${ey - 13} ${lx} ${ey - 11}Q${fx} ${ey - 10} ${rx} ${ey - 11}Q${rx + 14} ${ey - 13} ${rx + 17} ${ey - 4}Q${rx + 14} ${ey + 11} ${rx} ${ey + 10}Q${fx + 2} ${ey + 8} ${fx} ${ey + 4}Q${fx - 2} ${ey + 8} ${lx} ${ey + 10}Q${lx - 14} ${ey + 11} ${lx - 17} ${ey - 4}Z" fill="${color}" stroke="${INK}" stroke-width="2"/><ellipse cx="${lx}" cy="${ey}" rx="7" ry="5" fill="${INK}"/><ellipse cx="${rx}" cy="${ey}" rx="7" ry="5" fill="${INK}"/><circle cx="${lx - 2}" cy="${ey - 1}" r="1.6" fill="#fff"/><circle cx="${rx - 2}" cy="${ey - 1}" r="1.6" fill="#fff"/>`;
    case 'patch': return `<path d="M${fx - 40} ${ey - 16}L${fx + 40} ${ey - 2}" stroke="${INK}" stroke-width="2.2"/><ellipse cx="${lx}" cy="${ey - 1}" rx="10" ry="9" fill="${INK}"/>`;
    default: return '';
  }
}

// ---------- head accessories ----------
function headAcc(kind, b, color, accent) {
  const t = b.top, x = 100;
  const gold = '#f6c445', goldD = '#d99a1e';
  switch (kind) {
    case 'crown': return `<g transform="rotate(-6 ${x} ${t})"><path d="M${x - 24} ${t + 4}L${x - 27} ${t - 22}L${x - 13} ${t - 9}L${x} ${t - 28}L${x + 13} ${t - 9}L${x + 27} ${t - 22}L${x + 24} ${t + 4}Z" fill="${gold}" stroke="${goldD}" stroke-width="2.4" stroke-linejoin="round"/><rect x="${x - 25}" y="${t - 3}" width="50" height="9" rx="4" fill="${goldD}"/><circle cx="${x}" cy="${t - 10}" r="4" fill="${accent}"/><circle cx="${x - 26}" cy="${t - 22}" r="3" fill="#fff6d0"/><circle cx="${x + 26}" cy="${t - 22}" r="3" fill="#fff6d0"/></g>`;
    case 'tiltcrown': return `<g transform="rotate(18 ${x + 20} ${t})"><path d="M${x} ${t + 6}L${x - 2} ${t - 14}L${x + 9} ${t - 5}L${x + 18} ${t - 19}L${x + 27} ${t - 5}L${x + 38} ${t - 14}L${x + 36} ${t + 6}Z" fill="${gold}" stroke="${goldD}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
    case 'beanie': return `<path d="M${x - 40} ${t + 22}C${x - 40} ${t - 14} ${x + 40} ${t - 14} ${x + 40} ${t + 22}Z" fill="${accent}"/><rect x="${x - 43}" y="${t + 14}" width="86" height="14" rx="7" fill="${shade(accent, -10)}"/><circle cx="${x}" cy="${t - 8}" r="9" fill="${shade(accent, 14)}"/>`;
    case 'beret': return `<ellipse cx="${x + 6}" cy="${t + 2}" rx="38" ry="12" fill="${accent}" transform="rotate(-10 ${x} ${t})"/><path d="M${x + 4} ${t - 9}l2 -8" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>`;
    case 'cap': return `<path d="M${x - 36} ${t + 16}C${x - 36} ${t - 12} ${x + 36} ${t - 12} ${x + 36} ${t + 16}Z" fill="${accent}"/><path d="M${x + 20} ${t + 13}Q${x + 58} ${t + 10} ${x + 62} ${t + 20}Q${x + 40} ${t + 24} ${x + 20} ${t + 20}Z" fill="${shade(accent, -12)}"/><circle cx="${x}" cy="${t - 4}" r="4" fill="${shade(accent, -12)}"/>`;
    case 'tophat': return `<ellipse cx="${x}" cy="${t + 4}" rx="34" ry="8" fill="${INK}"/><rect x="${x - 21}" y="${t - 34}" width="42" height="38" rx="5" fill="${INK}"/><rect x="${x - 21}" y="${t - 8}" width="42" height="8" fill="${accent}"/>`;
    case 'wizard': return `<g transform="rotate(-8 ${x} ${t})"><path d="M${x - 34} ${t + 8}Q${x} ${t + 16} ${x + 34} ${t + 8}L${x + 6} ${t - 48}Q${x} ${t - 54} ${x - 4} ${t - 46}Z" fill="${accent}"/><path d="M${x - 2} ${t - 22}l3 7 7 .5-5.5 4.5 2 7-6.5-4-6.5 4 2-7-5.5-4.5 7-.5Z" fill="${gold}"/></g>`;
    case 'halo': return `<ellipse cx="${x}" cy="${t - 16}" rx="26" ry="7" fill="none" stroke="${gold}" stroke-width="5"/><ellipse cx="${x}" cy="${t - 17}" rx="26" ry="7" fill="none" stroke="#fff7c9" stroke-width="1.5"/>`;
    case 'antenna': return `<path d="M${x} ${t + 2}Q${x - 4} ${t - 16} ${x + 6} ${t - 26}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${x + 7}" cy="${t - 28}" r="7" fill="${accent}"/><circle cx="${x + 5}" cy="${t - 30}" r="2.2" fill="#fff"/>`;
    case 'bow': return `<g transform="translate(${x + 26} ${t + 8}) rotate(14)"><path d="M0 0L-18 -11Q-22 0 -18 11Z" fill="${accent}"/><path d="M0 0L18 -11Q22 0 18 11Z" fill="${accent}"/><circle r="5" fill="${shade(accent, -14)}"/></g>`;
    case 'sprout': return `<path d="M${x} ${t + 2}V${t - 16}" stroke="#3f9a5e" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${t - 14}C${x - 4} ${t - 30} ${x - 22} ${t - 30} ${x - 24} ${t - 20}C${x - 14} ${t - 12} ${x - 4} ${t - 12} ${x} ${t - 14}Z" fill="#59c07a"/><path d="M${x} ${t - 16}C${x + 6} ${t - 34} ${x + 26} ${t - 32} ${x + 26} ${t - 22}C${x + 16} ${t - 12} ${x + 4} ${t - 12} ${x} ${t - 16}Z" fill="#7ad694"/>`;
    case 'flower': return `<g transform="translate(${x + 28} ${t + 8})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="6" ry="10" cy="-9" fill="${accent}" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="${gold}"/></g>`;
    case 'hood': return `<path d="M${x - 50} ${t + 70}C${x - 58} ${t + 10} ${x - 30} ${t - 14} ${x} ${t - 14}C${x + 30} ${t - 14} ${x + 58} ${t + 10} ${x + 50} ${t + 70}C${x + 44} ${t + 30} ${x + 26} ${t + 14} ${x} ${t + 14}C${x - 26} ${t + 14} ${x - 44} ${t + 30} ${x - 50} ${t + 70}Z" fill="${accent}"/><path d="M${x} ${t - 14}C${x + 30} ${t - 14} ${x + 58} ${t + 10} ${x + 50} ${t + 70}" stroke="#ffffff30" stroke-width="3" fill="none"/>`;
    case 'party': return `<g transform="rotate(10 ${x} ${t})"><path d="M${x - 18} ${t + 6}L${x} ${t - 40}L${x + 18} ${t + 6}Z" fill="${accent}"/><path d="M${x - 12} ${t - 8}L${x + 14} ${t - 2}M${x - 6} ${t - 24}L${x + 8} ${t - 20}" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${t - 42}" r="6" fill="${gold}"/></g>`;
    case 'detective': return `<path d="M${x - 40} ${t + 16}C${x - 40} ${t - 16} ${x + 40} ${t - 16} ${x + 40} ${t + 16}Z" fill="#8a6a4a"/><path d="M${x - 48} ${t + 18}Q${x} ${t + 6} ${x + 48} ${t + 18}Q${x} ${t + 26} ${x - 48} ${t + 18}Z" fill="#6e5238"/><rect x="${x - 40}" y="${t + 6}" width="80" height="7" fill="${INK}" opacity=".75"/>`;
    case 'gradcap': return `<path d="M${x - 44} ${t - 4}L${x} ${t - 20}L${x + 44} ${t - 4}L${x} ${t + 12}Z" fill="${INK}"/><path d="M${x - 24} ${t + 4}V${t + 16}Q${x} ${t + 26} ${x + 24} ${t + 16}V${t + 4}" fill="${INK}"/><path d="M${x + 30} ${t - 2}V${t + 22}" stroke="${gold}" stroke-width="3"/><circle cx="${x + 30}" cy="${t + 24}" r="4" fill="${gold}"/>`;
    case 'bandana': return `<path d="M${x - 46} ${t + 26}Q${x} ${t + 6} ${x + 46} ${t + 26}L${x + 46} ${t + 38}Q${x} ${t + 18} ${x - 46} ${t + 38}Z" fill="${accent}"/><path d="M${x + 44} ${t + 30}l18 -8 -4 14 10 8 -20 -2Z" fill="${shade(accent, -10)}"/>`;
    case 'headphones': return `<path d="M${x - b.hw - 2} ${b.face[1] - 6}C${x - b.hw - 6} ${t - 20} ${x + b.hw + 6} ${t - 20} ${x + b.hw + 2} ${b.face[1] - 6}" stroke="${INK}" stroke-width="6" fill="none"/><rect x="${x - b.hw - 10}" y="${b.face[1] - 18}" width="16" height="26" rx="7" fill="${accent}"/><rect x="${x + b.hw - 6}" y="${b.face[1] - 18}" width="16" height="26" rx="7" fill="${accent}"/>`;
    case 'horns': return `<path d="M${x - 26} ${t + 8}C${x - 32} ${t - 8} ${x - 34} ${t - 18} ${x - 42} ${t - 24}C${x - 24} ${t - 22} ${x - 16} ${t - 8} ${x - 14} ${t + 4}Z" fill="${accent}"/><path d="M${x + 26} ${t + 8}C${x + 32} ${t - 8} ${x + 34} ${t - 18} ${x + 42} ${t - 24}C${x + 24} ${t - 22} ${x + 16} ${t - 8} ${x + 14} ${t + 4}Z" fill="${accent}"/>`;
    case 'star': return `<path d="M${x + 22} ${t - 22}l4.4 9 9.9 1.4-7.2 7 1.7 9.8-8.8-4.6-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4Z" fill="${gold}" stroke="${goldD}" stroke-width="2" stroke-linejoin="round"/>`;
    case 'cloudhat': return `<g fill="#f3f6ff" stroke="#c9d6f2" stroke-width="1.5"><circle cx="${x - 26}" cy="${t - 22}" r="10"/><circle cx="${x - 12}" cy="${t - 28}" r="13"/><circle cx="${x + 4}" cy="${t - 24}" r="10"/><rect x="${x - 36}" y="${t - 24}" width="48" height="12" rx="6"/></g><path d="M${x - 24} ${t - 6}l-3 8M${x - 10} ${t - 6}l-3 8" stroke="#8fb5ff" stroke-width="3" stroke-linecap="round"/>`;
    case 'pencil': return `<g transform="translate(${x + 30} ${t + 6}) rotate(-40)"><rect x="-4" y="-24" width="8" height="34" fill="${gold}"/><path d="M-4 10L0 18L4 10Z" fill="#f0d0a0"/><rect x="-4" y="-28" width="8" height="6" fill="#ff8fa3"/></g>`;
    default: return '';
  }
}

// ---------- neck / back accessories ----------
function neckAcc(kind, b, color, accent) {
  const [fx, fy] = b.face, y = fy + 30;
  switch (kind) {
    case 'scarf': return `<path d="M${fx - 40} ${y - 4}Q${fx} ${y + 10} ${fx + 40} ${y - 4}L${fx + 42} ${y + 8}Q${fx} ${y + 22} ${fx - 42} ${y + 8}Z" fill="${accent}"/><path d="M${fx + 18} ${y + 10}L${fx + 26} ${y + 40}L${fx + 38} ${y + 36}L${fx + 30} ${y + 8}Z" fill="${shade(accent, -10)}"/>`;
    case 'tie': return `<path d="M${fx - 6} ${y}H${fx + 6}L${fx + 4} ${y + 6}L${fx + 9} ${y + 30}L${fx} ${y + 38}L${fx - 9} ${y + 30}L${fx - 4} ${y + 6}Z" fill="${accent}" stroke="${shade(accent, -18)}" stroke-width="1.5"/>`;
    case 'bowtie': return `<path d="M${fx} ${y + 4}L${fx - 15} ${y - 4}V${y + 12}Z M${fx} ${y + 4}L${fx + 15} ${y - 4}V${y + 12}Z" fill="${accent}"/><circle cx="${fx}" cy="${y + 4}" r="4" fill="${shade(accent, -16)}"/>`;
    case 'medal': return `<path d="M${fx - 12} ${y - 4}L${fx} ${y + 16}L${fx + 12} ${y - 4}" stroke="${accent}" stroke-width="5" fill="none"/><circle cx="${fx}" cy="${y + 22}" r="9" fill="#f6c445" stroke="#d99a1e" stroke-width="2"/><path d="M${fx} ${y + 17}l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5Z" fill="#fff6d0"/>`;
    case 'bell': return `<path d="M${fx - 34} ${y - 2}Q${fx} ${y + 10} ${fx + 34} ${y - 2}" stroke="${accent}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="${fx}" cy="${y + 10}" r="7" fill="#f6c445" stroke="#d99a1e" stroke-width="1.6"/>`;
    case 'heartpin': return `<path d="M${fx + 22} ${y + 18}c-6-4-7-9-3.5-10.5 2-.8 3.5.4 3.5 1.8 0-1.4 1.5-2.6 3.5-1.8 3.5 1.5 2.5 6.5-3.5 10.5Z" fill="#ff5c93" stroke="${INK}" stroke-width="1.2"/>`;
    case 'collar': return `<path d="M${fx - 36} ${y - 2}Q${fx} ${y + 12} ${fx + 36} ${y - 2}" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M${fx - 8} ${y + 6}L${fx} ${y + 16}L${fx + 8} ${y + 6}" fill="#fff"/>`;
    default: return '';
  }
}
function backAcc(kind, b, accent) {
  switch (kind) {
    case 'cape': return `<path d="M${100 - b.hw + 6} ${b.face[1] + 18}C${100 - b.hw - 14} ${b.face[1] + 52} ${100 - b.hw - 20} 168 ${100 - b.hw - 16} 190Q100 198 ${100 + b.hw + 16} 190C${100 + b.hw + 20} 168 ${100 + b.hw + 14} ${b.face[1] + 52} ${100 + b.hw - 6} ${b.face[1] + 18}Z" fill="${accent}"/><path d="M${100 - b.hw - 16} 190Q100 198 ${100 + b.hw + 16} 190" stroke="${shade(accent, -16)}" stroke-width="3" fill="none"/>`;
    case 'wings': return `<path d="M52 140C26 116 14 128 18 146C22 160 36 164 52 156Z" fill="#fff" opacity=".95"/><path d="M148 140C174 116 186 128 182 146C178 160 164 164 148 156Z" fill="#fff" opacity=".95"/>`;
    case 'batwings': return `<path d="M54 136C30 112 10 116 12 128C20 128 22 136 18 142C28 140 30 148 28 154C38 150 46 154 52 158Z" fill="${accent}"/><path d="M146 136C170 112 190 116 188 128C180 128 178 136 182 142C172 140 170 148 172 154C162 150 154 154 148 158Z" fill="${accent}"/>`;
    case 'backpack': return `<rect x="132" y="128" width="30" height="46" rx="10" fill="${accent}"/><rect x="136" y="150" width="22" height="14" rx="4" fill="${shade(accent, -12)}"/>`;
    case 'tail': return `<path d="M144 170C170 168 178 146 170 132C184 140 186 172 150 184Z" fill="${accent}"/>`;
    case 'aura': return `<circle cx="100" cy="130" r="88" fill="${accent}" opacity=".18"/><circle cx="100" cy="130" r="70" fill="${accent}" opacity=".16"/>`;
    default: return '';
  }
}

// ---------- props (held items), drawn around (0,0) ----------
const P = {
  book: (c, a) => `<g transform="rotate(-8)"><rect x="-16" y="-12" width="32" height="24" rx="3" fill="${a}"/><rect x="-14" y="-10" width="28" height="20" rx="2" fill="#fff"/><path d="M0 -10V10" stroke="${shade(a, -20)}" stroke-width="2"/><path d="M-11 -5H-3M-11 0H-3M3 -5H11M3 0H11" stroke="#c9c2de" stroke-width="1.6"/></g>`,
  ledger: (c, a) => `<g transform="rotate(6)"><rect x="-14" y="-18" width="28" height="36" rx="4" fill="${a}"/><rect x="-10" y="-14" width="20" height="28" rx="2" fill="#fffaf0"/><path d="M-6 -8H6M-6 -3H6M-6 2H4M-6 7H2" stroke="#9a8fb3" stroke-width="1.6"/><path d="M-14 -18V18" stroke="${shade(a, -25)}" stroke-width="4"/></g>`,
  magnifier: (c, a) => `<g transform="rotate(-30)"><rect x="-3" y="8" width="6" height="20" rx="3" fill="#6b4b2a"/><circle r="12" fill="#cfefff" fill-opacity=".7" stroke="#59607a" stroke-width="4"/><path d="M-5 -5Q-2 -9 3 -8" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`,
  heart: (c, a) => `<path d="M0 14C-20 2 -16 -14 -6 -13C-2 -13 0 -9 0 -7C0 -9 2 -13 6 -13C16 -14 20 2 0 14Z" fill="#ff5c93" stroke="${shade('#ff5c93', -18)}" stroke-width="2"/><ellipse cx="-6" cy="-6" rx="3" ry="2" fill="#fff" opacity=".8"/>`,
  coin: (c, a) => `<circle r="13" fill="#f6c445" stroke="#d99a1e" stroke-width="2.4"/><circle r="8.5" fill="none" stroke="#fff3c2" stroke-width="1.6"/><path d="M-2 -5H2M0 -6V6M-3 5H3" stroke="#c88713" stroke-width="2" stroke-linecap="round"/>`,
  lantern: (c, a) => `<path d="M0 -22V-16" stroke="${INK}" stroke-width="2"/><rect x="-9" y="-16" width="18" height="4" rx="2" fill="${INK}"/><rect x="-10" y="-12" width="20" height="22" rx="6" fill="#ffd66b"/><ellipse cy="-1" rx="5" ry="7" fill="#fff6c8"/><rect x="-9" y="10" width="18" height="4" rx="2" fill="${INK}"/>`,
  key: (c, a) => `<g transform="rotate(-35)"><circle cy="-10" r="8" fill="none" stroke="#f6c445" stroke-width="5"/><path d="M0 -2V18M0 10H6M0 15H5" stroke="#f6c445" stroke-width="5" stroke-linecap="round"/></g>`,
  phone: (c, a) => `<g transform="rotate(-10)"><rect x="-10" y="-17" width="20" height="34" rx="5" fill="${INK}"/><rect x="-7.5" y="-13" width="15" height="25" rx="2.5" fill="#b9a8ff"/><path d="M-3 -4h6M-3 1h4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M2 6c-3-2-3.5-4.5-1.7-5.2 1-.4 1.7.2 1.7.9 0-.7.7-1.3 1.7-.9 1.8.7 1.3 3.2-1.7 5.2Z" fill="#ff5c93"/></g>`,
  pencil: (c, a) => `<g transform="rotate(35)"><rect x="-4" y="-20" width="8" height="30" fill="#f6c445"/><path d="M-4 10L0 19L4 10Z" fill="#f2d3a8"/><path d="M-1.4 16L0 19L1.4 16Z" fill="${INK}"/><rect x="-4" y="-25" width="8" height="6" rx="1.5" fill="#ff8fa3"/></g>`,
  flag: (c, a) => `<path d="M-6 22V-22" stroke="#6b4b2a" stroke-width="4" stroke-linecap="round"/><path d="M-4 -20Q8 -26 20 -18Q10 -10 20 -2Q8 -8 -4 -2Z" fill="${a}"/>`,
  cup: (c, a) => `<path d="M-11 -8H11L9 12Q8 15 5 15H-5Q-8 15 -9 12Z" fill="#fff" stroke="#d8d2e8" stroke-width="1.5"/><rect x="-11" y="-2" width="22" height="8" fill="${a}"/><path d="M11 -4Q18 -4 17 3Q16 8 10 8" stroke="#d8d2e8" stroke-width="3" fill="none"/><path d="M-3 -14Q-6 -18 -3 -22M3 -14Q0 -18 3 -22" stroke="#cfc8e0" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  letter: (c, a) => `<g transform="rotate(-10)"><rect x="-16" y="-11" width="32" height="22" rx="3" fill="#fffaf2" stroke="#e5dccb" stroke-width="1.5"/><path d="M-16 -9L0 3L16 -9" stroke="#e5dccb" stroke-width="2" fill="none"/><path d="M0 5c-4-3-4.6-6-2.3-6.8 1.3-.5 2.3.3 2.3 1.2 0-.9 1-1.7 2.3-1.2 2.3.8 1.7 3.8-2.3 6.8Z" fill="#ff5c93"/></g>`,
  mask: (c, a) => `<g transform="rotate(-12)"><path d="M-17 -6Q-16 -14 0 -12Q16 -14 17 -6Q15 10 4 8Q0 6 -4 8Q-15 10 -17 -6Z" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="-7" cy="-3" rx="4" ry="2.6" fill="${INK}"/><ellipse cx="7" cy="-3" rx="4" ry="2.6" fill="${INK}"/><path d="M-5 3Q0 6 5 3" stroke="${INK}" stroke-width="1.8" fill="none"/><path d="M0 8V26" stroke="#6b4b2a" stroke-width="3" stroke-linecap="round"/></g>`,
  scroll: (c, a) => `<rect x="-14" y="-14" width="28" height="28" rx="2" fill="#fbf1d8"/><rect x="-17" y="-18" width="34" height="7" rx="3.5" fill="#e3cf9f"/><rect x="-17" y="12" width="34" height="7" rx="3.5" fill="#e3cf9f"/><path d="M-8 -6H8M-8 -1H8M-8 4H4" stroke="#b3a27a" stroke-width="1.6"/>`,
  sword: (c, a) => `<g transform="rotate(-30)"><path d="M0 -30L4 -24V8H-4V-24Z" fill="#e6ecf5" stroke="#9aa3b5" stroke-width="1.4"/><rect x="-11" y="8" width="22" height="5" rx="2.5" fill="#f6c445"/><rect x="-3" y="13" width="6" height="12" rx="2" fill="#6b4b2a"/></g>`,
  compass: (c, a) => `<circle r="14" fill="#fff" stroke="#c9a56a" stroke-width="3"/><path d="M0 -10L4 0L0 10L-4 0Z" fill="#ff6b6b"/><path d="M0 0L4 0L0 10L-4 0Z" fill="#8a94ad"/><circle r="2" fill="${INK}"/>`,
  plant: (c, a) => `<path d="M-10 2H10L8 16H-8Z" fill="#d9825b"/><rect x="-12" y="-1" width="24" height="5" rx="2" fill="#c06e48"/><path d="M0 0V-12" stroke="#3f9a5e" stroke-width="3"/><path d="M0 -10C-2 -20 -14 -20 -15 -13C-9 -8 -3 -8 0 -10Z" fill="#59c07a"/><path d="M0 -12C3 -24 15 -22 15 -15C9 -9 3 -9 0 -12Z" fill="#7ad694"/>`,
  bulb: (c, a) => `<path d="M0 -18C10 -18 15 -10 15 -3C15 4 9 7 8 12H-8C-9 7 -15 4 -15 -3C-15 -10 -10 -18 0 -18Z" fill="#ffe27a" stroke="#e8b937" stroke-width="2"/><rect x="-7" y="12" width="14" height="7" rx="2" fill="#a4a9bb"/><path d="M-4 0L0 4L4 0" stroke="#e8a400" stroke-width="1.8" fill="none"/><path d="M-20 -14l-5-3M20 -14l5-3M0 -24v-5" stroke="#ffd34d" stroke-width="2.4" stroke-linecap="round"/>`,
  dice: (c, a) => `<g transform="rotate(14)"><rect x="-12" y="-12" width="24" height="24" rx="6" fill="#fff" stroke="#d8d2e8" stroke-width="1.6"/><circle cx="-5" cy="-5" r="2.4" fill="${INK}"/><circle cx="5" cy="5" r="2.4" fill="${INK}"/><circle cx="5" cy="-5" r="2.4" fill="${INK}"/><circle cx="-5" cy="5" r="2.4" fill="${INK}"/><circle r="2.4" fill="#ff5c93"/></g>`,
  umbrella: (c, a) => `<path d="M0 -6V18Q0 23 -5 21" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-22 -4Q-20 -26 0 -26Q20 -26 22 -4Q16 -10 11 -4Q6 -10 0 -4Q-6 -10 -11 -4Q-16 -10 -22 -4Z" fill="${a}"/>`,
  megaphone: (c, a) => `<g transform="rotate(-18)"><path d="M-14 -5L10 -15V15L-14 5Z" fill="${a}"/><rect x="-18" y="-6" width="6" height="12" rx="2" fill="${shade(a, -16)}"/><path d="M-10 5L-8 14H-3L-5 5" fill="${shade(a, -16)}"/><path d="M15 -8l6-4M16 0h7M15 8l6 4" stroke="#ffd34d" stroke-width="2.4" stroke-linecap="round"/></g>`,
  wrench: (c, a) => `<g transform="rotate(40)"><rect x="-3.5" y="-6" width="7" height="28" rx="3" fill="#9aa3b5"/><path d="M-10 -14A10 10 0 1 0 10 -14L4 -10V-18A10 10 0 0 0 -4 -18V-10Z" fill="#b8c0d0"/></g>`,
  chart: (c, a) => `<rect x="-17" y="-15" width="34" height="28" rx="4" fill="#fff" stroke="#d8d2e8" stroke-width="1.6"/><rect x="-11" y="2" width="5" height="7" rx="1" fill="#c9c2de"/><rect x="-3" y="-3" width="5" height="12" rx="1" fill="#9d8cff"/><rect x="5" y="-9" width="5" height="18" rx="1" fill="${a}"/><path d="M-12 -7L-3 -10L4 -14L12 -17" stroke="#ff5c93" stroke-width="2" fill="none"/>`,
  shield: (c, a) => `<path d="M0 -17L14 -11V0C14 9 7 15 0 18C-7 15 -14 9 -14 0V-11Z" fill="${a}" stroke="${shade(a, -20)}" stroke-width="2"/><path d="M0 -11V12M-8 -2H8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>`,
  clipboard: (c, a) => `<rect x="-13" y="-16" width="26" height="33" rx="4" fill="#c99a62"/><rect x="-10" y="-11" width="20" height="25" rx="2" fill="#fff"/><rect x="-6" y="-19" width="12" height="6" rx="2" fill="#9aa3b5"/><path d="M-6 -5l2 2 3-4M-6 3l2 2 3-4M2 -4h5M2 4h5" stroke="${a}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  camera: (c, a) => `<rect x="-16" y="-10" width="32" height="22" rx="5" fill="${INK}"/><rect x="-7" y="-14" width="10" height="6" rx="2" fill="${INK}"/><circle cy="1" r="8" fill="#6c7894"/><circle cy="1" r="5" fill="#b9e0ff"/><circle cx="-2" cy="-1" r="1.6" fill="#fff"/><circle cx="11" cy="-5" r="1.8" fill="#ffd34d"/>`,
  balloon: (c, a) => `<path d="M0 10Q-3 22 2 34" stroke="#9aa3b5" stroke-width="1.6" fill="none"/><ellipse cy="-6" rx="13" ry="16" fill="${a}"/><path d="M-2 10L0 7L2 10Z" fill="${a}"/><ellipse cx="-5" cy="-12" rx="3" ry="5" fill="#fff" opacity=".6"/>`,
  wand: (c, a) => `<g transform="rotate(-25)"><rect x="-2.5" y="-4" width="5" height="30" rx="2.5" fill="${INK}"/><path d="M0 -24l3.5 7.2 7.9 1.1-5.7 5.6 1.4 7.9L0 -6l-7.1 3.8 1.4-7.9-5.7-5.6 7.9-1.1Z" fill="#ffd34d" stroke="#e8a400" stroke-width="1.4" stroke-linejoin="round"/></g>`,
  map: (c, a) => `<path d="M-18 -12L-6 -16L6 -12L18 -16V12L6 16L-6 12L-18 16Z" fill="#fbf1d8" stroke="#d9c49a" stroke-width="1.5"/><path d="M-6 -16V12M6 -12V16" stroke="#d9c49a" stroke-width="1.2"/><path d="M-12 6Q-6 -2 2 2T12 -6" stroke="#ff6b6b" stroke-width="2" stroke-dasharray="3 3" fill="none"/><path d="M10 -9l4 4M14 -9l-4 4" stroke="#ff4f6b" stroke-width="2"/>`,
  hourglass: (c, a) => `<rect x="-12" y="-19" width="24" height="5" rx="2" fill="#6b4b2a"/><rect x="-12" y="14" width="24" height="5" rx="2" fill="#6b4b2a"/><path d="M-9 -14H9Q9 -4 2 0Q9 4 9 14H-9Q-9 4 -2 0Q-9 -4 -9 -14Z" fill="#e7f4ff" stroke="#9aa3b5" stroke-width="1.5"/><path d="M-5 -9H5Q3 -4 0 -2Q-3 -4 -5 -9ZM-6 12Q0 4 6 12Z" fill="#f6c445"/>`,
  gift: (c, a) => `<rect x="-14" y="-6" width="28" height="22" rx="3" fill="${a}"/><rect x="-16" y="-12" width="32" height="8" rx="3" fill="${shade(a, 8)}"/><rect x="-3" y="-12" width="6" height="28" fill="#ffd34d"/><path d="M0 -12C-6 -22 -14 -18 -10 -13ZM0 -12C6 -22 14 -18 10 -13Z" fill="#ffd34d"/>`,
  mirror: (c, a) => `<ellipse cy="-6" rx="13" ry="16" fill="#d9f0ff" stroke="#f6c445" stroke-width="4"/><path d="M-5 -14Q-1 -18 4 -15" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="-3" y="10" width="6" height="16" rx="3" fill="#f6c445"/>`,
  rose: (c, a) => `<g transform="rotate(-20)"><path d="M0 0V26" stroke="#3f9a5e" stroke-width="3"/><path d="M0 14C-8 8 -12 12 -10 16C-6 16 -3 15 0 14Z" fill="#59c07a"/><circle cy="-6" r="9" fill="#ff4f7b"/><path d="M-4 -8Q0 -14 5 -8Q0 -4 -4 -8Z" fill="#c8264f"/></g>`,
  cards: (c, a) => `<g transform="rotate(-14)"><rect x="-14" y="-18" width="22" height="30" rx="3" fill="#fff" stroke="#d8d2e8" stroke-width="1.4"/></g><g transform="rotate(10)"><rect x="-6" y="-18" width="22" height="30" rx="3" fill="#fff" stroke="#d8d2e8" stroke-width="1.4"/><path d="M5 -4c-4-3-4.6-6-2.3-6.8 1.3-.5 2.3.3 2.3 1.2 0-.9 1-1.7 2.3-1.2 2.3.8 1.7 3.8-2.3 6.8Z" fill="#ff4f6b"/></g>`,
  chess: (c, a) => `<path d="M-10 18H10L8 12H-8Z" fill="${INK}"/><path d="M-6 12L-4 -2H4L6 12Z" fill="${INK}"/><circle cy="-6" r="6" fill="${INK}"/><path d="M0 -16V-10M-3 -13H3" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="-2" cy="-8" rx="1.6" ry="2.4" fill="#fff" opacity=".5"/>`,
  flashlight: (c, a) => `<g transform="rotate(-60)"><rect x="-5" y="-2" width="10" height="22" rx="3" fill="#4b4f63"/><path d="M-8 -10H8L5 -2H-5Z" fill="#6c7894"/><path d="M-7 -12L-22 -44H22L7 -12Z" fill="#fff3b0" opacity=".55"/></g>`,
  binoculars: (c, a) => `<rect x="-15" y="-8" width="12" height="20" rx="5" fill="${INK}"/><rect x="3" y="-8" width="12" height="20" rx="5" fill="${INK}"/><rect x="-4" y="-4" width="8" height="8" fill="#4b4f63"/><circle cx="-9" cy="8" r="4" fill="#8fd0ff"/><circle cx="9" cy="8" r="4" fill="#8fd0ff"/>`,
  plane: (c, a) => `<path d="M-18 4L18 -12L4 14L0 4Z" fill="#fff" stroke="#c9c2de" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 4L18 -12" stroke="#c9c2de" stroke-width="1.5"/>`,
  trophy: (c, a) => `<path d="M-10 -14H10V-4Q10 8 0 8Q-10 8 -10 -4Z" fill="#f6c445" stroke="#d99a1e" stroke-width="2"/><path d="M-10 -10H-16Q-16 0 -9 1M10 -10H16Q16 0 9 1" stroke="#d99a1e" stroke-width="2.4" fill="none"/><rect x="-3" y="8" width="6" height="6" fill="#d99a1e"/><rect x="-9" y="14" width="18" height="5" rx="2" fill="#6b4b2a"/>`,
  moneybag: (c, a) => `<path d="M-6 -14H6L3 -8Q16 -2 15 9Q14 17 0 17Q-14 17 -15 9Q-16 -2 -3 -8Z" fill="#d9b277" stroke="#b48a4e" stroke-width="1.8"/><path d="M-4 -8H4" stroke="#8a6234" stroke-width="2.4"/><path d="M-3 3Q-3 0 0 0Q3 0 3 2Q3 4 0 5Q-3 6 -3 8Q-3 10 0 10Q3 10 3 7M0 -2V12" stroke="#6e4c22" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  rocket: (c, a) => `<g transform="rotate(35)"><path d="M0 -22C8 -14 9 -2 7 10H-7C-9 -2 -8 -14 0 -22Z" fill="#fff" stroke="#c9c2de" stroke-width="1.5"/><circle cy="-6" r="4" fill="#8fd0ff" stroke="#6c7894" stroke-width="1.5"/><path d="M-7 4L-14 14L-6 12ZM7 4L14 14L6 12Z" fill="${a}"/><path d="M-4 10Q0 24 4 10Z" fill="#ffb347"/></g>`,
  puzzle: (c, a) => `<path d="M-12 -12H-3A4 4 0 1 1 3 -12H12V-3A4 4 0 1 0 12 3V12H3A4 4 0 1 1 -3 12H-12V3A4 4 0 1 0 -12 -3Z" fill="${a}" stroke="${shade(a, -18)}" stroke-width="1.6"/>`,
  telescope: (c, a) => `<g transform="rotate(-30)"><rect x="-18" y="-6" width="30" height="12" rx="4" fill="${a}"/><rect x="10" y="-8" width="8" height="16" rx="2" fill="${shade(a, -14)}"/><path d="M-4 6L-12 22M-4 6L4 22" stroke="#6b4b2a" stroke-width="2.4"/></g>`,
  quill: (c, a) => `<g transform="rotate(25)"><path d="M0 22L2 -4C4 -16 12 -24 14 -26C14 -14 10 -4 2 4Z" fill="#fff" stroke="#c9c2de" stroke-width="1.4"/><path d="M0 22L6 -14" stroke="#c9c2de" stroke-width="1.2"/></g><ellipse cx="-8" cy="20" rx="7" ry="3" fill="${INK}"/>`,
  candle: (c, a) => `<rect x="-6" y="-6" width="12" height="22" rx="2" fill="#fff6e4"/><path d="M0 -6V-10" stroke="${INK}" stroke-width="1.6"/><path d="M0 -24Q6 -16 0 -10Q-6 -16 0 -24Z" fill="#ffb347"/><ellipse cy="16" rx="12" ry="3" fill="#d9c49a"/>`,
  clock: (c, a) => `<circle r="14" fill="#fff" stroke="${a}" stroke-width="3.5"/><path d="M0 -8V0L6 4" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`,
  paint: (c, a) => `<g transform="rotate(30)"><rect x="-3" y="-4" width="6" height="26" rx="3" fill="#c99a62"/><rect x="-4" y="-10" width="8" height="7" fill="#b8c0d0"/><path d="M-4 -10Q0 -24 4 -10Z" fill="${a}"/></g><circle cx="-12" cy="14" r="4" fill="#ff6b6b"/><circle cx="-4" cy="18" r="3" fill="#59c07a"/>`,
  ticket: (c, a) => `<g transform="rotate(-12)"><path d="M-18 -9H18V-3A3 3 0 0 0 18 3V9H-18V3A3 3 0 0 0 -18 -3Z" fill="${a}"/><path d="M6 -9V9" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 2"/></g>`,
  seed: (c, a) => `<ellipse rx="10" ry="13" fill="#c99a62"/><path d="M0 -13Q5 -22 12 -20Q8 -12 0 -13Z" fill="#59c07a"/>`,
  feather: (c, a) => `<g transform="rotate(30)"><path d="M0 22C-2 6 -10 -8 0 -24C10 -8 2 6 0 22Z" fill="${a}"/><path d="M0 22V-20" stroke="#fff" stroke-width="1.4"/></g>`,
  cloud: (c, a) => `<g fill="#fff"><circle cx="-8" cy="2" r="9"/><circle cx="4" cy="-3" r="11"/><circle cx="14" cy="4" r="7"/><rect x="-16" y="2" width="36" height="9" rx="4.5"/></g><path d="M-6 16l-2 5M4 16l-2 5M12 16l-2 5" stroke="#8fb5ff" stroke-width="2.4" stroke-linecap="round"/>`,
  boxes: (c, a) => `<rect x="-16" y="-2" width="16" height="16" rx="2" fill="#d9b277"/><rect x="0" y="-2" width="16" height="16" rx="2" fill="#c99a62"/><rect x="-8" y="-18" width="16" height="16" rx="2" fill="#e5c48d"/><path d="M-8 6H-8M8 6" stroke="#fff" stroke-width="2"/>`,
};

// ---------- arms ----------
const POSES = { down: [25, -25], up: [150, -150], wave: [25, -148], hips: [62, -62], hold: [-58, 58], point: [25, -96], think: [25, 152], cross: [-82, 82], shrug: [118, -118], hug: [-40, 40], one: [25, -30] };
function armSVG(sx, sy, ang, len, fill, stroke) {
  return `<g transform="translate(${sx} ${sy}) rotate(${ang})"><rect x="-9" y="-6" width="18" height="${len + 6}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-opacity=".25"/><ellipse cx="0" cy="${len - 3}" rx="8.5" ry="8" fill="${fill}"/><ellipse cx="-3" cy="${len - 6}" rx="3" ry="2.4" fill="#fff" opacity=".35"/></g>`;
}
function handPos(sx, sy, ang, len) {
  const r = ang * Math.PI / 180;
  return [sx - Math.sin(r) * (len - 3), sy + Math.cos(r) * (len - 3)];
}

let seq = 0;
/**
 * Normalizes a raster character inside its square frame from its visible area
 * (box = [left, top, right, bottom] in 512px units, see scripts/art-fit.mjs): the visible
 * part fits within 92% of the width and 90% of the height, centred, with its bottom (feet,
 * base or pedestal) 95% of the way down. Returns the scale and the shift as a fraction of
 * the frame, or null without a box.
 */
export function artFit(box) {
  if (!Array.isArray(box) || box.length !== 4) return null;
  const [x0, y0, x1, y1] = box.map(Number), N = 512;
  if (!(x1 > x0 && y1 > y0)) return null;
  const s = Math.min(1.25, 0.92 * N / (x1 - x0), 0.90 * N / (y1 - y0));
  return { s, x: -s * ((x0 + x1) / 2 - N / 2) / N, y: (0.95 * N - N / 2 - s * (y1 - N / 2)) / N };
}

/**
 * Render a character as an SVG string.
 * spec: { body, color, accent, ears, eyes, mouth, brows, blush, arms, prop, head, face, neck, back, pattern, belly, tilt }
 */
export function characterSVG(spec = {}, opt = {}) {
  if (typeof spec.image === 'string' && /^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:webp|png|jpe?g)$/i.test(spec.image) && !opt.forceVector && !opt.silhouette) {
    const f = artFit(spec.box);
    const style = f ? ` style="--as:${f.s.toFixed(3)};--ax:${f.x.toFixed(4)};--ay:${f.y.toFixed(4)}"` : '';
    const thumbs = opt.thumbnail && Array.isArray(spec.thumb) ? spec.thumb.filter(v=>[128,256,384].includes(v.size) && /^\/thumb\/[a-zA-Z0-9_/-]+\.webp$/.test(v.path)) : [];
    const src = thumbs.find(v=>v.size===256)?.path || spec.image;
    const responsive = thumbs.length ? ` srcset="${thumbs.map(v=>v.path+' '+v.size+'w').join(', ')}" sizes="${opt.thumbnail === 'small' ? '72px' : '(min-width: 720px) 170px, 150px'}"` : '';
    return `<img class="char-img" src="${src}"${responsive} alt="${opt.title ? String(opt.title).replace(/"/g, '&quot;') : ''}" width="512" height="512" loading="${opt.priority ? 'eager' : 'lazy'}" ${opt.priority ? 'fetchpriority="high"' : ''} decoding="async"${style}>`;
  }
  const u = 'm' + (opt.uid || (++seq).toString(36));
  const b = BODIES[spec.body] || BODIES.bean;
  const color = spec.color || '#8b74ff';
  const accent = spec.accent || shade(color, -8, 10, 40);
  const light = shade(color, 16, 4), dark = shade(color, -18, 6), deep = shade(color, -30, 8);
  const silhouette = !!opt.silhouette;
  const fillBody = silhouette ? '#c9c3d9' : `url(#${u}b)`;
  const earInner = silhouette ? '#bdb6cf' : shade(color, 14, -10, -8);
  const ped = opt.pedestal !== false;
  const pedC = opt.pedestalColor || shade(color, 26, -18);
  const [fx, fy] = b.face;
  const gap = spec.eyeGap || (b.hw > 45 ? 34 : 30);
  const ey = fy - 4, my = fy + 14;
  const pose = POSES[spec.arms] || POSES.down;
  const len = spec.arms === 'hips' ? 24 : spec.arms === 'cross' ? 40 : 34;
  const [[lsx, lsy], [rsx, rsy]] = b.arms;
  const tilt = spec.tilt || 0;
  const armFill = silhouette ? '#bdb6cf' : `url(#${u}a)`;
  const armsFront = ['hold', 'cross', 'hug', 'think'].includes(spec.arms);
  const arms = armSVG(lsx, lsy, pose[0], len, armFill, deep) + armSVG(rsx, rsy, pose[1], len, armFill, deep);

  // prop placement: in right hand unless holding with both hands
  let prop = '';
  if (spec.prop && P[spec.prop] && !silhouette) {
    let px, py;
    if (['hold', 'hug', 'cross'].includes(spec.arms)) { px = 100; py = Math.max(fy + 40, 158); }
    else { [px, py] = handPos(rsx, rsy, pose[1], len); }
    const s = spec.propScale || 1.15;
    prop = `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${s})">${P[spec.prop](color, accent)}</g>`;
  }

  const pattern = !silhouette && spec.pattern ? patternSVG(spec.pattern, color, u) : '';
  const face = silhouette ? `<text x="${fx}" y="${fy + 14}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="40" fill="#fff">?</text>` :
    eye(spec.eyes, fx - gap / 2, ey, -1, u, accent, color) + eye(spec.eyes, fx + gap / 2, ey, 1, u, accent, color) +
    brows(spec.brows, fx - gap / 2, fx + gap / 2, ey - 8) +
    (spec.blush === false ? '' : `<ellipse cx="${fx - gap / 2 - 9}" cy="${ey + 13}" rx="7" ry="4.2" fill="#ff6f9c" opacity=".38"/><ellipse cx="${fx + gap / 2 + 9}" cy="${ey + 13}" rx="7" ry="4.2" fill="#ff6f9c" opacity=".38"/>`) +
    mouth(spec.mouth, fx + (spec.mouthX || 0), my, accent) + faceAcc(spec.face, fx, ey, gap, accent);

  const title = opt.title ? `<title>${String(opt.title).replace(/[<&]/g, '')}</title>` : '';
  const vb = opt.crop ? '20 18 160 190' : '0 0 200 220';
  return `<svg class="char ${opt.cls || ''}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${opt.title ? 'role="img"' : 'aria-hidden="true"'} ${opt.size ? `width="${opt.size}" height="${opt.size * 1.1}"` : ''}>${title}
<defs>
<linearGradient id="${u}b" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".5" stop-color="${color}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
<linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
<radialGradient id="${u}o" cx=".5" cy=".95" r=".75"><stop offset="0" stop-color="${deep}" stop-opacity=".45"/><stop offset=".55" stop-color="${deep}" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="0"><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>
<radialGradient id="${u}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1b1030" stop-opacity=".32"/><stop offset="1" stop-color="#1b1030" stop-opacity="0"/></radialGradient>
<linearGradient id="${u}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(pedC, 6)}"/><stop offset="1" stop-color="${shade(pedC, -6)}"/></linearGradient>
<clipPath id="${u}c"><path d="${b.d}"/></clipPath>
</defs>
${ped ? `<ellipse cx="100" cy="206" rx="70" ry="12" fill="url(#${u}s)"/><path d="M36 196V202C36 210 64 216 100 216C136 216 164 210 164 202V196Z" fill="${shade(pedC, -14, 4)}"/><ellipse cx="100" cy="196" rx="64" ry="13" fill="url(#${u}p)"/><ellipse cx="100" cy="196" rx="64" ry="13" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>` : `<ellipse cx="100" cy="198" rx="58" ry="10" fill="url(#${u}s)"/>`}
<g transform="rotate(${tilt} 100 190)">
${backAcc(spec.back, b, silhouette ? '#bdb6cf' : (spec.backColor || accent))}
${spec.head === 'hood' ? headAcc('hood', b, color, silhouette ? '#bdb6cf' : (spec.headColor || accent)) : ''}
${armsFront ? '' : arms}
${ears(spec.ears, b, silhouette ? '#c9c3d9' : `url(#${u}a)`, earInner)}
${b.nofeet ? '' : `<ellipse cx="80" cy="189" rx="14" ry="8" fill="${silhouette ? '#bdb6cf' : dark}"/><ellipse cx="120" cy="189" rx="14" ry="8" fill="${silhouette ? '#bdb6cf' : dark}"/>`}
<path d="${b.d}" fill="${fillBody}"/>
${silhouette ? '' : `<g clip-path="url(#${u}c)">${pattern}${spec.belly ? `<ellipse cx="${fx}" cy="${fy + 46}" rx="30" ry="24" fill="${shade(color, 24, -10)}" opacity=".75"/>` : ''}<rect x="0" y="0" width="200" height="200" fill="url(#${u}o)"/><path d="${b.d}" fill="none" stroke="url(#${u}r)" stroke-width="8"/></g>
<ellipse cx="${100 - b.hw * 0.48}" cy="${b.top + 24}" rx="${Math.max(12, b.hw * 0.34)}" ry="11" fill="url(#${u}h)" transform="rotate(-28 ${100 - b.hw * 0.48} ${b.top + 24})"/><circle cx="${100 - b.hw * 0.56}" cy="${b.top + 20}" r="3.2" fill="#fff" opacity=".9"/>`}
${face}
${silhouette ? '' : neckAcc(spec.neck, b, color, spec.neckColor || accent)}
${spec.head && spec.head !== 'hood' ? headAcc(spec.head, b, color, silhouette ? '#bdb6cf' : (spec.headColor || accent)) : ''}
${prop}
${armsFront ? arms : ''}
</g>
</svg>`;
}

function patternSVG(kind, color, u) {
  const c = shade(color, 12, -6), d = shade(color, -10);
  if (kind === 'spots') return `<g fill="${c}" opacity=".7"><circle cx="66" cy="112" r="7"/><circle cx="140" cy="150" r="9"/><circle cx="124" cy="96" r="5"/><circle cx="70" cy="170" r="6"/></g>`;
  if (kind === 'stripes') return `<g fill="${d}" opacity=".35"><rect x="0" y="150" width="200" height="8"/><rect x="0" y="166" width="200" height="8"/><rect x="0" y="182" width="200" height="8"/></g>`;
  if (kind === 'stars') return `<g fill="#fff" opacity=".55">${[[64, 104], [138, 120], [122, 170], [74, 160]].map(([x, y]) => `<path d="M${x} ${y - 5}l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4Z"/>`).join('')}</g>`;
  if (kind === 'half') return `<rect x="100" y="0" width="100" height="200" fill="${d}" opacity=".35"/>`;
  if (kind === 'checks') return `<g fill="${d}" opacity=".22">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => [0, 1, 2, 3, 4, 5].map(j => (i + j) % 2 ? `<rect x="${i * 25}" y="${60 + j * 25}" width="25" height="25"/>` : '').join('')).join('')}</g>`;
  if (kind === 'swirl') return `<path d="M60 160C80 140 120 180 140 150S170 120 150 100" stroke="${c}" stroke-width="8" fill="none" opacity=".55" stroke-linecap="round"/>`;
  return '';
}

export const CHARACTER_PARTS = { bodies: Object.keys(BODIES), poses: Object.keys(POSES), props: Object.keys(P) };
