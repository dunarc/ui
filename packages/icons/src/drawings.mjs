// The drawings. 24 by 24 grid with 2px clear on every side, 1.5 stroke, round caps and joins.
// Keylines: circle r9.5, square 3.5 to 20.5 with 4px corners, portrait 14 by 18, landscape 19 by 14.
// Each icon has `line`, the drawing, and optionally `tone`, the shapes duotone fills behind it.
// Icons without a tone (arrows, simple marks) look the same in both styles.
// scripts/build.mjs turns each one into its own Vue component.

const p = (d) => `<path d="${d}"/>`;
const c = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const rect = (x, y, w, h, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const dot = (x, y) => p(`M${x} ${y}h.01`);
const r1 = (n) => Math.round(n * 100) / 100;

// Shared shapes
const ring = c(12, 12, 9.5);
const sq = rect(3.5, 3.5, 17, 17, 4);
const fileBody = 'M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z';
const fileFold = 'M14 3v3.5A1.5 1.5 0 0 0 15.5 8H19';
const bellBody = 'M18 15.5v-5a6 6 0 0 0-12 0v5l-1.6 2.3a.5.5 0 0 0 .4.7h14.4a.5.5 0 0 0 .4-.7z';
const eyeShape = 'M2.6 12.5a1.4 1.4 0 0 1 0-1C4.3 7.7 7.9 5 12 5s7.7 2.7 9.4 6.5a1.4 1.4 0 0 1 0 1C19.7 16.3 16.1 19 12 19s-7.7-2.7-9.4-6.5z';
const tray = 'M4 15v2.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V15';
const trayTone = 'M4 15h16v2.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z';
const shield = 'M12 21s7.5-3 7.5-9.5V6.4a1 1 0 0 0-.7-1l-6.4-2.2a1.3 1.3 0 0 0-.8 0L5.2 5.4a1 1 0 0 0-.7 1v5.1C4.5 18 12 21 12 21z';

function dashedRing(r = 9.5, n = 12) {
    const step = (Math.PI * 2) / n;
    let d = '';
    for (let i = 0; i < n; i++) {
        const a0 = i * step - Math.PI / 2 + step * 0.2;
        const a1 = a0 + step * 0.55;
        d += `M${r1(12 + r * Math.cos(a0))} ${r1(12 + r * Math.sin(a0))}A${r} ${r} 0 0 1 ${r1(12 + r * Math.cos(a1))} ${r1(12 + r * Math.sin(a1))}`;
    }
    return p(d);
}

function star(cx, cy, outer, inner, points = 5) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
        const r = i % 2 ? inner : outer;
        const a = (Math.PI / points) * i - Math.PI / 2;
        pts.push(`${r1(cx + r * Math.cos(a))} ${r1(cy + r * Math.sin(a))}`);
    }
    return `M${pts.join('L')}z`;
}

function gear() {
    const teeth = 8;
    const pts = [];
    for (let i = 0; i < teeth; i++) {
        const a = (Math.PI * 2 * i) / teeth - Math.PI / 2;
        const w = Math.PI / teeth;
        for (const [r, da] of [[7.2, -w * 0.62], [9.6, -w * 0.32], [9.6, w * 0.32], [7.2, w * 0.62]]) {
            pts.push(`${r1(12 + r * Math.cos(a + da))} ${r1(12 + r * Math.sin(a + da))}`);
        }
    }
    return `M${pts.join('L')}z`;
}

// An arc around (cx, cy) from angle a0 to a1 in degrees, clockwise on screen, 0 pointing right.
function arc(cx, cy, r, a0, a1) {
    const at = (a) => `${r1(cx + r * Math.cos((a * Math.PI) / 180))} ${r1(cy + r * Math.sin((a * Math.PI) / 180))}`;
    return p(`M${at(a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${at(a1)}`);
}

const flipY = (s) => `<g transform="matrix(1 0 0 -1 0 24)">${s}</g>`;

const folderBody = 'M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6a2 2 0 0 1 1.5.7L12 7.5h6.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z';
const cloud = 'M7 19a4.5 4.5 0 0 1-.9-8.9 6 6 0 0 1 11.7 1.4A3.8 3.8 0 0 1 17.5 19z';
const cloudOpen = 'M8 19H7a4.5 4.5 0 0 1-.9-8.9 6 6 0 0 1 11.7 1.4A3.8 3.8 0 0 1 17.5 19H16';
const person = (x) => c(x, 8, 4) + p(`M${x - 7} 20.5a7 7 0 0 1 14 0`);
const personTone = (x) => c(x, 8, 4) + p(`M${x - 7} 20.5a7 7 0 0 1 14 0z`);
const speaker = 'M11 5.3v13.4a.8.8 0 0 1-1.3.6L6 16H4a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 4 8h2l3.7-3.3a.8.8 0 0 1 1.3.6z';
const clipboard = p('M15.5 4.5h1A2.5 2.5 0 0 1 19 7v11.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5V7a2.5 2.5 0 0 1 2.5-2.5h1') + rect(8.5, 3, 7, 3.5, 1.25);

const thumb = p('M7.5 10.5l3.4-6a1.9 1.9 0 0 1 3.5 1.2L13.9 9.5h4.8a2 2 0 0 1 2 2.4l-1.3 6.5a2.5 2.5 0 0 1-2.4 2.1H7.5z') + p('M7.5 10.5H5A1.5 1.5 0 0 0 3.5 12v7A1.5 1.5 0 0 0 5 20.5h2.5z');
const thumbTone = p('M7.5 10.5l3.4-6a1.9 1.9 0 0 1 3.5 1.2L13.9 9.5h4.8a2 2 0 0 1 2 2.4l-1.3 6.5a2.5 2.5 0 0 1-2.4 2.1H7.5z');

// Shared shapes for the AI and Text and editor icons

/** The four-point star of Sparkles at any size: curved sides meeting at sharp points. AI icons put it inside a familiar shape. */
function spark(cx, cy, r) {
    const a = r1(r * 0.108);
    const b = r1(r * 0.369);
    const pt = (x, y) => `${r1(cx + x)} ${r1(cy + y)}`;

    return `M${pt(0, -r)}C${pt(a, -b)} ${pt(b, -a)} ${pt(r, 0)} ${pt(b, a)} ${pt(a, b)} ${pt(0, r)} ${pt(-a, b)} ${pt(-b, a)} ${pt(-r, 0)} ${pt(-b, -a)} ${pt(-a, -b)} ${pt(0, -r)}z`;
}

const pencilBody = 'M15.6 4.9a2.3 2.3 0 0 1 3.3 3.3L8.4 18.7 3.5 20.5l1.8-4.9z';
const refreshArrows = p('M20 12a8 8 0 0 0-14.6-4.5') + p('M5 3.5V8h4.5') + p('M4 12a8 8 0 0 0 14.6 4.5') + p('M19 20.5V16h-4.5');
const rotateBack = p('M4 12a8 8 0 1 0 2.4-5.7L4 8.7') + p('M4 4v4.7h4.7');
const bookLine = p('M4.5 19V5.5A2.5 2.5 0 0 1 7 3h12.5v13.5H7a2.5 2.5 0 0 0 0 5h12.5') + p('M19.5 16.5v5');
const bookTone = 'M4.5 19V5.5A2.5 2.5 0 0 1 7 3h12.5v13.5H7A2.5 2.5 0 0 0 4.5 19z';
const boxBody = 'M10.8 2.8a2.4 2.4 0 0 1 2.4 0l6.6 3.8A2.4 2.4 0 0 1 21 8.7v6.6a2.4 2.4 0 0 1-1.2 2.1l-6.6 3.8a2.4 2.4 0 0 1-2.4 0l-6.6-3.8A2.4 2.4 0 0 1 3 15.3V8.7a2.4 2.4 0 0 1 1.2-2.1z';
const chipPins = p('M9.5 3v3') + p('M14.5 3v3') + p('M9.5 18v3') + p('M14.5 18v3') + p('M3 9.5h3') + p('M3 14.5h3') + p('M18 9.5h3') + p('M18 14.5h3');
const bubble = 'M3.5 20.5l1.3-3.9a8.5 8.5 0 1 1 2.6 2.6z';
const bubbleSquare = 'M20.5 16a2.5 2.5 0 0 1-2.5 2.5H7.6a1.5 1.5 0 0 0-1 .4l-2.3 2.1a.5.5 0 0 1-.8-.4V6A2.5 2.5 0 0 1 6 3.5h12A2.5 2.5 0 0 1 20.5 6z';
const imageFrame = 'M20.5 12v4.5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4H12';
const orbit = (angle) => `<ellipse cx="12" cy="12" rx="9.5" ry="3.75" transform="rotate(${angle} 12 12)"/>`;
const notebook = rect(5.5, 3, 14, 18, 2.5);

// Heading levels, superscript and subscript
const digit = {
    1: 'M16.5 10l2.5-2v10',
    2: 'M15.5 10.5a2.5 2.5 0 0 1 5 0c0 2-2.5 3.5-5 7.5h5',
    3: 'M15.5 8h5l-2.75 3.5a3.25 3.25 0 1 1-2.5 5.25',
};
const heading = (n) => ({ line: p('M4 6v12') + p('M12 6v12') + p('M4 12h8') + p(digit[n]) });
const script = (top) => {
    const y = top ? 8 : 6;
    const two = top ? 'M15.5 6a1.75 1.75 0 0 1 3.5 0c0 1.3-1.5 2-3.5 4.5h3.5' : 'M15.5 15a1.75 1.75 0 0 1 3.5 0c0 1.3-1.5 2-3.5 4.5h3.5';

    return { line: p(`M4 ${y}l8 9`) + p(`M12 ${y}l-8 9`) + p(two) };
};

const sticky = 'M20.5 14.5v-7a4 4 0 0 0-4-4h-9a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h7z';
const ruler = 'M3.7 15.2L15.2 3.7a1.5 1.5 0 0 1 2.1 0l3 3a1.5 1.5 0 0 1 0 2.1L8.8 20.3a1.5 1.5 0 0 1-2.1 0l-3-3a1.5 1.5 0 0 1 0-2.1z';
const nib = 'M12 3.5l5.5 5.5-1.75 7.5h-7.5L6.5 9z';
const vane = 'M19.5 4.5C12 4.5 7 9 7 17h3.5c6 0 9-5.5 9-12.5z';

// The star's corners as [x, y] pairs, for shapes cut from it.
function starPoints(cx, cy, outer, inner, points = 5) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
        const r = i % 2 ? inner : outer;
        const a = (Math.PI / points) * i - Math.PI / 2;
        pts.push([r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))]);
    }
    return pts;
}

const clipTone = rect(5, 4.5, 14, 16.5, 2.5);
const corners = p('M8 3.5H6A2.5 2.5 0 0 0 3.5 6v2') + p('M16 3.5h2A2.5 2.5 0 0 1 20.5 6v2') + p('M20.5 16v2a2.5 2.5 0 0 1-2.5 2.5h-2') + p('M3.5 16v2A2.5 2.5 0 0 0 6 20.5h2');
const heart = 'M12 20s-8.5-4.8-8.5-10.8A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.6C20.5 15.2 12 20 12 20z';
const cart = p('M2.5 3.5h2.2l2.4 11.1a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.5L21.2 8H5.9') + c(9, 20, 1.25) + c(17.5, 20, 1.25);
const cartTone = p('M5.9 8h15.3l-1.6 6.7a2 2 0 0 1-1.9 1.5H9.1a2 2 0 0 1-2-1.6z');
const axes = p('M4 4v14.5A1.5 1.5 0 0 0 5.5 20H20');
const calendarTop = p('M8 3v4') + p('M16 3v4');
const calendarBox = rect(3.5, 5, 17, 16, 4) + calendarTop + p('M3.5 10.5h17');
const calendarTone = p('M3.5 9a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v1.5h-17z');
const lockBody = rect(4.5, 10.5, 15, 10.5, 3) + p('M8 10.5V7.5a4 4 0 0 1 8 0v3');
const battery = rect(2.5, 7, 16, 10, 3) + p('M21.5 10.5v3');
const cloudSmall = 'M7.5 15a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 16.5 15z';
const panelLeftTone = p('M9 3.5H7.5a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4H9z');

const path = (pts) => `M${pts.map((pt) => pt.join(' ')).join('L')}z`;
const badge = path(starPoints(12, 12, 9.6, 8, 8));
const mirrorX = (s) => `<g transform="matrix(-1 0 0 1 24 0)">${s}</g>`;
const turn = (deg, s) => `<g transform="rotate(${deg} 12 12)">${s}</g>`;
const polar = (r, deg, cx = 12, cy = 12) => `${r1(cx + r * Math.cos((deg * Math.PI) / 180))} ${r1(cy + r * Math.sin((deg * Math.PI) / 180))}`;

// An arrowhead at (tx, ty) pointing along (dx, dy).
function head(tx, ty, dx, dy, len = 2.6, ang = 42) {
    const n = Math.hypot(dx, dy);
    const [bx, by] = [-dx / n, -dy / n];
    const rot = (a) => [bx * Math.cos(a) - by * Math.sin(a), bx * Math.sin(a) + by * Math.cos(a)];
    const a = (ang * Math.PI) / 180;
    const [x1, y1] = rot(a);
    const [x2, y2] = rot(-a);
    return p(`M${r1(tx + x1 * len)} ${r1(ty + y1 * len)}L${r1(tx)} ${r1(ty)}L${r1(tx + x2 * len)} ${r1(ty + y2 * len)}`);
}
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// Three arrows chasing each other round a triangle, each bending round one corner.
function recycle() {
    const T = [12, 3.5];
    const L = [3.5, 19];
    const R = [20.5, 19];
    const leg = (from, corner, to) => {
        const s = lerp(from, corner, 0.58);
        const e = lerp(corner, to, 0.4);
        const c1 = lerp(corner, from, 0.16);
        const c2 = lerp(corner, to, 0.16);
        const f = (pt) => pt.map(r1).join(' ');
        return p(`M${f(s)}L${f(c1)}Q${f(corner)} ${f(c2)}L${f(e)}`) + head(e[0], e[1], to[0] - corner[0], to[1] - corner[1]);
    };
    return leg(L, T, R) + leg(T, R, L) + leg(R, L, T);
}

// Left half of the Star, closed by its middle line.
const starPts = starPoints(12, 12.6, 9.6, 4.3);
const starHalfLeft = 'M' + [starPts[0], ...starPts.slice(5).reverse(), starPts[5]].map((pt) => pt.join(' ')).join('L') + 'z';

const octagon = 'M8.27 3h7.46L21 8.27v7.46L15.73 21H8.27L3 15.73V8.27z';
const hexagon = 'M12 2.5l8.23 4.75v9.5L12 21.5l-8.23-4.75v-9.5z';
const snowArm = p('M12 2.5v19') + p('M9.5 4.5L12 7l2.5-2.5') + p('M9.5 19.5L12 17l2.5 2.5');
const pentagon = Array.from({ length: 5 }, (_, i) => polar(3.4, -90 + i * 72));
const footballSeams = Array.from({ length: 5 }, (_, i) => p(`M${polar(3.4, -90 + i * 72)}L${polar(6.6, -90 + i * 72)}`)).join('');
const spokes = Array.from({ length: 8 }, (_, i) => p(`M${polar(4.5, -90 + i * 45)}L${polar(9, -90 + i * 45)}`)).join('');

const file = (inner) => ({ line: p(fileBody) + p(fileFold) + inner, tone: p(fileBody) });
const folder = (inner) => ({ line: p(folderBody) + inner, tone: p(folderBody) });
const book = (inner) => ({ line: bookLine + inner, tone: p(bookTone) });
const inRing = (inner) => ({ line: ring + inner, tone: ring });
const copyBack = p('M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5');
const copyFront = rect(8.5, 8.5, 12, 12, 3);
// Mail with its bottom right corner left open for a badge.
const mailCut = p('M21 12V8.5A3.5 3.5 0 0 0 17.5 5h-11A3.5 3.5 0 0 0 3 8.5v7A3.5 3.5 0 0 0 6.5 19H13') + p('M3.5 7.5l7.4 5.1a2 2 0 0 0 2.2 0l7.4-5.1');
const mailTone = rect(3, 5, 18, 14, 3.5);
const phoneBody = 'M8.4 3.5H6A2 2 0 0 0 4 5.6C4.5 13.7 10.3 19.5 18.4 20a2 2 0 0 0 2.1-2v-2.4a1.5 1.5 0 0 0-1.1-1.4l-2.8-.8a1.5 1.5 0 0 0-1.5.4l-1.4 1.4a12 12 0 0 1-5-5l1.4-1.4a1.5 1.5 0 0 0 .4-1.5l-.8-2.8A1.5 1.5 0 0 0 8.4 3.5z';
const phone = (inner) => ({ line: p(phoneBody) + inner, tone: p(phoneBody) });
// A person whose shoulders stop short of the bottom right corner, where a badge goes.
const userCut = c(9.5, 8, 4) + p('M2.5 20.5a7 7 0 0 1 10.5-6.06');
const userCutTone = c(9.5, 8, 4);
const cog = (cx, cy) => c(cx, cy, 1.75) + Array.from({ length: 6 }, (_, i) => p(`M${polar(2.75, i * 60 - 90, cx, cy)}L${polar(3.75, i * 60 - 90, cx, cy)}`)).join('');
// Four signal bars, the first `n` drawn and the rest left as dots on the base line.
const signal = (n) => [[5, 16.5], [9.5, 13], [14, 9], [18.5, 4.5]].map(([x, top], i) => (i < n ? p(`M${x} 20V${top}`) : dot(x, 20))).join('');
const face = (inner) => ({ line: ring + inner, tone: ring });
const eyes = dot(9, 9.5) + dot(15, 9.5);
const smallLock = (x, y) => rect(x, y, 6, 4.5, 1.25) + p(`M${x + 1.25} ${y}v-1.25a1.75 1.75 0 0 1 3.5 0V${y}`);
const towerBase = p('M2.5 20.5h19');

const pinBody = 'M12 21.5s7-5.6 7-11.5a7 7 0 0 0-14 0c0 5.9 7 11.5 7 11.5z';
// A side-on plane pointing right, for takeoff and landing.
const planeSide = p('M3.8 10.5h13.7a2.5 2.5 0 0 1 0 5H7.7a2 2 0 0 1-1.5-.7L3.4 11.3a.5.5 0 0 1 .4-.8z') + p('M5 10.5L4 6.5h2l3.5 4') + p('M10.5 15.5l-2.5 4h2.5l4.5-4');
const ticketBody = 'M3 8.5V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a3.5 3.5 0 0 0 0 7V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a3.5 3.5 0 0 0 0-7z';
const receiptBody = 'M5 3.5v17l2.3-1.5 2.3 1.5 2.4-1.5 2.4 1.5 2.3-1.5 2.3 1.5v-17l-2.3 1.5-2.3-1.5L12 5 9.6 3.5 7.3 5z';
const bookmarkBody = 'M6 5.5A2.5 2.5 0 0 1 8.5 3h7A2.5 2.5 0 0 1 18 5.5V21l-6-4-6 4z';
const panelRightTone = p('M15 3.5h1.5a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4H15z');
const sunRays = (cx, cy, angles) => angles.map((a) => p(`M${polar(6.25, a, cx, cy)}L${polar(7.75, a, cx, cy)}`)).join('');
const wave = (y) => p(`M2.5 ${y}c1.2 0 2.4-1.5 3.8-1.5s2.6 1.5 3.8 1.5 2.4-1.5 3.8-1.5 2.6 1.5 3.8 1.5 2.4-1.5 3.8-1.5`);
const smallMoon = 'M7.5 4.5A4 4 0 1 0 11.5 8.5 3 3 0 0 1 7.5 4.5z';

// A thick arrow pointing up, centred, for the ArrowBig icons.
const bigArrow = 'M12 3.5l8 8.25h-4.25v7.75a1 1 0 0 1-1 1h-5.5a1 1 0 0 1-1-1v-7.75H4z';
const one = (x, y) => p(`M${x - 1.5} ${y + 1.5}L${x} ${y}v7`);
const zero = (x, y) => rect(x - 2.25, y, 4.5, 7, 2.25);
const foldLine = p('M3 12h2') + p('M8 12h2') + p('M14 12h2') + p('M19 12h2');
// A small heart centred on (x, y), for badges inside files, folders and bubbles.
const heartSmall = (x, y) => `M${x} ${y + 2.75}s-3-1.7-3-3.8a1.7 1.7 0 0 1 3-1 1.7 1.7 0 0 1 3 1c0 2.1-3 3.8-3 3.8z`;
const smallKey = (x, y) => c(x, y, 2) + p(`M${x + 1.4} ${y - 1.4}l3-3`) + p(`M${x + 3.4} ${y - 3.4}l1 1`);
// An arc around (cx, cy) with an arrowhead at its end, travelling clockwise.
function arcArrow(cx, cy, r, a0, a1, len = 1.8) {
    const rad = (a1 * Math.PI) / 180;
    return arc(cx, cy, r, a0, a1) + head(cx + r * Math.cos(rad), cy + r * Math.sin(rad), -Math.sin(rad), Math.cos(rad), len);
}
// The outline of two overlapping circles.
function twoCircles(ax, ay, ar, bx, by, br) {
    const d = Math.hypot(bx - ax, by - ay);
    const a = (ar * ar - br * br + d * d) / (2 * d);
    const h = Math.sqrt(ar * ar - a * a);
    const [ux, uy] = [(bx - ax) / d, (by - ay) / d];
    const [mx, my] = [ax + a * ux, ay + a * uy];
    const p1 = `${r1(mx - h * uy)} ${r1(my + h * ux)}`;
    const p2 = `${r1(mx + h * uy)} ${r1(my - h * ux)}`;
    return `M${p1}A${ar} ${ar} 0 1 1 ${p2}A${br} ${br} 0 1 1 ${p1}z`;
}
const apertureBlades = Array.from({ length: 6 }, (_, i) => {
    const [vx, vy] = polar(4.4, i * 60).split(' ').map(Number);
    const d = ((i * 60 + 120) * Math.PI) / 180;
    return p(`M${vx} ${vy}L${r1(vx + 10.9 * Math.cos(d))} ${r1(vy + 10.9 * Math.sin(d))}`);
}).join('');
const fanBlade = 'M12 10.25C11 7 11.5 3 14 3c2.5 0 3 3 1.25 5.25-1 1.25-2 1.75-3.25 2z';
const fanBlades = [0, 120, 240].map((a) => turn(a, p(fanBlade))).join('');
const cameraBody = 'M3 9a2.5 2.5 0 0 1 2.5-2.5h2l1.4-2a1.5 1.5 0 0 1 1.2-.6h3.8a1.5 1.5 0 0 1 1.2.6l1.4 2h2A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z';
const imageTone = p('M20.5 12v4.5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4H12V12z');
const imageCorner = p(imageFrame) + c(9, 9, 1.75) + p('M20.5 15.5l-4-4a1.5 1.5 0 0 0-2.1 0L5.5 20.4');
const monitorStand = p('M8 20.5h8') + p('M12 16.5v4');
const monitorBox = rect(2.5, 3.5, 19, 13, 3);
const prCircles = c(6.5, 6.5, 2.75) + c(6.5, 17.5, 2.75) + c(17.5, 17.5, 2.75) + p('M6.5 9.25v5.5');
const dbCut = '<ellipse cx="11" cy="6" rx="7.5" ry="3"/>' + p('M3.5 6v12c0 1.6 3.2 2.9 7.5 3') + p('M3.5 12c0 1.6 3.2 2.9 7.5 3');
const homeWalls = p('M4.5 10v8.5A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5V10') + p('M2.5 11.5l8.4-7.4a1.7 1.7 0 0 1 2.2 0l8.4 7.4');
const homeTone = p('M4.5 10l6.4-5.9a1.7 1.7 0 0 1 2.2 0l6.4 5.9v8.5A2.5 2.5 0 0 1 17 21H7a2.5 2.5 0 0 1-2.5-2.5z');
// An open hand, palm up, reaching in from the left; lifted by dy.
const hand = (dy = 0) => `<g transform="translate(0 ${dy})">${p('M10.5 14.5h2.75a1.75 1.75 0 0 0 0-3.5H9.6a2 2 0 0 0-1.3.5L3 16')}${p('M7 20l1.5-1.3a2 2 0 0 1 1.3-.5h4.4a3 3 0 0 0 2.1-.9l4.5-4.5a1.75 1.75 0 0 0-2.5-2.5l-3.6 3.6')}${p('M2.5 15l6 6')}</g>`;
const bellCut = p('M13 4.55A6 6 0 0 0 6 10.5v5l-1.6 2.3a.5.5 0 0 0 .4.7h14.4a.5.5 0 0 0 .4-.7L18 15.5v-4') + p('M10 21.5h4');

// Swaps x and y, so a vertical drawing becomes a horizontal one.
const transpose = (s) => `<g transform="matrix(0 1 1 0 0 0)">${s}</g>`;
const syncSmall = (cx, cy) => p(`M${cx - 3} ${cy}a3 3 0 0 1 5.2-2`) + p(`M${cx + 2.5} ${cy - 4}v2h-2`) + p(`M${cx + 3} ${cy}a3 3 0 0 1-5.2 2`) + p(`M${cx - 2.5} ${cy + 4}v-2h2`);
const alarmBells = p('M21 5.5l-3-2.5') + p('M6.75 18.5L5 20.5') + p('M17.25 18.5L19 20.5');
const alignStart = p('M3.5 2.5v19') + rect(7, 4.5, 13.5, 5, 1.5) + rect(7, 14.5, 8.5, 5, 1.5);
const alignCenter = p('M12 2.5v19') + p('M9 9.5H5A1.5 1.5 0 0 1 3.5 8V6A1.5 1.5 0 0 1 5 4.5h4') + p('M15 4.5h4A1.5 1.5 0 0 1 20.5 6v2A1.5 1.5 0 0 1 19 9.5h-4') + p('M9 19.5H8A1.5 1.5 0 0 1 6.5 18v-2A1.5 1.5 0 0 1 8 14.5h1') + p('M15 14.5h1a1.5 1.5 0 0 1 1.5 1.5v2a1.5 1.5 0 0 1-1.5 1.5h-1');
const pentagonPath = path(Array.from({ length: 5 }, (_, i) => polar(9.5, -90 + i * 72, 12, 12.6).split(' ').map(Number)));
const sunSmall = (cx, cy, r = 2.5, r0 = 3.75, r2 = 4.75) => c(cx, cy, r) + Array.from({ length: 8 }, (_, i) => p(`M${polar(r0, i * 45, cx, cy)}L${polar(r2, i * 45, cx, cy)}`)).join('');
const thermoRight = p('M19 13.8V4a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z') + p('M17 17.3V9.5');
// A woolly outline: small bumps round a circle.
function wool(cx, cy, r, n) {
    const pts = Array.from({ length: n + 1 }, (_, i) => polar(r, -90 + (i * 360) / n, cx, cy));
    const bump = r1(r * Math.sin(Math.PI / n) * 1.15);
    return `M${pts[0]}` + pts.slice(1).map((pt) => `A${bump} ${bump} 0 0 1 ${pt}`).join('') + 'z';
}
const bowlShape = 'M3 12h18a9 9 0 0 1-18 0z';
const cupSoda = 'M6 8.5l1.3 11.6a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L18 8.5';
const binocular = (x) => p(`M${x} 17V7.5A2.5 2.5 0 0 1 ${x + 2.5} 5h2A2.5 2.5 0 0 1 ${x + 7} 7.5V17a3.5 3.5 0 0 1-7 0z`);
const spineCurve = 'M13.5 12.5a1 1 0 0 1 1 1 2 2 0 0 1-2 2 3 3 0 0 1-3-3 4 4 0 0 1 4-4 5 5 0 0 1 5 5 6 6 0 0 1-6 6 7 7 0 0 1-7-7 8 8 0 0 1 8-8';

export const groups = {
    Actions: {
        Close: { line: p('M6.5 6.5l11 11') + p('M17.5 6.5l-11 11') },
        Check: { line: p('M5 12.5l4.5 4.5L19 7.5') },
        Plus: { line: p('M12 5v14') + p('M5 12h14') },
        Minus: { line: p('M5 12h14') },
        Search: { line: c(11, 11, 6.5) + p('M16 16l4 4'), tone: c(11, 11, 6.5) },
        SearchX: { line: c(11, 11, 6.5) + p('M16 16l4 4') + p('M9 9l4 4') + p('M13 9l-4 4'), tone: c(11, 11, 6.5) },
        ZoomIn: { line: c(10.5, 10.5, 6.5) + p('M15.5 15.5L20 20') + p('M10.5 8v5') + p('M8 10.5h5'), tone: c(10.5, 10.5, 6.5) },
        ZoomOut: { line: c(10.5, 10.5, 6.5) + p('M15.5 15.5L20 20') + p('M8 10.5h5'), tone: c(10.5, 10.5, 6.5) },
        Copy: { line: rect(8.5, 8.5, 12, 12, 3) + p('M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5'), tone: rect(8.5, 8.5, 12, 12, 3) },
        Trash: { line: p('M3.5 6.5h17') + p('M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5') + p('M5.5 6.5l.9 12.2A2.5 2.5 0 0 0 8.9 21h6.2a2.5 2.5 0 0 0 2.5-2.3l.9-12.2') + p('M10 10.5v6') + p('M14 10.5v6'), tone: p('M5.5 6.5h13l-.9 12.2A2.5 2.5 0 0 1 15.1 21H8.9a2.5 2.5 0 0 1-2.5-2.3z') },
        Upload: { line: p(tray) + p('M12 15V4') + p('M7.5 8.5L12 4l4.5 4.5'), tone: p(trayTone) },
        Download: { line: p(tray) + p('M12 4v11') + p('M7.5 10.5L12 15l4.5-4.5'), tone: p(trayTone) },
        Pencil: { line: p(pencilBody) + p('M13.5 7l3.5 3.5'), tone: p(pencilBody) },
        PenLine: { line: p('M14.6 4.9a2.3 2.3 0 0 1 3.3 3.3L8.4 17.7 3.5 19.5l1.8-4.9z') + p('M13 20.5h7.5'), tone: p('M14.6 4.9a2.3 2.3 0 0 1 3.3 3.3L8.4 17.7 3.5 19.5l1.8-4.9z') },
        Filter: { line: p('M4 7h16') + p('M7 12h10') + p('M10 17h4') },
        Menu: { line: p('M4 7h16') + p('M4 12h16') + p('M4 17h16') },
        MoreVertical: { line: c(12, 5.5, 1) + c(12, 12, 1) + c(12, 18.5, 1) },
        Link: { line: p('M10 13.5a4 4 0 0 0 6 .4l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.4 1.4') + p('M14 10.5a4 4 0 0 0-6-.4l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.4-1.4') },
        ExternalLink: { line: p('M18.5 13.5v4a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h4') + p('M14 3.5h6.5V10') + p('M20.5 3.5L11 13'), tone: rect(3.5, 5.5, 15, 15, 3) },
        LogOut: { line: p('M9.5 20.5h-3A2.5 2.5 0 0 1 4 18V6a2.5 2.5 0 0 1 2.5-2.5h3') + p('M10 12h10.5') + p('M16.5 8l4 4-4 4'), tone: p('M9.5 20.5h-3A2.5 2.5 0 0 1 4 18V6a2.5 2.5 0 0 1 2.5-2.5h3z') },
        Send: { line: p('M20.5 3.5L10.5 13.5') + p('M20.5 3.5l-6 17a.5.5 0 0 1-.9 0l-3.1-7-7-3.1a.5.5 0 0 1 0-.9z'), tone: p('M20.5 3.5l-6 17a.5.5 0 0 1-.9 0l-3.1-7-7-3.1a.5.5 0 0 1 0-.9z') },
        Paperclip: { line: p('M20 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1l8.6-8.6a3.4 3.4 0 0 1 4.8 4.8l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l8-8') },
        MoreHorizontal: { line: c(5.5, 12, 1) + c(12, 12, 1) + c(18.5, 12, 1) },
        Share: { line: c(17.5, 5.5, 2.5) + c(6.5, 12, 2.5) + c(17.5, 18.5, 2.5) + p('M8.7 10.7l6.6-3.9') + p('M8.7 13.3l6.6 3.9'), tone: c(17.5, 5.5, 2.5) + c(6.5, 12, 2.5) + c(17.5, 18.5, 2.5) },
        Scissors: { line: c(6.5, 6.5, 2.75) + c(6.5, 17.5, 2.75) + p('M20 4L8.45 15.55') + p('M8.45 8.45L12 12') + p('M14.5 14.5L20 20'), tone: c(6.5, 6.5, 2.75) + c(6.5, 17.5, 2.75) },
        Clipboard: { line: clipboard, tone: rect(5, 4.5, 14, 16.5, 2.5) },
        ClipboardCheck: { line: clipboard + p('M9 13.5l2 2 4-4.5'), tone: rect(5, 4.5, 14, 16.5, 2.5) },
        Save: { line: p('M15.6 3.5H7.5a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4V8.4a2 2 0 0 0-.6-1.4l-2.9-2.9a2 2 0 0 0-1.4-.6z') + p('M7.5 20.5v-5A1.5 1.5 0 0 1 9 14h6a1.5 1.5 0 0 1 1.5 1.5v5') + p('M7.5 3.5v3A1.5 1.5 0 0 0 9 8h5'), tone: p('M15.6 3.5H7.5a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4V8.4a2 2 0 0 0-.6-1.4l-2.9-2.9a2 2 0 0 0-1.4-.6z') },
        Pin: { line: p('M10 3.5h4v7.2a2 2 0 0 0 1.1 1.8l1.8.9a2 2 0 0 1 1.1 1.8v1.3H6v-1.3a2 2 0 0 1 1.1-1.8l1.8-.9a2 2 0 0 0 1.1-1.8z') + p('M8.5 3.5h7') + p('M12 16.5v5'), tone: p('M10 3.5h4v7.2a2 2 0 0 0 1.1 1.8l1.8.9a2 2 0 0 1 1.1 1.8v1.3H6v-1.3a2 2 0 0 1 1.1-1.8l1.8-.9a2 2 0 0 0 1.1-1.8z') },
        Flag: { line: p('M5 21V4.6a1 1 0 0 1 .4-.8A5.5 5.5 0 0 1 8.5 3c2.8 0 4.7 1.8 7 1.8a4.5 4.5 0 0 0 2.9-.8 1 1 0 0 1 1.6.8v9.2a1 1 0 0 1-.4.8 5.5 5.5 0 0 1-3.1 1c-2.8 0-4.7-1.8-7-1.8A5.3 5.3 0 0 0 5 15.3'), tone: p('M5 4.6a1 1 0 0 1 .4-.8A5.5 5.5 0 0 1 8.5 3c2.8 0 4.7 1.8 7 1.8a4.5 4.5 0 0 0 2.9-.8 1 1 0 0 1 1.6.8v9.2a1 1 0 0 1-.4.8 5.5 5.5 0 0 1-3.1 1c-2.8 0-4.7-1.8-7-1.8A5.3 5.3 0 0 0 5 15.3z') },
        Sliders: { line: p('M4 7h9') + p('M17 7h3') + c(15, 7, 2) + p('M4 17h3') + p('M11 17h9') + c(9, 17, 2), tone: c(15, 7, 2) + c(9, 17, 2) },
        Grip: { line: c(9, 6, 1) + c(15, 6, 1) + c(9, 12, 1) + c(15, 12, 1) + c(9, 18, 1) + c(15, 18, 1) },
        Unlink: { line: p('M16 13.9l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.4 1.4') + p('M8 10.1l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.4-1.4') + p('M8.5 3.5v2') + p('M3.5 8.5h2') + p('M15.5 20.5v-2') + p('M20.5 15.5h-2') },
        LogIn: { line: p('M14.5 3.5h3A2.5 2.5 0 0 1 20 6v12a2.5 2.5 0 0 1-2.5 2.5h-3') + p('M3.5 12H14') + p('M10 8l4 4-4 4'), tone: p('M14.5 3.5h3A2.5 2.5 0 0 1 20 6v12a2.5 2.5 0 0 1-2.5 2.5h-3z') },
        Power: { line: p('M12 3v8.5') + p('M17.7 6.3a8 8 0 1 1-11.4 0') },
        CirclePlus: { line: ring + p('M12 8v8') + p('M8 12h8'), tone: ring },
        CircleMinus: { line: ring + p('M8 12h8'), tone: ring },
        SquareCheck: { line: sq + p('M8 12.25l2.75 2.75L16 9.5'), tone: sq },
        CheckCheck: { line: p('M3 12.5l4.5 4.5L17 7.5') + p('M21 9.5L13.5 17l-1.25-1.25') },
        Crop: { line: p('M6.5 2.5v13a2 2 0 0 0 2 2h13') + p('M2.5 6.5h13a2 2 0 0 1 2 2v13') },
        Eraser: { line: p('M20.5 20.5H8.3a2 2 0 0 1-1.4-.6l-3.3-3.3a2 2 0 0 1 0-2.8l9.5-9.5a2 2 0 0 1 2.8 0l5 5a2 2 0 0 1 0 2.8l-8.4 8.4') + p('M5.6 11.8l7.8 7.8'), tone: p('M5.6 11.8l7.8 7.8-.9.9H8.3a2 2 0 0 1-1.4-.6l-3.3-3.3a2 2 0 0 1 0-2.8z') },
        QrCode: { line: rect(3.5, 3.5, 6.5, 6.5, 1.5) + rect(14, 3.5, 6.5, 6.5, 1.5) + rect(3.5, 14, 6.5, 6.5, 1.5) + dot(6.75, 6.75) + dot(17.25, 6.75) + dot(6.75, 17.25) + p('M14 14h2.5v2.5') + dot(20.5, 14) + dot(14, 20.5) + p('M17.5 20.5h3v-3'), tone: rect(3.5, 3.5, 6.5, 6.5, 1.5) + rect(14, 3.5, 6.5, 6.5, 1.5) + rect(3.5, 14, 6.5, 6.5, 1.5) },
        Hash: { line: p('M4 9h16') + p('M4 15h16') + p('M10 3.5l-2 17') + p('M16 3.5l-2 17') },
        AtSign: { line: c(12, 12, 4) + p('M16 8v5a2.5 2.5 0 0 0 5 0v-1a9 9 0 1 0-3.5 7.1') },
        Eye: { line: p(eyeShape) + c(12, 12, 3), tone: p(eyeShape) },
        EyeOff: { line: p('M3.5 3.5l17 17') + p('M10.6 5.1A9.8 9.8 0 0 1 12 5c4.1 0 7.7 2.7 9.4 6.5a1.4 1.4 0 0 1 0 1 11 11 0 0 1-2 3') + p('M6.6 6.6a11 11 0 0 0-4 4.9 1.4 1.4 0 0 0 0 1C4.3 16.3 7.9 19 12 19a9.6 9.6 0 0 0 5.4-1.6') + p('M9.9 9.9a3 3 0 0 0 4.2 4.2') },
        MousePointer: { line: p('M4.5 3.8l15 5.6a.6.6 0 0 1 0 1.1l-6.1 2.3a1 1 0 0 0-.6.6l-2.3 6.1a.6.6 0 0 1-1.1 0L3.8 4.5a.5.5 0 0 1 .7-.7z'), tone: p('M4.5 3.8l15 5.6a.6.6 0 0 1 0 1.1l-6.1 2.3a1 1 0 0 0-.6.6l-2.3 6.1a.6.6 0 0 1-1.1 0L3.8 4.5a.5.5 0 0 1 .7-.7z') },
        Settings: { line: p(gear()) + c(12, 12, 3), tone: p(gear()) },
        SquarePen: { line: p('M12 3.5H7.5a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4V12') + p('M18.4 3.6a2.1 2.1 0 0 1 3 3L13 15l-4 1 1-4z'), tone: p('M18.4 3.6a2.1 2.1 0 0 1 3 3L13 15l-4 1 1-4z') },
        ClipboardPaste: { line: clipboard + p('M12 10.5v6') + p('M9.5 14l2.5 2.5 2.5-2.5'), tone: clipTone },
        ClipboardList: { line: clipboard + p('M11 11h4.5') + p('M11 15.5h4.5') + dot(8.5, 11) + dot(8.5, 15.5), tone: clipTone },
        Scan: { line: corners + p('M7 12h10') },
        FilterX: { line: p('M3.5 6.5h17') + p('M6.5 12h7') + p('M9.5 17.5h2.5') + p('M16 13.5l4.5 4.5') + p('M20.5 13.5L16 18') },
        Funnel: { line: p('M3.5 4.5h17a.5.5 0 0 1 .4.8L14 13.5v6.2a.5.5 0 0 1-.7.4l-2.5-1.3a.5.5 0 0 1-.3-.4v-4.9L3.1 5.3a.5.5 0 0 1 .4-.8z'), tone: p('M3.5 4.5h17a.5.5 0 0 1 .4.8L14 13.5v6.2a.5.5 0 0 1-.7.4l-2.5-1.3a.5.5 0 0 1-.3-.4v-4.9L3.1 5.3a.5.5 0 0 1 .4-.8z') },
        SquareX: { line: sq + p('M9 9l6 6') + p('M15 9l-6 6'), tone: sq },
        SquarePlus: { line: sq + p('M12 8v8') + p('M8 12h8'), tone: sq },
        SquareMinus: { line: sq + p('M8 12h8'), tone: sq },
        CircleDot: { line: ring + c(12, 12, 3), tone: ring },
        ToggleLeft: { line: rect(2.5, 6, 19, 12, 6) + c(8, 12, 3), tone: c(8, 12, 3) },
        ToggleRight: { line: rect(2.5, 6, 19, 12, 6) + c(16, 12, 3), tone: rect(2.5, 6, 19, 12, 6) },
        Hand: { line: p('M10 11V5.5a1.5 1.5 0 0 1 3 0V11') + p('M13 11V6.5a1.5 1.5 0 0 1 3 0V12') + p('M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.6a6.5 6.5 0 0 1-4.9-2.2l-3-3.4a1.5 1.5 0 0 1 2.2-2L7 15.5') + p('M7 15.5V7.5a1.5 1.5 0 0 1 3 0V11') },
        MousePointerClick: { line: p('M9.3 8.8l10.4 3.9a.5.5 0 0 1 0 .9l-4.3 1.6a1 1 0 0 0-.6.6l-1.6 4.3a.5.5 0 0 1-.9 0L8.8 9.7a.5.5 0 0 1 .5-.9z') + p('M7 2.5V5') + p('M2.5 7H5') + p('M3.8 3.8l1.6 1.6') + p('M11.2 3.8L9.6 5.4') + p('M3.8 11.2l1.6-1.6'), tone: p('M9.3 8.8l10.4 3.9a.5.5 0 0 1 0 .9l-4.3 1.6a1 1 0 0 0-.6.6l-1.6 4.3a.5.5 0 0 1-.9 0L8.8 9.7a.5.5 0 0 1 .5-.9z') },
        Import: { line: p('M8.5 7.5H7A2.5 2.5 0 0 0 4.5 10v8A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5v-8A2.5 2.5 0 0 0 17 7.5h-1.5') + p('M12 3v11') + p('M8.5 10.5L12 14l3.5-3.5'), tone: rect(4.5, 7.5, 15, 13, 2.5) },
        Export: { line: p('M8.5 7.5H7A2.5 2.5 0 0 0 4.5 10v8A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5v-8A2.5 2.5 0 0 0 17 7.5h-1.5') + p('M12 14V3') + p('M8.5 6.5L12 3l3.5 3.5'), tone: rect(4.5, 7.5, 15, 13, 2.5) },
        CopyCheck: { line: copyFront + copyBack + p('M11.75 14.75l2 2 3.75-4.25'), tone: copyFront },
        CopyPlus: { line: copyFront + copyBack + p('M14.5 11.5v6') + p('M11.5 14.5h6'), tone: copyFront },
        ClipboardCopy: { line: clipboard + p('M16 13.5H9.5') + p('M12 11l-2.5 2.5L12 16'), tone: clipTone },
        SearchCheck: { line: c(11, 11, 6.5) + p('M16 16l4 4') + p('M8.5 11l1.75 1.75 3.25-3.5'), tone: c(11, 11, 6.5) },
        ScanSearch: { line: corners + c(11.5, 11.5, 3) + p('M13.75 13.75l2.25 2.25'), tone: c(11.5, 11.5, 3) },
        SlidersVertical: { line: p('M7 4v9') + p('M7 17v3') + c(7, 15, 2) + p('M17 4v3') + p('M17 11v9') + c(17, 9, 2), tone: c(7, 15, 2) + c(17, 9, 2) },
        GripHorizontal: { line: c(6, 9, 1) + c(12, 9, 1) + c(18, 9, 1) + c(6, 15, 1) + c(12, 15, 1) + c(18, 15, 1) },
        SendHorizontal: { line: p('M4.2 3.6a.5.5 0 0 0-.7.6l2.8 7.1a2 2 0 0 1 0 1.4l-2.8 7.1a.5.5 0 0 0 .7.6l16.6-8a.5.5 0 0 0 0-.9z') + p('M6.5 12h6'), tone: p('M4.2 3.6a.5.5 0 0 0-.7.6l2.8 7.1a2 2 0 0 1 0 1.4l-2.8 7.1a.5.5 0 0 0 .7.6l16.6-8a.5.5 0 0 0 0-.9z') },
        PinOff: { line: p('M8.5 3.5h7') + p('M10 3.5V8') + p('M14 3.5v7.2a2 2 0 0 0 1.1 1.8l1.8.9a2 2 0 0 1 1.1 1.8') + p('M14.5 16.5H6v-1.3a2 2 0 0 1 1.1-1.8l1.8-.9') + p('M12 16.5v5') + p('M3.5 3.5l17 17') },
        CircleSlash: inRing(p('M8.5 15.5l7-7')),
        CircleEllipsis: inRing(dot(8, 12) + dot(12, 12) + dot(16, 12)),
        HandGrab: { line: p('M7 15.5V10a1.5 1.5 0 0 1 3 0v1') + p('M10 11V9a1.5 1.5 0 0 1 3 0v2') + p('M13 11V9.5a1.5 1.5 0 0 1 3 0V12') + p('M16 11a1.5 1.5 0 0 1 3 0v3a7 7 0 0 1-7 7h-.6a6.5 6.5 0 0 1-4.9-2.2l-3-3.4a1.5 1.5 0 0 1 2.2-2L7 15.5') },
        Pointer: { line: p('M8 15V4.5a1.5 1.5 0 0 1 3 0V11') + p('M11 11V9.5a1.5 1.5 0 0 1 3 0V11') + p('M14 11V10a1.5 1.5 0 0 1 3 0v1.5') + p('M17 11.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.6a6.5 6.5 0 0 1-4.9-2.2l-3-3.4a1.5 1.5 0 0 1 2.2-2L8 15') },
        Backspace: { line: p('M8.6 5h9.9A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5H8.6a1.5 1.5 0 0 1-1.1-.5l-4.6-5.5a1.5 1.5 0 0 1 0-2l4.6-5.5a1.5 1.5 0 0 1 1.1-.5z') + p('M11.5 9.5l5 5') + p('M16.5 9.5l-5 5'), tone: p('M8.6 5h9.9A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5H8.6a1.5 1.5 0 0 1-1.1-.5l-4.6-5.5a1.5 1.5 0 0 1 0-2l4.6-5.5a1.5 1.5 0 0 1 1.1-.5z') },
        FlipHorizontal: { line: p('M9 6.5L3.5 18H9z') + p('M15 6.5l5.5 11.5H15z') + p('M12 3.5v2') + p('M12 8.5v2') + p('M12 13.5v2') + p('M12 18.5v2'), tone: p('M9 6.5L3.5 18H9z') },
        FlipVertical: { line: p('M6.5 9L18 3.5V9z') + p('M6.5 15L18 20.5V15z') + p('M3.5 12h2') + p('M8.5 12h2') + p('M13.5 12h2') + p('M18.5 12h2'), tone: p('M6.5 9L18 3.5V9z') },
        PencilOff: { line: p('M11.4 9.2l4.2-4.3a2.3 2.3 0 0 1 3.3 3.3l-4.3 4.3') + p('M9.3 11.4l-4 4.2-1.8 4.9 4.9-1.8 4.1-4.1') + p('M13.5 7l3.5 3.5') + p('M3.5 3.5l17 17') },
        ClipboardX: { line: clipboard + p('M10 12l4 4') + p('M14 12l-4 4'), tone: clipTone },
        ClipboardPlus: { line: clipboard + p('M12 11v6') + p('M9 14h6'), tone: clipTone },
        SearchCode: { line: c(11, 11, 6.5) + p('M16 16l4 4') + p('M9.5 9L8 11l1.5 2') + p('M12.5 9l1.5 2-1.5 2'), tone: c(11, 11, 6.5) },
        FlagOff: { line: p('M5 21V8.5') + p('M8.5 3.05c2.7-.1 4.6 1.75 7 1.75a4.5 4.5 0 0 0 2.9-.8 1 1 0 0 1 1.6.8v9.2a1 1 0 0 1-.4.8l-.3.2') + p('M14.2 15.6c-2.2-.5-3.8-1.6-5.7-1.6A5.3 5.3 0 0 0 5 15.3') + p('M3 3l18 18') },
        Group: { line: corners + rect(7, 7, 7, 5, 1.5) + rect(10, 12, 7, 5, 1.5), tone: rect(7, 7, 7, 5, 1.5) + rect(10, 12, 7, 5, 1.5) },
        Ungroup: { line: rect(3.5, 4, 10, 6.5, 2) + rect(10.5, 13.5, 10, 6.5, 2), tone: rect(3.5, 4, 10, 6.5, 2) + rect(10.5, 13.5, 10, 6.5, 2) },
        Lasso: { line: p('M6.3 13.6A8.5 5.5 0 1 1 10 14.85') + c(7.5, 15.5, 1.5) + p('M6.6 16.7c-.3 2-1.3 3.5-3.1 4.8') },
        PaintBucket: { line: p('M18.5 11.5L11 4 3.6 11.4a2 2 0 0 0 0 2.8l4.7 4.7a2 2 0 0 0 2.8 0z') + p('M6.5 3l4.5 4.5') + p('M3 12.8h14.2') + p('M21.5 19.5a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4z'), tone: p('M18.5 11.5L11 4 3.6 11.4a2 2 0 0 0 0 2.8l4.7 4.7a2 2 0 0 0 2.8 0z') },
        Stamp: { line: p('M5 21h14') + p('M6.5 13h11a2.5 2.5 0 0 1 2.5 2.5V17a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-1.5A2.5 2.5 0 0 1 6.5 13z') + p('M14 13V9c0-1.5 1-2 1-3.5a3 3 0 0 0-6 0C9 7 10 7.5 10 9v4'), tone: p('M6.5 13h11a2.5 2.5 0 0 1 2.5 2.5V17a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-1.5A2.5 2.5 0 0 1 6.5 13z') },
        Rotate3d: { line: p('M16.2 7.5C15.4 4.6 13.8 2.5 12 2.5c-2.6 0-4.7 4.3-4.7 9.5s2.1 9.5 4.7 9.5c.3 0 .6-.1.9-.2') + p('M18.8 15.4c-1.7.8-4.1 1.3-6.8 1.3-5.2 0-9.5-2.1-9.5-4.7S6.8 7.3 12 7.3c4.6 0 8.4 1.6 9.3 3.7') + head(18.8, 15.4, 1.7, -0.8, 2.4) },
    },
    AI: {
        Sparkles: { line: p('M10 3.5C10.7 7.6 12.4 9.3 16.5 10 12.4 10.7 10.7 12.4 10 16.5 9.3 12.4 7.6 10.7 3.5 10 7.6 9.3 9.3 7.6 10 3.5z') + p('M18 14.5C18.3 16.3 18.7 16.7 20.5 17 18.7 17.3 18.3 17.7 18 19.5 17.7 17.7 17.3 17.3 15.5 17 17.3 16.7 17.7 16.3 18 14.5z') + p('M18.5 3v3.5') + p('M16.75 4.75h3.5'), tone: p('M10 3.5C10.7 7.6 12.4 9.3 16.5 10 12.4 10.7 10.7 12.4 10 16.5 9.3 12.4 7.6 10.7 3.5 10 7.6 9.3 9.3 7.6 10 3.5z') },
        Wand: { line: p('M4 18.3l10.6-10.6a1.5 1.5 0 0 1 2.1 0l.6.6a1.5 1.5 0 0 1 0 2.1L6.7 21a1.5 1.5 0 0 1-2.1 0l-.6-.6a1.5 1.5 0 0 1 0-2.1z') + p('M13 9.3l2.4 2.4') + p('M6.5 3v3') + p('M5 4.5h3') + p('M19.5 13.5v3') + p('M18 15h3') + p('M17 2.5v2') + p('M16 3.5h2'), tone: p('M4 18.3l10.6-10.6a1.5 1.5 0 0 1 2.1 0l.6.6a1.5 1.5 0 0 1 0 2.1L6.7 21a1.5 1.5 0 0 1-2.1 0l-.6-.6a1.5 1.5 0 0 1 0-2.1z') },
        Brain: { line: p('M12 5.5v14') + p('M12 5.5a3 3 0 0 0-5.6-1.2A3 3 0 0 0 4 8.6a3.2 3.2 0 0 0 .2 5.6 3 3 0 0 0 3 4.8 2.8 2.8 0 0 0 4.8.5') + p('M12 5.5a3 3 0 0 1 5.6-1.2A3 3 0 0 1 20 8.6a3.2 3.2 0 0 1-.2 5.6 3 3 0 0 1-3 4.8 2.8 2.8 0 0 1-4.8.5') + p('M8.5 10.5a2.5 2.5 0 0 0 3.5 0') + p('M15.5 13.5a2.5 2.5 0 0 0-3.5 0'), tone: p('M12 5.5a3 3 0 0 0-5.6-1.2A3 3 0 0 0 4 8.6a3.2 3.2 0 0 0 .2 5.6 3 3 0 0 0 3 4.8 2.8 2.8 0 0 0 4.8.5 2.8 2.8 0 0 0 4.8-.5 3 3 0 0 0 3-4.8 3.2 3.2 0 0 0 .2-5.6 3 3 0 0 0-2.4-4.3A3 3 0 0 0 12 5.5z') },
        Bot: { line: rect(4.5, 8, 15, 12, 3.5) + p('M12 8V4.75') + c(12, 3.75, 1) + p('M2.5 13v2.5') + p('M21.5 13v2.5') + p('M9.5 13v1.5') + p('M14.5 13v1.5'), tone: rect(4.5, 8, 15, 12, 3.5) },
        Lightbulb: { line: p('M9 18h6') + p('M10 21.5h4') + p('M15 14.8c.2-.9.8-1.6 1.5-2.4a6 6 0 1 0-9 0c.7.8 1.3 1.5 1.5 2.4'), tone: p('M15 14.8c.2-.9.8-1.6 1.5-2.4a6 6 0 1 0-9 0c.7.8 1.3 1.5 1.5 2.4z') },
        Message: { line: p(bubble), tone: p(bubble) },
        Wrench: { line: p('M14.6 6.4a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.3 5.3 0 0 1-7 7l-6.8 6.8a2.1 2.1 0 0 1-3-3l6.8-6.8a5.3 5.3 0 0 1 7-7z'), tone: p('M14.6 6.4a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.3 5.3 0 0 1-7 7l-6.8 6.8a2.1 2.1 0 0 1-3-3l6.8-6.8a5.3 5.3 0 0 1 7-7z') },
        ThumbsUp: { line: thumb, tone: thumbTone },
        ThumbsDown: { line: flipY(thumb), tone: flipY(thumbTone) },
        AiChat: { line: p(bubble) + p(spark(12, 12, 4.25)), tone: p(bubble) },
        AiImage: { line: p(imageFrame) + c(8.5, 9, 1.5) + p('M20.5 15.5l-4-4a1.5 1.5 0 0 0-2.1 0L5.5 20.4') + p(spark(18, 6, 3.5)), tone: p(`${imageFrame}z`) },
        AiSearch: { line: c(11, 11, 6.5) + p('M16 16l4 4') + p(spark(11, 11, 3.25)), tone: c(11, 11, 6.5) },
        AiText: { line: p('M3.5 6.5h8') + p('M3.5 12h17') + p('M3.5 17.5h11') + p(spark(17.5, 6.5, 3.5)), tone: p(spark(17.5, 6.5, 3.5)) },
        AiCode: { line: p('M7.5 7.5L3 12l4.5 4.5') + p('M16.5 7.5L21 12l-4.5 4.5') + p(spark(12, 12, 3.25)), tone: p(spark(12, 12, 3.25)) },
        AiPen: { line: p(pencilBody) + p('M13.5 7l3.5 3.5') + p(spark(18, 17.5, 3)), tone: p(pencilBody) },
        AiBook: { line: bookLine + p(spark(12, 9.75, 3.25)), tone: p(bookTone) },
        AiVision: { line: p(eyeShape) + p(spark(12, 12, 3.5)), tone: p(eyeShape) },
        AiMic: { line: rect(7, 3, 6, 11, 3) + p('M3.5 11a6.5 6.5 0 0 0 11.6 4') + p('M10 17.5V21') + p(spark(18, 9, 3.25)), tone: rect(7, 3, 6, 11, 3) },
        AiFile: { line: p('M19 13v5.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5v-13A2.5 2.5 0 0 1 7.5 3H12') + p(spark(16.5, 7.5, 4)), tone: p('M19 13v5.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5v-13A2.5 2.5 0 0 1 7.5 3H12z') },
        Regenerate: { line: refreshArrows + p(spark(12, 12, 3.5)), tone: p(spark(12, 12, 3.5)) },
        Summarize: { line: p('M3.5 6h9') + p('M3.5 12h9') + p('M3.5 18h9') + p('M15.5 4.5c1.5 0 2 .8 2 2.5v2.5c0 1.5.8 2.5 3 2.5-2.2 0-3 1-3 2.5V17c0 1.7-.5 2.5-2 2.5') },
        Assistant: { line: c(10, 8, 4) + p('M3 20.5a7 7 0 0 1 14 0') + p(spark(18.5, 5.5, 3)), tone: c(10, 8, 4) + p('M3 20.5a7 7 0 0 1 14 0z') },
        AiChip: { line: rect(6, 6, 12, 12, 2.5) + chipPins + p('M8.75 15l1.75-6 1.75 6') + p('M9.3 13.2h2.4') + p('M15 9v6'), tone: rect(6, 6, 12, 12, 2.5) },
        AiBadge: { line: rect(2.5, 6, 19, 12, 3.5) + p('M7.5 15l2.5-6 2.5 6') + p('M8.35 13.1h3.3') + p('M16 9v6'), tone: rect(2.5, 6, 19, 12, 3.5) },
        Prompt: { line: rect(2.5, 5.5, 19, 13, 3.5) + p('M7 9.5l2.5 2.5L7 14.5') + p('M12.5 9v6'), tone: rect(2.5, 5.5, 19, 13, 3.5) },
        Workflow: { line: rect(3.5, 3.5, 7, 7, 2) + rect(13.5, 13.5, 7, 7, 2) + p('M7 10.5v3a3 3 0 0 0 3 3h3.5'), tone: rect(3.5, 3.5, 7, 7, 2) + rect(13.5, 13.5, 7, 7, 2) },
        Network: { line: c(5, 6, 2) + c(5, 18, 2) + c(12, 12, 2) + c(19, 6, 2) + c(19, 18, 2) + p('M6.9 7.6l3.2 2.8') + p('M6.9 16.4l3.2-2.8') + p('M13.9 10.4l3.2-2.8') + p('M13.9 13.6l3.2 2.8'), tone: c(5, 6, 2) + c(5, 18, 2) + c(12, 12, 2) + c(19, 6, 2) + c(19, 18, 2) },
        Waveform: { line: p('M3.5 10.5v3') + p('M6.9 7v10') + p('M10.3 3.5v17') + p('M13.7 8v8') + p('M17.1 5.5v13') + p('M20.5 10.5v3') },
        VoiceMessage: { line: p(bubbleSquare) + p('M8 9.5v3') + p('M10.67 7.5v7') + p('M13.33 8.5v5') + p('M16 10v2'), tone: p(bubbleSquare) },
        Cube: { line: p(boxBody) + p('M3.4 7.4L12 12.3l8.6-4.9') + p('M12 12.3v9.2'), tone: p(boxBody) },
        Sparkle: { line: p(spark(12, 12, 8.5)), tone: p(spark(12, 12, 8.5)) },
        Atom: { line: orbit(0) + orbit(60) + orbit(120) + dot(12, 12) },
        History: { line: rotateBack + p('M12 8v4l2.5 1.5'), tone: c(12, 12, 8) },
        MessagePlus: { line: p(bubbleSquare) + p('M12 7.5v6') + p('M9 10.5h6'), tone: p(bubbleSquare) },
        MessageDots: { line: p(bubble) + dot(8, 12) + dot(12, 12) + dot(16, 12), tone: p(bubble) },
        ScanText: { line: p('M3.5 8V6A2.5 2.5 0 0 1 6 3.5h2') + p('M16 3.5h2A2.5 2.5 0 0 1 20.5 6v2') + p('M20.5 16v2a2.5 2.5 0 0 1-2.5 2.5h-2') + p('M8 20.5H6A2.5 2.5 0 0 1 3.5 18v-2') + p('M8 9h8') + p('M8 12h8') + p('M8 15h5') },
        AiVideo: { line: rect(2.5, 6, 13, 12, 3) + p('M15.5 10.5l4.6-3a.9.9 0 0 1 1.4.8v7.4a.9.9 0 0 1-1.4.8l-4.6-3') + p(spark(9, 12, 3.25)), tone: rect(2.5, 6, 13, 12, 3) },
        BrainCircuit: { line: p('M12 5.5a3 3 0 0 0-5.6-1.2A3 3 0 0 0 4 8.6a3.2 3.2 0 0 0 .2 5.6 3 3 0 0 0 3 4.8 2.8 2.8 0 0 0 4.8.5') + p('M12 5.5v14') + p('M8.5 10.5a2.5 2.5 0 0 0 3.5 0') + p('M12 8h3l1.8-1.8') + c(18, 5.5, 1.25) + p('M12 12h6') + c(19.25, 12, 1.25) + p('M12 16h3l1.8 1.8') + c(18, 18.5, 1.25), tone: p('M12 5.5a3 3 0 0 0-5.6-1.2A3 3 0 0 0 4 8.6a3.2 3.2 0 0 0 .2 5.6 3 3 0 0 0 3 4.8 2.8 2.8 0 0 0 4.8.5z') },
        AiTranslate: { line: p('M3.5 5.5h9') + p('M8 3.5v2') + p('M10.5 5.5c-.8 3.6-3.2 6.4-6.5 8') + p('M5.5 9c1 1.8 2.6 3.2 4.5 4') + p(spark(16.5, 16, 4.5)), tone: p(spark(16.5, 16, 4.5)) },
        AiAudio: { line: p('M3.5 10.5v3') + p('M7 8v8') + p('M10.5 5v14') + p('M14 9v6') + p('M17.5 14v3') + p(spark(18, 6.5, 3.5)), tone: p(spark(18, 6.5, 3.5)) },
        AiChart: { line: axes + p('M8.5 16v-4') + p('M13 16V9') + p(spark(17.5, 7.5, 3.5)), tone: p(spark(17.5, 7.5, 3.5)) },
        AiTable: { line: p('M20.5 12v4.5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4H12') + p('M3.5 9.5H12') + p('M3.5 15h17') + p('M9.5 9.5v11') + p(spark(17.5, 6.5, 3.5)), tone: p(spark(17.5, 6.5, 3.5)) },
        BotOff: { line: p('M10 8h6a3.5 3.5 0 0 1 3.5 3.5v5') + p('M17 20H8a3.5 3.5 0 0 1-3.5-3.5v-5A3.5 3.5 0 0 1 6 8.6') + p('M12 8V4.75') + c(12, 3.75, 1) + p('M2.5 13v2.5') + p('M21.5 13v2.5') + p('M3 3l18 18') },
    },
    'Arrows and chevrons': {
        ChevronDown: { line: p('M7 9.5l5 5 5-5') },
        ChevronUp: { line: p('M7 14.5l5-5 5 5') },
        ChevronLeft: { line: p('M14.5 7l-5 5 5 5') },
        ChevronRight: { line: p('M9.5 7l5 5-5 5') },
        ChevronsUpDown: { line: p('M8 9l4-4 4 4') + p('M8 15l4 4 4-4') },
        ArrowUp: { line: p('M12 19.5V4.5') + p('M6 10.5l6-6 6 6') },
        ArrowDown: { line: p('M12 4.5v15') + p('M6 13.5l6 6 6-6') },
        ArrowLeft: { line: p('M19.5 12h-15') + p('M10.5 6l-6 6 6 6') },
        ArrowRight: { line: p('M4.5 12h15') + p('M13.5 6l6 6-6 6') },
        ArrowUpRight: { line: p('M6.5 17.5l11-11') + p('M8 6.5h9.5V16') },
        ArrowsUpDown: { line: p('M8 4.5v15') + p('M4.5 8L8 4.5 11.5 8') + p('M16 19.5v-15') + p('M12.5 16l3.5 3.5 3.5-3.5') },
        CapsLock: { line: p('M12 3.5l7.5 8H15v7a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-7H4.5z'), tone: p('M12 3.5l7.5 8H15v7a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-7H4.5z') },
        Enter: { line: p('M19.5 5v5.5a3 3 0 0 1-3 3h-12') + p('M8.5 9.5l-4 4 4 4') },
        Undo: { line: p('M8.5 14L4 9.5 8.5 5') + p('M4 9.5h11a5 5 0 0 1 0 10h-3') },
        Redo: { line: p('M15.5 14L20 9.5 15.5 5') + p('M20 9.5H9a5 5 0 0 0 0 10h3') },
        Refresh: { line: refreshArrows },
        RotateBack: { line: rotateBack },
        Shrink: { line: p('M14.5 9.5L20 4') + p('M14.5 5v4.5H19') + p('M9.5 14.5L4 20') + p('M9.5 19v-4.5H5') },
        ArrowDownLeft: { line: p('M17.5 6.5l-11 11') + p('M6.5 8v9.5H16') },
        ArrowDownRight: { line: p('M6.5 6.5l11 11') + p('M17.5 8v9.5H8') },
        ArrowUpLeft: { line: p('M17.5 17.5l-11-11') + p('M16 6.5H6.5V16') },
        ArrowLeftRight: { line: p('M4.5 8h15') + p('M16 4.5L19.5 8 16 11.5') + p('M19.5 16h-15') + p('M8 12.5L4.5 16 8 19.5') },
        ChevronsLeft: { line: p('M11.5 7l-5 5 5 5') + p('M17.5 7l-5 5 5 5') },
        ChevronsRight: { line: p('M6.5 7l5 5-5 5') + p('M12.5 7l5 5-5 5') },
        Move: { line: p('M12 3v18') + p('M3 12h18') + p('M9.5 5.5L12 3l2.5 2.5') + p('M9.5 18.5L12 21l2.5-2.5') + p('M5.5 9.5L3 12l2.5 2.5') + p('M18.5 9.5L21 12l-2.5 2.5') },
        Expand: { line: p('M14 10l6-6') + p('M15 4h5v5') + p('M10 14l-6 6') + p('M4 15v5h5') },
        Maximize: { line: p('M8 3.5H6A2.5 2.5 0 0 0 3.5 6v2') + p('M16 3.5h2A2.5 2.5 0 0 1 20.5 6v2') + p('M20.5 16v2a2.5 2.5 0 0 1-2.5 2.5h-2') + p('M3.5 16v2A2.5 2.5 0 0 0 6 20.5h2') },
        Minimize: { line: p('M8 3.5V6A2 2 0 0 1 6 8H3.5') + p('M16 3.5V6a2 2 0 0 0 2 2h2.5') + p('M20.5 16H18a2 2 0 0 0-2 2v2.5') + p('M3.5 16H6a2 2 0 0 1 2 2v2.5') },
        Repeat: { line: p('M17 3l3 3-3 3') + p('M4 11.5V10a4 4 0 0 1 4-4h12') + p('M7 21l-3-3 3-3') + p('M20 12.5V14a4 4 0 0 1-4 4H4') },
        Shuffle: { line: p('M3.5 17h2.8a4 4 0 0 0 3.3-1.7l4.8-6.6A4 4 0 0 1 17.7 7h2.8') + p('M3.5 7h2.8a4 4 0 0 1 3.3 1.7l.4.6') + p('M13.9 14.7l.4.6a4 4 0 0 0 3.3 1.7h2.8') + p('M17.5 4l3 3-3 3') + p('M17.5 14l3 3-3 3') },
        RotateForward: { line: p('M20 12a8 8 0 1 1-2.4-5.7L20 8.7') + p('M20 4v4.7h-4.7') },
        CornerDownRight: { line: p('M4.5 4.5v6a4 4 0 0 0 4 4h11') + p('M15 10l4.5 4.5L15 19') },
        ChevronsUp: { line: p('M7 11.5l5-5 5 5') + p('M7 17.5l5-5 5 5') },
        ChevronsDown: { line: p('M7 6.5l5 5 5-5') + p('M7 12.5l5 5 5-5') },
        ChevronFirst: { line: p('M15.5 7l-5 5 5 5') + p('M7 6v12') },
        ChevronLast: { line: p('M8.5 7l5 5-5 5') + p('M17 6v12') },
        ArrowUpToLine: { line: p('M5 3.5h14') + p('M12 20.5V8') + p('M7 13l5-5 5 5') },
        ArrowDownToLine: { line: p('M5 20.5h14') + p('M12 3.5V16') + p('M7 11l5 5 5-5') },
        CircleArrowUp: { line: ring + p('M12 16.5v-9') + p('M8 11.5l4-4 4 4'), tone: ring },
        CircleArrowDown: { line: ring + p('M12 7.5v9') + p('M8 12.5l4 4 4-4'), tone: ring },
        CircleArrowLeft: { line: ring + p('M16.5 12h-9') + p('M11.5 8l-4 4 4 4'), tone: ring },
        CircleArrowRight: { line: ring + p('M7.5 12h9') + p('M12.5 8l4 4-4 4'), tone: ring },
        CornerDownLeft: { line: p('M19.5 4.5v6a4 4 0 0 1-4 4h-11') + p('M9 10l-4.5 4.5L9 19') },
        CornerUpLeft: { line: p('M19.5 19.5v-6a4 4 0 0 0-4-4h-11') + p('M9 5L4.5 9.5 9 14') },
        CornerUpRight: { line: p('M4.5 19.5v-6a4 4 0 0 1 4-4h11') + p('M15 5l4.5 4.5L15 14') },
        SortAscending: { line: p('M7 19.5v-15') + p('M3.5 8L7 4.5 10.5 8') + p('M13.5 6h3') + p('M13.5 12h5') + p('M13.5 18h7') },
        SortDescending: { line: p('M7 4.5v15') + p('M3.5 16L7 19.5 10.5 16') + p('M13.5 6h7') + p('M13.5 12h5') + p('M13.5 18h3') },
        ChevronsDownUp: { line: p('M8 4.5l4 4 4-4') + p('M8 19.5l4-4 4 4') },
        ChevronsLeftRight: { line: p('M9 8l-4 4 4 4') + p('M15 8l4 4-4 4') },
        ArrowLeftToLine: { line: p('M3.5 5v14') + p('M20.5 12H8') + p('M13 7l-5 5 5 5') },
        ArrowRightToLine: { line: p('M20.5 5v14') + p('M3.5 12H16') + p('M11 7l5 5-5 5') },
        ArrowUpFromLine: { line: p('M5 20.5h14') + p('M12 16V3.5') + p('M7 8.5l5-5 5 5') },
        ArrowDownFromLine: { line: p('M5 3.5h14') + p('M12 8v12.5') + p('M7 15.5l5 5 5-5') },
        CircleArrowUpRight: inRing(p('M9 15l6-6') + p('M10 9h5v5')),
        CircleArrowOutUpRight: { line: arc(11, 13, 8.5, -15, 285) + p('M11 13l10-10') + p('M15.5 3H21v5.5'), tone: c(11, 13, 8.5) },
        CircleChevronUp: inRing(p('M8 13.5l4-4 4 4')),
        CircleChevronDown: inRing(p('M8 10.5l4 4 4-4')),
        CircleChevronLeft: inRing(p('M13.5 8l-4 4 4 4')),
        CircleChevronRight: inRing(p('M10.5 8l4 4-4 4')),
        SquareArrowUpRight: { line: sq + p('M9 15l6-6') + p('M10 9h5v5'), tone: sq },
        MoveHorizontal: { line: p('M3 12h18') + p('M5.5 9.5L3 12l2.5 2.5') + p('M18.5 9.5L21 12l-2.5 2.5') },
        MoveVertical: { line: p('M12 3v18') + p('M9.5 5.5L12 3l2.5 2.5') + p('M9.5 18.5L12 21l2.5-2.5') },
        SortAlphaDown: { line: p('M7 4.5v15') + p('M3.5 16L7 19.5l3.5-3.5') + p('M14 10.5l2.75-7 2.75 7') + p('M15 8h3.5') + p('M14 13.5h5.5l-5.5 7h5.5') },
        SortAlphaUp: { line: p('M7 19.5v-15') + p('M3.5 8L7 4.5 10.5 8') + p('M14 10.5l2.75-7 2.75 7') + p('M15 8h3.5') + p('M14 13.5h5.5l-5.5 7h5.5') },
        Merge: { line: p('M8.5 6L12 2.5 15.5 6') + p('M12 2.5V11a4 4 0 0 1-1.2 2.8L4.5 20.5') + p('M19.5 20.5l-5-5') },
        Split: { line: p('M15.5 3.5h5v5') + p('M8.5 3.5h-5v5') + p('M12 21v-7.3a4 4 0 0 0-1.2-2.8L3.5 3.5') + p('M14.5 9.5l6-6') },
        ArrowLeftFromLine: { line: p('M20.5 5v14') + p('M16 12H3.5') + p('M8.5 7l-5 5 5 5') },
        ArrowRightFromLine: { line: p('M3.5 5v14') + p('M8 12h12.5') + p('M15.5 7l5 5-5 5') },
        ArrowBigUp: { line: p(bigArrow), tone: p(bigArrow) },
        ArrowBigDown: { line: turn(180, p(bigArrow)), tone: turn(180, p(bigArrow)) },
        ArrowBigLeft: { line: turn(-90, p(bigArrow)), tone: turn(-90, p(bigArrow)) },
        ArrowBigRight: { line: turn(90, p(bigArrow)), tone: turn(90, p(bigArrow)) },
        SquareArrowUp: { line: sq + p('M12 16.5v-9') + p('M8 11.5l4-4 4 4'), tone: sq },
        SquareArrowDown: { line: sq + turn(180, p('M12 16.5v-9') + p('M8 11.5l4-4 4 4')), tone: sq },
        SquareArrowLeft: { line: sq + turn(-90, p('M12 16.5v-9') + p('M8 11.5l4-4 4 4')), tone: sq },
        SquareArrowRight: { line: sq + turn(90, p('M12 16.5v-9') + p('M8 11.5l4-4 4 4')), tone: sq },
        SquareChevronUp: { line: sq + p('M8 13.5l4-4 4 4'), tone: sq },
        SquareChevronDown: { line: sq + p('M8 10.5l4 4 4-4'), tone: sq },
        SquareChevronLeft: { line: sq + p('M13.5 8l-4 4 4 4'), tone: sq },
        SquareChevronRight: { line: sq + p('M10.5 8l4 4-4 4'), tone: sq },
        CornerLeftDown: { line: p('M19.5 4.5h-6a4 4 0 0 0-4 4v11') + p('M5 15l4.5 4.5L14 15') },
        CornerRightDown: { line: p('M4.5 4.5h6a4 4 0 0 1 4 4v11') + p('M10 15l4.5 4.5L19 15') },
        CornerLeftUp: { line: p('M19.5 19.5h-6a4 4 0 0 1-4-4v-11') + p('M5 9l4.5-4.5L14 9') },
        CornerRightUp: { line: p('M4.5 19.5h6a4 4 0 0 0 4-4v-11') + p('M10 9l4.5-4.5L19 9') },
        MoveDiagonal: { line: p('M5 19L19 5') + p('M13.5 5H19v5.5') + p('M10.5 19H5v-5.5') },
        SortNumberDown: { line: p('M7 4.5v15') + p('M3.5 16L7 19.5l3.5-3.5') + one(17.5, 3.5) + zero(16.75, 13.5) },
        SortNumberUp: { line: p('M7 19.5v-15') + p('M3.5 8L7 4.5 10.5 8') + one(17.5, 3.5) + zero(16.75, 13.5) },
        FoldVertical: { line: p('M12 21.5v-6') + p('M9 18.5l3-3 3 3') + p('M12 2.5v6') + p('M9 5.5l3 3 3-3') + foldLine },
        UnfoldVertical: { line: p('M12 15.5v6') + p('M9 18.5l3 3 3-3') + p('M12 8.5v-6') + p('M9 5.5l3-3 3 3') + foldLine },
        FoldHorizontal: { line: turn(90, p('M12 21.5v-6') + p('M9 18.5l3-3 3 3') + p('M12 2.5v6') + p('M9 5.5l3 3 3-3') + foldLine) },
        UnfoldHorizontal: { line: turn(90, p('M12 15.5v6') + p('M9 18.5l3 3 3-3') + p('M12 8.5v-6') + p('M9 5.5l3-3 3 3') + foldLine) },
    },
    'Charts and data': {
        TrendingUp: { line: p('M3.5 17l6-6 4 4 7-7.5') + p('M15 7.5h5.5V13') },
        TrendingDown: { line: p('M3.5 7l6 6 4-4 7 7.5') + p('M15 16.5h5.5V11') },
        Activity: { line: p('M2.5 12h3.1a1 1 0 0 0 .9-.7l2.1-6.4a.5.5 0 0 1 1 0l4.8 14.2a.5.5 0 0 0 1 0l2.1-6.4a1 1 0 0 1 .9-.7h3.1') },
        Gauge: { line: p('M5.64 19.36a9 9 0 1 1 12.72 0') + p('M12 13l4-4'), tone: p('M5.64 19.36a9 9 0 1 1 12.72 0z') },
        ChartBar: { line: p('M4 4v14.5A1.5 1.5 0 0 0 5.5 20H20') + p('M8.5 16v-5') + p('M13 16V7') + p('M17.5 16v-3') },
        Table: { line: sq + p('M3.5 9h17') + p('M3.5 14.75h17') + p('M9.5 3.5v17'), tone: p('M3.5 9V7.5a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4V9z') },
        Kanban: { line: sq + p('M8 7.5v6') + p('M12 7.5v9') + p('M16 7.5v3'), tone: sq },
        ChartLine: { line: p('M4 4v14.5A1.5 1.5 0 0 0 5.5 20H20') + p('M7.5 15l3.5-4 3 2.5 5-6') },
        ChartPie: { line: p('M19.5 13A8.5 8.5 0 1 1 11 4.5V13z') + p('M13 2.5a8.5 8.5 0 0 1 8.5 8.5H13z'), tone: p('M13 2.5a8.5 8.5 0 0 1 8.5 8.5H13z') },
        Target: { line: ring + c(12, 12, 5.5) + c(12, 12, 1.5), tone: c(12, 12, 5.5) },
        ChartBarHorizontal: { line: axes + p('M8 8h5') + p('M8 12h9') + p('M8 16h3') },
        ChartArea: { line: axes + p('M7.5 16.5v-3.8l3.5-3.7 3 2.5 5-5.5v10.5z'), tone: p('M7.5 16.5v-3.8l3.5-3.7 3 2.5 5-5.5v10.5z') },
        ChartDonut: { line: ring + c(12, 12, 4.5) + p('M12 2.5v5') + p('M16 14.25l4.25 2.5'), tone: p('M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z') },
        ChartBarStacked: { line: axes + rect(7.5, 9, 3.5, 8, 1) + p('M7.5 13H11') + rect(14, 5, 3.5, 12, 1) + p('M14 11h3.5'), tone: rect(7.5, 13, 3.5, 4, 1) + rect(14, 11, 3.5, 6, 1) },
        ChartScatter: { line: axes + dot(8.5, 15) + dot(11.5, 11) + dot(15, 13.5) + dot(17, 8) + dot(12.5, 6.5) },
        ChartCandlestick: { line: rect(4, 8, 3.5, 7, 1) + p('M5.75 4.5V8') + p('M5.75 15v4') + rect(10.25, 6, 3.5, 6, 1) + p('M12 3v3') + p('M12 12v5') + rect(16.5, 10, 3.5, 7, 1) + p('M18.25 7v3') + p('M18.25 17v3.5'), tone: rect(4, 8, 3.5, 7, 1) + rect(10.25, 6, 3.5, 6, 1) + rect(16.5, 10, 3.5, 7, 1) },
        ChartGantt: { line: axes + rect(7.5, 6, 6, 2.5, 1.25) + rect(10.5, 10, 7, 2.5, 1.25) + rect(13, 14, 6, 2.5, 1.25), tone: rect(7.5, 6, 6, 2.5, 1.25) + rect(10.5, 10, 7, 2.5, 1.25) + rect(13, 14, 6, 2.5, 1.25) },
        Presentation: { line: p('M3.5 3.5h17v10a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z') + p('M2.5 3.5h19') + p('M12 15.5v2') + p('M8 21.5l4-4 4 4') + p('M7.5 11.5l3-3 2.5 2 3.5-3.5'), tone: p('M3.5 3.5h17v10a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z') },
        Grid3: { line: sq + p('M9.17 3.5v17') + p('M14.83 3.5v17') + p('M3.5 9.17h17') + p('M3.5 14.83h17'), tone: sq },
        ChartBarIncreasing: { line: axes + p('M8.5 16v-3') + p('M13 16v-6') + p('M17.5 16V6') },
        ChartSpline: { line: axes + p('M7 16c2-6 4-7 6-3s4 2 6-6') },
        ChartRadar: { line: p(pentagonPath) + p(path([7, 6, 4.5, 3, 5.5].map((r, i) => polar(r, -90 + i * 72, 12, 12.6).split(' ').map(Number)))), tone: p(path([7, 6, 4.5, 3, 5.5].map((r, i) => polar(r, -90 + i * 72, 12, 12.6).split(' ').map(Number)))) },
        ChartBarDecreasing: { line: axes + p('M8.5 16V6') + p('M13 16v-6') + p('M17.5 16v-3') },
        ChartMixed: { line: axes + p('M8.5 16v-3') + p('M13 16v-5') + p('M17.5 16v-7') + p('M7.5 9.5L12 6l3.5 2.5L20 4.5') },
        Treemap: { line: sq + p('M11 3.5v17') + p('M11 13h9.5') + p('M15.5 13v7.5') + p('M3.5 11H11'), tone: p('M11 3.5H7.5a4 4 0 0 0-4 4V11H11z') },
    },
    Communication: {
        Inbox: { line: p('M3.5 13.5l2.6-7.1A2.2 2.2 0 0 1 8.2 5h7.6a2.2 2.2 0 0 1 2.1 1.4l2.6 7.1V17a2.5 2.5 0 0 1-2.5 2.5h-12A2.5 2.5 0 0 1 3.5 17z') + p('M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5'), tone: p('M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5V17a2.5 2.5 0 0 1-2.5 2.5h-12A2.5 2.5 0 0 1 3.5 17z') },
        Mail: { line: rect(3, 5, 18, 14, 3.5) + p('M3.5 7.5l7.4 5.1a2 2 0 0 0 2.2 0l7.4-5.1'), tone: rect(3, 5, 18, 14, 3.5) },
        MailOpen: { line: p('M3 10a2.5 2.5 0 0 1 1.1-2.1l6.5-4.3a2.5 2.5 0 0 1 2.8 0l6.5 4.3A2.5 2.5 0 0 1 21 10v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18z') + p('M3.5 10l7.4 5.1a2 2 0 0 0 2.2 0l7.4-5.1'), tone: p('M3 10a2.5 2.5 0 0 1 1.1-2.1l6.5-4.3a2.5 2.5 0 0 1 2.8 0l6.5 4.3A2.5 2.5 0 0 1 21 10v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18z') },
        Phone: { line: p('M8.4 3.5H6A2 2 0 0 0 4 5.6C4.5 13.7 10.3 19.5 18.4 20a2 2 0 0 0 2.1-2v-2.4a1.5 1.5 0 0 0-1.1-1.4l-2.8-.8a1.5 1.5 0 0 0-1.5.4l-1.4 1.4a12 12 0 0 1-5-5l1.4-1.4a1.5 1.5 0 0 0 .4-1.5l-.8-2.8A1.5 1.5 0 0 0 8.4 3.5z'), tone: p('M8.4 3.5H6A2 2 0 0 0 4 5.6C4.5 13.7 10.3 19.5 18.4 20a2 2 0 0 0 2.1-2v-2.4a1.5 1.5 0 0 0-1.1-1.4l-2.8-.8a1.5 1.5 0 0 0-1.5.4l-1.4 1.4a12 12 0 0 1-5-5l1.4-1.4a1.5 1.5 0 0 0 .4-1.5l-.8-2.8A1.5 1.5 0 0 0 8.4 3.5z') },
        Bell: { line: p(bellBody) + p('M10 21.5h4'), tone: p(bellBody) },
        BellRing: { line: p(bellBody) + p('M10 21.5h4') + p('M2.8 8a9 9 0 0 1 2.4-4.4') + p('M21.2 8a9 9 0 0 0-2.4-4.4'), tone: p(bellBody) },
        BellOff: { line: p('M8.6 4.5A6 6 0 0 1 18 10.5v4') + p('M6 10.5v5l-1.6 2.3a.5.5 0 0 0 .4.7H18') + p('M10 21.5h4') + p('M3.5 3.5l17 17') },
        MessageSquare: { line: p(bubbleSquare), tone: p(bubbleSquare) },
        Messages: { line: p('M14 3.5H5.5a2 2 0 0 0-2 2v10l3-2.5H14a2 2 0 0 0 2-2V5.5a2 2 0 0 0-2-2z') + p('M16 8h2.5a2 2 0 0 1 2 2v10.5l-3-2.5H10a2 2 0 0 1-2-2v-3'), tone: p('M14 3.5H5.5a2 2 0 0 0-2 2v10l3-2.5H14a2 2 0 0 0 2-2V5.5a2 2 0 0 0-2-2z') },
        PhoneOff: { line: p('M10.6 13.4a12 12 0 0 1-2-2.7l1.4-1.4a1.5 1.5 0 0 0 .4-1.5l-.8-2.8A1.5 1.5 0 0 0 8.4 3.5H6A2 2 0 0 0 4 5.6a16 16 0 0 0 3.2 8.7') + p('M9.6 16.8a16 16 0 0 0 8.8 3.2 2 2 0 0 0 2.1-2v-2.4a1.5 1.5 0 0 0-1.1-1.4l-2.8-.8a1.5 1.5 0 0 0-1.5.4l-1.4 1.4') + p('M20.5 3.5l-17 17') },
        Megaphone: { line: p('M3.5 10.5v3A1.5 1.5 0 0 0 5 15h2.5l7.6 4.4a1 1 0 0 0 1.4-.9V5.5a1 1 0 0 0-1.4-.9L7.5 9H5a1.5 1.5 0 0 0-1.5 1.5z') + p('M7.5 9v6') + p('M19.5 9.5a3.5 3.5 0 0 1 0 5') + p('M6.5 15v3.5a1.5 1.5 0 0 0 3 0v-2.3'), tone: p('M3.5 10.5v3A1.5 1.5 0 0 0 5 15h2.5l7.6 4.4a1 1 0 0 0 1.4-.9V5.5a1 1 0 0 0-1.4-.9L7.5 9H5a1.5 1.5 0 0 0-1.5 1.5z') },
        Reply: { line: p('M9.5 15L4 9.5 9.5 4') + p('M4 9.5h9a7 7 0 0 1 7 7V20') },
        Forward: { line: mirrorX(p('M9.5 15L4 9.5 9.5 4') + p('M4 9.5h9a7 7 0 0 1 7 7V20')) },
        PhoneCall: { line: p('M8.4 3.5H6A2 2 0 0 0 4 5.6C4.5 13.7 10.3 19.5 18.4 20a2 2 0 0 0 2.1-2v-2.4a1.5 1.5 0 0 0-1.1-1.4l-2.8-.8a1.5 1.5 0 0 0-1.5.4l-1.4 1.4a12 12 0 0 1-5-5l1.4-1.4a1.5 1.5 0 0 0 .4-1.5l-.8-2.8A1.5 1.5 0 0 0 8.4 3.5z') + p('M14.5 3.5a6.5 6.5 0 0 1 6 6') + p('M14.5 7a3 3 0 0 1 2.5 2.5'), tone: p('M8.4 3.5H6A2 2 0 0 0 4 5.6C4.5 13.7 10.3 19.5 18.4 20a2 2 0 0 0 2.1-2v-2.4a1.5 1.5 0 0 0-1.1-1.4l-2.8-.8a1.5 1.5 0 0 0-1.5.4l-1.4 1.4a12 12 0 0 1-5-5l1.4-1.4a1.5 1.5 0 0 0 .4-1.5l-.8-2.8A1.5 1.5 0 0 0 8.4 3.5z') },
        BellDot: { line: p(bellBody) + p('M10 21.5h4') + c(19.5, 4.5, 2), tone: p(bellBody) + c(19.5, 4.5, 2) },
        MessageSquareMore: { line: p(bubbleSquare) + dot(8, 11) + dot(12, 11) + dot(16, 11), tone: p(bubbleSquare) },
        ReplyAll: { line: p('M8 15L2.5 9.5 8 4') + p('M12.5 15L7 9.5 12.5 4') + p('M7 9.5h6.5a7 7 0 0 1 7 7V20') },
        MailPlus: { line: mailCut + p('M18 15v6') + p('M15 18h6'), tone: mailTone },
        MailCheck: { line: mailCut + p('M15 18l2 2 4-4.5'), tone: mailTone },
        PhoneIncoming: phone(p('M20.5 3.5l-6 6') + p('M14.5 4.5v5h5')),
        PhoneOutgoing: phone(p('M14.5 9.5l6-6') + p('M15.5 3.5h5v5')),
        PhoneMissed: phone(p('M15 4l5 5') + p('M20 4l-5 5')),
        Voicemail: { line: c(6.5, 12, 3.5) + c(17.5, 12, 3.5) + p('M6.5 15.5h11'), tone: c(6.5, 12, 3.5) + c(17.5, 12, 3.5) },
        Rss: { line: c(5.5, 18.5, 1.25) + p('M4.5 11.5a8 8 0 0 1 8 8') + p('M4.5 4.5a15 15 0 0 1 15 15') },
        Mailbox: { line: p('M21.5 16.5a2.5 2.5 0 0 1-2.5 2.5H5a2.5 2.5 0 0 1-2.5-2.5V10A4.5 4.5 0 0 1 7 5.5h10a4.5 4.5 0 0 1 4.5 4.5z') + p('M7 5.5a4.5 4.5 0 0 1 4.5 4.5v6.5A2.5 2.5 0 0 1 9 19') + p('M15 9.5h3V12') + p('M6 10h2'), tone: p('M21.5 16.5a2.5 2.5 0 0 1-2.5 2.5H5a2.5 2.5 0 0 1-2.5-2.5V10A4.5 4.5 0 0 1 7 5.5h10a4.5 4.5 0 0 1 4.5 4.5z') },
        ScreenShare: { line: rect(2.5, 3.5, 19, 13, 3) + p('M8 20.5h8') + p('M12 16.5v4') + p('M12 13V7.5') + p('M9.5 10L12 7.5l2.5 2.5'), tone: rect(2.5, 3.5, 19, 13, 3) },
        Mails: { line: rect(6.5, 8.5, 15, 11, 3) + p('M7 10.75l5.9 4.05a2 2 0 0 0 2.2 0l5.9-4.05') + p('M3 15.5V7a2.5 2.5 0 0 1 2.5-2.5H17'), tone: rect(6.5, 8.5, 15, 11, 3) },
        MailX: { line: mailCut + p('M15.5 15.5l5 5') + p('M20.5 15.5l-5 5'), tone: mailTone },
        MailSearch: { line: mailCut + c(17, 17, 2.5) + p('M18.8 18.8l2.2 2.2'), tone: mailTone },
        MailWarning: { line: mailCut + p('M18 14.5V18') + dot(18, 20.75), tone: mailTone },
        PhoneForwarded: phone(p('M14.5 6h6') + p('M18 3.5L20.5 6 18 8.5')),
        MessageSquareX: { line: p(bubbleSquare) + p('M9.5 8.5l5 5') + p('M14.5 8.5l-5 5'), tone: p(bubbleSquare) },
        MessageSquareOff: { line: p('M7 3.5h11A2.5 2.5 0 0 1 20.5 6v10a2.5 2.5 0 0 1-.6 1.6') + p('M16.5 18.5H7.6a1.5 1.5 0 0 0-1 .4l-2.3 2.1a.5.5 0 0 1-.8-.4V7') + p('M3 3l18 18') },
        MessageSquareReply: { line: p(bubbleSquare) + p('M10.5 7.5L8 10l2.5 2.5') + p('M8 10h5a3 3 0 0 1 3 3v.5'), tone: p(bubbleSquare) },
        MessageHeart: { line: p(bubble) + p(heartSmall(12, 12)), tone: p(bubble) },
        MessageSquareWarning: { line: p(bubbleSquare) + p('M12 7v4.5') + dot(12, 14.5), tone: p(bubbleSquare) },
        BellPlus: { line: bellCut + p('M18.5 2.5v6') + p('M15.5 5.5h6'), tone: p(bellBody) },
        Speech: { line: p('M4.5 21.5v-4A7 7 0 0 1 2.5 10 6.5 6.5 0 0 1 9 3.5a6.5 6.5 0 0 1 6 4l1.3 3.4a.5.5 0 0 1-.5.6h-1.3v2.5a2 2 0 0 1-2 2h-2v5.5') + p('M18 9a4 4 0 0 1 0 4') + p('M20.25 6.75a9 9 0 0 1 0 8.5'), tone: p('M4.5 21.5v-4A7 7 0 0 1 2.5 10 6.5 6.5 0 0 1 9 3.5a6.5 6.5 0 0 1 6 4l1.3 3.4a.5.5 0 0 1-.5.6h-1.3v2.5a2 2 0 0 1-2 2h-2v5.5z') },
        ScreenShareOff: { line: monitorBox + monitorStand + p('M9.5 7.5l5 5') + p('M14.5 7.5l-5 5'), tone: monitorBox },
    },
    'Development and cloud': {
        Code: { line: p('M8.5 7l-5 5 5 5') + p('M15.5 7l5 5-5 5') + p('M13.5 4.5l-3 15') },
        Terminal: { line: sq + p('M7.5 9l3 3-3 3') + p('M12.5 15h4'), tone: sq },
        Cloud: { line: p(cloud), tone: p(cloud) },
        CloudOff: { line: p('M10.3 5.3a6 6 0 0 1 7.5 6.2 3.8 3.8 0 0 1 2.6 6') + p('M17 19H7a4.5 4.5 0 0 1-.9-8.9 6 6 0 0 1 .9-2.6') + p('M3.5 3.5l17 17') },
        CloudUpload: { line: p(cloudOpen) + p('M12 21.5v-8') + p('M9 16.5l3-3 3 3'), tone: p(cloud) },
        CloudDownload: { line: p(cloudOpen) + p('M12 13.5v8') + p('M9 18.5l3 3 3-3'), tone: p(cloud) },
        Server: { line: rect(3, 3.5, 18, 7, 2.5) + rect(3, 13.5, 18, 7, 2.5) + dot(7, 7) + dot(10, 7) + dot(7, 17) + dot(10, 17), tone: rect(3, 3.5, 18, 7, 2.5) + rect(3, 13.5, 18, 7, 2.5) },
        Database: { line: '<ellipse cx="12" cy="6" rx="8" ry="3"/>' + p('M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6') + p('M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'), tone: p('M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3v12c0 1.7-3.6 3-8 3s-8-1.3-8-3z') },
        Command: { line: p('M15 6.5v11a2.5 2.5 0 1 0 2.5-2.5h-11A2.5 2.5 0 1 0 9 17.5v-11A2.5 2.5 0 1 0 6.5 9h11A2.5 2.5 0 1 0 15 6.5') },
        Bug: { line: rect(7.5, 8.5, 9, 12.5, 4.5) + p('M9.5 8.5V7a2.5 2.5 0 0 1 5 0v1.5') + p('M12 12.5V21') + p('M3.5 13h4') + p('M16.5 13h4') + p('M4 19l3.7-1.8') + p('M20 19l-3.7-1.8') + p('M4.5 7.5l3.2 2.2') + p('M19.5 7.5l-3.2 2.2'), tone: rect(7.5, 8.5, 9, 12.5, 4.5) },
        GitBranch: { line: p('M6.5 3.5v11.25') + c(6.5, 17.5, 2.75) + c(17.5, 6.5, 2.75) + p('M17.5 9.25a8.25 8.25 0 0 1-8.25 8.25'), tone: c(6.5, 17.5, 2.75) + c(17.5, 6.5, 2.75) },
        Puzzle: { line: p('M4 7.5A1.5 1.5 0 0 1 5.5 6H9a2 2 0 1 1 4 0h3.5A1.5 1.5 0 0 1 18 7.5V11a2 2 0 1 1 0 4v3.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5z'), tone: p('M4 7.5A1.5 1.5 0 0 1 5.5 6H9a2 2 0 1 1 4 0h3.5A1.5 1.5 0 0 1 18 7.5V11a2 2 0 1 1 0 4v3.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5z') },
        GitCommit: { line: c(12, 12, 3.5) + p('M2.5 12h6') + p('M15.5 12h6'), tone: c(12, 12, 3.5) },
        GitMerge: { line: c(6.5, 6.5, 2.75) + c(17.5, 17.5, 2.75) + p('M6.5 9.25V20.5') + p('M6.5 9.25a8.25 8.25 0 0 0 8.25 8.25'), tone: c(6.5, 6.5, 2.75) + c(17.5, 17.5, 2.75) },
        GitPullRequest: { line: c(6.5, 6.5, 2.75) + c(6.5, 17.5, 2.75) + c(17.5, 17.5, 2.75) + p('M6.5 9.25v5.5') + p('M17.5 14.75V9a3 3 0 0 0-3-3H11') + p('M13.5 3.5L11 6l2.5 2.5'), tone: c(6.5, 6.5, 2.75) + c(6.5, 17.5, 2.75) + c(17.5, 17.5, 2.75) },
        GitFork: { line: c(6.5, 5.5, 2.5) + c(17.5, 5.5, 2.5) + c(12, 18.5, 2.5) + p('M6.5 8v1.5A2.5 2.5 0 0 0 9 12h6a2.5 2.5 0 0 0 2.5-2.5V8') + p('M12 12v4'), tone: c(6.5, 5.5, 2.5) + c(17.5, 5.5, 2.5) + c(12, 18.5, 2.5) },
        Component: { line: p('M12 2.5l3 3-3 3-3-3z') + p('M18.5 9l3 3-3 3-3-3z') + p('M12 15.5l3 3-3 3-3-3z') + p('M5.5 9l3 3-3 3-3-3z'), tone: p('M12 2.5l3 3-3 3-3-3z') + p('M18.5 9l3 3-3 3-3-3z') + p('M12 15.5l3 3-3 3-3-3z') + p('M5.5 9l3 3-3 3-3-3z') },
        GitCompare: { line: c(6.5, 6.5, 2.75) + c(17.5, 17.5, 2.75) + p('M13 6.5h2.5a2 2 0 0 1 2 2v6.25') + p('M15 4.5l-2 2 2 2') + p('M11 17.5H8.5a2 2 0 0 1-2-2V9.25') + p('M9 15.5l2 2-2 2'), tone: c(6.5, 6.5, 2.75) + c(17.5, 17.5, 2.75) },
        Webhook: { line: c(12, 6.5, 2.75) + c(6, 17, 2.75) + c(18, 17, 2.75) + p('M10.6 8.9L6 17') + p('M8.75 17H18') + p('M16.6 14.6L12 6.5'), tone: c(12, 6.5, 2.75) + c(6, 17, 2.75) + c(18, 17, 2.75) },
        Container: { line: rect(2.5, 6, 19, 12, 2) + p('M6.5 9v6') + p('M10 9v6') + p('M14 9v6') + p('M17.5 9v6'), tone: rect(2.5, 6, 19, 12, 2) },
        Blocks: { line: rect(14, 3.5, 6.5, 6.5, 1.5) + p('M10 20.5V9a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 9v10A1.5 1.5 0 0 0 5 20.5h10a1.5 1.5 0 0 0 1.5-1.5v-3.5A1.5 1.5 0 0 0 15 14H3.5'), tone: p('M10 14V9a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 9v10A1.5 1.5 0 0 0 5 20.5h10a1.5 1.5 0 0 0 1.5-1.5v-3.5A1.5 1.5 0 0 0 15 14z') },
        Sitemap: { line: rect(9, 3, 6, 5, 1.5) + rect(2.5, 16, 6, 5, 1.5) + rect(9, 16, 6, 5, 1.5) + rect(15.5, 16, 6, 5, 1.5) + p('M12 8v8') + p('M5.5 16v-2.5a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1V16'), tone: rect(9, 3, 6, 5, 1.5) },
        CloudCheck: { line: p(cloud) + p('M9.5 14.5l1.75 1.75 3.5-3.75'), tone: p(cloud) },
        ServerCog: { line: rect(3, 3.5, 18, 7, 2.5) + dot(7, 7) + dot(10, 7) + p('M12 20.5H5.5A2.5 2.5 0 0 1 3 18v-2a2.5 2.5 0 0 1 2.5-2.5h7') + dot(7, 17) + cog(17.5, 17.5), tone: rect(3, 3.5, 18, 7, 2.5) },
        DatabaseBackup: { line: '<ellipse cx="11" cy="6" rx="7.5" ry="3"/>' + p('M3.5 6v12c0 1.6 3.2 2.9 7.5 3') + p('M18.5 6v4.5') + p('M3.5 12c0 1.6 3.2 2.9 7.5 3') + arc(17, 16.5, 3.5, -150, 180) + head(13.97, 14.75, -0.5, 0.866, 2.2) },
        GitPullRequestClosed: { line: prCircles + p('M15.5 3.5l4 4') + p('M19.5 3.5l-4 4') + p('M17.5 10.5v4.25'), tone: c(6.5, 6.5, 2.75) + c(6.5, 17.5, 2.75) + c(17.5, 17.5, 2.75) },
        GitPullRequestDraft: { line: prCircles + dot(17.5, 6) + dot(17.5, 10.5), tone: c(6.5, 6.5, 2.75) + c(6.5, 17.5, 2.75) + c(17.5, 17.5, 2.75) },
        GitGraph: { line: c(6, 6, 2.5) + p('M6 8.5v7') + c(6, 18, 2.5) + p('M12 2.5v19') + c(18, 6, 2.5) + p('M15.5 15.5A8 8 0 0 0 18 8.5'), tone: c(6, 6, 2.5) + c(6, 18, 2.5) + c(18, 6, 2.5) },
        GitBranchPlus: { line: p('M6.5 3.5v11.25') + c(6.5, 17.5, 2.75) + p('M17.5 3.5v5.75a8.25 8.25 0 0 1-8.25 8.25') + p('M14.5 6.5h6'), tone: c(6.5, 17.5, 2.75) },
        Variable: { line: p('M7.5 20.5S4 17.5 4 12s3.5-8.5 3.5-8.5') + p('M16.5 3.5S20 6.5 20 12s-3.5 8.5-3.5 8.5') + p('M9.5 9.5l5 5') + p('M14.5 9.5l-5 5') },
        Function: { line: sq + p('M14.5 7h-1a2 2 0 0 0-2 1.8l-1 6.4a2 2 0 0 1-2 1.8h-1') + p('M9 11h5'), tone: sq },
        Regex: { line: p('M16 3v9') + p('M12.1 5.25l7.8 4.5') + p('M12.1 9.75l7.8-4.5') + rect(3.5, 15, 6, 6, 1.5), tone: rect(3.5, 15, 6, 6, 1.5) },
        Binary: { line: one(7.5, 3.5) + zero(16.25, 3.5) + zero(7.25, 13.5) + one(16.25, 13.5) },
        BugOff: { line: p('M10.84 8.65A4.5 4.5 0 0 1 16.5 13v2') + p('M16.23 18.04A4.5 4.5 0 0 1 7.5 16.5V13a4.5 4.5 0 0 1 .81-2.58') + p('M9.5 7a2.5 2.5 0 0 1 5 0v1.5') + p('M12 13.75V21') + p('M3.5 13h4') + p('M4 19l3.7-1.8') + p('M4.5 7.5l3.2 2.2') + p('M16.5 13h4') + p('M19.5 7.5l-3.2 2.2') + p('M3 3l18 18') },
        BugPlay: { line: p('M11.5 20.97A4.5 4.5 0 0 1 7.5 16.5V13a4.5 4.5 0 0 1 8.88-1.01') + p('M9.5 8.5V7a2.5 2.5 0 0 1 5 0v1.5') + p('M12 12.5v4') + p('M3.5 13h4') + p('M4 19l3.7-1.8') + p('M4.5 7.5l3.2 2.2') + p('M19.5 7.5l-3.2 2.2') + p('M15 14.6v5.3a.8.8 0 0 0 1.2.7l4.1-2.65a.8.8 0 0 0 0-1.35l-4.1-2.65a.8.8 0 0 0-1.2.65z'), tone: p('M15 14.6v5.3a.8.8 0 0 0 1.2.7l4.1-2.65a.8.8 0 0 0 0-1.35l-4.1-2.65a.8.8 0 0 0-1.2.65z') },
        Parentheses: { line: p('M8 20.5S4.5 17.5 4.5 12 8 3.5 8 3.5') + p('M16 3.5s3.5 3 3.5 8.5-3.5 8.5-3.5 8.5') },
        Milestone: { line: p('M12 14v7.5') + p('M12 2.5V6') + p('M4.5 6h12.3a2 2 0 0 1 1.3.5l2.9 2.5a1.3 1.3 0 0 1 0 2l-2.9 2.5a2 2 0 0 1-1.3.5H4.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z'), tone: p('M4.5 6h12.3a2 2 0 0 1 1.3.5l2.9 2.5a1.3 1.3 0 0 1 0 2l-2.9 2.5a2 2 0 0 1-1.3.5H4.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z') },
        Inspect: { line: p('M20.5 11V7.5a4 4 0 0 0-4-4h-9a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4H11') + p('M13 13l2.6 7.8.9-3.2 3.2-.9z') + p('M17 17l3.5 3.5'), tone: p('M20.5 11V7.5a4 4 0 0 0-4-4h-9a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4H11V11z') },
        DatabaseSearch: { line: dbCut + p('M18.5 6v4') + c(16.5, 16.5, 3) + p('M18.6 18.6l2.4 2.4'), tone: c(16.5, 16.5, 3) },
        Unplug: { line: p('M18.5 5.5l3-3') + p('M2.5 21.5l3-3') + p('M6.6 19.9a2.3 2.3 0 0 0 3.2 0l2.2-2.2-5.7-5.7-2.2 2.2a2.3 2.3 0 0 0 0 3.2z') + p('M7.5 13.5L10 11') + p('M10.5 16.5L13 14') + p('M12.3 6.6l5.7 5.7 2.2-2.2a2.3 2.3 0 0 0 0-3.2l-2.4-2.4a2.3 2.3 0 0 0-3.2 0z'), tone: p('M6.6 19.9a2.3 2.3 0 0 0 3.2 0l2.2-2.2-5.7-5.7-2.2 2.2a2.3 2.3 0 0 0 0 3.2z') + p('M12.3 6.6l5.7 5.7 2.2-2.2a2.3 2.3 0 0 0 0-3.2l-2.4-2.4a2.3 2.3 0 0 0-3.2 0z') },
        ServerOff: { line: p('M6.5 3.5h12A2.5 2.5 0 0 1 21 6v2a2.5 2.5 0 0 1-2.5 2.5H12') + p('M9 10.5H5.5A2.5 2.5 0 0 1 3 8V6') + p('M12 13.5H5.5A2.5 2.5 0 0 0 3 16v2a2.5 2.5 0 0 0 2.5 2.5h13') + p('M15 13.5h3.5A2.5 2.5 0 0 1 21 16v2') + dot(10, 7) + dot(7, 17) + dot(10, 17) + p('M3 3l18 18') },
        ServerCrash: { line: rect(3, 3.5, 18, 7, 2.5) + dot(7, 7) + dot(10, 7) + p('M7 13.5H5.5A2.5 2.5 0 0 0 3 16v2a2.5 2.5 0 0 0 2.5 2.5h13A2.5 2.5 0 0 0 21 18v-2a2.5 2.5 0 0 0-2.5-2.5H17') + p('M13 11l-3 4h4l-3 4') + dot(6.5, 17), tone: rect(3, 3.5, 18, 7, 2.5) },
        DatabaseZap: { line: dbCut + p('M18.5 6v4.5') + p('M18 12.5l-3 4.5h4.5l-3 4.5'), tone: p('M3.5 6c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3v4.5L14 18l1 3c-.6.1-.9 0-4 0-4.3-.1-7.5-1.4-7.5-3z') },
        CloudCog: { line: p(cloud) + cog(12, 14.5), tone: p(cloud) },
    },
    'Devices and hardware': {
        Printer: { line: p('M6.5 17.5h-1A2.5 2.5 0 0 1 3 15v-4.5A2.5 2.5 0 0 1 5.5 8h13a2.5 2.5 0 0 1 2.5 2.5V15a2.5 2.5 0 0 1-2.5 2.5h-1') + p('M6.5 8V4.5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1V8') + rect(6.5, 14, 11, 6.5, 1.5), tone: p('M5.5 8h13a2.5 2.5 0 0 1 2.5 2.5V15a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 15v-4.5A2.5 2.5 0 0 1 5.5 8z') },
        Cpu: { line: rect(6, 6, 12, 12, 2.5) + rect(9.5, 9.5, 5, 5, 1) + chipPins, tone: rect(6, 6, 12, 12, 2.5) },
        HardDrive: { line: p('M3 13.5l2.3-7.2a2.5 2.5 0 0 1 2.4-1.8h8.6a2.5 2.5 0 0 1 2.4 1.8l2.3 7.2') + rect(2.5, 13, 19, 7, 2.5) + dot(6.5, 16.5) + dot(9.5, 16.5), tone: rect(2.5, 13, 19, 7, 2.5) },
        Smartphone: { line: rect(6, 2.5, 12, 19, 3) + p('M11 18h2'), tone: rect(6, 2.5, 12, 19, 3) },
        Tablet: { line: rect(4, 2.5, 16, 19, 3) + p('M11 18h2'), tone: rect(4, 2.5, 16, 19, 3) },
        Laptop: { line: p('M4.5 15.5v-9A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v9') + p('M2.5 18.5l1.6-2.4a1.5 1.5 0 0 1 1.2-.6h13.4a1.5 1.5 0 0 1 1.2.6l1.6 2.4a1 1 0 0 1-.8 1.5H3.3a1 1 0 0 1-.8-1.5z'), tone: rect(4.5, 4, 15, 11.5, 2.5) },
        Keyboard: { line: rect(2.5, 5.5, 19, 13, 3) + dot(6.5, 9.5) + dot(10.17, 9.5) + dot(13.83, 9.5) + dot(17.5, 9.5) + dot(6.5, 12.5) + dot(10.17, 12.5) + dot(13.83, 12.5) + dot(17.5, 12.5) + p('M8 15.5h8'), tone: rect(2.5, 5.5, 19, 13, 3) },
        Plug: { line: p('M12 17.5v4') + p('M9 3v4.5') + p('M15 3v4.5') + p('M6.5 7.5h11V12a5.5 5.5 0 0 1-11 0z'), tone: p('M6.5 7.5h11V12a5.5 5.5 0 0 1-11 0z') },
        Monitor: { line: rect(2.5, 3.5, 19, 13, 3) + p('M8 20.5h8') + p('M12 16.5v4'), tone: rect(2.5, 3.5, 19, 13, 3) },
        Tv: { line: rect(2.5, 6, 19, 13, 3) + p('M8 2.5l4 3.5 4-3.5'), tone: rect(2.5, 6, 19, 13, 3) },
        Mouse: { line: rect(6, 2.5, 12, 19, 6) + p('M12 6.5v3'), tone: rect(6, 2.5, 12, 19, 6) },
        Bluetooth: { line: p('M7 7.5l10 9-5 4.5v-18l5 4.5-10 9') },
        Watch: { line: rect(6, 6, 12, 12, 3.5) + p('M8.5 6l.6-2.6a1.2 1.2 0 0 1 1.2-.9h3.4a1.2 1.2 0 0 1 1.2.9L15.5 6') + p('M8.5 18l.6 2.6a1.2 1.2 0 0 0 1.2.9h3.4a1.2 1.2 0 0 0 1.2-.9l.6-2.6') + p('M12 9.5V12l1.5 1'), tone: rect(6, 6, 12, 12, 3.5) },
        Devices: { line: p('M4 15V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1.5') + p('M2.5 18h9.5') + rect(14.5, 9.5, 7, 11.5, 2) + p('M17.5 18h1'), tone: rect(14.5, 9.5, 7, 11.5, 2) },
        Router: { line: rect(2.5, 13, 19, 7.5, 2.5) + dot(6.5, 16.75) + dot(10, 16.75) + p('M17.5 13V9') + arc(17.5, 9, 2.5, 225, 315) + arc(17.5, 9, 5, 225, 315), tone: rect(2.5, 13, 19, 7.5, 2.5) },
        Webcam: { line: c(12, 10, 7.5) + c(12, 10, 3) + p('M12 17.5v3') + p('M7.5 21h9'), tone: c(12, 10, 7.5) },
        Speaker: { line: rect(5, 2.5, 14, 19, 3) + c(12, 14.5, 3.5) + dot(12, 7), tone: rect(5, 2.5, 14, 19, 3) },
        Headset: { line: p('M3.5 11.5H6a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 6 17.5H5A1.5 1.5 0 0 1 3.5 16v-4.5a8.5 8.5 0 0 1 17 0V16a1.5 1.5 0 0 1-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5v-3a1.5 1.5 0 0 1 1.5-1.5h2.5') + p('M20.5 16v1.5a4 4 0 0 1-4 4H12'), tone: p('M3.5 11.5H6a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 6 17.5H5A1.5 1.5 0 0 1 3.5 16z') + p('M20.5 11.5H18a1.5 1.5 0 0 0-1.5 1.5v3a1.5 1.5 0 0 0 1.5 1.5h1a1.5 1.5 0 0 0 1.5-1.5z') },
        Usb: { line: c(12, 19.5, 1.75) + p('M12 17.75V5') + p('M9.75 6.5L12 3l2.25 3.5z') + p('M12 15.5l-4-2.25V10') + c(8, 8.75, 1.25) + p('M12 13l4-2V8.5') + rect(14.75, 6, 2.5, 2.5, 0.5) },
        SimCard: { line: p('M14.5 2.5h-7A2.5 2.5 0 0 0 5 5v14a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 19V7z') + rect(8.5, 11.5, 7, 6.5, 1.25) + p('M8.5 14.75h7') + p('M12 11.5v3.25'), tone: p('M14.5 2.5h-7A2.5 2.5 0 0 0 5 5v14a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 19V7z') },
        PlugZap: { line: p('M12 17.5v4') + p('M9 3v4.5') + p('M15 3v4.5') + p('M6.5 7.5h11V12a5.5 5.5 0 0 1-11 0z') + p('M12.75 9.5l-2.25 3.25h3l-2.25 3.25'), tone: p('M6.5 7.5h11V12a5.5 5.5 0 0 1-11 0z') },
        CircuitBoard: { line: sq + c(9, 9, 2) + p('M11 9h3.5a2 2 0 0 0 2-2V3.5') + c(15, 15, 2) + p('M7.5 20.5V17a2 2 0 0 1 2-2H13'), tone: sq },
        MonitorSmartphone: { line: p('M18 8.5v-2a3 3 0 0 0-3-3H5.5a3 3 0 0 0-3 3V12a3 3 0 0 0 3 3H12') + p('M7.5 19.5H12') + p('M10 15v4.5') + rect(15, 11, 6.5, 10.5, 2), tone: rect(15, 11, 6.5, 10.5, 2) },
        Hammer: { line: p('M10 7l3-3 7 7-3 3z') + p('M12.6 9.6l-8.2 8.2a1.5 1.5 0 0 0 2.1 2.1l8.2-8.2'), tone: p('M10 7l3-3 7 7-3 3z') },
        SolarPanel: { line: p('M5 9.5h14l2.5 8h-19z') + p('M3.75 13.5h16.5') + p('M9.67 9.5l-.84 8') + p('M14.33 9.5l.84 8') + p('M12 17.5V21') + p('M8.5 21h7') + p('M8.5 9.5a3.5 3.5 0 0 1 7 0') + p('M12 2.5V4') + p('M6.5 4.5l1 1') + p('M17.5 4.5l-1 1'), tone: p('M5 9.5h14l2.5 8h-19z') },
        Generator: { line: rect(2.5, 7, 19, 11, 2.5) + p('M12.5 9.5L10 13h4l-2.5 3.5') + p('M6.5 18v2.5') + p('M17.5 18v2.5') + p('M7 7V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 17 5v2'), tone: rect(2.5, 7, 19, 11, 2.5) },
        Vibrate: { line: rect(8, 4, 8, 16, 2.5) + p('M4.5 8l-1.5 2 1.5 2-1.5 2 1.5 2') + p('M19.5 8l1.5 2-1.5 2 1.5 2-1.5 2'), tone: rect(8, 4, 8, 16, 2.5) },
        Projector: { line: rect(2.5, 10, 19, 8, 2.5) + c(16, 14, 2.25) + dot(6, 14) + dot(9, 14) + p('M6 18v2') + p('M18 18v2') + p('M16 8.5V5.5') + p('M12.5 8.5L11 6.5') + p('M19.5 8.5L21 6.5'), tone: rect(2.5, 10, 19, 8, 2.5) },
        MemoryStick: { line: rect(2.5, 6.5, 19, 9.5, 1.5) + rect(5.5, 9.5, 3, 3.5, 0.5) + rect(10.5, 9.5, 3, 3.5, 0.5) + rect(15.5, 9.5, 3, 3.5, 0.5) + p('M5.5 16v3') + p('M8.5 16v3') + p('M15.5 16v3') + p('M18.5 16v3'), tone: rect(2.5, 6.5, 19, 9.5, 1.5) },
        SdCard: { line: p('M9 2.5h7.5A2.5 2.5 0 0 1 19 5v14a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 19V6.5z') + p('M10 6V4.5') + p('M13 6V4.5') + p('M16 6V4.5'), tone: p('M9 2.5h7.5A2.5 2.5 0 0 1 19 5v14a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 19V6.5z') },
        Cable: { line: rect(4, 5.5, 4, 5, 1) + p('M5 5.5V3') + p('M7 5.5V3') + rect(16, 13.5, 4, 5, 1) + p('M17 18.5V21') + p('M19 18.5V21') + p('M6 10.5V16a3 3 0 0 0 6 0V8a3 3 0 0 1 6 0v5.5'), tone: rect(4, 5.5, 4, 5, 1) + rect(16, 13.5, 4, 5, 1) },
        PowerSocket: { line: sq + p('M12 7.5v3') + p('M7.5 14.5H10') + p('M14 14.5h2.5'), tone: sq },
        Antenna: { line: p('M12 13L6.5 3') + p('M12 13l5.5-10') + p('M6.5 20.5v-1.5a5.5 5.5 0 0 1 11 0v1.5z'), tone: p('M6.5 20.5v-1.5a5.5 5.5 0 0 1 11 0v1.5z') },
        Satellite: { line: turn(-45, rect(2.5, 9.5, 5, 5, 1) + p('M5 9.5v5') + p('M7.5 12h2') + rect(9.5, 9, 5, 6, 1.5) + p('M14.5 12h2') + rect(16.5, 9.5, 5, 5, 1) + p('M19 9.5v5')) + p('M15.5 21a5.5 5.5 0 0 0 5.5-5.5'), tone: turn(-45, rect(9.5, 9, 5, 6, 1.5)) },
        SatelliteDish: { line: p('M4 10.5a7.5 7.5 0 0 0 9.5 9.5z') + p('M8.75 15.25L12 12') + p('M16.5 13.5a6 6 0 0 0-6-6') + p('M20.5 13.5a10 10 0 0 0-10-10'), tone: p('M4 10.5a7.5 7.5 0 0 0 9.5 9.5z') },
        BluetoothOff: { line: p('M17 16.5L12 21v-9l-5 4.5') + p('M12 7V3l5 4.5-2.5 2.25') + p('M3 3l18 18') },
        Nfc: { line: sq + p('M8 17V9a2 2 0 0 1 3.4-1.4L13 9.5') + p('M16 7v8a2 2 0 0 1-3.4 1.4L11 14.5'), tone: sq },
        SmartphoneCharging: { line: rect(6, 2.5, 12, 19, 3) + p('M12.75 8.5L10.5 12h3l-2.25 3.5'), tone: rect(6, 2.5, 12, 19, 3) },
        KeyboardOff: { line: p('M8 5.5h10.5a3 3 0 0 1 3 3v7a3 3 0 0 1-.9 2.1') + p('M16 18.5H5.5a3 3 0 0 1-3-3v-7a3 3 0 0 1 1.1-2.3') + dot(6.5, 9.5) + dot(13.83, 9.5) + dot(17.5, 9.5) + dot(6.5, 12.5) + dot(10.17, 12.5) + dot(17.5, 12.5) + p('M8 15.5h5') + p('M3 3l18 18') },
        MonitorOff: { line: p('M6.5 3.5h12a3 3 0 0 1 3 3v7a3 3 0 0 1-2.3 2.9') + p('M15 16.5H5.5a3 3 0 0 1-3-3v-7a3 3 0 0 1 .9-2.1') + monitorStand + p('M3 3l18 18') },
        MonitorPlay: { line: monitorBox + monitorStand + p('M10.5 7.9v4.2a.6.6 0 0 0 .9.5l3.4-2.1a.6.6 0 0 0 0-1l-3.4-2.1a.6.6 0 0 0-.9.5z'), tone: monitorBox },
        Fan: { line: fanBlades + c(12, 12, 1.75), tone: fanBlades },
        Drone: { line: c(6, 6, 3) + c(18, 6, 3) + c(6, 18, 3) + c(18, 18, 3) + rect(9.5, 9.5, 5, 5, 1.5) + p('M8.1 8.1l1.4 1.4') + p('M15.9 8.1l-1.4 1.4') + p('M8.1 15.9l1.4-1.4') + p('M15.9 15.9l-1.4-1.4'), tone: rect(9.5, 9.5, 5, 5, 1.5) },
        Screwdriver: { line: turn(45, rect(9.5, 2.5, 5, 8, 2) + p('M10.5 10.5h3') + p('M12 10.5v8') + p('M11.25 18.5h1.5l-.75 3z')), tone: turn(45, rect(9.5, 2.5, 5, 8, 2)) },
        Drill: { line: p('M3.5 6.5a2 2 0 0 1 2-2h10v7h-10a2 2 0 0 1-2-2z') + p('M15.5 6h2.5v4h-2.5') + p('M18 8h3.5') + p('M7 11.5l-1 5.5h4l1-5.5') + rect(4, 17, 8, 3.5, 1), tone: p('M3.5 6.5a2 2 0 0 1 2-2h10v7h-10a2 2 0 0 1-2-2z') },
        Toolbox: { line: rect(2.5, 8, 19, 12, 2.5) + p('M8.5 8V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V8') + p('M2.5 13h19') + p('M7 11.5v3') + p('M17 11.5v3'), tone: rect(2.5, 8, 19, 12, 2.5) },
        Magnet: { line: p('M5 3.5v8.5a7 7 0 0 0 14 0V3.5h-4.5V12a2.5 2.5 0 0 1-5 0V3.5z') + p('M5 7.5h4.5') + p('M14.5 7.5H19'), tone: p('M5 3.5h4.5v4H5z') + p('M14.5 3.5H19v4h-4.5z') },
        Flashlight: { line: p('M6.5 2.5h11V5L15 9.5H9L6.5 5z') + p('M9 9.5v10a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-10') + p('M12 13v2'), tone: p('M6.5 2.5h11V5L15 9.5H9L6.5 5z') },
        PowerBank: { line: rect(5, 3, 14, 18, 3.5) + p('M12.75 7L10.5 10.5h3L11.25 14') + dot(9.5, 17.5) + dot(12, 17.5) + dot(14.5, 17.5), tone: rect(5, 3, 14, 18, 3.5) },
        ElectricMeter: { line: sq + rect(6.5, 6.5, 11, 5, 1) + p('M8.5 9h2') + p('M12.5 9h3') + p('M12.75 13.5L11 16h2.5l-1.75 2.5'), tone: sq },
        LightSwitch: { line: rect(5, 2.5, 14, 19, 3) + rect(9.5, 7, 5, 10, 1.5) + p('M9.5 12h5') + dot(12, 4.75) + dot(12, 19.25), tone: rect(9.5, 7, 5, 5, 1.5) },
    },
    'Education and science': {
        GraduationCap: { line: p('M12 4.5L2.5 9l9.5 4.5L21.5 9z') + p('M6 11v4.5c0 1.5 2.7 3 6 3s6-1.5 6-3V11') + p('M21.5 9v5.5'), tone: p('M12 4.5L2.5 9l9.5 4.5L21.5 9z') },
        FlaskConical: { line: p('M9.5 3h5') + p('M10.5 3v5.5L4.8 18.4A1.7 1.7 0 0 0 6.3 21h11.4a1.7 1.7 0 0 0 1.5-2.6L13.5 8.5V3') + p('M7 15h10'), tone: p('M7 15h10l2.2 3.4a1.7 1.7 0 0 1-1.5 2.6H6.3a1.7 1.7 0 0 1-1.5-2.6z') },
        Backpack: { line: p('M5 10a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z') + p('M9.5 5V4a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 4v1') + p('M8 21v-5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v5') + p('M8 17h8'), tone: p('M5 10a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z') },
        Microscope: { line: rect(9, 2.5, 3, 3, 0.75) + rect(8, 5.5, 5, 7, 1.5) + p('M10.5 12.5v2') + p('M6 18h8') + p('M14 21a6.5 6.5 0 0 0 0-13h-1') + p('M3.5 21h17'), tone: rect(8, 5.5, 5, 7, 1.5) },
        TestTube: { line: p('M15 3v15.5a3 3 0 0 1-6 0V3') + p('M7.5 3h9') + p('M9 14h6'), tone: p('M9 14h6v4.5a3 3 0 0 1-6 0z') },
        FlaskRound: { line: p('M10 2.5v6.1a6.5 6.5 0 1 0 4 0V2.5') + p('M9 2.5h6') + p('M5.55 14h12.9'), tone: p('M5.55 14h12.9A6.5 6.5 0 1 1 5.55 14z') },
        Telescope: { line: turn(-20, rect(4, 8, 14, 5, 1.5) + p('M18 9h2.5v3H18')) + p('M12 14l-4 7.5') + p('M12 14l4 7.5') + p('M12 14v3'), tone: turn(-20, rect(4, 8, 14, 5, 1.5)) },
        Orbit: { line: c(12, 12, 3) + c(18.72, 5.28, 1.75) + c(5.28, 18.72, 1.75) + arc(12, 12, 9.5, -33, 123) + arc(12, 12, 9.5, 147, 303), tone: c(12, 12, 3) },
        PencilRuler: { line: rect(3.5, 2.5, 6, 19, 1.5) + p('M3.5 6.5H6') + p('M3.5 10.5H6') + p('M3.5 14.5H6') + p('M3.5 18.5H6') + p('M14 5.5a2.5 2.5 0 0 1 5 0V17l-2.5 4.5L14 17z') + p('M14 17h5') + p('M14 7.5h5'), tone: rect(3.5, 2.5, 6, 19, 1.5) },
    },
    'Farm and nature': {
        Leaf: { line: p('M11 20.5A7 7 0 0 1 9.8 6.6C15 5.5 17.5 4.7 20 3c1.4 4.3 1.6 9.5-1.5 13.3A7.7 7.7 0 0 1 11 20.5z') + p('M3.5 21c2.5-4.5 5.5-7.8 11-10.5'), tone: p('M11 20.5A7 7 0 0 1 9.8 6.6C15 5.5 17.5 4.7 20 3c1.4 4.3 1.6 9.5-1.5 13.3A7.7 7.7 0 0 1 11 20.5z') },
        Sprout: { line: p('M12 21v-9.5') + p('M12 14c0-4.2-2.5-6.5-7.5-6.5 0 4.2 2.5 6.5 7.5 6.5z') + p('M12 11.5c0-4.1 2.4-7 7.5-7 0 4.1-2.4 7-7.5 7z'), tone: p('M12 14c0-4.2-2.5-6.5-7.5-6.5 0 4.2 2.5 6.5 7.5 6.5z') + p('M12 11.5c0-4.1 2.4-7 7.5-7 0 4.1-2.4 7-7.5 7z') },
        Tractor: { line: c(7, 16, 4) + c(18, 17.5, 2.5) + p('M4 12V5.5A1.5 1.5 0 0 1 5.5 4h5l2 6h6a2 2 0 0 1 2 2v3') + p('M11 16h4.5') + p('M16 10V6.5') + p('M7 7.5h3'), tone: c(7, 16, 4) + c(18, 17.5, 2.5) },
        Barn: { line: p('M3 20.5V10l4-5.5h10l4 5.5v10.5') + p('M2 20.5h20') + p('M8.5 20.5v-7h7v7') + p('M8.5 13.5l7 7') + p('M15.5 13.5l-7 7') + p('M10.5 9h3'), tone: p('M3 20.5V10l4-5.5h10l4 5.5v10.5z') },
        Wheat: { line: p('M12 21.5V8.5') + p('M12 17.5c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4z') + p('M12 12.5c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4z') + p('M12 17.5c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4z') + p('M12 12.5c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4z') + p('M12 8.5c-1.5-1.2-2-2.6-2-5 1.5.8 2 1.8 2 1.8s.5-1 2-1.8c0 2.4-.5 3.8-2 5z'), tone: p('M12 17.5c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4z') + p('M12 12.5c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4z') + p('M12 17.5c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4z') + p('M12 12.5c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4z') },
        Tree: { line: p('M8.5 16.5a5 5 0 0 1-1.6-9.7 5.5 5.5 0 0 1 10.2 0 5 5 0 0 1-1.6 9.7z') + p('M12 21.5V11') + p('M12 14.5l2.5-2.5') + p('M9 21.5h6'), tone: p('M8.5 16.5a5 5 0 0 1-1.6-9.7 5.5 5.5 0 0 1 10.2 0 5 5 0 0 1-1.6 9.7z') },
        Recycle: { line: recycle() },
        Corn: { line: p('M12 2.5c2.5 0 4 3 4 7.5s-1.5 7.5-4 7.5-4-3-4-7.5 1.5-7.5 4-7.5z') + p('M8.5 8h7') + p('M8 11h8') + p('M8.5 14h7') + p('M12 2.5v15') + p('M12 21c-1-3.5-3-5-6-5.5.5 3 2.5 5 6 5.5z') + p('M12 21c1-3.5 3-5 6-5.5-.5 3-2.5 5-6 5.5z'), tone: p('M12 2.5c2.5 0 4 3 4 7.5s-1.5 7.5-4 7.5-4-3-4-7.5 1.5-7.5 4-7.5z') },
        TreePalm: { line: p('M12 21.5c0-4 .5-8 2-11') + p('M14 10.5C12 7 8.5 6 4.5 7.5') + p('M14 10.5c1.5-3.5 4-5 7-4.5') + p('M14 10.5c-2.5-1-6-.5-8 2.5') + p('M14 10.5c2.5-.5 5.5.5 7 3') + p('M14 10.5c-.5-3 0-5.5 2-7.5') + p('M8.5 21.5h7') },
        TreePine: { line: p('M12 2.5L7 9h2.5l-4 5.5h3l-4 5h15l-4-5h3l-4-5.5H17z') + p('M12 19.5v2'), tone: p('M12 2.5L7 9h2.5l-4 5.5h3l-4 5h15l-4-5h3l-4-5.5H17z') },
        Flower: { line: c(12, 9, 2) + p('M12 12.25A3.25 3.25 0 1 1 8.75 9 3.25 3.25 0 1 1 12 5.75a3.25 3.25 0 1 1 3.25 3.25A3.25 3.25 0 1 1 12 12.25z') + p('M12 12.25v9.25') + p('M12 18c-2.5 0-4-1.2-4.5-3.5 2.5 0 4 1.2 4.5 3.5z') + p('M12 17c2.5 0 4-1.2 4.5-3.5-2.5 0-4 1.2-4.5 3.5z'), tone: c(12, 9, 2) },
        PottedPlant: { line: p('M7 14h10l-1.3 6.2a1.5 1.5 0 0 1-1.5 1.3H9.8a1.5 1.5 0 0 1-1.5-1.3z') + p('M12 14V8.5') + p('M12 10c0-3-2-5-6-5 0 3 2 5 6 5z') + p('M12 8.5c0-3 2-5.5 6-5.5 0 3-2 5.5-6 5.5z'), tone: p('M7 14h10l-1.3 6.2a1.5 1.5 0 0 1-1.5 1.3H9.8a1.5 1.5 0 0 1-1.5-1.3z') },
        Seeds: { line: '<ellipse cx="8" cy="8" rx="2.5" ry="4" transform="rotate(-30 8 8)"/><ellipse cx="16" cy="9.5" rx="2.5" ry="4" transform="rotate(20 16 9.5)"/><ellipse cx="11" cy="16.5" rx="2.5" ry="4" transform="rotate(80 11 16.5)"/>', tone: '<ellipse cx="8" cy="8" rx="2.5" ry="4" transform="rotate(-30 8 8)"/><ellipse cx="16" cy="9.5" rx="2.5" ry="4" transform="rotate(20 16 9.5)"/><ellipse cx="11" cy="16.5" rx="2.5" ry="4" transform="rotate(80 11 16.5)"/>' },
        Shovel: { line: `<g transform="rotate(45 12 12)">${p('M10 2.5h4')}${p('M12 2.5V12')}${p('M8.5 12h7v4.5L12 21l-3.5-4.5z')}</g>`, tone: `<g transform="rotate(45 12 12)">${p('M8.5 12h7v4.5L12 21l-3.5-4.5z')}</g>` },
        WateringCan: { line: p('M4.5 10h10v8a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18z') + p('M6 10V8.5a3.5 3.5 0 0 1 7 0V10') + p('M14.5 13.5L20 8') + p('M18.5 6.5l3 3'), tone: p('M4.5 10h10v8a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18z') },
        Fence: { line: p('M4.5 21V7l2-3 2 3v14') + p('M10 21V7l2-3 2 3v14') + p('M15.5 21V7l2-3 2 3v14') + p('M2.5 10h2') + p('M8.5 10H10') + p('M14 10h1.5') + p('M19.5 10h2') + p('M2.5 16h2') + p('M8.5 16H10') + p('M14 16h1.5') + p('M19.5 16h2') },
        Silo: { line: p('M5 21V8a4 4 0 0 1 8 0v13') + p('M5 11h8') + p('M5 15h8') + p('M13 21v-7l3.5-3 3.5 3v7') + p('M2.5 21h19'), tone: p('M5 21V8a4 4 0 0 1 8 0v13z') },
        Egg: { line: p('M12 21.5a6.5 6.5 0 0 0 6.5-6.5C18.5 9 15.5 2.5 12 2.5S5.5 9 5.5 15a6.5 6.5 0 0 0 6.5 6.5z'), tone: p('M12 21.5a6.5 6.5 0 0 0 6.5-6.5C18.5 9 15.5 2.5 12 2.5S5.5 9 5.5 15a6.5 6.5 0 0 0 6.5 6.5z') },
        Cow: { line: p('M7.5 14V9.5A2.5 2.5 0 0 1 10 7h4a2.5 2.5 0 0 1 2.5 2.5V14') + rect(6.5, 14, 11, 6.5, 3.25) + dot(10, 17.25) + dot(14, 17.25) + dot(10, 11) + dot(14, 11) + p('M9 7C8 5.5 6 5 4.5 5.5') + p('M15 7c1-1.5 3-2 4.5-1.5') + p('M7.5 10.5c-2 0-3.5-.5-4.5-2 1.5-.5 3-.5 4.5.5') + p('M16.5 10.5c2 0 3.5-.5 4.5-2-1.5-.5-3-.5-4.5.5'), tone: rect(6.5, 14, 11, 6.5, 3.25) },
        Chicken: { line: p('M5 8.5a3 3 0 0 1 6 0V11c0 1 .8 1.5 1.7 1.1L19.5 9c.7 1.5 1 3 1 4.5a6.5 6.5 0 0 1-6.5 6.5H11a5.5 5.5 0 0 1-5.5-5.5V12L5 8.5') + p('M5 9.5l-2 1 2 1') + p('M7 5.8L7.5 4l1 1.2L9 3.5l.7 2') + dot(8, 8.5) + p('M10 15c1.5 1.5 3.5 1.5 5 0') + p('M11 20v1.5') + p('M14.5 20v1.5'), tone: p('M11 11c0 1 .8 1.5 1.7 1.1L19.5 9c.7 1.5 1 3 1 4.5a6.5 6.5 0 0 1-6.5 6.5H11a5.5 5.5 0 0 1-5.5-5.5V12z') },
        Fish: { line: p('M3 12c2-3.5 5-5.5 8.5-5.5 3 0 5.5 2 6.5 5.5-1 3.5-3.5 5.5-6.5 5.5C8 17.5 5 15.5 3 12z') + p('M18 12l3.5-3.5v7z') + dot(7.5, 11) + p('M11 9.5c.8 1.6.8 3.4 0 5'), tone: p('M3 12c2-3.5 5-5.5 8.5-5.5 3 0 5.5 2 6.5 5.5-1 3.5-3.5 5.5-6.5 5.5C8 17.5 5 15.5 3 12z') },
        Bird: { line: c(16, 7.5, 3) + p('M19 7l2.5 1-2.5 1') + p('M13.5 9.5c-3 .5-6 3-7.5 6.5L3 18.5h8a7 7 0 0 0 7.5-7V9.3') + p('M8.5 14.5c2 0 4-1 5-3') + p('M10 18.5V21') + p('M13.5 18.5V21') + dot(16.5, 7), tone: c(16, 7.5, 3) },
        Paw: { line: c(6, 10.5, 1.75) + c(9.5, 6, 1.75) + c(14.5, 6, 1.75) + c(18, 10.5, 1.75) + p('M12 12c-2.5 0-5 3-5 5.5 0 1.7 1.3 2.5 2.7 2.5 1 0 1.5-.5 2.3-.5s1.3.5 2.3.5c1.4 0 2.7-.8 2.7-2.5 0-2.5-2.5-5.5-5-5.5z'), tone: p('M12 12c-2.5 0-5 3-5 5.5 0 1.7 1.3 2.5 2.7 2.5 1 0 1.5-.5 2.3-.5s1.3.5 2.3.5c1.4 0 2.7-.8 2.7-2.5 0-2.5-2.5-5.5-5-5.5z') },
        Mountain: { line: p('M2.5 19.5L9 6.5l4.5 8 2.5-4 5.5 9z') + p('M6.85 10.8L9 12.3l2.4-1.5'), tone: p('M2.5 19.5L9 6.5l4.5 8 2.5-4 5.5 9z') },
        Farmland: { line: p('M2.5 11h19') + p('M4 20.5L9 11') + p('M8.5 20.5l2-9.5') + p('M12 20.5V11') + p('M15.5 20.5l-2-9.5') + p('M20 20.5L15 11') + p('M9.5 11a2.5 2.5 0 0 1 5 0') + p('M12 4.5V6') + p('M7.5 6.5l1 1') + p('M16.5 6.5l-1 1') },
        Trees: { line: p('M7 15.5a3.5 3.5 0 0 1-3.5-3.5V8.5a3.5 3.5 0 0 1 7 0V12A3.5 3.5 0 0 1 7 15.5z') + p('M7 15.5v6') + p('M16 3l-4 5h2.25l-3.25 4.5h2.5L10.5 17h11l-3-4.5h2.5L17.75 8H20z') + p('M16 17v4.5'), tone: p('M7 15.5a3.5 3.5 0 0 1-3.5-3.5V8.5a3.5 3.5 0 0 1 7 0V12A3.5 3.5 0 0 1 7 15.5z') + p('M16 3l-4 5h2.25l-3.25 4.5h2.5L10.5 17h11l-3-4.5h2.5L17.75 8H20z') },
        Clover: { line: [0, 90, 180, 270].map((a) => turn(a, p(heartSmall(12, 8.5)))).join('') + p('M15 15c2 2 3 4 3.5 6.5'), tone: [0, 90, 180, 270].map((a) => turn(a, p(heartSmall(12, 8.5)))).join('') },
        Cactus: { line: p('M9.5 21.5V5a2.5 2.5 0 0 1 5 0v16.5') + p('M9.5 13H7.5A2.5 2.5 0 0 1 5 10.5V8') + p('M14.5 15h2a2.5 2.5 0 0 0 2.5-2.5V10') + p('M7 21.5h10'), tone: p('M9.5 21.5V5a2.5 2.5 0 0 1 5 0v16.5z') },
        Rake: { line: turn(45, p('M12 2.5v12') + p('M7 14.5h10') + p('M7 14.5v4') + p('M9.5 14.5v4') + p('M12 14.5v4') + p('M14.5 14.5v4') + p('M17 14.5v4')) },
        Greenhouse: { line: p('M3.5 20.5V11a8.5 8.5 0 0 1 17 0v9.5') + p('M2.5 20.5h19') + p('M12 2.5v18') + p('M7.5 3.8v16.7') + p('M16.5 3.8v16.7') + p('M3.5 13h17'), tone: p('M3.5 20.5V11a8.5 8.5 0 0 1 17 0v9.5z') },
        Sprinkler: { line: p('M12 21.5V14') + p('M8 21.5h8') + c(12, 12.5, 1.5) + [-160, -125, -90, -55, -20].map((a) => p(`M${polar(5, a, 12, 12.5)}h.01`)).join('') + [-145, -110, -70, -35].map((a) => p(`M${polar(8.5, a, 12, 12.5)}h.01`)).join('') },
        Bee: { line: c(12, 6, 2) + '<ellipse cx="12" cy="14" rx="4.5" ry="6"/>' + p('M7.6 12.5h8.8') + p('M7.6 16h8.8') + '<ellipse cx="6.5" cy="9" rx="3" ry="2.25" transform="rotate(-30 6.5 9)"/>' + '<ellipse cx="17.5" cy="9" rx="3" ry="2.25" transform="rotate(30 17.5 9)"/>' + p('M11 4.2L9.5 2.5') + p('M13 4.2l1.5-1.7') + p('M12 20v1.5'), tone: '<ellipse cx="12" cy="14" rx="4.5" ry="6"/>' },
        Goat: { line: p('M9 8.5h6l-.5 8a2.5 2.5 0 0 1-5 0z') + p('M10 8.5C9 5 7 3 4.5 3') + p('M14 8.5c1-3.5 3-5.5 5.5-5.5') + p('M9 9.5L5 11l4 1') + p('M15 9.5l4 1.5-4 1') + p('M11 19l1 2.5 1-2.5') + dot(10.5, 11.5) + dot(13.5, 11.5), tone: p('M9 8.5h6l-.5 8a2.5 2.5 0 0 1-5 0z') },
        Pig: { line: c(12, 12.5, 8) + '<ellipse cx="12" cy="15" rx="3.5" ry="2.5"/>' + dot(10.75, 15) + dot(13.25, 15) + p('M6.5 6.5L5 3l4.5 2') + p('M17.5 6.5L19 3l-4.5 2') + dot(9, 10.5) + dot(15, 10.5), tone: c(12, 12.5, 8) },
        Sheep: { line: p(wool(12, 11, 7, 10)) + p('M9.5 9.5h5v6a2.5 2.5 0 0 1-5 0z') + p('M9.5 11H6') + p('M14.5 11H18') + dot(11, 12) + dot(13, 12), tone: p(wool(12, 11, 7, 10)) },
        Rabbit: { line: c(12, 15, 5.5) + '<ellipse cx="9.5" cy="6" rx="1.75" ry="3.5"/>' + '<ellipse cx="14.5" cy="6" rx="1.75" ry="3.5"/>' + dot(10, 14.5) + dot(14, 14.5) + p('M11.25 17h1.5L12 18z'), tone: c(12, 15, 5.5) },
        Snail: { line: c(10, 12, 6.5) + p('M10 12a1.25 1.25 0 0 1 1.25 1.25 2.5 2.5 0 0 1-2.5 2.5 3.75 3.75 0 0 1-3.75-3.75 5 5 0 0 1 5-5') + p('M3 19.5h14.5a3 3 0 0 0 3-3V11.5') + p('M20.5 11.5l-1-3') + p('M20.5 11.5l1.5-2.5'), tone: c(10, 12, 6.5) },
        Dog: { line: p('M8.5 6h7A2.5 2.5 0 0 1 18 8.5V14a6 6 0 0 1-12 0V8.5A2.5 2.5 0 0 1 8.5 6z') + p('M7 6.6L4.3 8.4a1.5 1.5 0 0 0-.6 1.6l1.2 4.8a1.2 1.2 0 0 0 2.1.4') + p('M17 6.6l2.7 1.8a1.5 1.5 0 0 1 .6 1.6l-1.2 4.8a1.2 1.2 0 0 1-2.1.4') + dot(10, 11) + dot(14, 11) + p('M11 14.5h2l-1 1.2z') + p('M12 15.7v1.3'), tone: p('M8.5 6h7A2.5 2.5 0 0 1 18 8.5V14a6 6 0 0 1-12 0V8.5A2.5 2.5 0 0 1 8.5 6z') },
        Cat: { line: p('M5 4.5l3.5 3a8.5 8.5 0 0 1 7 0L19 4.5v8.5a7 7 0 0 1-14 0z') + dot(9.5, 12) + dot(14.5, 12) + p('M11.25 15h1.5L12 16z') + p('M2.5 14.5l3 .5') + p('M2.5 17.5l3-.5') + p('M21.5 14.5l-3 .5') + p('M21.5 17.5l-3-.5'), tone: p('M5 4.5l3.5 3a8.5 8.5 0 0 1 7 0L19 4.5v8.5a7 7 0 0 1-14 0z') },
        Horse: { line: p('M8.5 21.5c0-3.5 1.5-5.5 3-7.5-2 1-4 1-5.5 0a1.5 1.5 0 0 1-.4-2L9.5 6.5 8.5 3l3 2c4.5 0 7.5 3.5 7.5 9v7.5') + dot(11.5, 8.5) + p('M14.5 6c1.5 1.5 2.5 3.5 2.5 6'), tone: p('M8.5 21.5c0-3.5 1.5-5.5 3-7.5-2 1-4 1-5.5 0a1.5 1.5 0 0 1-.4-2L9.5 6.5 8.5 3l3 2c4.5 0 7.5 3.5 7.5 9v7.5z') },
        LeafyGreen: { line: p('M12 21.5c-5 0-8.5-3.5-8.5-8 0-3 2-5 4-6 0-2 2-4 4.5-4s4.5 2 4.5 4c2 1 4 3 4 6 0 4.5-3.5 8-8.5 8z') + p('M12 21.5V10') + p('M12 15l-3.5-3') + p('M12 13l3.5-3'), tone: p('M12 21.5c-5 0-8.5-3.5-8.5-8 0-3 2-5 4-6 0-2 2-4 4.5-4s4.5 2 4.5 4c2 1 4 3 4 6 0 4.5-3.5 8-8.5 8z') },
        Mushroom: { line: p('M3.5 12a8.5 8.5 0 0 1 17 0z') + p('M9 12v6.5a3 3 0 0 0 6 0V12') + dot(8, 8.5) + dot(12, 6) + dot(16, 9), tone: p('M3.5 12a8.5 8.5 0 0 1 17 0z') },
    },
    'Files and folders': {
        File: { line: p(fileBody) + p(fileFold), tone: p(fileBody) },
        FileText: { line: p(fileBody) + p(fileFold) + p('M8.5 12.5h7') + p('M8.5 16h5'), tone: p(fileBody) },
        FileSheet: { line: p(fileBody) + p(fileFold) + rect(8.5, 11.5, 7, 6, 1) + p('M8.5 14.5h7') + p('M12 11.5v6'), tone: p(fileBody) },
        FileWarning: { line: p(fileBody) + p(fileFold) + p('M12 11v3.5') + dot(12, 17.25), tone: p(fileBody) },
        Folder: { line: p('M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6a2 2 0 0 1 1.5.7L12 7.5h6.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z'), tone: p('M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6a2 2 0 0 1 1.5.7L12 7.5h6.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z') },
        FolderOpen: { line: p('M3 17.5v-10A2.5 2.5 0 0 1 5.5 5h3.6a2 2 0 0 1 1.5.7L12 7.5h5a2.5 2.5 0 0 1 2.5 2.5v.5') + p('M3 17.5l2.2-5.6a2 2 0 0 1 1.9-1.4h13.3a1 1 0 0 1 .9 1.4l-2.6 6.6a2.5 2.5 0 0 1-2.3 1.5H5.5A2.5 2.5 0 0 1 3 17.5z'), tone: p('M3 17.5l2.2-5.6a2 2 0 0 1 1.9-1.4h13.3a1 1 0 0 1 .9 1.4l-2.6 6.6a2.5 2.5 0 0 1-2.3 1.5H5.5A2.5 2.5 0 0 1 3 17.5z') },
        FolderInput: { line: p('M3 9.5v-2A2.5 2.5 0 0 1 5.5 5h3.6a2 2 0 0 1 1.5.7L12 7.5h6.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-1') + p('M2.5 13h10') + p('M9.5 10l3 3-3 3'), tone: p(folderBody) },
        FolderPlus: { line: p(folderBody) + p('M12 11v6') + p('M9 14h6'), tone: p(folderBody) },
        FilePlus: { line: p(fileBody) + p(fileFold) + p('M12 11.5v6') + p('M9 14.5h6'), tone: p(fileBody) },
        FileCode: { line: p(fileBody) + p(fileFold) + p('M10 12.5l-2 2 2 2') + p('M14 12.5l2 2-2 2'), tone: p(fileBody) },
        FileImage: { line: p(fileBody) + p(fileFold) + c(10, 12.5, 1.5) + p('M19 17.5l-3-3a1.5 1.5 0 0 0-2.1 0L7.6 20.8'), tone: p(fileBody) },
        FileCheck: { line: p(fileBody) + p(fileFold) + p('M9 14.5l2 2 4-4.5'), tone: p(fileBody) },
        Files: { line: p('M4 16.5v-11A2.5 2.5 0 0 1 6.5 3H14') + p('M16 6.5h-5.5A2.5 2.5 0 0 0 8 9v10a2.5 2.5 0 0 0 2.5 2.5h7A2.5 2.5 0 0 0 20 19v-8.5z') + p('M16 6.5V9a1.5 1.5 0 0 0 1.5 1.5H20'), tone: p('M16 6.5h-5.5A2.5 2.5 0 0 0 8 9v10a2.5 2.5 0 0 0 2.5 2.5h7A2.5 2.5 0 0 0 20 19v-8.5z') },
        Archive: { line: rect(3, 4, 18, 5, 1.5) + p('M4.5 9v9a2.5 2.5 0 0 0 2.5 2.5h10a2.5 2.5 0 0 0 2.5-2.5V9') + p('M10 13h4'), tone: p('M4.5 9h15v9a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18z') },
        Book: { line: bookLine, tone: p(bookTone) },
        BookOpen: { line: p('M2.5 5.5a1 1 0 0 1 1-1H8a4 4 0 0 1 4 4 4 4 0 0 1 4-4h4.5a1 1 0 0 1 1 1V17a1 1 0 0 1-1 1H15a3 3 0 0 0-3 3 3 3 0 0 0-3-3H3.5a1 1 0 0 1-1-1z') + p('M12 8.5V21'), tone: p('M2.5 5.5a1 1 0 0 1 1-1H8a4 4 0 0 1 4 4 4 4 0 0 1 4-4h4.5a1 1 0 0 1 1 1V17a1 1 0 0 1-1 1H15a3 3 0 0 0-3 3 3 3 0 0 0-3-3H3.5a1 1 0 0 1-1-1z') },
        Newspaper: { line: p('M5.5 20.5h13a2.5 2.5 0 0 0 2.5-2.5V6a2.5 2.5 0 0 0-2.5-2.5h-8A2.5 2.5 0 0 0 8 6v12a2.5 2.5 0 0 1-5 0v-7.5A1.5 1.5 0 0 1 4.5 9H8') + rect(11, 7, 7, 4, 1) + p('M11 14.5h7') + p('M11 17.5h4'), tone: p('M8 6a2.5 2.5 0 0 1 2.5-2.5h8A2.5 2.5 0 0 1 21 6v12a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 0 8 18z') },
        FileMinus: { line: p(fileBody) + p(fileFold) + p('M9 14.5h6'), tone: p(fileBody) },
        FileX: { line: p(fileBody) + p(fileFold) + p('M9.5 12l5 5') + p('M14.5 12l-5 5'), tone: p(fileBody) },
        FileSearch: { line: p(fileBody) + p(fileFold) + c(11.5, 13.5, 2.5) + p('M13.3 15.3l2.2 2.2'), tone: p(fileBody) },
        FileDown: { line: p(fileBody) + p(fileFold) + p('M12 11v6') + p('M9.5 14.5L12 17l2.5-2.5'), tone: p(fileBody) },
        FileUp: { line: p(fileBody) + p(fileFold) + p('M12 17v-6') + p('M9.5 13.5L12 11l2.5 2.5'), tone: p(fileBody) },
        FileVideo: { line: p(fileBody) + p(fileFold) + p('M10 11.8v4.4a.6.6 0 0 0 .9.5l3.5-2.2a.6.6 0 0 0 0-1l-3.5-2.2a.6.6 0 0 0-.9.5z'), tone: p(fileBody) },
        FileAudio: { line: p(fileBody) + p(fileFold) + p('M10.5 17v-5l4-1.2v4.7') + c(9.25, 17, 1.25) + c(13.25, 15.5, 1.25), tone: p(fileBody) },
        FileArchive: { line: p(fileBody) + p(fileFold) + p('M10.5 5.5h2') + p('M10.5 8.5h2') + rect(9.5, 11.5, 4, 5, 1.2), tone: p(fileBody) },
        FilePdf: { line: p('M5 12.5V5.5A2.5 2.5 0 0 1 7.5 3H14l5 5v4.5') + p(fileFold) + p('M3.5 20.5v-5h2a1.5 1.5 0 0 1 0 3h-2') + p('M10 15.5v5h1a2.5 2.5 0 0 0 0-5z') + p('M16.5 20.5v-5H20') + p('M16.5 18H19'), tone: p('M5 12.5V5.5A2.5 2.5 0 0 1 7.5 3H14l5 5v4.5z') },
        FolderSearch: { line: p(folderBody) + c(11.5, 13.5, 2.5) + p('M13.3 15.3l2 2'), tone: p(folderBody) },
        Folders: { line: p('M7 10a2 2 0 0 1 2-2h2.6a1.5 1.5 0 0 1 1.2.6l1 1.4H19a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z') + p('M4 16V5.5a2 2 0 0 1 2-2h2.5a1.5 1.5 0 0 1 1.2.6l1 1.4h4.8a2 2 0 0 1 2 1.5'), tone: p('M7 10a2 2 0 0 1 2-2h2.6a1.5 1.5 0 0 1 1.2.6l1 1.4H19a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z') },
        FileLock: file(smallLock(9, 13.5)),
        FileClock: file(c(12, 14.5, 3.5) + p('M12 13v1.5l1 1')),
        FileQuestion: file(p('M10 12.2a2 2 0 1 1 2.8 1.8c-.5.2-.8.7-.8 1.2v.3') + dot(12, 18)),
        FileJson: file(p('M10 11.5a1.5 1.5 0 0 0-1.5 1.5v.5a1 1 0 0 1-1 1 1 1 0 0 1 1 1v.5A1.5 1.5 0 0 0 10 18') + p('M14 11.5a1.5 1.5 0 0 1 1.5 1.5v.5a1 1 0 0 0 1 1 1 1 0 0 0-1 1v.5A1.5 1.5 0 0 1 14 18')),
        FilePresentation: file(rect(8, 11.5, 8, 5.5, 1) + p('M12 17v2')),
        FileChart: file(p('M9 18v-2') + p('M12 18v-5') + p('M15 18v-3.5')),
        FolderMinus: folder(p('M9 14h6')),
        FolderX: folder(p('M10 12l4 4') + p('M14 12l-4 4')),
        FolderCheck: folder(p('M9.5 14l1.75 1.75 3.25-3.5')),
        FolderLock: folder(smallLock(9, 13)),
        FolderDown: folder(p('M12 10.5v6') + p('M9.5 14l2.5 2.5 2.5-2.5')),
        FolderTree: { line: p('M13 4.5a1 1 0 0 1 1-1h2l1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1z') + p('M13 15.5a1 1 0 0 1 1-1h2l1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1z') + p('M4.5 3.5V16a1.5 1.5 0 0 0 1.5 1.5h7') + p('M4.5 6.5H13'), tone: p('M13 4.5a1 1 0 0 1 1-1h2l1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1z') + p('M13 15.5a1 1 0 0 1 1-1h2l1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1z') },
        ArchiveRestore: { line: rect(3, 4, 18, 5, 1.5) + p('M4.5 9v9a2.5 2.5 0 0 0 2.5 2.5h10a2.5 2.5 0 0 0 2.5-2.5V9') + p('M12 18v-5.5') + p('M9.5 15l2.5-2.5 2.5 2.5'), tone: p('M4.5 9h15v9a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18z') },
        BookMarked: book(p('M9.5 3v7l2.25-1.5L14 10V3')),
        BookText: book(p('M9 7.5h6') + p('M9 11h4')),
        BookUser: book(c(12.5, 7.5, 2) + p('M9 13a3.5 3.5 0 0 1 7 0')),
        Library: { line: rect(3, 4, 4, 16.5, 1) + rect(8.5, 6.5, 4, 14, 1) + `<g transform="rotate(15 16 20.5)">${rect(14, 6.5, 4, 14, 1)}</g>`, tone: rect(3, 4, 4, 16.5, 1) + rect(8.5, 6.5, 4, 14, 1) + `<g transform="rotate(15 16 20.5)">${rect(14, 6.5, 4, 14, 1)}</g>` },
        FileCsv: { line: p('M5 12.5V5.5A2.5 2.5 0 0 1 7.5 3H14l5 5v4.5') + p(fileFold) + p('M6.5 15.5h-1a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h1') + p('M13 15.5h-2.25a1.25 1.25 0 0 0 0 2.5h1a1.25 1.25 0 0 1 0 2.5H9.5') + p('M16 15.5l2 5 2-5') },
        FileHeart: file(p(heartSmall(12, 14.5))),
        FileKey: file(smallKey(10, 15.5)),
        FileShortcut: file(p('M9 17.5V16a3 3 0 0 1 3-3h3') + p('M13 11l2 2-2 2')),
        FileDiff: file(p('M12 10v5') + p('M9.5 12.5h5') + p('M9.5 17.5h5')),
        FileTerminal: file(p('M8.5 12.5l2 2-2 2') + p('M12.5 16.5h3')),
        FileUser: file(c(12, 12.5, 2) + p('M8.5 18a3.5 3.5 0 0 1 7 0')),
        FileBadge: file(c(12, 13, 2.75) + p('M10.5 15.3L9.75 19 12 18l2.25 1-.75-3.7')),
        FileCog: file(cog(12, 14.5)),
        FileInput: { line: p('M5 10.5v-5A2.5 2.5 0 0 1 7.5 3H14l5 5v10.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5v-1') + p(fileFold) + p('M2.5 14h9') + p('M8.5 11l3 3-3 3'), tone: p(fileBody) },
        FileOutput: { line: p('M19 11V8l-5-5H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V17') + p(fileFold) + p('M11 14h10.5') + p('M18.5 11l3 3-3 3'), tone: p(fileBody) },
        FileScan: file(p('M9 12.5V12a1 1 0 0 1 1-1h.5') + p('M13.5 11h.5a1 1 0 0 1 1 1v.5') + p('M15 16v.5a1 1 0 0 1-1 1h-.5') + p('M10.5 17.5H10a1 1 0 0 1-1-1V16') + p('M9 14.25h6')),
        FolderUp: folder(p('M12 17v-6') + p('M9.5 13.5L12 11l2.5 2.5')),
        FolderHeart: folder(p(heartSmall(12, 14))),
        FolderClock: folder(c(12, 14, 3) + p('M12 12.5V14l1 .75')),
        FolderCog: folder(cog(12, 14)),
        FolderArchive: folder(rect(8.5, 11, 7, 2.5, 0.75) + p('M9.5 13.5v2.5a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-2.5')),
        FolderGit: folder(c(12, 14, 2) + p('M7 14h3') + p('M14 14h3')),
        FolderOutput: { line: p('M21 10.5V10a2.5 2.5 0 0 0-2.5-2.5H12l-1.4-1.8a2 2 0 0 0-1.5-.7H5.5A2.5 2.5 0 0 0 3 7.5v10A2.5 2.5 0 0 0 5.5 20h13a2.5 2.5 0 0 0 2.5-2.5v-1') + p('M11.5 13.5h10') + p('M18.5 10.5l3 3-3 3'), tone: p(folderBody) },
        FolderKey: folder(smallKey(10, 15)),
        FolderSync: folder(p('M9 14a3 3 0 0 1 5.2-2') + p('M14.5 10v2h-2') + p('M15 14a3 3 0 0 1-5.2 2') + p('M9.5 18v-2h2')),
        ArchiveX: { line: rect(3, 4, 18, 5, 1.5) + p('M4.5 9v9a2.5 2.5 0 0 0 2.5 2.5h10a2.5 2.5 0 0 0 2.5-2.5V9') + p('M10 12.5l4 4') + p('M14 12.5l-4 4'), tone: p('M4.5 9h15v9a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18z') },
        BookPlus: book(p('M12 7v5.5') + p('M9.25 9.75h5.5')),
        BookCheck: book(p('M9.25 9.75l2 2 3.5-4')),
        BookLock: book(smallLock(9, 9.25)),
        BookAudio: book(p('M9.5 8.5v2.5') + p('M12 6.5v6.5') + p('M14.5 8v3.5')),
        ScrollText: { line: p('M5 3h11a2.5 2.5 0 0 1 2.5 2.5V17') + p('M7 5a2 2 0 0 0-4 0v1.5a.5.5 0 0 0 .5.5H7') + p('M7 5v14a2 2 0 0 0 2 2') + p('M9 21h10a2 2 0 0 0 2-2v-1.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5V19a2 2 0 0 1-2 2') + p('M10.5 8h5') + p('M10.5 11.5h5'), tone: p('M7 5a2 2 0 0 0-2-2h11a2.5 2.5 0 0 1 2.5 2.5V17h-7a.5.5 0 0 0-.5.5V19a2 2 0 0 1-4 0z') },
        SaveAll: { line: p('M16.1 7.5h-5.6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3v-5.6a2 2 0 0 0-.6-1.4l-2.4-2.4a2 2 0 0 0-1.4-.6z') + p('M10.5 20.5V17a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v3.5') + p('M10.5 7.5v2a1 1 0 0 0 1 1H15') + p('M3.5 16V6.5a3 3 0 0 1 3-3H15'), tone: p('M16.1 7.5h-5.6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3v-5.6a2 2 0 0 0-.6-1.4l-2.4-2.4a2 2 0 0 0-1.4-.6z') },
    },
    'Food and drink': {
        Coffee: { line: p('M4 9h12.5v6.5a4.5 4.5 0 0 1-4.5 4.5H8.5A4.5 4.5 0 0 1 4 15.5z') + p('M16.5 10.5H18a2.5 2.5 0 0 1 0 5h-1.6') + p('M7.5 3v2.5') + p('M10.25 3v2.5') + p('M13 3v2.5'), tone: p('M4 9h12.5v6.5a4.5 4.5 0 0 1-4.5 4.5H8.5A4.5 4.5 0 0 1 4 15.5z') },
        Utensils: { line: p('M5 2.5v5a2.5 2.5 0 0 0 5 0v-5') + p('M7.5 2.5v19') + p('M18.5 15v6.5') + p('M18.5 15h-3V9.5c0-3.5 1.5-6 3-7z'), tone: p('M18.5 15h-3V9.5c0-3.5 1.5-6 3-7z') },
        Pizza: { line: p('M12 21.5L3.5 6.5a13 13 0 0 1 17 0z') + p('M5 9a10 10 0 0 1 14 0') + c(10, 11.5, 1.25) + c(14.5, 11, 1) + dot(12, 15.5), tone: p('M12 21.5L3.5 6.5a13 13 0 0 1 17 0z') },
        Cake: { line: p('M3.5 21h17') + p('M5 21v-7.5A2.5 2.5 0 0 1 7.5 11h9a2.5 2.5 0 0 1 2.5 2.5V21') + p('M5 15.5c1.2 0 1.8-1 3.5-1s2.3 1 3.5 1 1.8-1 3.5-1 2.3 1 3.5 1') + p('M12 11V7.5') + p('M12 6a1.25 1.25 0 0 1-1.25-1.25C10.75 3.8 12 2.5 12 2.5s1.25 1.3 1.25 2.25A1.25 1.25 0 0 1 12 6z'), tone: p('M5 21v-7.5A2.5 2.5 0 0 1 7.5 11h9a2.5 2.5 0 0 1 2.5 2.5V21z') },
        Milk: { line: p('M8 2.5h8V5H8z') + p('M8 5L5.5 9.5V20A1.5 1.5 0 0 0 7 21.5h10a1.5 1.5 0 0 0 1.5-1.5V9.5L16 5') + p('M5.5 9.5h13') + p('M10 14h4'), tone: p('M5.5 9.5h13V20a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20z') },
        Apple: { line: p('M12 7.5c-1.5-1-3-1.2-4.5-.8C5 7.3 3.5 9.7 3.5 12.7c0 4.3 3 8.8 5.5 8.8 1 0 1.8-.6 3-.6s2 .6 3 .6c2.5 0 5.5-4.5 5.5-8.8 0-3-1.5-5.4-4-6-1.5-.4-3-.2-4.5.8z') + p('M12 7.5c0-2 .5-3.5 2-4.5'), tone: p('M12 7.5c-1.5-1-3-1.2-4.5-.8C5 7.3 3.5 9.7 3.5 12.7c0 4.3 3 8.8 5.5 8.8 1 0 1.8-.6 3-.6s2 .6 3 .6c2.5 0 5.5-4.5 5.5-8.8 0-3-1.5-5.4-4-6-1.5-.4-3-.2-4.5.8z') },
        Carrot: { line: p('M2.5 21.5s8.5-3 11.5-6a4.2 4.2 0 0 0-6-6c-3 3-5.5 12-5.5 12z') + p('M13 11c.8-2.5 2.8-4 6-4') + p('M13 11c2.2-1.2 3.3-3.3 3-6.5') + p('M8 14l1.5 1.5') + p('M5.5 17.5l1.5 1.5'), tone: p('M2.5 21.5s8.5-3 11.5-6a4.2 4.2 0 0 0-6-6c-3 3-5.5 12-5.5 12z') },
        UtensilsCrossed: { line: `<g transform="rotate(-40 12 12)">${p('M9.5 2.5v5a2.5 2.5 0 0 0 5 0v-5')}${p('M12 2.5v19')}</g><g transform="rotate(40 12 12)">${p('M12 15v6.5')}${p('M12 15H9V9.5c0-3.5 1.5-6 3-7z')}</g>`, tone: `<g transform="rotate(40 12 12)">${p('M12 15H9V9.5c0-3.5 1.5-6 3-7z')}</g>` },
        ChefHat: { line: p('M7.5 17a4 4 0 0 1-2-7.2A5 5 0 0 1 12 4.5a5 5 0 0 1 6.5 5.3 4 4 0 0 1-2 7.2z') + p('M7.5 17v3.5h9V17') + p('M10 13v4') + p('M14 13v4'), tone: p('M7.5 17v3.5h9V17z') },
        CookingPot: { line: p('M4 11h16v6.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z') + p('M4 13H2.5') + p('M20 13h1.5') + p('M3.5 8h17') + p('M10.5 8V6.5a1.5 1.5 0 0 1 3 0V8'), tone: p('M4 11h16v6.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z') },
        Soup: { line: p('M3 11h18a9 9 0 0 1-9 9 9 9 0 0 1-9-9z') + p('M9 3c1 1 1 2.5 0 3.5') + p('M12.5 3c1 1 1 2.5 0 3.5') + p('M16 3c1 1 1 2.5 0 3.5'), tone: p('M3 11h18a9 9 0 0 1-9 9 9 9 0 0 1-9-9z') },
        Cookie: { line: p('M20.5 12A8.5 8.5 0 1 1 12 3.5a2.5 2.5 0 0 0 3.5 3 2.5 2.5 0 0 0 5 5.5z') + dot(8, 9) + dot(9.5, 15) + dot(14.5, 16) + dot(12.5, 11.5), tone: p('M20.5 12A8.5 8.5 0 1 1 12 3.5a2.5 2.5 0 0 0 3.5 3 2.5 2.5 0 0 0 5 5.5z') },
        Bread: { line: p('M6.5 20.5V11A3.5 3.5 0 0 1 5 4.5C6.5 3.5 9 3 12 3s5.5.5 7 1.5A3.5 3.5 0 0 1 17.5 11v9.5z'), tone: p('M6.5 20.5V11A3.5 3.5 0 0 1 5 4.5C6.5 3.5 9 3 12 3s5.5.5 7 1.5A3.5 3.5 0 0 1 17.5 11v9.5z') },
        Wine: { line: p('M7 2.5h10l.5 5a5.5 5.5 0 0 1-11 0z') + p('M12 13v8') + p('M8 21h8') + p('M6.6 6.5h10.8'), tone: p('M6.6 6.5h10.8l.1 1a5.5 5.5 0 0 1-11 0z') },
        CupSoda: { line: p(cupSoda) + p('M5 8.5h14') + p('M6.5 8.5l.5-2h10l.5 2') + p('M12 6.5l1.2-4h2.3') + p('M6.5 13h11'), tone: p(cupSoda + 'z') },
        Beer: { line: p('M5.5 8.5h10v10a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z') + p('M15.5 11H17a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-1.5') + p('M5 8.5a2.5 2.5 0 0 1 2-4.2A3 3 0 0 1 12 4a2.5 2.5 0 0 1 4 1.5 1.5 1.5 0 0 1 0 3') + p('M9 12v6') + p('M12 12v6'), tone: p('M5.5 8.5h10v10a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z') },
        GlassWater: { line: p('M5.5 3.5h13L16.9 19.7a2 2 0 0 1-2 1.8H9.1a2 2 0 0 1-2-1.8z') + p('M6.3 10.5c1.9-1 3.8-1 5.7 0s3.8 1 5.7 0'), tone: p('M6.3 10.5c1.9-1 3.8-1 5.7 0s3.8 1 5.7 0l-.8 9.2a2 2 0 0 1-2 1.8H9.1a2 2 0 0 1-2-1.8z') },
        Sandwich: { line: p('M3.5 9.5a2 2 0 0 1 1.5-2l6.5-3.2a1.5 1.5 0 0 1 1 0l6.5 3.2a2 2 0 0 1 1.5 2v.5h-17z') + p('M3.5 13c1.4 0 1.4 1 2.8 1s1.4-1 2.8-1 1.4 1 2.8 1 1.4-1 2.8-1 1.4 1 2.8 1 1.4-1 2.8-1') + rect(3.5, 16.5, 17, 4, 1.5), tone: p('M3.5 9.5a2 2 0 0 1 1.5-2l6.5-3.2a1.5 1.5 0 0 1 1 0l6.5 3.2a2 2 0 0 1 1.5 2v.5h-17z') + rect(3.5, 16.5, 17, 4, 1.5) },
        Banana: { line: p('M3.5 12.5c1.5 4 6 6.5 10.5 5.5 4-1 6.5-4.5 6.5-9.5L19 5c0 4.5-2.5 7.5-6.5 8.5-3.5.8-6.5 0-9-1z') + p('M19 5l.5-2H21'), tone: p('M3.5 12.5c1.5 4 6 6.5 10.5 5.5 4-1 6.5-4.5 6.5-9.5L19 5c0 4.5-2.5 7.5-6.5 8.5-3.5.8-6.5 0-9-1z') },
        Cherry: { line: c(7, 17.5, 3.5) + c(16.5, 16.5, 3.5) + p('M7 14c1-4 4-8 8.5-10.5') + p('M16.5 13c-.5-3.5-1-6.5-1-9.5') + p('M15.5 3.5c1.5-.5 4 0 5 1.5-1.5.8-3.5.5-5-1.5z'), tone: c(7, 17.5, 3.5) + c(16.5, 16.5, 3.5) },
        Citrus: { line: ring + c(12, 12, 7) + [0, 60, 120, 180, 240, 300].map((a) => p(`M12 12L${polar(7, a - 90)}`)).join(''), tone: c(12, 12, 7) },
        Grape: { line: c(6.5, 9, 2.5) + c(12, 9, 2.5) + c(17.5, 9, 2.5) + c(9.25, 13.5, 2.5) + c(14.75, 13.5, 2.5) + c(12, 18, 2.5) + p('M12 6.5V3') + p('M12 4.5c1-1.5 3-2 5-1.5-.8 1.5-2.8 2-5 1.5z'), tone: c(6.5, 9, 2.5) + c(12, 9, 2.5) + c(17.5, 9, 2.5) + c(9.25, 13.5, 2.5) + c(14.75, 13.5, 2.5) + c(12, 18, 2.5) },
        Croissant: { line: p('M9 6.5c2-1 4-1 6 0l-1.5 9h-3z') + p('M8.5 7.5C5 8.5 3 11 3.5 14.5l6.5-1z') + p('M15.5 7.5c3.5 1 5.5 3.5 5 7l-6.5-1z') + p('M3.5 14.5c-.5 2 .5 3.5 2 4') + p('M20.5 14.5c.5 2-.5 3.5-2 4'), tone: p('M9 6.5c2-1 4-1 6 0l-1.5 9h-3z') },
        CakeSlice: { line: p('M3.5 20.5V12.5L20.5 6v14.5z') + p('M3.5 16h17') + c(16.5, 5, 1.5), tone: p('M3.5 20.5V12.5L20.5 6v14.5z') },
        IceCream: { line: p('M7 11.5l4.1 9.4a1 1 0 0 0 1.8 0l4.1-9.4') + p('M17 7.5a5 5 0 0 0-10 0') + p('M17 7.5a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4'), tone: p('M17 7.5a5 5 0 0 0-10 0 2 2 0 0 0 0 4h10a2 2 0 0 0 0-4z') },
        Candy: { line: turn(-45, c(12, 12, 4) + p('M8 12L4 9.5v5z') + p('M16 12l4-2.5v5z') + p('M10.5 8.3l3 7.4')), tone: turn(-45, c(12, 12, 4)) },
        Salad: { line: p(bowlShape) + p('M7.5 12a4.5 4.5 0 0 1 6.5-4') + p('M13 12a4 4 0 0 1 6.5-3') + p('M10 12c-.5-3 1-6 4.5-7.5.5 3.5-1 6-4.5 7.5z'), tone: p(bowlShape) },
        Popcorn: { line: p('M5.5 9l1.5 11.5a1 1 0 0 0 1 .9h8a1 1 0 0 0 1-.9L18.5 9') + p('M10 9l.5 12.4') + p('M14 9l-.5 12.4') + p('M5.5 9a2.5 2.5 0 0 1 1-4.7 3 3 0 0 1 5.5-1.3 3 3 0 0 1 5.5 1.3 2.5 2.5 0 0 1 1 4.7'), tone: p('M5.5 9a2.5 2.5 0 0 1 1-4.7 3 3 0 0 1 5.5-1.3 3 3 0 0 1 5.5 1.3 2.5 2.5 0 0 1 1 4.7z') },
        Drumstick: { line: '<ellipse cx="14.5" cy="9.5" rx="6.5" ry="5" transform="rotate(-45 14.5 9.5)"/>' + p('M10.5 13.5L6.6 17.4') + c(6.36, 19.2, 1.3) + c(4.8, 17.64, 1.3), tone: '<ellipse cx="14.5" cy="9.5" rx="6.5" ry="5" transform="rotate(-45 14.5 9.5)"/>' },
        Pepper: { line: p('M17 6.5c-2.5 0-4 2-4.5 4.5-.8 4-4 7.5-9 9.5 6.5 1.5 13-1.5 14.5-7.5.6-2.5-.2-6.5-1-6.5z') + p('M17 6.5c0-2 1-3.5 3-4'), tone: p('M17 6.5c-2.5 0-4 2-4.5 4.5-.8 4-4 7.5-9 9.5 6.5 1.5 13-1.5 14.5-7.5.6-2.5-.2-6.5-1-6.5z') },
        Noodles: { line: p(bowlShape) + p('M12 9.5L19.5 2.5') + p('M14.5 10l6.5-5') + p('M7 12V9c0-1 1-1.5 1-2.5') + p('M10 12V8.5c0-1 1-1.5 1-2.5'), tone: p(bowlShape) },
        Tea: { line: p('M4.5 10h12v2.5a6 6 0 0 1-12 0z') + p('M16.5 11h1.5a2.25 2.25 0 0 1 0 4.5h-2') + p('M3 20.5h15.5') + p('M10.5 10V5') + rect(9.25, 2.5, 2.5, 2.5, 0.5), tone: p('M4.5 10h12v2.5a6 6 0 0 1-12 0z') },
        Bottle: { line: p('M9.5 2.5h5v3l1.5 2.5V20a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 20V8l1.5-2.5z') + p('M8 12h8') + p('M8 16h8') + p('M9.5 4.5h5'), tone: p('M8 12h8v4H8z') },
    },
    Health: {
        HeartPulse: { line: p(heart) + p('M7 12h2l1.5-2.5 2.5 5 1.5-2.5H17'), tone: p(heart) },
        Stethoscope: { line: p('M5 3.5h-.5A1.5 1.5 0 0 0 3 5v4a5 5 0 0 0 10 0V5a1.5 1.5 0 0 0-1.5-1.5H11') + p('M8 14v1.5a5 5 0 0 0 10 0V14') + c(18, 11.5, 2.5), tone: c(18, 11.5, 2.5) },
        Pill: { line: p('M10.5 20.2a4.2 4.2 0 0 1-6-6l9.7-9.7a4.2 4.2 0 0 1 6 6z') + p('M9.35 9.35l5.3 5.3'), tone: p('M10.5 20.2a4.2 4.2 0 0 1-6-6l9.7-9.7a4.2 4.2 0 0 1 6 6z') },
        FirstAid: { line: rect(2.5, 7, 19, 13.5, 3) + p('M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7') + p('M12 10.5v6') + p('M9 13.5h6'), tone: rect(2.5, 7, 19, 13.5, 3) },
        Syringe: { line: `<g transform="rotate(45 12 12)">${rect(9.5, 5, 5, 11, 1.5)}${p('M12 5V2.5')}${p('M10 2.5h4')}${p('M12 16v5.5')}${p('M9.5 8.5h2')}${p('M9.5 11.5h2')}</g>`, tone: `<g transform="rotate(45 12 12)">${rect(9.5, 5, 5, 11, 1.5)}</g>` },
        Bandage: { line: `<g transform="rotate(-45 12 12)">${rect(2.5, 8, 19, 8, 4)}${p('M8.5 8v8')}${p('M15.5 8v8')}${dot(11, 11)}${dot(13, 11)}${dot(11, 13)}${dot(13, 13)}</g>`, tone: `<g transform="rotate(-45 12 12)">${rect(2.5, 8, 19, 8, 4)}</g>` },
        Ambulance: { line: p('M5.5 17.5h-1a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2H14v13') + p('M9.5 17.5H15') + p('M14 8.5h3.1a1.5 1.5 0 0 1 1.2.6l2.4 3.2a1.5 1.5 0 0 1 .3.9V16a1.5 1.5 0 0 1-1.5 1.5H19') + c(7.5, 17.5, 2) + c(17, 17.5, 2) + p('M8.25 8v5') + p('M5.75 10.5h5'), tone: p('M4.5 4.5H14v11H2.5v-9a2 2 0 0 1 2-2z') },
        MedicalCross: { line: p('M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z'), tone: p('M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z') },
        Dna: { line: p('M7 2.5c0 5 10 5 10 9.5s-10 4.5-10 9.5') + p('M17 2.5c0 5-10 5-10 9.5s10 4.5 10 9.5') + p('M8 5h8') + p('M8 19h8') },
        Virus: { line: c(12, 12, 5.5) + Array.from({ length: 8 }, (_, i) => p(`M${polar(5.5, i * 45)}L${polar(8.25, i * 45)}`) + p(`M${polar(8.4, i * 45 - 8)}L${polar(8.4, i * 45 + 8)}`)).join('') + dot(10, 10.5) + dot(13.5, 13), tone: c(12, 12, 5.5) },
        Tooth: { line: p('M12 5.5c-1.5-1.5-3-2-4.5-2C5 3.5 4 5.5 4 8c0 2.5 1 4 1.5 6.5.4 2.3.8 6.5 2.5 6.5 2 0 2-5 4-5s2 5 4 5c1.7 0 2.1-4.2 2.5-6.5C19 12 20 10.5 20 8c0-2.5-1-4.5-3.5-4.5-1.5 0-3 .5-4.5 2z'), tone: p('M12 5.5c-1.5-1.5-3-2-4.5-2C5 3.5 4 5.5 4 8c0 2.5 1 4 1.5 6.5.4 2.3.8 6.5 2.5 6.5 2 0 2-5 4-5s2 5 4 5c1.7 0 2.1-4.2 2.5-6.5C19 12 20 10.5 20 8c0-2.5-1-4.5-3.5-4.5-1.5 0-3 .5-4.5 2z') },
        Bone: { line: turn(-45, p('M7.5 10.75h9a2.25 2.25 0 1 1 2.75 1.25 2.25 2.25 0 1 1-2.75 1.25h-9A2.25 2.25 0 1 1 4.75 12 2.25 2.25 0 1 1 7.5 10.75z')), tone: turn(-45, p('M7.5 10.75h9a2.25 2.25 0 1 1 2.75 1.25 2.25 2.25 0 1 1-2.75 1.25h-9A2.25 2.25 0 1 1 4.75 12 2.25 2.25 0 1 1 7.5 10.75z')) },
        Ribbon: { line: p('M9.5 14.5C7.8 12.2 6.5 10 6.5 7.5a5.5 5.5 0 0 1 11 0c0 2.5-1.3 4.7-3 7l4 5.5-2.5 1.5L12 16l-4 5.5-2.5-1.5z') + p('M12 12c-1.3-1.6-2-3-2-4.5a2 2 0 0 1 4 0c0 1.5-.7 2.9-2 4.5'), tone: p('M9.5 14.5C7.8 12.2 6.5 10 6.5 7.5a5.5 5.5 0 0 1 11 0c0 2.5-1.3 4.7-3 7l4 5.5-2.5 1.5L12 16l-4 5.5-2.5-1.5z') },
        PillBottle: { line: rect(4.5, 2.5, 15, 4.5, 1.5) + p('M6 7v12a2.5 2.5 0 0 0 2.5 2.5h7A2.5 2.5 0 0 0 18 19V7') + p('M18 11h-4a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h4'), tone: rect(4.5, 2.5, 15, 4.5, 1.5) },
    },
    'Home and buildings': {
        Building: { line: p('M5 20.5V5.5A2.5 2.5 0 0 1 7.5 3h5A2.5 2.5 0 0 1 15 5.5v15') + p('M15 10h2.5A2.5 2.5 0 0 1 20 12.5v8') + p('M3 20.5h18') + p('M8.5 7.5h3') + p('M8.5 11h3') + p('M8.5 14.5h3'), tone: p('M5 20.5V5.5A2.5 2.5 0 0 1 7.5 3h5A2.5 2.5 0 0 1 15 5.5v15z') },
        Home: { line: p('M4.5 10v8.5A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5V10') + p('M2.5 11.5l8.4-7.4a1.7 1.7 0 0 1 2.2 0l8.4 7.4') + p('M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21'), tone: p('M4.5 10l6.4-5.9a1.7 1.7 0 0 1 2.2 0l6.4 5.9v8.5A2.5 2.5 0 0 1 17 21H7a2.5 2.5 0 0 1-2.5-2.5z') },
        Store: { line: p('M4 11v7.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V11') + p('M3 8.5l1.4-3.7a2 2 0 0 1 1.9-1.3h11.4a2 2 0 0 1 1.9 1.3L21 8.5a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 8.5z') + p('M9.5 21v-3.5a2.5 2.5 0 0 1 5 0V21'), tone: p('M3 8.5l1.4-3.7a2 2 0 0 1 1.9-1.3h11.4a2 2 0 0 1 1.9 1.3L21 8.5a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 8.5z') },
        Landmark: { line: p('M3.5 8.2l7.8-4.5a1.5 1.5 0 0 1 1.4 0l7.8 4.5a.5.5 0 0 1-.2.9H3.7a.5.5 0 0 1-.2-.9z') + p('M5.5 12v5') + p('M9.83 12v5') + p('M14.17 12v5') + p('M18.5 12v5') + p('M3 20.5h18'), tone: p('M3.5 8.2l7.8-4.5a1.5 1.5 0 0 1 1.4 0l7.8 4.5a.5.5 0 0 1-.2.9H3.7a.5.5 0 0 1-.2-.9z') },
        School: { line: p('M2.5 20.5h19') + p('M5.5 20.5V10.3a1 1 0 0 1 .4-.8L12 5l6.1 4.5a1 1 0 0 1 .4.8v10.2') + p('M10 20.5v-3a2 2 0 0 1 4 0v3') + c(12, 11, 1.75) + p('M12 5V2.5h3'), tone: p('M5.5 20.5V10.3a1 1 0 0 1 .4-.8L12 5l6.1 4.5a1 1 0 0 1 .4.8v10.2z') },
        Factory: { line: p('M3 20.5V10l5 3v-3l5 3v-3l5 3V4a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v16.5z') + p('M7 17h1') + p('M11 17h1') + p('M15 17h1'), tone: p('M3 20.5V10l5 3v-3l5 3v-3l5 3V4a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v16.5z') },
        Warehouse: { line: p('M3 20.5V8.8a1 1 0 0 1 .6-.9l8-3.6a1 1 0 0 1 .8 0l8 3.6a1 1 0 0 1 .6.9v11.7') + p('M7 20.5v-8h10v8') + p('M7 15.25h10') + p('M7 18h10'), tone: p('M3 20.5V8.8a1 1 0 0 1 .6-.9l8-3.6a1 1 0 0 1 .8 0l8 3.6a1 1 0 0 1 .6.9v11.7z') },
        Hospital: { line: p('M4.5 20.5V6A2.5 2.5 0 0 1 7 3.5h10A2.5 2.5 0 0 1 19.5 6v14.5') + p('M2.5 20.5h19') + p('M12 7v5') + p('M9.5 9.5h5') + p('M10 20.5V17a2 2 0 0 1 4 0v3.5'), tone: p('M4.5 20.5V6A2.5 2.5 0 0 1 7 3.5h10A2.5 2.5 0 0 1 19.5 6v14.5z') },
        Buildings: { line: p('M3 20.5v-9A1.5 1.5 0 0 1 4.5 10h4V5A1.5 1.5 0 0 1 10 3.5h4A1.5 1.5 0 0 1 15.5 5v3.5h4A1.5 1.5 0 0 1 21 10v10.5') + towerBase + p('M8.5 10v10.5') + p('M15.5 8.5v12') + p('M11 7h2') + p('M11 10.5h2') + p('M11 14h2') + dot(5.75, 13.5) + dot(5.75, 16.5) + dot(18.25, 12) + dot(18.25, 15), tone: p('M3 20.5v-9A1.5 1.5 0 0 1 4.5 10h4V5A1.5 1.5 0 0 1 10 3.5h4A1.5 1.5 0 0 1 15.5 5v3.5h4A1.5 1.5 0 0 1 21 10v10.5z') },
        OfficeBuilding: { line: p('M5 20.5V5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v15') + p('M3 20.5h18') + dot(9, 7) + dot(12, 7) + dot(15, 7) + dot(9, 10.5) + dot(12, 10.5) + dot(15, 10.5) + dot(9, 14) + dot(15, 14) + p('M10.5 20.5v-3h3v3'), tone: p('M5 20.5V5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v15z') },
        Hotel: { line: p('M4.5 20.5v-15A2.5 2.5 0 0 1 7 3h10a2.5 2.5 0 0 1 2.5 2.5v15') + towerBase + p('M9.5 7v6') + p('M14.5 7v6') + p('M9.5 10h5') + p('M10 20.5v-3a2 2 0 0 1 4 0v3'), tone: p('M4.5 20.5v-15A2.5 2.5 0 0 1 7 3h10a2.5 2.5 0 0 1 2.5 2.5v15z') },
        Door: { line: p('M5.5 20.5V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v15.5') + p('M3 20.5h18') + dot(15, 12.5), tone: p('M5.5 20.5V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v15.5z') },
        DoorOpen: { line: p('M13.5 4.5H16a2 2 0 0 1 2 2v14') + p('M2.5 20.5h3') + p('M13.5 20.5h8') + p('M13.5 4.6v15.9a.9.9 0 0 1-1.1.9L5.5 20V5.8a1.8 1.8 0 0 1 1.4-1.8l4.3-1.1a1.8 1.8 0 0 1 2.3 1.7z') + dot(10.5, 12), tone: p('M13.5 4.6v15.9a.9.9 0 0 1-1.1.9L5.5 20V5.8a1.8 1.8 0 0 1 1.4-1.8l4.3-1.1a1.8 1.8 0 0 1 2.3 1.7z') },
        Church: { line: p('M12 2.5v4') + p('M10.25 4.25h3.5') + p('M6.5 11.5L12 6.5l5.5 5') + p('M7.5 10.6v9.9') + p('M16.5 10.6v9.9') + p('M7.5 14h-3a1 1 0 0 0-1 1v5.5') + p('M16.5 14h3a1 1 0 0 1 1 1v5.5') + towerBase + p('M10 20.5v-3a2 2 0 0 1 4 0v3'), tone: p('M7.5 10.6L12 6.5l4.5 4.1v9.9h-9z') },
        Mosque: { line: p('M7 13.5c0-3.5 5-4.5 5-8 0 3.5 5 4.5 5 8') + p('M12 5.5V3') + p('M6 13.5h12') + p('M7 13.5v7') + p('M17 13.5v7') + p('M3.5 20.5v-10') + p('M2.75 10.5L3.5 8l.75 2.5z') + p('M20.5 20.5v-10') + p('M19.75 10.5L20.5 8l.75 2.5z') + towerBase + p('M10.5 20.5V18a1.5 1.5 0 0 1 3 0v2.5'), tone: p('M7 13.5c0-3.5 5-4.5 5-8 0 3.5 5 4.5 5 8z') },
        Bed: { line: p('M2.5 5v15') + p('M2.5 16h19v4') + p('M10.5 16V9.5H19a2.5 2.5 0 0 1 2.5 2.5v4') + rect(4.5, 11, 4, 3, 1.25), tone: p('M10.5 16V9.5H19a2.5 2.5 0 0 1 2.5 2.5v4z') },
        Sofa: { line: p('M5 9.5V7a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7v2.5') + p('M2.5 16a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2v-4.5a2 2 0 0 0-4 0V13a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 6.5 13v-1.5a2 2 0 0 0-4 0z') + p('M5 18v2') + p('M19 18v2'), tone: p('M2.5 16a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2v-4.5a2 2 0 0 0-4 0V13a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 6.5 13v-1.5a2 2 0 0 0-4 0z') },
        University: { line: p('M2.5 8a1 1 0 0 1 1-1H5a2 2 0 0 0 1.1-.4l4.8-3.3a2 2 0 0 1 2.2 0l4.8 3.3A2 2 0 0 0 19 7h1.5a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z') + p('M10 21v-3a2 2 0 0 1 4 0v3') + c(12, 10.5, 2) + dot(6, 12) + dot(6, 16) + dot(18, 12) + dot(18, 16), tone: p('M2.5 8a1 1 0 0 1 1-1H5a2 2 0 0 0 1.1-.4l4.8-3.3a2 2 0 0 1 2.2 0l4.8 3.3A2 2 0 0 0 19 7h1.5a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z') },
        Tent: { line: p('M2.5 20.5h19') + p('M4 20.5L12 5.5l8 15') + p('M9 20.5l3-5 3 5') + p('M10.5 3l1.5 2.5L13.5 3'), tone: p('M4 20.5L12 5.5l8 15z') },
        Castle: { line: p('M3.5 20.5V5h3v2.5H9V5h6v2.5h2.5V5h3v15.5') + p('M2.5 20.5h19') + p('M10 20.5V17a2 2 0 0 1 4 0v3.5') + p('M7.5 12v1.5') + p('M16.5 12v1.5'), tone: p('M3.5 20.5V5h3v2.5H9V5h6v2.5h2.5V5h3v15.5z') },
        HousePlus: { line: homeWalls + p('M12 12.5v5') + p('M9.5 15h5'), tone: homeTone },
        Bath: { line: p('M2.5 12h19') + p('M20 12v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5.5a2 2 0 0 1 3.5-1.3') + p('M10 4.5L7.5 7') + p('M7 19v2') + p('M17 19v2'), tone: p('M4 12h16v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z') },
        Lamp: { line: p('M8.7 3h6.6a1 1 0 0 1 .9.6l3 6.5a.6.6 0 0 1-.5.9H5.3a.6.6 0 0 1-.5-.9l3-6.5a1 1 0 0 1 .9-.6z') + p('M12 11v9.5') + p('M8 20.5h8'), tone: p('M8.7 3h6.6a1 1 0 0 1 .9.6l3 6.5a.6.6 0 0 1-.5.9H5.3a.6.6 0 0 1-.5-.9l3-6.5a1 1 0 0 1 .9-.6z') },
        Toilet: { line: rect(3.5, 2.5, 5, 8.5, 1.5) + p('M3.5 11H20a.5.5 0 0 1 .5.5 6 6 0 0 1-6 6H14l.5 4H7l.5-4') + p('M8.5 17.5a5 5 0 0 1-5-5V11'), tone: rect(3.5, 2.5, 5, 8.5, 1.5) },
        Shower: { line: p('M5 21V6.5A3.5 3.5 0 0 1 8.5 3h1A3.5 3.5 0 0 1 13 6.5') + p('M9 10.5a4 4 0 0 1 8 0z') + dot(10, 14) + dot(13, 14) + dot(16, 14) + dot(11.5, 17) + dot(14.5, 17) + dot(13, 20), tone: p('M9 10.5a4 4 0 0 1 8 0z') },
        Refrigerator: { line: rect(5, 2.5, 14, 19, 3) + p('M5 9.5h14') + p('M8.5 5.5V7') + p('M8.5 12.5v3'), tone: rect(5, 2.5, 14, 19, 3) },
        WashingMachine: { line: rect(3.5, 2.5, 17, 19, 3) + p('M3.5 7h17') + c(12, 14, 4.5) + dot(7, 4.75) + dot(10, 4.75) + p('M9 15c1 .8 2 .8 3 0s2-.8 3 0'), tone: c(12, 14, 4.5) },
        Microwave: { line: rect(2.5, 4.5, 19, 14.5, 3) + rect(5.5, 7.5, 9.5, 8.5, 1.5) + p('M18 7.5v8.5') + p('M5 19v2') + p('M19 19v2'), tone: rect(5.5, 7.5, 9.5, 8.5, 1.5) },
        AirVent: { line: p('M6 12.5H5a2.5 2.5 0 0 1-2.5-2.5V6A2.5 2.5 0 0 1 5 3.5h14A2.5 2.5 0 0 1 21.5 6v4a2.5 2.5 0 0 1-2.5 2.5h-1') + p('M6 8.5h12') + p('M10 12.5V17a2 2 0 1 1-3.4-1.4') + p('M14 12.5V18a2.5 2.5 0 1 0 4.3-1.7'), tone: p('M5 3.5h14A2.5 2.5 0 0 1 21.5 6v4a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 10V6A2.5 2.5 0 0 1 5 3.5z') },
        Blinds: { line: p('M3 3.5h18') + p('M4.5 3.5v12h15v-12') + p('M4.5 7.5h15') + p('M4.5 11.5h15') + p('M7 15.5v3') + c(7, 19.75, 1.25), tone: p('M4.5 3.5h15v12h-15z') },
        Stairs: { line: p('M3 20.5h4.5V16H12v-4.5h4.5V7H21'), tone: p('M3 20.5h4.5V16H12v-4.5h4.5V7H21v13.5z') },
        Elevator: { line: rect(3.5, 2.5, 17, 19, 3) + p('M3.5 9.5h17') + p('M12 9.5v12') + p('M7.5 7l1.75-2L11 7') + p('M13 5l1.75 2 1.75-2'), tone: p('M3.5 9.5h17v9a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3z') },
        Chair: { line: p('M7 21.5V3.5') + p('M7 12.5h9.5a1.5 1.5 0 0 1 1.5 1.5v7.5') + p('M7 17h11') + p('M7 3.5h2.5V12.5'), tone: p('M7 3.5h2.5v9H7z') },
        Broom: { line: p('M20.5 3.5l-6.5 6.5') + p('M15 11.5L12.5 9l-4 1.5L3 16l5 5 5.5-5.5z') + p('M7 14l3 3') + p('M5.5 18.5l1.5-1.5') + p('M8 21l2-2'), tone: p('M15 11.5L12.5 9l-4 1.5L3 16l5 5 5.5-5.5z') },
        Faucet: { line: p('M4.5 11.5V9a1 1 0 0 1 1-1h9a4 4 0 0 1 4 4v1') + p('M10 8V5') + p('M7.5 5h5') + p('M3 6.5v7') + p('M18.5 16.5v1') + p('M18.5 20v1.5'), tone: p('M4.5 11.5V9a1 1 0 0 1 1-1h9a4 4 0 0 1 4 4v1h-3v-1a1 1 0 0 0-1-1H5z') },
    },
    Layout: {
        PanelLeft: { line: sq + p('M9 3.5v17'), tone: p('M9 3.5H7.5a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4H9z') },
        Columns: { line: sq + p('M9.17 3.5v17') + p('M14.83 3.5v17'), tone: sq },
        LayoutList: { line: rect(3.5, 4, 6, 6, 1.75) + rect(3.5, 14, 6, 6, 1.75) + p('M13 5.5h7.5') + p('M13 8.5h5') + p('M13 15.5h7.5') + p('M13 18.5h5'), tone: rect(3.5, 4, 6, 6, 1.75) + rect(3.5, 14, 6, 6, 1.75) },
        LayoutGrid: { line: rect(3.5, 3.5, 7, 7, 2) + rect(13.5, 3.5, 7, 7, 2) + rect(3.5, 13.5, 7, 7, 2) + rect(13.5, 13.5, 7, 7, 2), tone: rect(3.5, 3.5, 7, 7, 2) + rect(13.5, 13.5, 7, 7, 2) },
        Bookmark: { line: p('M6 5.5A2.5 2.5 0 0 1 8.5 3h7A2.5 2.5 0 0 1 18 5.5V21l-6-4-6 4z'), tone: p('M6 5.5A2.5 2.5 0 0 1 8.5 3h7A2.5 2.5 0 0 1 18 5.5V21l-6-4-6 4z') },
        LayoutDashboard: { line: rect(3.5, 3.5, 7, 9, 2) + rect(13.5, 3.5, 7, 5, 2) + rect(13.5, 11.5, 7, 9, 2) + rect(3.5, 15.5, 7, 5, 2), tone: rect(3.5, 3.5, 7, 9, 2) + rect(13.5, 11.5, 7, 9, 2) },
        PanelRight: { line: sq + p('M15 3.5v17'), tone: p('M15 3.5h1.5a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4H15z') },
        PanelBottom: { line: sq + p('M3.5 15h17'), tone: p('M3.5 15h17v1.5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4z') },
        AppWindow: { line: sq + p('M3.5 8.5h17') + dot(7, 6) + dot(9.5, 6), tone: p('M3.5 8.5v-1a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v1z') },
        Rows: { line: sq + p('M3.5 9.17h17') + p('M3.5 14.83h17'), tone: sq },
        List: { line: p('M9 6.5h11') + p('M9 12h11') + p('M9 17.5h11') + dot(4.5, 6.5) + dot(4.5, 12) + dot(4.5, 17.5) },
        Layers: { line: p('M11.2 3.2a2 2 0 0 1 1.6 0l7.6 3.5a.5.5 0 0 1 0 .9l-7.6 3.5a2 2 0 0 1-1.6 0L3.6 7.6a.5.5 0 0 1 0-.9z') + p('M3.5 12l7.7 3.6a2 2 0 0 0 1.6 0l7.7-3.6') + p('M3.5 16.5l7.7 3.6a2 2 0 0 0 1.6 0l7.7-3.6'), tone: p('M11.2 3.2a2 2 0 0 1 1.6 0l7.6 3.5a.5.5 0 0 1 0 .9l-7.6 3.5a2 2 0 0 1-1.6 0L3.6 7.6a.5.5 0 0 1 0-.9z') },
        PanelLeftClose: { line: sq + p('M9 3.5v17') + p('M15.5 9.5L13 12l2.5 2.5'), tone: panelLeftTone },
        PanelLeftOpen: { line: sq + p('M9 3.5v17') + p('M13 9.5l2.5 2.5-2.5 2.5'), tone: panelLeftTone },
        PanelTop: { line: sq + p('M3.5 9h17'), tone: p('M3.5 9V7.5a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4V9z') },
        SunMoon: { line: c(12, 12, 4.5) + p('M12 7.5v9') + p('M12 2.5V4') + p('M12 20v1.5') + p('M2.5 12H4') + p('M5.3 5.3l1.05 1.05') + p('M5.3 18.7l1.05-1.05'), tone: p('M12 7.5a4.5 4.5 0 0 1 0 9z') },
        Tabs: { line: sq + p('M10 9h10.5') + p('M10 3.5V9') + p('M15.25 3.5V9'), tone: p('M10 3.5H7.5a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4V9H10z') },
        PanelRightClose: { line: sq + p('M15 3.5v17') + p('M8.5 9.5L11 12l-2.5 2.5'), tone: panelRightTone },
        PanelRightOpen: { line: sq + p('M15 3.5v17') + p('M11 9.5L8.5 12l2.5 2.5'), tone: panelRightTone },
        LayoutTemplate: { line: rect(3.5, 3.5, 17, 6.5, 2) + rect(3.5, 13, 8, 7.5, 2) + rect(14.5, 13, 6, 7.5, 2), tone: rect(3.5, 3.5, 17, 6.5, 2) },
        Columns2: { line: sq + p('M12 3.5v17'), tone: p('M12 3.5H7.5a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4H12z') },
        SeparatorHorizontal: { line: p('M3.5 12h17') + p('M8.5 7L12 3.5 15.5 7') + p('M8.5 17l3.5 3.5 3.5-3.5') },
        BookmarkCheck: { line: p(bookmarkBody) + p('M9.5 10l2 2 3.5-4'), tone: p(bookmarkBody) },
        BookmarkPlus: { line: p(bookmarkBody) + p('M12 7v6') + p('M9 10h6'), tone: p(bookmarkBody) },
        ListTree: { line: p('M8 6h12.5') + p('M13 12h7.5') + p('M13 18h7.5') + p('M4.5 4.5V16a2 2 0 0 0 2 2H10') + p('M4.5 10a2 2 0 0 0 2 2H10') },
        ListPlus: { line: p('M3.5 6h12') + p('M3.5 12h12') + p('M3.5 18h8') + p('M18 15v6') + p('M15 18h6') },
        InputField: { line: rect(2.5, 6.5, 19, 11, 3) + p('M6.5 12h5') + p('M14.5 9v6'), tone: rect(2.5, 6.5, 19, 11, 3) },
        PanelBottomClose: { line: sq + p('M3.5 15h17') + p('M9.5 8l2.5 2.5L14.5 8'), tone: p('M3.5 15h17v1.5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4z') },
        PanelBottomOpen: { line: sq + p('M3.5 15h17') + p('M9.5 10.5L12 8l2.5 2.5'), tone: p('M3.5 15h17v1.5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4z') },
        LayoutPanelLeft: { line: rect(3.5, 3.5, 8, 17, 2) + rect(14.5, 3.5, 6, 7, 2) + rect(14.5, 13.5, 6, 7, 2), tone: rect(3.5, 3.5, 8, 17, 2) },
        SquareSplitHorizontal: { line: p('M8.5 20.5h-1a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4h1') + p('M15.5 3.5h1a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-1') + p('M12 2.5v19') },
        SquareSplitVertical: { line: turn(90, p('M8.5 20.5h-1a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4h1') + p('M15.5 3.5h1a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-1') + p('M12 2.5v19')) },
        Masonry: { line: rect(3.5, 3.5, 7, 10, 2) + rect(3.5, 16.5, 7, 4, 1.5) + rect(13.5, 3.5, 7, 4, 1.5) + rect(13.5, 10.5, 7, 10, 2), tone: rect(3.5, 3.5, 7, 10, 2) + rect(13.5, 10.5, 7, 10, 2) },
        SeparatorVertical: { line: p('M12 3.5v17') + p('M7 8.5L3.5 12 7 15.5') + p('M17 8.5l3.5 3.5-3.5 3.5') },
        AlignStartVertical: { line: alignStart },
        AlignCenterVertical: { line: alignCenter },
        AlignEndVertical: { line: mirrorX(alignStart) },
        AlignStartHorizontal: { line: transpose(alignStart) },
        AlignCenterHorizontal: { line: transpose(alignCenter) },
        AlignEndHorizontal: { line: flipY(transpose(alignStart)) },
        BookmarkMinus: { line: p(bookmarkBody) + p('M9 10h6'), tone: p(bookmarkBody) },
        BookmarkX: { line: p(bookmarkBody) + p('M9.5 7.5l5 5') + p('M14.5 7.5l-5 5'), tone: p(bookmarkBody) },
        ListCollapse: { line: p('M3.5 3.5L6 6 3.5 8.5') + p('M3.5 15.5L6 18l-2.5 2.5') + p('M10 6h10.5') + p('M10 12h10.5') + p('M10 18h10.5') },
        ListMinus: { line: p('M3.5 6h12') + p('M3.5 12h12') + p('M3.5 18h8') + p('M15 18h6') },
        ListX: { line: p('M3.5 6h12') + p('M3.5 12h12') + p('M3.5 18h8') + p('M15.5 15.5l5 5') + p('M20.5 15.5l-5 5') },
        SquareStack: { line: rect(10, 10, 10.5, 10.5, 3) + p('M6.75 16.5V9.5a2.75 2.75 0 0 1 2.75-2.75h7') + p('M3.5 13V6.5a3 3 0 0 1 3-3H13'), tone: rect(10, 10, 10.5, 10.5, 3) },
    },
    'Maps and travel': {
        Globe: { line: ring + p('M2.5 12h19') + p('M12 2.5c-2.5 2.6-3.8 5.8-3.8 9.5s1.3 6.9 3.8 9.5c2.5-2.6 3.8-5.8 3.8-9.5S14.5 5.1 12 2.5z'), tone: ring },
        MapPin: { line: p('M12 21.5s7-5.6 7-11.5a7 7 0 0 0-14 0c0 5.9 7 11.5 7 11.5z') + c(12, 10, 2.5), tone: p('M12 21.5s7-5.6 7-11.5a7 7 0 0 0-14 0c0 5.9 7 11.5 7 11.5z') },
        Map: { line: p('M9 4.5L3.7 6.6a1 1 0 0 0-.7 1v11.6a.6.6 0 0 0 .8.6L9 17.7l6 2.6 5.3-2.1a1 1 0 0 0 .7-1V5.6a.6.6 0 0 0-.8-.6L15 7.1z') + p('M9 4.5v13.2') + p('M15 7.1v13.2'), tone: p('M9 4.5L3.7 6.6a1 1 0 0 0-.7 1v11.6a.6.6 0 0 0 .8.6L9 17.7z') + p('M15 7.1l5.2-2.1a.6.6 0 0 1 .8.6v11.6a1 1 0 0 1-.7 1L15 20.3z') },
        Navigation: { line: p('M3.6 10.6l16.2-6.8a.3.3 0 0 1 .4.4l-6.8 16.2a.4.4 0 0 1-.8-.1l-1.4-6a1 1 0 0 0-.7-.7l-6-1.4a.4.4 0 0 1-.1-.8z'), tone: p('M3.6 10.6l16.2-6.8a.3.3 0 0 1 .4.4l-6.8 16.2a.4.4 0 0 1-.8-.1l-1.4-6a1 1 0 0 0-.7-.7l-6-1.4a.4.4 0 0 1-.1-.8z') },
        Compass: { line: ring + p('M15.8 8.2l-1.9 5.7-5.7 1.9 1.9-5.7z'), tone: ring },
        Locate: { line: c(12, 12, 7) + p('M12 2.5V5') + p('M12 19v2.5') + p('M2.5 12H5') + p('M19 12h2.5'), tone: c(12, 12, 7) },
        Route: { line: c(6, 18.5, 2.5) + c(18, 5.5, 2.5) + p('M8.5 18.5h7.5a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5'), tone: c(6, 18.5, 2.5) + c(18, 5.5, 2.5) },
        Ticket: { line: p('M3 8.5V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a3.5 3.5 0 0 0 0 7V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a3.5 3.5 0 0 0 0-7z') + p('M14.5 7.5V9') + p('M14.5 11.25v1.5') + p('M14.5 15v1.5'), tone: p('M3 8.5V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a3.5 3.5 0 0 0 0 7V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a3.5 3.5 0 0 0 0-7z') },
        MapPinPlus: { line: p(pinBody) + p('M12 7.5v5') + p('M9.5 10h5'), tone: p(pinBody) },
        LocateFixed: { line: c(12, 12, 7) + c(12, 12, 2.5) + p('M12 2.5V5') + p('M12 19v2.5') + p('M2.5 12H5') + p('M19 12h2.5'), tone: c(12, 12, 7) },
        Signpost: { line: p('M5.5 4.5h11L19 7l-2.5 2.5h-11z') + p('M18.5 12h-11L5 14.5 7.5 17h11z') + p('M12 2.5v2') + p('M12 9.5V12') + p('M12 17v4.5') + p('M9 21.5h6'), tone: p('M5.5 4.5h11L19 7l-2.5 2.5h-11z') },
        Earth: { line: ring + p('M7.5 3.7v1.8A2.5 2.5 0 0 0 10 8a2 2 0 0 1 2 2 2 2 0 0 0 4 0 2 2 0 0 1 2-2h2.6') + p('M21.2 14.5H17a2 2 0 0 0-2 2v4.4') + p('M11 21.4V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-.5a2 2 0 0 0-2-2H2.6'), tone: ring },
        Luggage: { line: rect(5, 6.5, 14, 13.5, 2.5) + p('M9 6.5V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5v2') + p('M9 10v6.5') + p('M15 10v6.5') + p('M8 20v1.5') + p('M16 20v1.5'), tone: rect(5, 6.5, 14, 13.5, 2.5) },
        PlaneTakeoff: { line: `<g transform="translate(0 -1.5) rotate(-18 12 13)">${planeSide}</g>` + p('M2.5 21h19') },
        PlaneLanding: { line: `<g transform="translate(0 -1) rotate(15 12 12)">${planeSide}</g>` + p('M2.5 21h19') },
        MapPinOff: { line: p('M7.69 4.48A7 7 0 0 1 19 10C19 11.77 18.37 13.51 17.49 15.08') + p('M5.24 8.19A7 7 0 0 0 5 10c0 5.9 7 11.5 7 11.5s1.75-1.4 3.5-3.54') + p('M3 3l18 18') },
        MapPinCheck: { line: p(pinBody) + p('M9.5 10l1.75 1.75 3.25-3.5'), tone: p(pinBody) },
        LocateOff: { line: arc(12, 12, 7, -120, 30) + arc(12, 12, 7, 60, 210) + p('M12 2.5V5') + p('M12 19v2.5') + p('M2.5 12H5') + p('M19 12h2.5') + p('M3 3l18 18') },
        NavigationOff: { line: p('M10 7.9l9.8-4.1a.3.3 0 0 1 .4.4L16.1 14') + p('M14.82 17l-1.42 3.4a.4.4 0 0 1-.8-.1l-1.4-6a1 1 0 0 0-.7-.7l-6-1.4a.4.4 0 0 1-.1-.8L3.6 10.6 7.2 9.09') + p('M3 3l18 18') },
        Waypoints: { line: c(12, 4.5, 2) + p('M10.6 5.9L5.9 10.6') + c(4.5, 12, 2) + p('M6.5 12h11') + c(19.5, 12, 2) + p('M18.1 13.4l-4.7 4.7') + c(12, 19.5, 2), tone: c(12, 4.5, 2) + c(4.5, 12, 2) + c(19.5, 12, 2) + c(12, 19.5, 2) },
        Passport: { line: rect(5, 2.5, 14, 19, 2.5) + c(12, 10, 3.25) + p('M12 6.75c-1 1-1.5 2-1.5 3.25s.5 2.25 1.5 3.25') + p('M12 6.75c1 1 1.5 2 1.5 3.25s-.5 2.25-1.5 3.25') + p('M8.75 10h6.5') + p('M9 17.5h6'), tone: rect(5, 2.5, 14, 19, 2.5) },
        Binoculars: { line: binocular(3) + binocular(14) + p('M10 9.5h4') + p('M10 13h4'), tone: binocular(3) + binocular(14) },
    },
    Media: {
        Image: { line: sq + c(9, 9, 1.75) + p('M20.5 15.5l-4-4a1.5 1.5 0 0 0-2.1 0L5.5 20.4'), tone: sq },
        Images: { line: rect(6.5, 6.5, 14, 14, 3.5) + p('M3.5 16V6.5a3 3 0 0 1 3-3H16') + c(11, 11, 1.5) + p('M20.5 16.5l-3-3a1.5 1.5 0 0 0-2.1 0L8.5 20.3'), tone: rect(6.5, 6.5, 14, 14, 3.5) },
        ImagePlus: { line: p('M20.5 12v4.5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4H12') + p('M15.5 5.5h5') + p('M18 3v5') + c(9, 9, 1.75) + p('M20.5 15.5l-4-4a1.5 1.5 0 0 0-2.1 0L5.5 20.4'), tone: p('M20.5 12v4.5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4H12V12z') },
        Camera: { line: p('M3 9a2.5 2.5 0 0 1 2.5-2.5h2l1.4-2a1.5 1.5 0 0 1 1.2-.6h3.8a1.5 1.5 0 0 1 1.2.6l1.4 2h2A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z') + c(12, 13, 3.5), tone: p('M3 9a2.5 2.5 0 0 1 2.5-2.5h2l1.4-2a1.5 1.5 0 0 1 1.2-.6h3.8a1.5 1.5 0 0 1 1.2.6l1.4 2h2A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z') },
        Music: { line: p('M9 18V5.6l11-2.1V15.5') + p('M9 9.1l11-2.1') + c(6.5, 18, 2.5) + c(17.5, 15.5, 2.5), tone: c(6.5, 18, 2.5) + c(17.5, 15.5, 2.5) },
        Play: { line: p('M7.5 5.4v13.2a1 1 0 0 0 1.5.9l10.6-6.6a1 1 0 0 0 0-1.8L9 4.5a1 1 0 0 0-1.5.9z'), tone: p('M7.5 5.4v13.2a1 1 0 0 0 1.5.9l10.6-6.6a1 1 0 0 0 0-1.8L9 4.5a1 1 0 0 0-1.5.9z') },
        Mic: { line: rect(9, 3, 6, 11, 3) + p('M5.5 11a6.5 6.5 0 0 0 13 0') + p('M12 17.5V21'), tone: rect(9, 3, 6, 11, 3) },
        Video: { line: rect(2.5, 6, 13, 12, 3) + p('M15.5 10.5l4.6-3a.9.9 0 0 1 1.4.8v7.4a.9.9 0 0 1-1.4.8l-4.6-3'), tone: rect(2.5, 6, 13, 12, 3) },
        Pause: { line: rect(6, 4.5, 4, 15, 1.5) + rect(14, 4.5, 4, 15, 1.5), tone: rect(6, 4.5, 4, 15, 1.5) + rect(14, 4.5, 4, 15, 1.5) },
        SkipForward: { line: p('M5 5.4v13.2a1 1 0 0 0 1.5.9l9.5-6.6a1 1 0 0 0 0-1.8L6.5 4.5a1 1 0 0 0-1.5.9z') + p('M19 5v14'), tone: p('M5 5.4v13.2a1 1 0 0 0 1.5.9l9.5-6.6a1 1 0 0 0 0-1.8L6.5 4.5a1 1 0 0 0-1.5.9z') },
        SkipBack: { line: p('M19 5.4v13.2a1 1 0 0 1-1.5.9L8 12.9a1 1 0 0 1 0-1.8l9.5-6.6a1 1 0 0 1 1.5.9z') + p('M5 5v14'), tone: p('M19 5.4v13.2a1 1 0 0 1-1.5.9L8 12.9a1 1 0 0 1 0-1.8l9.5-6.6a1 1 0 0 1 1.5.9z') },
        Volume: { line: p(speaker) + p('M15 9a4 4 0 0 1 0 6') + p('M18 6a8 8 0 0 1 0 12'), tone: p(speaker) },
        VolumeOff: { line: p(speaker) + p('M15.5 9.5l5 5') + p('M20.5 9.5l-5 5'), tone: p(speaker) },
        Headphones: { line: p('M3.5 14H6a1.5 1.5 0 0 1 1.5 1.5V19A1.5 1.5 0 0 1 6 20.5H5A1.5 1.5 0 0 1 3.5 19v-7a8.5 8.5 0 0 1 17 0v7a1.5 1.5 0 0 1-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5v-3.5A1.5 1.5 0 0 1 18 14h2.5'), tone: p('M3.5 14H6a1.5 1.5 0 0 1 1.5 1.5V19A1.5 1.5 0 0 1 6 20.5H5A1.5 1.5 0 0 1 3.5 19z') + p('M20.5 14H18a1.5 1.5 0 0 0-1.5 1.5V19a1.5 1.5 0 0 0 1.5 1.5h1a1.5 1.5 0 0 0 1.5-1.5z') },
        MicOff: { line: p('M15 9.5V6a3 3 0 0 0-5.6-1.5') + p('M9 9v2a3 3 0 0 0 4.6 2.5') + p('M18.5 11a6.5 6.5 0 0 1-.8 3.1') + p('M5.5 11a6.5 6.5 0 0 0 10.6 5') + p('M12 17.5V21') + p('M3.5 3.5l17 17') },
        CirclePlay: { line: ring + p('M10 8.6v6.8a.6.6 0 0 0 .9.5l5.3-3.4a.6.6 0 0 0 0-1l-5.3-3.4a.6.6 0 0 0-.9.5z'), tone: ring },
        CirclePause: { line: ring + p('M10 9v6') + p('M14 9v6'), tone: ring },
        Stop: { line: rect(5, 5, 14, 14, 3), tone: rect(5, 5, 14, 14, 3) },
        FastForward: { line: p('M3.5 6.6v10.8a.6.6 0 0 0 1 .5l7-5.4a.6.6 0 0 0 0-1l-7-5.4a.6.6 0 0 0-1 .5z') + p('M12 6.6v10.8a.6.6 0 0 0 1 .5l7-5.4a.6.6 0 0 0 0-1l-7-5.4a.6.6 0 0 0-1 .5z'), tone: p('M3.5 6.6v10.8a.6.6 0 0 0 1 .5l7-5.4a.6.6 0 0 0 0-1l-7-5.4a.6.6 0 0 0-1 .5z') + p('M12 6.6v10.8a.6.6 0 0 0 1 .5l7-5.4a.6.6 0 0 0 0-1l-7-5.4a.6.6 0 0 0-1 .5z') },
        Rewind: { line: mirrorX(p('M3.5 6.6v10.8a.6.6 0 0 0 1 .5l7-5.4a.6.6 0 0 0 0-1l-7-5.4a.6.6 0 0 0-1 .5z') + p('M12 6.6v10.8a.6.6 0 0 0 1 .5l7-5.4a.6.6 0 0 0 0-1l-7-5.4a.6.6 0 0 0-1 .5z')), tone: mirrorX(p('M3.5 6.6v10.8a.6.6 0 0 0 1 .5l7-5.4a.6.6 0 0 0 0-1l-7-5.4a.6.6 0 0 0-1 .5z') + p('M12 6.6v10.8a.6.6 0 0 0 1 .5l7-5.4a.6.6 0 0 0 0-1l-7-5.4a.6.6 0 0 0-1 .5z')) },
        Cast: { line: p('M3 8V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-5') + p('M3 16.5a3.5 3.5 0 0 1 3.5 3.5') + p('M3 12.5a7.5 7.5 0 0 1 7.5 7.5') + dot(3.5, 20) },
        Captions: { line: rect(2.5, 5, 19, 14, 3.5) + p('M6.5 11h3') + p('M12 11h5.5') + p('M6.5 15h7') + p('M16 15h1.5'), tone: rect(2.5, 5, 19, 14, 3.5) },
        Film: { line: sq + p('M7.5 3.5v17') + p('M16.5 3.5v17') + p('M3.5 8h4') + p('M3.5 12h4') + p('M3.5 16h4') + p('M16.5 8h4') + p('M16.5 12h4') + p('M16.5 16h4'), tone: rect(7.5, 3.5, 9, 17, 0) },
        VolumeLow: { line: p(speaker) + p('M15 9a4 4 0 0 1 0 6'), tone: p(speaker) },
        VideoOff: { line: p('M3.5 3.5l17 17') + p('M8 6h4.5a3 3 0 0 1 3 3v4.5') + p('M14.4 17.6a3 3 0 0 1-1.9.4h-7a3 3 0 0 1-3-3V9a3 3 0 0 1 1.6-2.7') + p('M15.5 10.5l4.6-3a.9.9 0 0 1 1.4.8v7.4a.9.9 0 0 1-.6.8') },
        CircleStop: inRing(rect(9, 9, 6, 6, 1.5)),
        RepeatOnce: { line: p('M17 3l3 3-3 3') + p('M4 11.5V10a4 4 0 0 1 4-4h12') + p('M7 21l-3-3 3-3') + p('M20 12.5V14a4 4 0 0 1-4 4H4') + p('M11 10.5l1.5-1v5') },
        ListMusic: { line: p('M3.5 5.5h12') + p('M3.5 10.5h12') + p('M3.5 15.5h7') + c(15.5, 17.5, 2.5) + p('M18 17.5V5l3 1.5'), tone: c(15.5, 17.5, 2.5) },
        Disc: inRing(c(12, 12, 1.5) + arc(12, 12, 5.5, 190, 250)),
        Radio: { line: rect(3, 8, 18, 12.5, 3) + p('M7 8l10-4.5') + c(15.5, 14.25, 2.75) + p('M6.5 11.5h3.5') + p('M6.5 14.25h3.5') + p('M6.5 17h3.5'), tone: rect(3, 8, 18, 12.5, 3) },
        Podcast: { line: c(12, 10.5, 1.75) + p('M8.5 14a5 5 0 1 1 7 0') + p('M7.4 17.8a8.5 8.5 0 1 1 9.2 0') + p('M11 16.5a1 1 0 0 1 2 0l-.4 4a.6.6 0 0 1-1.2 0z') },
        PictureInPicture: { line: p('M21.5 10V7.5a3 3 0 0 0-3-3h-13a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3H10') + rect(13, 13, 8.5, 6.5, 1.5), tone: rect(13, 13, 8.5, 6.5, 1.5) },
        MusicNote: { line: c(8.5, 17.5, 2.75) + p('M11.25 17.5V3.5l6.25 2.5V9l-6.25-2.5'), tone: c(8.5, 17.5, 2.75) },
        Clapperboard: { line: p('M3.5 11h17v7a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18z') + p('M3.6 10.9l-.7-2.4a1.6 1.6 0 0 1 1.1-2L16.6 3a1.6 1.6 0 0 1 2 1.1l.6 2.1z') + p('M7.3 5.6l2.6 3.4') + p('M12.6 4.1l2.6 3.4'), tone: p('M3.5 11h17v7a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18z') },
        CameraOff: { line: p('M4.6 6.7A2.5 2.5 0 0 0 3 9v8.5A2.5 2.5 0 0 0 5.5 20H18') + p('M8.2 5.5l.7-1a1.5 1.5 0 0 1 1.2-.6h3.8a1.5 1.5 0 0 1 1.2.6l1.4 2h2A2.5 2.5 0 0 1 21 9v8') + arc(12, 13, 3.5, 62, 208) + p('M3 3l18 18') },
        Focus: { line: corners + c(12, 12, 3), tone: c(12, 12, 3) },
        ImageOff: { line: p('M3.82 5.94A4 4 0 0 0 3.5 7.5v9a4 4 0 0 0 4 4h9a4 4 0 0 0 1.56-.32') + p('M5.94 3.82A4 4 0 0 1 7.5 3.5h9a4 4 0 0 1 4 4v9a4 4 0 0 1-.32 1.56') + p('M20.5 15.5l-4-4a1.5 1.5 0 0 0-2.1 0') + p('M11.9 14L5.5 20.4') + c(15.5, 7.5, 1.5) + p('M3 3l18 18') },
        Carousel: { line: rect(6.5, 4.5, 11, 15, 2.5) + p('M3 6.5v11') + p('M21 6.5v11'), tone: rect(6.5, 4.5, 11, 15, 2.5) },
        Broadcast: { line: c(12, 8.5, 2) + arc(12, 8.5, 4.5, 135, 225) + arc(12, 8.5, 4.5, -45, 45) + arc(12, 8.5, 8, 140, 220) + arc(12, 8.5, 8, -40, 40) + p('M8.5 21l3.5-10 3.5 10') + p('M9.7 17.5h4.6'), tone: c(12, 8.5, 2) },
        ListVideo: { line: p('M3.5 5.5h12') + p('M3.5 10.5h12') + p('M3.5 15.5h7') + p('M14.5 14.1v5.8a.8.8 0 0 0 1.2.7l4.3-2.9a.8.8 0 0 0 0-1.3l-4.3-2.9a.8.8 0 0 0-1.2.6z'), tone: p('M14.5 14.1v5.8a.8.8 0 0 0 1.2.7l4.3-2.9a.8.8 0 0 0 0-1.3l-4.3-2.9a.8.8 0 0 0-1.2.6z') },
        CaptionsOff: { line: p('M7.5 5H18a3.5 3.5 0 0 1 3.5 3.5V16') + p('M17 19H6a3.5 3.5 0 0 1-3.5-3.5v-7c0-.9.3-1.7.9-2.3') + p('M6.5 11h3') + p('M12.5 11h5') + p('M6.5 15h6') + p('M3 3l18 18') },
        MicVocal: { line: c(15.5, 8.5, 4.5) + p('M11.9 10.3L6 18.2a1 1 0 0 0 .1 1.3l.4.4a1 1 0 0 0 1.3.1l7.9-5.9') + p('M7.2 19.9c1 1.4 2.9 1.6 4.3.7 1.5-1 3-1.6 5-.6'), tone: c(15.5, 8.5, 4.5) },
        Aperture: { line: ring + apertureBlades, tone: ring },
        SwitchCamera: { line: p(cameraBody) + arcArrow(12, 13, 3.25, 190, 330) + arcArrow(12, 13, 3.25, 10, 150), tone: p(cameraBody) },
        ImageMinus: { line: imageCorner + p('M15.5 5.5h5'), tone: imageTone },
        ImageUp: { line: imageCorner + p('M18 8V3') + p('M15.5 5.5L18 3l2.5 2.5'), tone: imageTone },
        ImageDown: { line: imageCorner + p('M18 3v5') + p('M15.5 5.5L18 8l2.5-2.5'), tone: imageTone },
        Frame: { line: p('M2.5 7h19') + p('M2.5 17h19') + p('M7 2.5v19') + p('M17 2.5v19'), tone: p('M7 7h10v10H7z') },
        Drama: { line: p('M2.5 8.5V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v3.5a5 5 0 0 1-10 0z') + dot(5.5, 7.5) + dot(9.5, 7.5) + p('M5.5 10.5a2.5 2.5 0 0 0 4 0') + p('M14 9.5h6.5a1 1 0 0 1 1 1V14a5 5 0 0 1-8.6 3.5') + dot(15, 12.5) + dot(19, 12.5) + p('M15 17a2.5 2.5 0 0 1 4 0'), tone: p('M2.5 8.5V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v3.5a5 5 0 0 1-10 0z') },
        Guitar: { line: p(twoCircles(8, 16, 4.75, 11.5, 12.5, 3.5)) + c(9, 15, 1.25) + p('M13.4 10.6l4.6-4.6') + p('M17 5l2.5-2.5 2 2L19 7z') + p('M5.5 16.5L7.5 18.5'), tone: p(twoCircles(8, 16, 4.75, 11.5, 12.5, 3.5)) },
        Album: { line: sq + p('M11.5 3.5v7.5l2.5-2 2.5 2V3.5'), tone: sq },
        Piano: { line: sq + p('M7.75 3.5v9a1 1 0 0 0 1 1h.84a1 1 0 0 0 1-1v-9') + p('M13.42 3.5v9a1 1 0 0 0 1 1h.84a1 1 0 0 0 1-1v-9') + p('M9.17 13.5v7') + p('M14.83 13.5v7'), tone: p('M7.75 3.5v9a1 1 0 0 0 1 1h.84a1 1 0 0 0 1-1v-9z') + p('M13.42 3.5v9a1 1 0 0 0 1 1h.84a1 1 0 0 0 1-1v-9z') },
        Drum: { line: '<ellipse cx="12" cy="10" rx="8.5" ry="3"/>' + p('M3.5 10v6.5c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3V10') + p('M7.5 12.6v6.4') + p('M16.5 12.6v6.4') + p('M6.5 2.5l5 6') + p('M17.5 2.5l-5 6'), tone: '<ellipse cx="12" cy="10" rx="8.5" ry="3"/>' },
        VideoPlus: { line: rect(2.5, 6, 13, 12, 3) + p('M15.5 10.5l4.6-3a.9.9 0 0 1 1.4.8v7.4a.9.9 0 0 1-1.4.8l-4.6-3') + p('M9 9.5v5') + p('M6.5 12h5'), tone: rect(2.5, 6, 13, 12, 3) },
    },
    'Money and shopping': {
        Package: { line: p(boxBody) + p('M3.4 7.4L12 12.3l8.6-4.9') + p('M12 12.3v9.2') + p('M7.5 4.7l8.6 4.9'), tone: p(boxBody) },
        Briefcase: { line: rect(2.5, 7, 19, 13.5, 3) + p('M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7') + p('M2.5 12.5h19') + p('M12 11.5v2'), tone: rect(2.5, 7, 19, 13.5, 3) },
        Gift: { line: rect(3, 8, 18, 4.5, 1.5) + p('M4.5 12.5v6A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5v-6') + p('M12 8v13') + p('M12 8c-1-2.8-2.6-4.5-4.4-4.5a2.25 2.25 0 0 0 0 4.5') + p('M12 8c1-2.8 2.6-4.5 4.4-4.5a2.25 2.25 0 0 1 0 4.5'), tone: p('M4.5 12.5h15v6a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5z') },
        CreditCard: { line: rect(2.5, 5, 19, 14, 3) + p('M2.5 10h19') + p('M6.5 15h3'), tone: p('M2.5 8a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v2h-19z') },
        Wallet: { line: rect(3.5, 7, 17, 13, 3) + p('M16.5 7V5.6a1.6 1.6 0 0 0-1.9-1.6L5.6 5.6A2.6 2.6 0 0 0 3.5 8.1') + p('M20.5 11.5h-3.5a2 2 0 0 0 0 4h3.5'), tone: rect(3.5, 7, 17, 13, 3) },
        Cart: { line: p('M2.5 3.5h2.2l2.4 11.1a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.5L21.2 8H5.9') + c(9, 20, 1.25) + c(17.5, 20, 1.25), tone: p('M5.9 8h15.3l-1.6 6.7a2 2 0 0 1-1.9 1.5H9.1a2 2 0 0 1-2-1.6z') },
        Tag: { line: p('M3.5 4.5v6.1a2 2 0 0 0 .6 1.4l8.4 8.4a2 2 0 0 0 2.8 0l5.1-5.1a2 2 0 0 0 0-2.8L12 4.1a2 2 0 0 0-1.4-.6H4.5a1 1 0 0 0-1 1z') + dot(8, 8), tone: p('M3.5 4.5v6.1a2 2 0 0 0 .6 1.4l8.4 8.4a2 2 0 0 0 2.8 0l5.1-5.1a2 2 0 0 0 0-2.8L12 4.1a2 2 0 0 0-1.4-.6H4.5a1 1 0 0 0-1 1z') },
        Banknote: { line: rect(2.5, 6, 19, 12, 3) + c(12, 12, 2.5) + dot(6.5, 12) + dot(17.5, 12), tone: rect(2.5, 6, 19, 12, 3) },
        BanknoteArrowDown: { line: p('M12 18H5.5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v3') + c(12, 12, 2.5) + dot(6.5, 12) + p('M18.5 15v6') + p('M16 18.5l2.5 2.5 2.5-2.5'), tone: p('M5.5 6h13a3 3 0 0 1 3 3v3H15v6H5.5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z') },
        Coins: { line: c(9, 9, 6) + p('M16.55 9.2A6 6 0 1 1 9.2 16.55') + p('M8 7.5h1V11'), tone: c(9, 9, 6) },
        Receipt: { line: p('M5 3.5v17l2.3-1.5 2.3 1.5 2.4-1.5 2.4 1.5 2.3-1.5 2.3 1.5v-17l-2.3 1.5-2.3-1.5L12 5 9.6 3.5 7.3 5z') + p('M9 9.5h6') + p('M9 13h6') + p('M9 16.5h3'), tone: p('M5 3.5v17l2.3-1.5 2.3 1.5 2.4-1.5 2.4 1.5 2.3-1.5 2.3 1.5v-17l-2.3 1.5-2.3-1.5L12 5 9.6 3.5 7.3 5z') },
        Percent: { line: p('M18.5 5.5l-13 13') + c(7, 7, 2.5) + c(17, 17, 2.5), tone: c(7, 7, 2.5) + c(17, 17, 2.5) },
        Calculator: { line: rect(4.5, 2.5, 15, 19, 3) + rect(8, 6, 8, 3.5, 1) + dot(8.5, 13) + dot(12, 13) + dot(15.5, 13) + dot(8.5, 17) + dot(12, 17) + dot(15.5, 17), tone: rect(4.5, 2.5, 15, 19, 3) },
        ShoppingBag: { line: p('M5.2 7.5h13.6a1 1 0 0 1 1 .9l1 10.4a2.5 2.5 0 0 1-2.5 2.7H5.7a2.5 2.5 0 0 1-2.5-2.7l1-10.4a1 1 0 0 1 1-.9z') + p('M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5'), tone: p('M5.2 7.5h13.6a1 1 0 0 1 1 .9l1 10.4a2.5 2.5 0 0 1-2.5 2.7H5.7a2.5 2.5 0 0 1-2.5-2.7l1-10.4a1 1 0 0 1 1-.9z') },
        CartPlus: { line: cart + p('M13.5 9.75v3.5') + p('M11.75 11.5h3.5'), tone: cartTone },
        BadgePercent: { line: p(badge) + p('M9 15l6-6') + dot(9.25, 9.25) + dot(14.75, 14.75), tone: p(badge) },
        HandCoins: { line: p('M2.5 14h2.5v7.5H2.5') + p('M5 15.5h2.4a2 2 0 0 1 1.3.5l1.6 1.4h3.2a1.5 1.5 0 0 1 0 3H9.5') + p('M5 20.5h9.4a3 3 0 0 0 2.1-.9l4.2-4.2a1.5 1.5 0 0 0-2.1-2.1l-3.1 3') + c(16, 6.5, 3) + c(9.5, 8, 2.5), tone: c(16, 6.5, 3) + c(9.5, 8, 2.5) },
        PiggyBank: { line: p('M5.5 10.5A6 6 0 0 1 11.5 6h2.5a6 6 0 0 1 4.6 2.2l1.4-.7v3l1.5.5v3l-1.8.6a6 6 0 0 1-2.2 2.4v2.5a1 1 0 0 1-1 1H15a1 1 0 0 1-1-1v-1.5h-3v1.5a1 1 0 0 1-1 1H8.5a1 1 0 0 1-1-1v-2.6a6 6 0 0 1-2-4.5z') + p('M5.6 9.5C4 9.5 3 8.5 3 7') + p('M10.5 8.5h3') + dot(16, 11), tone: p('M5.5 10.5A6 6 0 0 1 11.5 6h2.5a6 6 0 0 1 4.6 2.2l1.4-.7v3l1.5.5v3l-1.8.6a6 6 0 0 1-2.2 2.4v2.5a1 1 0 0 1-1 1H15a1 1 0 0 1-1-1v-1.5h-3v1.5a1 1 0 0 1-1 1H8.5a1 1 0 0 1-1-1v-2.6a6 6 0 0 1-2-4.5z') },
        Naira: { line: p('M7 19.5v-15l10 15v-15') + p('M4.5 10h15') + p('M4.5 14h15') },
        Dollar: { line: p('M12 2.5v19') + p('M16.5 7A3.5 3.5 0 0 0 13 4.5h-2a3.5 3.5 0 0 0 0 7h2a3.5 3.5 0 0 1 0 7h-2A3.5 3.5 0 0 1 7.5 17') },
        Barcode: { line: p('M4 5v14') + p('M7 5v14') + p('M10 5v14') + p('M13.5 5v14') + p('M16.5 5v14') + p('M20 5v14') },
        CartCheck: { line: cart + p('M11.5 11.5l1.5 1.5 3-3'), tone: cartTone },
        ShoppingBasket: { line: p('M3 10h18l-1.7 8.6a2 2 0 0 1-2 1.6H6.7a2 2 0 0 1-2-1.6z') + p('M7 10l3-6') + p('M17 10l-3-6') + p('M9 13.5V17') + p('M12 13.5V17') + p('M15 13.5V17'), tone: p('M3 10h18l-1.7 8.6a2 2 0 0 1-2 1.6H6.7a2 2 0 0 1-2-1.6z') },
        Tags: { line: p('M3 6.5v5.2a2 2 0 0 0 .6 1.4l7.3 7.3a2 2 0 0 0 2.8 0l4.4-4.4a2 2 0 0 0 0-2.8L10.8 5.9a2 2 0 0 0-1.4-.6H4.2A1.2 1.2 0 0 0 3 6.5z') + dot(6.75, 8.75) + p('M14 5.3l6.4 6.4a2 2 0 0 1 0 2.8L16 18.9'), tone: p('M3 6.5v5.2a2 2 0 0 0 .6 1.4l7.3 7.3a2 2 0 0 0 2.8 0l4.4-4.4a2 2 0 0 0 0-2.8L10.8 5.9a2 2 0 0 0-1.4-.6H4.2A1.2 1.2 0 0 0 3 6.5z') },
        TicketPercent: { line: p(ticketBody) + p('M9.5 14.5l5-5') + dot(9.5, 9.5) + dot(14.5, 14.5), tone: p(ticketBody) },
        ReceiptNaira: { line: p(receiptBody) + p('M9.5 15.5v-7l5 7v-7') + p('M8 11h8') + p('M8 13h8'), tone: p(receiptBody) },
        BanknoteArrowUp: { line: p('M12 18H5.5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v3') + c(12, 12, 2.5) + dot(6.5, 12) + p('M18.5 21v-6') + p('M16 17.5l2.5-2.5 2.5 2.5'), tone: p('M5.5 6h13a3 3 0 0 1 3 3v3H15v6H5.5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z') },
        Vault: { line: rect(3, 3, 18, 16, 3) + c(10.5, 11, 3.5) + dot(10.5, 11) + p('M17 8v6') + p('M7 19v2') + p('M17 19v2'), tone: rect(3, 3, 18, 16, 3) },
        Euro: { line: p('M18 7a6.5 6.5 0 1 0 0 10') + p('M4.5 10h9') + p('M4.5 14h9') },
        PoundSterling: { line: p('M17 20H7c1.5-1 2.5-2.5 2.5-4.5V8a4 4 0 0 1 7.5-2') + p('M6.5 13h7') },
        Scale: { line: p('M12 3.5v17') + p('M8 20.5h8') + p('M4 7h2c1.8 0 4-.5 6-1.5 2 1 4.2 1.5 6 1.5h2') + p('M2.5 14.5L5 7.5l2.5 7a3.5 3.5 0 0 1-5 0z') + p('M16.5 14.5L19 7.5l2.5 7a3.5 3.5 0 0 1-5 0z'), tone: p('M2.5 14.5L5 7.5l2.5 7a3.5 3.5 0 0 1-5 0z') + p('M16.5 14.5L19 7.5l2.5 7a3.5 3.5 0 0 1-5 0z') },
        PackageOpen: { line: p('M3 9.5v5.8a2.4 2.4 0 0 0 1.2 2.1l6.6 3.8a2.4 2.4 0 0 0 2.4 0l6.6-3.8a2.4 2.4 0 0 0 1.2-2.1V9.5') + p('M3.4 9.2L12 14l8.6-4.8') + p('M12 14v7.5') + p('M12 2.5l7.5 3.5-7.5 3.5L4.5 6z'), tone: p('M3 9.5v5.8a2.4 2.4 0 0 0 1.2 2.1l6.6 3.8a2.4 2.4 0 0 0 2.4 0l6.6-3.8a2.4 2.4 0 0 0 1.2-2.1V9.5L12 14z') },
        PackageCheck: { line: p(boxBody) + p('M3.4 7.4L12 12.3l8.6-4.9') + p('M12 12.3v9.2') + p('M7.5 4.7l8.6 4.9') + p('M14.5 15.5l1.5 1.5 3-3'), tone: p(boxBody) },
        ScanBarcode: { line: corners + p('M7.5 8v8') + p('M10.5 8v8') + p('M13 8v8') + p('M16.5 8v8') },
        Shirt: { line: p('M8.5 3.5L3 6.5l1.8 4.3 2.7-1V20a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V9.8l2.7 1L21 6.5l-5.5-3a3.5 3.5 0 0 1-7 0z'), tone: p('M8.5 3.5L3 6.5l1.8 4.3 2.7-1V20a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V9.8l2.7 1L21 6.5l-5.5-3a3.5 3.5 0 0 1-7 0z') },
        Contactless: { line: p('M5.5 13.5a2 2 0 0 0 0-3') + p('M9 16a5.5 5.5 0 0 0 0-8') + p('M12.5 18.5a9.5 9.5 0 0 0 0-13') + p('M16 21a13.5 13.5 0 0 0 0-18') },
        PosTerminal: { line: rect(5, 2.5, 14, 19, 3) + rect(8, 5.5, 8, 4.5, 1) + dot(9, 13) + dot(12, 13) + dot(15, 13) + dot(9, 16.5) + dot(12, 16.5) + dot(15, 16.5), tone: rect(5, 2.5, 14, 19, 3) },
        ScanQrCode: { line: corners + rect(7.5, 7.5, 3.5, 3.5, 0.8) + rect(13, 7.5, 3.5, 3.5, 0.8) + rect(7.5, 13, 3.5, 3.5, 0.8) + p('M13 16.5h3.5V13') + dot(13.25, 13.25) },
        CartX: { line: cart + p('M12 10l3 3') + p('M15 10l-3 3'), tone: cartTone },
        CartMinus: { line: cart + p('M11.75 11.5h3.5'), tone: cartTone },
        WalletCards: { line: rect(3.5, 4.5, 17, 15.5, 3) + p('M3.5 8.5h17') + p('M3.5 12h3a2.5 2.5 0 0 1 1.8.8l1.4 1.4a3.3 3.3 0 0 0 4.6 0l1.4-1.4a2.5 2.5 0 0 1 1.8-.8h3'), tone: rect(3.5, 4.5, 17, 15.5, 3) },
        Yen: { line: p('M6.5 3.5L12 11l5.5-7.5') + p('M12 11v9.5') + p('M7.5 13h9') + p('M7.5 16.5h9') },
        Bitcoin: { line: p('M6.5 4.5h7a3.5 3.5 0 0 1 0 7H8.5') + p('M8.5 11.5h6a3.5 3.5 0 0 1 0 7h-8') + p('M8.5 4.5v14') + p('M10 2.5v2') + p('M13.5 2.5v2') + p('M10 18.5v2.5') + p('M13.5 18.5v2.5') },
        Currency: { line: c(12, 12, 5.5) + p('M4 4l4.1 4.1') + p('M20 4l-4.1 4.1') + p('M4 20l4.1-4.1') + p('M20 20l-4.1-4.1'), tone: c(12, 12, 5.5) },
        Rupee: { line: p('M6.5 4h11') + p('M6.5 8.5h11') + p('M8.5 4h2.5a4.5 4.5 0 0 1 0 9H6.5l8 7.5') },
        Cedi: { line: p('M18 7a6.5 6.5 0 1 0 0 10') + p('M12.5 3v18') },
        PackagePlus: { line: p(boxBody) + p('M3.4 7.4L12 12.3l8.6-4.9') + p('M12 12.3v9.2') + p('M7.5 4.7l8.6 4.9') + p('M16.75 13.75v4.5') + p('M14.5 16h4.5'), tone: p(boxBody) },
        PackageX: { line: p(boxBody) + p('M3.4 7.4L12 12.3l8.6-4.9') + p('M12 12.3v9.2') + p('M7.5 4.7l8.6 4.9') + p('M15 14l3.5 3.5') + p('M18.5 14L15 17.5'), tone: p(boxBody) },
        GiftCard: { line: rect(2.5, 5, 19, 14, 3) + p('M2.5 10.5h19') + p('M8.5 5v14') + p('M8.5 10.5c-1.2-2.4-4-3-4-1.2 0 1.2 2.4 1.2 4 1.2z') + p('M8.5 10.5c1.2-2.4 4-3 4-1.2 0 1.2-2.4 1.2-4 1.2z'), tone: rect(2.5, 5, 19, 14, 3) },
        Weight: { line: c(12, 6, 2.5) + p('M6.9 9.5h10.2a1.5 1.5 0 0 1 1.5 1.2l2 8.4a1.5 1.5 0 0 1-1.5 1.9H4.9a1.5 1.5 0 0 1-1.5-1.9l2-8.4a1.5 1.5 0 0 1 1.5-1.2z'), tone: p('M6.9 9.5h10.2a1.5 1.5 0 0 1 1.5 1.2l2 8.4a1.5 1.5 0 0 1-1.5 1.9H4.9a1.5 1.5 0 0 1-1.5-1.9l2-8.4a1.5 1.5 0 0 1 1.5-1.2z') },
    },
    People: {
        User: { line: c(12, 8, 4) + p('M4.5 20.5a7.5 7.5 0 0 1 15 0'), tone: c(12, 8, 4) + p('M4.5 20.5a7.5 7.5 0 0 1 15 0z') },
        Users: { line: c(9, 8, 3.5) + p('M2.5 20a6.5 6.5 0 0 1 13 0') + p('M15.5 4.6a3.5 3.5 0 0 1 0 6.8') + p('M18 14.2a6.5 6.5 0 0 1 3.5 5.8'), tone: c(9, 8, 3.5) + p('M2.5 20a6.5 6.5 0 0 1 13 0z') },
        UserPlus: { line: person(9.5) + p('M19 8v6') + p('M16 11h6'), tone: personTone(9.5) },
        UserMinus: { line: person(9.5) + p('M16 11h6'), tone: personTone(9.5) },
        UserCheck: { line: person(9.5) + p('M16 11l2 2 3.5-4'), tone: personTone(9.5) },
        UserX: { line: person(9.5) + p('M16.5 8.5l5 5') + p('M21.5 8.5l-5 5'), tone: personTone(9.5) },
        CircleUser: { line: ring + c(12, 10, 3.25) + p('M6.17 19.5a6.5 6.5 0 0 1 11.66 0'), tone: ring },
        IdCard: { line: rect(2.5, 4.5, 19, 15, 3) + c(8.5, 10.5, 2) + p('M5.5 16a3 3 0 0 1 6 0') + p('M14.5 10h4') + p('M14.5 14h3'), tone: rect(2.5, 4.5, 19, 15, 3) },
        Smile: { line: ring + p('M8.5 14a4.5 4.5 0 0 0 7 0') + dot(9, 9.5) + dot(15, 9.5), tone: ring },
        Frown: { line: ring + p('M8.5 16.5a4.5 4.5 0 0 1 7 0') + dot(9, 9.5) + dot(15, 9.5), tone: ring },
        Accessibility: { line: c(12, 4.5, 1.75) + p('M5 8.5l7 1.5 7-1.5') + p('M12 10v4.5') + p('M8.5 20.5l3.5-6 3.5 6') },
        Handshake: { line: p('M2.5 8.5H5l3-2h3.5') + p('M21.5 8.5H19l-3-2h-3.5l-4 3.7a1.3 1.3 0 0 0 1.8 1.8l2.7-2 5.5 5') + p('M2.5 15.5H5l4.5 3.5a1.2 1.2 0 0 0 1.7-1.7') + p('M11.2 18.8l.6.4a1.2 1.2 0 0 0 1.7-1.7') + p('M13.5 17.5l.2.1a1.2 1.2 0 0 0 1.7-1.7') + p('M19 15.5h2.5') },
        SmilePlus: { line: arc(12, 12, 9.5, -8, 262) + p('M8.5 14a4.5 4.5 0 0 0 7 0') + dot(9, 9.5) + dot(15, 9.5) + p('M18.5 2.5v6') + p('M15.5 5.5h6') },
        PartyPopper: { line: p('M3.5 20.5l4.5-12 7.5 7.5z') + p('M14 10l3.5-3.5') + p('M12.5 7c.8-1.3.6-2.6-.5-3.5') + p('M17 11.5c1.3-.8 2.6-.6 3.5.5') + dot(10.5, 3.5) + dot(20.5, 15) + dot(17, 3.5) + dot(20.5, 7), tone: p('M3.5 20.5l4.5-12 7.5 7.5z') },
        UserCog: { line: userCut + cog(18, 17), tone: userCutTone },
        UserSearch: { line: userCut + c(17, 16.5, 2.75) + p('M19 18.5l2 2'), tone: userCutTone },
        UserPen: { line: userCut + p('M19.3 13.2a1.5 1.5 0 0 1 2.1 2.1L16 20.7l-2.8.7.7-2.8z'), tone: userCutTone },
        Baby: { line: c(12, 13.5, 7.5) + dot(9.5, 13) + dot(14.5, 13) + p('M10 16.5c1.2.8 2.8.8 4 0') + p('M12 6a2 2 0 1 1 2-2'), tone: c(12, 13.5, 7.5) },
        PersonWalking: { line: c(13.5, 4.25, 1.75) + p('M12.5 8L11 14.5') + p('M11 14.5l-3 6') + p('M11 14.5l3 2.5v3.5') + p('M8 12.5L9.5 9l3-1 2 3 3 1') },
        Wheelchair: { line: c(10.5, 4.5, 1.75) + p('M10.5 8v6.5h6.5l2 5.5') + p('M10.5 10.5H15') + arc(9.5, 15.5, 5, 10, 265) },
        HeartHandshake: { line: p(heart) + p('M12 6.6L9.6 9a1.6 1.6 0 0 0 2.3 2.3l1.6-1.5a2.1 2.1 0 0 1 2.9 0l3.1 2.7') + p('M17.5 13.6L16 12.1') + p('M15 16l-1.5-1.5'), tone: p(heart) },
        Laugh: face(p('M7.75 10a1.6 1.6 0 0 1 2.5 0') + p('M13.75 10a1.6 1.6 0 0 1 2.5 0') + p('M8 13.5h8a4 4 0 0 1-8 0z')),
        Meh: face(eyes + p('M9 15h6')),
        Ghost: { line: p('M12 3a7.5 7.5 0 0 0-7.5 7.5v10.2a.5.5 0 0 0 .85.35L7.5 19l2.25 2.1L12 19l2.25 2.1L16.5 19l2.15 2.05a.5.5 0 0 0 .85-.35V10.5A7.5 7.5 0 0 0 12 3z') + dot(9.5, 10.5) + dot(14.5, 10.5), tone: p('M12 3a7.5 7.5 0 0 0-7.5 7.5v10.2a.5.5 0 0 0 .85.35L7.5 19l2.25 2.1L12 19l2.25 2.1L16.5 19l2.15 2.05a.5.5 0 0 0 .85-.35V10.5A7.5 7.5 0 0 0 12 3z') },
        UserLock: { line: userCut + smallLock(15, 16), tone: userCutTone },
        UserStar: { line: userCut + p(star(18, 17.2, 3.6, 1.6)), tone: userCutTone + p(star(18, 17.2, 3.6, 1.6)) },
        UserClock: { line: userCut + c(17.5, 17, 3.5) + p('M17.5 15.5V17l1 .75'), tone: userCutTone },
        Ear: { line: p('M6 8.5a6.5 6.5 0 1 1 13 0c0 5.5-5.5 5.5-5.5 9.5a3.5 3.5 0 0 1-7 0') + p('M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4') },
        EarOff: { line: p('M7.4 5.3A6.5 6.5 0 0 1 19 8.5c0 2.3-.8 3.6-1.8 4.6') + p('M14.6 15.9c-.6.6-1.1 1.2-1.1 2.1a3.5 3.5 0 0 1-7 0') + p('M3 3l18 18') },
        HandHeart: { line: hand(1.5) + p('M12 10s-4-2.3-4-5.2a2.2 2.2 0 0 1 4-1.3 2.2 2.2 0 0 1 4 1.3C16 7.7 12 10 12 10z'), tone: p('M12 10s-4-2.3-4-5.2a2.2 2.2 0 0 1 4-1.3 2.2 2.2 0 0 1 4 1.3C16 7.7 12 10 12 10z') },
        HandHelping: { line: hand(-3) },
        Footprints: { line: '<ellipse cx="7" cy="7" rx="3" ry="4"/><ellipse cx="7" cy="14.5" rx="2" ry="2"/><ellipse cx="17" cy="11" rx="3" ry="4"/><ellipse cx="17" cy="18.5" rx="2" ry="2"/>', tone: '<ellipse cx="7" cy="7" rx="3" ry="4"/><ellipse cx="17" cy="11" rx="3" ry="4"/>' },
        Angry: face(p('M7.5 8l2.5 1') + p('M16.5 8L14 9') + dot(9, 11) + dot(15, 11) + p('M8.5 16.5a4.5 4.5 0 0 1 7 0')),
        Annoyed: face(p('M8 9.5h2.5') + p('M13.5 9.5H16') + p('M8.5 15.5h7')),
        Glasses: { line: c(6.5, 15, 3.5) + c(17.5, 15, 3.5) + p('M10 15a2 2 0 0 1 4 0') + p('M3 15L5 6a2 2 0 0 1 1.5-1.5') + p('M21 15L19 6a2 2 0 0 0-1.5-1.5'), tone: c(6.5, 15, 3.5) + c(17.5, 15, 3.5) },
        PersonStanding: { line: c(12, 4.25, 1.75) + p('M6.5 8.5L12 10l5.5-1.5') + p('M12 10v4.5') + p('M12 14.5l-3 6') + p('M12 14.5l3 6') },
        Balloon: { line: p('M12 15.5c-3.6 0-6-3.2-6-6.75S8.7 2.5 12 2.5s6 2.7 6 6.25-2.4 6.75-6 6.75z') + p('M11 17.5l1-2 1 2z') + p('M12 17.5c-1.5 1.5 1.5 2.5 0 4'), tone: p('M12 15.5c-3.6 0-6-3.2-6-6.75S8.7 2.5 12 2.5s6 2.7 6 6.25-2.4 6.75-6 6.75z') },
    },
    Security: {
        Unlock: { line: rect(4.5, 10.5, 15, 10.5, 3) + p('M8 10.5V7.5a4 4 0 0 1 7.8-1.2'), tone: rect(4.5, 10.5, 15, 10.5, 3) },
        ShieldQuestion: { line: p(shield) + p('M9.8 9.6a2.3 2.3 0 0 1 4.4.9c0 1.5-2.2 2.1-2.2 2.1') + dot(12, 15.75), tone: p(shield) },
        Shield: { line: p(shield), tone: p(shield) },
        Lock: { line: rect(4.5, 10.5, 15, 10.5, 3) + p('M8 10.5V7.5a4 4 0 0 1 8 0v3'), tone: rect(4.5, 10.5, 15, 10.5, 3) },
        ShieldCheck: { line: p(shield) + p('M9 12l2 2 4-4.5'), tone: p(shield) },
        Key: { line: c(8, 15.5, 4.5) + p('M11.2 12.3L20 3.5') + p('M16.5 7l2.5 2.5') + p('M14.3 9.2l1.8 1.8'), tone: c(8, 15.5, 4.5) },
        ShieldAlert: { line: p(shield) + p('M12 8v4.5') + dot(12, 15.5), tone: p(shield) },
        LockKeyhole: { line: lockBody + c(12, 15, 1.25) + p('M12 16.25V18'), tone: rect(4.5, 10.5, 15, 10.5, 3) },
        Fingerprint: { line: p('M4.5 15.5v-4a7.5 7.5 0 0 1 12.6-5.5') + p('M19.2 9a7.5 7.5 0 0 1 .3 2.5v1') + p('M8 19.5c.6-1.2 1-2.4 1-3.8v-4.2a3 3 0 0 1 6 0v1.5') + p('M12 11.5v3.5c0 2.3-.7 4.4-2 6') + p('M15 16c-.2 1.7-.7 3.3-1.5 4.7') + p('M5.6 18.5c1-1.2 1.4-2.3 1.4-4v-3a5 5 0 0 1 8.6-3.5') },
        ScanFace: { line: corners + dot(9, 10) + dot(15, 10) + p('M9 14.5a4 4 0 0 0 6 0') },
        Password: { line: rect(2.5, 7, 19, 10, 3) + c(7.5, 12, 0.75) + c(12, 12, 0.75) + c(16.5, 12, 0.75), tone: rect(2.5, 7, 19, 10, 3) },
        ShieldX: { line: p(shield) + p('M9.5 9.5l5 5') + p('M14.5 9.5l-5 5'), tone: p(shield) },
        ShieldOff: { line: p('M4.5 7.5v4C4.5 18 12 21 12 21s1.9-.8 3.6-2.1') + p('M7.6 4.6l4-1.4a1.3 1.3 0 0 1 .8 0l6.4 2.2a1 1 0 0 1 .7 1v5.1c0 1.6-.4 3-1 4.3') + p('M3 3l18 18') },
        ShieldUser: { line: p(shield) + c(12, 9.5, 2) + p('M8.5 16a3.5 3.5 0 0 1 7 0'), tone: p(shield) },
        KeyRound: { line: c(15.5, 8.5, 5.5) + dot(17, 7) + p('M11.6 12.4L3.5 20.5') + p('M5.5 18.5l2 2') + p('M8 16l1.5 1.5'), tone: c(15.5, 8.5, 5.5) },
        Cctv: { line: p('M5 4l12 5.5-2 4.5L3 8.5z') + p('M9 11.3L7.5 15.5h-4') + p('M3.5 13v5') + p('M17 9.5l2.5 1.2-1.6 3.5-2.9-.2'), tone: p('M5 4l12 5.5-2 4.5L3 8.5z') },
        ShieldPlus: { line: p(shield) + p('M12 8.5v6') + p('M9 11.5h6'), tone: p(shield) },
        ShieldBan: { line: p(shield) + c(12, 11.5, 3.25) + p('M9.7 9.2l4.6 4.6'), tone: p(shield) },
        ShieldHalf: { line: p(shield) + p('M12 3.15V21'), tone: p('M12 3.15V21s7.5-3 7.5-9.5V6.4a1 1 0 0 0-.7-1l-6.4-2.2a1.3 1.3 0 0 0-.4-.05z') },
        LockKeyholeOpen: { line: rect(4.5, 10.5, 15, 10.5, 3) + p('M8 10.5V7.5a4 4 0 0 1 7.8-1.2') + c(12, 15, 1.25) + p('M12 16.25V18'), tone: rect(4.5, 10.5, 15, 10.5, 3) },
        ScanEye: { line: corners + p('M6.5 12.4a1 1 0 0 1 0-.8C7.7 9.1 9.7 7.5 12 7.5s4.3 1.6 5.5 4.1a1 1 0 0 1 0 .8c-1.2 2.5-3.2 4.1-5.5 4.1s-4.3-1.6-5.5-4.1z') + c(12, 12, 1.5), tone: p('M6.5 12.4a1 1 0 0 1 0-.8C7.7 9.1 9.7 7.5 12 7.5s4.3 1.6 5.5 4.1a1 1 0 0 1 0 .8c-1.2 2.5-3.2 4.1-5.5 4.1s-4.3-1.6-5.5-4.1z') },
        Skull: { line: p('M15 21.5a1 1 0 0 0 1-1v-1.2a2 2 0 0 0 1.5-3.1 7.75 7.75 0 1 0-11 0 2 2 0 0 0 1.5 3.1v1.2a1 1 0 0 0 1 1z') + c(9, 11.5, 1.5) + c(15, 11.5, 1.5) + p('M12 14.5l-.75 1.5h1.5z') + p('M10.5 21.5v-2') + p('M13.5 21.5v-2'), tone: p('M15 21.5a1 1 0 0 0 1-1v-1.2a2 2 0 0 0 1.5-3.1 7.75 7.75 0 1 0-11 0 2 2 0 0 0 1.5 3.1v1.2a1 1 0 0 0 1 1z') },
    },
    'Shapes and maths': {
        Circle: { line: ring },
        Square: { line: rect(4, 4, 16, 16, 4), tone: rect(4, 4, 16, 16, 4) },
        Triangle: { line: p('M10.27 4.5a2 2 0 0 1 3.46 0l7.07 12.5A2 2 0 0 1 19.07 20H4.93a2 2 0 0 1-1.73-3z'), tone: p('M10.27 4.5a2 2 0 0 1 3.46 0l7.07 12.5A2 2 0 0 1 19.07 20H4.93a2 2 0 0 1-1.73-3z') },
        Hexagon: { line: p(hexagon), tone: p(hexagon) },
        Diamond: { line: p('M12 2.75L21.25 12 12 21.25 2.75 12z'), tone: p('M12 2.75L21.25 12 12 21.25 2.75 12z') },
        RectangleHorizontal: { line: rect(2.5, 6, 19, 12, 3.5), tone: rect(2.5, 6, 19, 12, 3.5) },
        Shapes: { line: p('M7.5 3.5l4 7h-8z') + rect(13.5, 3.5, 7, 7, 2) + c(12, 17, 3.75), tone: p('M7.5 3.5l4 7h-8z') + rect(13.5, 3.5, 7, 7, 2) + c(12, 17, 3.75) },
        Equal: { line: p('M5 9h14') + p('M5 15h14') },
        Divide: { line: p('M5 12h14') + c(12, 6.5, 1.25) + c(12, 17.5, 1.25) },
        Sigma: { line: p('M17.5 6.5v-2h-11l6 7.5-6 7.5h11v-2') },
        Infinity: { line: p('M12 12c-2-2.7-3.7-4-5.5-4a4 4 0 0 0 0 8c1.8 0 3.5-1.3 5.5-4s3.7-4 5.5-4a4 4 0 0 1 0 8c-1.8 0-3.5-1.3-5.5-4z') },
        Asterisk: { line: p('M12 4v16') + p(`M${polar(8, -30)}L${polar(8, 150)}`) + p(`M${polar(8, 30)}L${polar(8, 210)}`) },
        Octagon: { line: p(octagon), tone: p(octagon) },
        Pentagon: { line: p(pentagonPath), tone: p(pentagonPath) },
        RectangleVertical: { line: rect(6, 2.5, 12, 19, 3.5), tone: rect(6, 2.5, 12, 19, 3.5) },
        Cylinder: { line: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/>' + p('M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13'), tone: p('M4.5 5.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3v13c0 1.7-3.4 3-7.5 3s-7.5-1.3-7.5-3z') },
        Cone: { line: p('M4.5 18.3l6.6-15.2a1 1 0 0 1 1.8 0l6.6 15.2') + '<ellipse cx="12" cy="18.5" rx="7.5" ry="3"/>', tone: '<ellipse cx="12" cy="18.5" rx="7.5" ry="3"/>' },
        Pyramid: { line: p('M3.3 16.4a1 1 0 0 1-.3-1.4l8.2-12a1 1 0 0 1 1.6 0l8.2 12a1 1 0 0 1-.3 1.4l-7.7 4.6a2 2 0 0 1-2 0z') + p('M12 2.6v18.6'), tone: p('M12 2.6V21.2a2 2 0 0 1-1-.2l-7.7-4.6a1 1 0 0 1-.3-1.4l8.2-12a1 1 0 0 1 .8-.4z') },
        Sphere: { line: ring + p('M2.5 12c0 1.9 4.3 3.5 9.5 3.5s9.5-1.6 9.5-3.5'), tone: ring },
        Spline: { line: c(5, 19, 2) + c(19, 5, 2) + p('M5 17A12 12 0 0 1 17 5') },
        EqualNot: { line: p('M5 9h14') + p('M5 15h14') + p('M17 4.5L7 19.5') },
        PlusMinus: { line: p('M12 3.5v9') + p('M7.5 8h9') + p('M7.5 18h9') },
        Pi: { line: p('M4.5 6.5h15') + p('M9 6.5v13') + p('M15 6.5v10a3 3 0 0 0 3 3') },
        Radical: { line: p('M3 13.5h3l3.5 7L15 3.5h6') },
        Ampersand: { line: p('M18 12.5c0 4.4-3.6 8-8 8a4.5 4.5 0 0 1-4.5-4.5c0-6 8-4 8-8.5a3 3 0 1 0-6 0c0 3 2.5 8.5 12 13') },
        Dot: { line: c(12, 12, 2.5), tone: c(12, 12, 2.5) },
        Spiral: { line: p(spineCurve) },
    },
    'Sports and games': {
        Football: { line: ring + p(`M${pentagon.join('L')}z`) + footballSeams, tone: p(`M${pentagon.join('L')}z`) },
        Dumbbell: { line: p('M7 12h10') + rect(4, 7, 3, 10, 1.25) + rect(17, 7, 3, 10, 1.25) + p('M2.5 10v4') + p('M21.5 10v4'), tone: rect(4, 7, 3, 10, 1.25) + rect(17, 7, 3, 10, 1.25) },
        Dice: { line: sq + c(8, 8, 1) + c(16, 8, 1) + c(12, 12, 1) + c(8, 16, 1) + c(16, 16, 1), tone: sq },
        Gamepad: { line: p('M6.5 6.5h11a4.5 4.5 0 0 1 4.4 5.4l-1 5a3 3 0 0 1-5.2 1.4L13.8 16h-3.6l-1.9 2.3a3 3 0 0 1-5.2-1.4l-1-5A4.5 4.5 0 0 1 6.5 6.5z') + p('M7.5 10v3') + p('M6 11.5h3') + dot(15.5, 10.5) + dot(17.5, 12.5), tone: p('M6.5 6.5h11a4.5 4.5 0 0 1 4.4 5.4l-1 5a3 3 0 0 1-5.2 1.4L13.8 16h-3.6l-1.9 2.3a3 3 0 0 1-5.2-1.4l-1-5A4.5 4.5 0 0 1 6.5 6.5z') },
        Basketball: { line: ring + p('M12 2.5v19') + p('M2.5 12h19') + p('M5.6 4.9A9.5 9.5 0 0 1 8 12a9.5 9.5 0 0 1-2.4 7.1') + p('M18.4 4.9A9.5 9.5 0 0 0 16 12a9.5 9.5 0 0 0 2.4 7.1'), tone: ring },
        PlayingCards: { line: rect(9, 3.5, 10.5, 16, 2) + p('M14.25 14s-2.5-1.4-2.5-3.2a1.3 1.3 0 0 1 2.5-.6 1.3 1.3 0 0 1 2.5.6c0 1.8-2.5 3.2-2.5 3.2z') + p('M9 6l-3.4.9A2 2 0 0 0 4.2 9.4l3.1 11.4a2 2 0 0 0 2.4 1.4L13 21.3'), tone: rect(9, 3.5, 10.5, 16, 2) },
        Volleyball: { line: ring + [0, 120, 240].map((a) => turn(a, p('M12 12C12 8 13.5 5 16.75 3.75'))).join(''), tone: ring },
        Joystick: { line: p('M4 17.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z') + p('M12 15.5V9') + c(12, 6, 3) + p('M7.5 15.5V14'), tone: c(12, 6, 3) },
        Swords: { line: p('M14.5 17.5L3.5 6.5v-3h3l11 11') + p('M13 19l6-6') + p('M16 16l4 4') + p('M19 21l2-2') + p('M14.5 6.5l3.5-3.5h3v3l-3.5 3.5') + p('M5 14l4 4') + p('M7 17l-3 3') + p('M3 19l2 2') },
        PersonRunning: { line: c(14.5, 4.25, 1.75) + p('M13 8l-2 6') + p('M7.5 10l3-2.5h3l2.5 3 3 .5') + p('M11 14l3 2.5-1.5 4.5') + p('M11 14l-2.5 3H5') },
        Whistle: { line: p('M8 8.5h13V12h-7.9a5.5 5.5 0 1 1-5.1-3.5z') + c(8, 14, 1.5), tone: p('M8 8.5h13V12h-7.9a5.5 5.5 0 1 1-5.1-3.5z') },
        FlagCheckered: { line: p('M5 21.5V3.5') + p('M5 4h14v9H5') + p('M9.67 4v9') + p('M14.33 4v9') + p('M5 8.5h14'), tone: p('M5 4h4.67v4.5H5z') + p('M14.33 4H19v4.5h-4.67z') + p('M9.67 8.5h4.66V13H9.67z') },
        Goal: { line: p('M2.5 20.5V5.5h19v15') + p('M5.5 18V8.5h13V18') + p('M2.5 5.5l3 3') + p('M21.5 5.5l-3 3') + p('M2.5 20.5l3-2.5') + p('M21.5 20.5l-3-2.5') + p('M9.83 8.5V18') + p('M14.17 8.5V18') + p('M5.5 13.25h13') },
        Podium: { line: p('M2.5 21h19') + p('M3 21v-9.5a1 1 0 0 1 1-1h5') + p('M9 21V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v13') + p('M15 21v-7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7') + p('M11.25 11l1.25-1v5'), tone: p('M9 21V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v13z') },
    },
    Status: {
        Info: { line: ring + p('M12 11v5') + dot(12, 7.75), tone: ring },
        CircleCheck: { line: ring + p('M8.5 12.25l2.5 2.5 4.5-5'), tone: ring },
        CircleAlert: { line: ring + p('M12 7.5V13') + dot(12, 16.25), tone: ring },
        CircleX: { line: ring + p('M9.5 9.5l5 5') + p('M14.5 9.5l-5 5'), tone: ring },
        TriangleAlert: { line: p('M10.27 4.5a2 2 0 0 1 3.46 0l7.07 12.5A2 2 0 0 1 19.07 20H4.93a2 2 0 0 1-1.73-3z') + p('M12 9.5v4') + dot(12, 16.75), tone: p('M10.27 4.5a2 2 0 0 1 3.46 0l7.07 12.5A2 2 0 0 1 19.07 20H4.93a2 2 0 0 1-1.73-3z') },
        Ban: { line: ring + p('M5.3 5.3l13.4 13.4'), tone: ring },
        CircleDashed: { line: dashedRing() },
        Loader: { line: p('M20.5 12A8.5 8.5 0 1 1 12 3.5'), tone: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor"/>' },
        Star: { line: p(star(12, 12.6, 9.6, 4.3)), tone: p(star(12, 12.6, 9.6, 4.3)) },
        Heart: { line: p('M12 20s-8.5-4.8-8.5-10.8A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.6C20.5 15.2 12 20 12 20z'), tone: p('M12 20s-8.5-4.8-8.5-10.8A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.6C20.5 15.2 12 20 12 20z') },
        CircleHelp: { line: ring + p('M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.6-2.6 2.6') + dot(12, 16.5), tone: ring },
        BadgeCheck: { line: p(star(12, 12, 9.6, 8, 8)) + p('M8.5 12.25l2.5 2.5 4.5-5'), tone: p(star(12, 12, 9.6, 8, 8)) },
        Zap: { line: p('M13 2.5L4.5 13.5h7l-1 8 8.5-11h-7z'), tone: p('M13 2.5L4.5 13.5h7l-1 8 8.5-11h-7z') },
        Flame: { line: p('M12 21.5a7 7 0 0 0 7-7c0-3.5-2.2-5.7-3.8-7.5-.5 1.7-1.4 2.8-2.7 3.3C12.8 7 11.5 4.5 9 2.5c.2 3-1.3 5-2.8 6.8A7.6 7.6 0 0 0 5 14.5a7 7 0 0 0 7 7z'), tone: p('M12 21.5a7 7 0 0 0 7-7c0-3.5-2.2-5.7-3.8-7.5-.5 1.7-1.4 2.8-2.7 3.3C12.8 7 11.5 4.5 9 2.5c.2 3-1.3 5-2.8 6.8A7.6 7.6 0 0 0 5 14.5a7 7 0 0 0 7 7z') },
        Award: { line: c(12, 9, 5.5) + p('M8.5 13.2L7.5 21l4.5-2.5 4.5 2.5-1-7.8'), tone: c(12, 9, 5.5) },
        Trophy: { line: p('M7 4h10v5a5 5 0 0 1-10 0z') + p('M7 6H5.5a2 2 0 0 0-2 2v.5A3.5 3.5 0 0 0 7 12h.5') + p('M17 6h1.5a2 2 0 0 1 2 2v.5A3.5 3.5 0 0 1 17 12h-.5') + p('M12 14v3.5') + p('M8 20.5h8') + p('M9.5 20.5V19a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v1.5'), tone: p('M7 4h10v5a5 5 0 0 1-10 0z') },
        Wifi: { line: arc(12, 19.5, 5, 225, 315) + arc(12, 19.5, 9.5, 225, 315) + arc(12, 19.5, 14, 225, 315) + dot(12, 19.5) },
        WifiOff: { line: arc(12, 19.5, 5, 225, 315) + arc(12, 19.5, 9.5, 225, 251) + arc(12, 19.5, 9.5, 267, 315) + arc(12, 19.5, 14, 225, 241) + arc(12, 19.5, 14, 253, 315) + dot(12, 19.5) + p('M3.5 3.5l17 17') },
        Battery: { line: rect(2.5, 7, 16, 10, 3) + p('M21.5 10.5v3') + p('M6.5 10.5v3') + p('M10 10.5v3'), tone: rect(2.5, 7, 16, 10, 3) },
        OctagonAlert: { line: p(octagon) + p('M12 7.5V13') + dot(12, 16.5), tone: p(octagon) },
        LoaderLines: { line: spokes },
        StarHalf: { line: p(starHalfLeft), tone: p(starHalfLeft) },
        BatteryCharging: { line: battery + p('M11.5 9L9 12.25h3.5L10 15.5'), tone: rect(2.5, 7, 16, 10, 3) },
        BatteryLow: { line: battery + p('M6.5 10.5v3'), tone: rect(2.5, 7, 16, 10, 3) },
        Crown: { line: p('M3.5 8l4 3.5L12 5l4.5 6.5 4-3.5-1.7 9.3a1.5 1.5 0 0 1-1.5 1.2H6.7a1.5 1.5 0 0 1-1.5-1.2z') + p('M6 21h12'), tone: p('M3.5 8l4 3.5L12 5l4.5 6.5 4-3.5-1.7 9.3a1.5 1.5 0 0 1-1.5 1.2H6.7a1.5 1.5 0 0 1-1.5-1.2z') },
        BadgeInfo: { line: p(badge) + p('M12 11v5') + dot(12, 8), tone: p(badge) },
        LifeBuoy: { line: ring + c(12, 12, 4) + p('M14.83 9.17l3.89-3.89') + p('M14.83 14.83l3.89 3.89') + p('M9.17 14.83l-3.89 3.89') + p('M9.17 9.17L5.28 5.28'), tone: ring },
        OctagonX: { line: p(octagon) + p('M9 9l6 6') + p('M15 9l-6 6'), tone: p(octagon) },
        BadgeAlert: { line: p(badge) + p('M12 7.5v5') + dot(12, 16), tone: p(badge) },
        StarOff: { line: p('M9.9 8.1L12 3l2.53 6.12 6.6.51-5.04 4.3') + p('M17.36 19.21l.28 1.16L12 16.9l-5.64 3.47 1.55-6.44-5.04-4.3 4.55-.35') + p('M3 3l18 18') },
        BatteryEmpty: { line: battery, tone: rect(2.5, 7, 16, 10, 3) },
        BatteryFull: { line: battery + p('M6.5 10.5v3') + p('M10 10.5v3') + p('M13.5 10.5v3'), tone: rect(2.5, 7, 16, 10, 3) },
        Signal: { line: signal(4) },
        SignalLow: { line: signal(1) },
        SignalHigh: { line: signal(3) },
        Medal: { line: c(12, 15.5, 5) + p('M8.6 11.8L5.5 3.5H9l2.5 7') + p('M15.4 11.8l3.1-8.3H15l-1.4 3.8'), tone: c(12, 15.5, 5) },
        Gem: { line: p('M6.5 3.5h11l4 5.5-9.5 11.5L2.5 9z') + p('M2.5 9h19') + p('M10 3.5L8.5 9l3.5 11.5L15.5 9 14 3.5'), tone: p('M6.5 3.5h11l4 5.5-9.5 11.5L2.5 9z') },
        Siren: { line: p('M7 17.5V13a5 5 0 0 1 10 0v4.5') + rect(5, 17.5, 14, 3.5, 1.5) + p('M12 2.5v2') + p('M5.3 5.8l1.4 1.4') + p('M18.7 5.8l-1.4 1.4') + p('M2.5 12.5h2') + p('M19.5 12.5h2') + p('M12 12.5v2'), tone: p('M7 17.5V13a5 5 0 0 1 10 0v4.5z') },
        Construction: { line: rect(2.5, 7, 19, 7, 1.5) + p('M7 3.5V7') + p('M17 3.5V7') + p('M7 14v6.5') + p('M17 14v6.5') + p('M3 8.5l5.5 5.5') + p('M9 7l7 7') + p('M15.5 7l5.5 5.5'), tone: rect(2.5, 7, 19, 7, 1.5) },
        BadgeX: { line: p(badge) + p('M9.5 9.5l5 5') + p('M14.5 9.5l-5 5'), tone: p(badge) },
        HeartOff: { line: p('M5.1 5.6A4.7 4.7 0 0 0 3.5 9.2c0 6 8.5 10.8 8.5 10.8s2.2-1.2 4.4-3.2') + p('M8.2 4.6A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.6c0 1.6-.6 3.1-1.5 4.5') + p('M3 3l18 18') },
        HeartCrack: { line: p(heart) + p('M12 6.6L10 9.5l3 2.5-2.5 3 1.5 2'), tone: p(heart) },
        BatteryWarning: { line: battery + p('M10.5 9.25v3') + dot(10.5, 14.75), tone: rect(2.5, 7, 16, 10, 3) },
        WifiLow: { line: p('M8.46 15.96A5 5 0 0 1 15.54 15.96') + dot(12, 19.5) },
        ZapOff: { line: p('M7.3 9.8L4.5 13.5h7l-1 8 3.9-5.1') + p('M16.2 14.1L19 10.5h-7l1-8-3.7 4.8') + p('M3 3l18 18') },
        CircleDotDashed: { line: dashedRing() + c(12, 12, 1.5), tone: c(12, 12, 1.5) },
        Contrast: { line: ring + p('M12 6.5a5.5 5.5 0 0 1 0 11z'), tone: p('M12 6.5a5.5 5.5 0 0 1 0 11z') },
        Radar: { line: arc(12, 12, 9.5, -30, 300) + arc(12, 12, 5.5, -20, 290) + c(12, 12, 1.5) + p(`M${polar(1.5, -45)}L${polar(9.5, -45)}`), tone: ring },
        LightbulbOff: { line: p('M16.5 12.4A6 6 0 0 0 7.76 4.16') + p('M6 8.4a6 6 0 0 0 1.5 4c.7.8 1.3 1.5 1.5 2.4') + p('M9 18h6') + p('M10 21.5h4') + p('M3.5 3.5l17 17') },
        FireExtinguisher: { line: p('M8.5 10.5a3.5 3.5 0 0 1 7 0V20a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 8.5 20z') + p('M10.5 7.2V4.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v2.7') + p('M13.5 4.5L17 3') + p('M10.5 4.5A5 5 0 0 0 5.5 9.5v8') + p('M8.5 14h7'), tone: p('M8.5 10.5a3.5 3.5 0 0 1 7 0V20a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 8.5 20z') },
        HardHat: { line: rect(2.5, 15, 19, 4, 1.5) + p('M4.5 15v-3a6.5 6.5 0 0 1 5-6.3') + p('M14.5 5.7a6.5 6.5 0 0 1 5 6.3v3') + p('M9.5 11V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V11'), tone: p('M4.5 15v-3a7.5 7.5 0 0 1 15 0v3z') },
    },
    'Text and editor': {
        Pipette: { line: p('M14.5 7.5l2.3-2.3a2.3 2.3 0 0 1 3.3 3.3l-2.3 2.3') + p('M12 7l5 5') + p('M13.5 8.5l-7.6 7.6a2 2 0 0 0-.5.9L4.5 19.5l2.5-.9a2 2 0 0 0 .9-.5l7.6-7.6'), tone: p('M14.5 7.5l2.3-2.3a2.3 2.3 0 0 1 3.3 3.3l-2.3 2.3z') },
        Type: { line: p('M5 7V5h14v2') + p('M12 5v14') + p('M9.5 19h5') },
        Bold: { line: p('M6.5 4.5h6a3.75 3.75 0 0 1 0 7.5h-6') + p('M6.5 12h7a4 4 0 0 1 0 8h-7V4.5') },
        Italic: { line: p('M10 4.5h8') + p('M6 19.5h8') + p('M15 4.5l-6 15') },
        Underline: { line: p('M7 4v6.5a5 5 0 0 0 10 0V4') + p('M5.5 20h13') },
        Strikethrough: { line: p('M16.5 7c-.7-1.9-2.4-3-4.6-3-2.8 0-4.6 1.5-4.6 3.5 0 1.5 1 2.6 3 3.2') + p('M4.5 12h15') + p('M7.3 16.5c.7 2 2.4 3.5 4.7 3.5 2.8 0 4.7-1.5 4.7-3.6 0-1-.4-1.8-1.1-2.4') },
        Heading: { line: p('M6 4.5v15') + p('M18 4.5v15') + p('M6 12h12') + p('M4 4.5h4') + p('M16 4.5h4') + p('M4 19.5h4') + p('M16 19.5h4') },
        AlignLeft: { line: p('M4 6h16') + p('M4 10h10') + p('M4 14h16') + p('M4 18h10') },
        AlignCenter: { line: p('M4 6h16') + p('M7 10h10') + p('M4 14h16') + p('M7 18h10') },
        AlignRight: { line: p('M4 6h16') + p('M10 10h10') + p('M4 14h16') + p('M10 18h10') },
        ListOrdered: { line: p('M10.5 6.5h9.5') + p('M10.5 12h9.5') + p('M10.5 17.5h9.5') + p('M4.5 4.5l1-.75V9') + p('M4 14.5a1.25 1.25 0 0 1 2.5 0c0 1-2.5 2.5-2.5 3h2.5') },
        Quote: { line: rect(4, 11, 6.5, 7, 1.75) + p('M4 13V9.5A4.5 4.5 0 0 1 8.5 5') + rect(13.5, 11, 6.5, 7, 1.75) + p('M13.5 13V9.5A4.5 4.5 0 0 1 18 5'), tone: rect(4, 11, 6.5, 7, 1.75) + rect(13.5, 11, 6.5, 7, 1.75) },
        InputCursor: { line: p('M9 5.5v13') + p('M6.5 4H7a2 2 0 0 1 2 1.5A2 2 0 0 1 11 4h.5') + p('M6.5 20H7a2 2 0 0 0 2-1.5 2 2 0 0 0 2 1.5h.5') + p('M13 8h5a2.5 2.5 0 0 1 2.5 2.5v3A2.5 2.5 0 0 1 18 16h-5') + p('M5 16a2.5 2.5 0 0 1-2.5-2.5v-3A2.5 2.5 0 0 1 5 8') },
        SpellCheck: { line: p('M3.5 14.5l4-10 4 10') + p('M5.1 10.5h4.8') + p('M13 16.5l2.8 2.8 5-5.8') },
        Translate: { line: p('M3.5 5.5h9') + p('M8 3.5v2') + p('M10.5 5.5c-.8 3.6-3.2 6.4-6.5 8') + p('M5.5 9c1 1.8 2.6 3.2 4.5 4') + p('M12.5 20.5l4-9.5 4 9.5') + p('M14 17h5') },
        Highlighter: { line: p('M9.5 10.5l-6 6V20H12l3-3') + p('M21 11.5l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L13 3.5'), tone: p('M21 11.5l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L13 3.5z') },
        Brush: { line: p('M9.8 12.7l1.5 1.5a1 1 0 0 0 1.4 0l7.8-9.1a1 1 0 0 0-1.4-1.4l-9.3 7.6a1 1 0 0 0 0 1.4z') + p('M8.5 14a3 3 0 0 0-3 3c0 1.7-1.2 2.6-2.5 3.5 3.7 1.3 8.5.5 8.5-3.5a3 3 0 0 0-3-3z'), tone: p('M8.5 14a3 3 0 0 0-3 3c0 1.7-1.2 2.6-2.5 3.5 3.7 1.3 8.5.5 8.5-3.5a3 3 0 0 0-3-3z') },
        Palette: { line: p('M12 21.5A9.5 9.5 0 1 1 21.5 12c0 2.8-2.2 4-4.5 4h-2a2 2 0 0 0-1.5 3.3c.6.7.3 2.2-1.5 2.2z') + dot(7, 12) + dot(8.5, 8) + dot(12, 6.5) + dot(15.5, 8), tone: p('M12 21.5A9.5 9.5 0 1 1 21.5 12c0 2.8-2.2 4-4.5 4h-2a2 2 0 0 0-1.5 3.3c.6.7.3 2.2-1.5 2.2z') },
        Heading1: heading(1),
        Heading2: heading(2),
        Heading3: heading(3),
        TableOfContents: { line: dot(4, 6) + p('M8 6h12') + dot(7.5, 12) + p('M11.5 12h8.5') + dot(7.5, 18) + p('M11.5 18h8.5') },
        Pilcrow: { line: p('M13 4.5v15') + p('M17 4.5v15') + p('M19 4.5h-8.5a4 4 0 0 0 0 8H13'), tone: p('M13 4.5h-2.5a4 4 0 0 0 0 8H13z') },
        AlignJustify: { line: p('M4 6h16') + p('M4 10h16') + p('M4 14h16') + p('M4 18h16') },
        ListChecks: { line: p('M3.5 7l1.75 1.75L8.5 5.5') + p('M3.5 16l1.75 1.75L8.5 14.5') + p('M12 7h8.5') + p('M12 16h8.5') },
        IndentIncrease: { line: p('M4 5h16') + p('M11 10h9') + p('M11 14h9') + p('M4 19h16') + p('M4 9.5l3 2.5-3 2.5') },
        IndentDecrease: { line: p('M4 5h16') + p('M11 10h9') + p('M11 14h9') + p('M4 19h16') + p('M7 9.5L4 12l3 2.5') },
        Superscript: script(true),
        Subscript: script(false),
        ClearFormatting: { line: p('M7 4.5h11') + p('M12.5 4.5L9.5 19.5') + p('M15 15l5 5') + p('M20 15l-5 5') },
        TextColor: { line: p('M6.5 15L12 3.5 17.5 15') + p('M8.4 11h7.2') + rect(3.5, 18, 17, 3, 1.25), tone: rect(3.5, 18, 17, 3, 1.25) },
        TextSize: { line: p('M2.5 19L7.75 5.5 13 19') + p('M4.6 14.5h6.3') + p('M14.5 19l3.25-8 3.25 8') + p('M15.6 16.5h4.3') },
        LetterCase: { line: p('M2.5 18L7.5 6l5 12') + p('M4.5 13.5h6') + c(17.5, 15, 3) + p('M20.5 12v6') },
        CodeBlock: { line: sq + p('M10 9.5L7.5 12l2.5 2.5') + p('M14 9.5l2.5 2.5-2.5 2.5'), tone: sq },
        SquareSlash: { line: sq + p('M14 7.5l-4 9'), tone: sq },
        Braces: { line: p('M8.5 4H8a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h.5') + p('M15.5 4h.5a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-.5') },
        Markdown: { line: rect(2.5, 5.5, 19, 13, 3.5) + p('M6.5 15V9l2.5 3 2.5-3v6') + p('M16.5 9v6') + p('M14.5 13l2 2 2-2'), tone: rect(2.5, 5.5, 19, 13, 3.5) },
        WrapText: { line: p('M4 6h16') + p('M4 12h12.5a3 3 0 0 1 0 6H13') + p('M15 16l-2 2 2 2') + p('M4 18h5') },
        LineHeight: { line: p('M6 5v14') + p('M3.5 7.5L6 5l2.5 2.5') + p('M3.5 16.5L6 19l2.5-2.5') + p('M12 6h8') + p('M12 12h8') + p('M12 18h8') },
        PageBreak: { line: p('M5 9V5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5V9') + p('M5 15v3.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V15') + p('M3 12h2.5') + p('M10.75 12h2.5') + p('M18.5 12h2.5') },
        Replace: { line: rect(3.5, 3.5, 7, 7, 2) + rect(13.5, 13.5, 7, 7, 2) + p('M14 4.5h2.5a3 3 0 0 1 3 3V10') + p('M17.5 8l2 2 2-2') + p('M10 19.5H7.5a3 3 0 0 1-3-3V14') + p('M6.5 16l-2-2-2 2'), tone: rect(3.5, 3.5, 7, 7, 2) + rect(13.5, 13.5, 7, 7, 2) },
        TextSearch: { line: p('M4 6h16') + p('M4 11h7') + p('M4 16h5') + c(16, 15, 3.5) + p('M18.6 17.6l2.4 2.4'), tone: c(16, 15, 3.5) },
        MessageText: { line: p(bubbleSquare) + p('M7.5 8.5h9') + p('M7.5 12.5h6'), tone: p(bubbleSquare) },
        FilePen: { line: p('M12.5 21h-5A2.5 2.5 0 0 1 5 18.5v-13A2.5 2.5 0 0 1 7.5 3H14l5 5v2.5') + p(fileFold) + p('M18.4 13.1a1.6 1.6 0 0 1 2.3 2.3L16 20.1l-3 .9.9-3z'), tone: p(fileBody) },
        Signature: { line: p('M3.5 20.5h17') + p('M4 16c1.5-1.5 3.5-5 3.5-8a1.75 1.75 0 0 0-3.5 0c0 3.5 2.5 8 5 8 1.5 0 2-2.5 3-2.5s1.25 2 2.5 2 1.5-1 3-1') },
        Feather: { line: p(vane) + p('M4 20.5l9-9'), tone: p(vane) },
        PenTool: { line: p(nib) + p('M12 9v3.5') + c(12, 13.25, 0.75) + p('M8.5 20.5h7'), tone: p(nib) },
        Notebook: { line: notebook + p('M3.5 7.5h3') + p('M3.5 12h3') + p('M3.5 16.5h3') + p('M10 8h5.5') + p('M10 11.5h4'), tone: notebook },
        StickyNote: { line: p(sticky) + p('M14.5 20.5V17a2.5 2.5 0 0 1 2.5-2.5h3.5'), tone: p(sticky) },
        Ruler: { line: p(ruler) + p('M7.5 12.5l2 2') + p('M10.5 9.5l2 2') + p('M13.5 6.5l2 2'), tone: p(ruler) },
        SquareDashed: { line: p('M3.5 7.5a4 4 0 0 1 4-4') + p('M16.5 3.5a4 4 0 0 1 4 4') + p('M20.5 16.5a4 4 0 0 1-4 4') + p('M7.5 20.5a4 4 0 0 1-4-4') + p('M10.5 3.5h3') + p('M10.5 20.5h3') + p('M3.5 10.5v3') + p('M20.5 10.5v3') },
        Font: { line: p('M2.5 18.5L7 6l4.5 12.5') + p('M4.2 14h5.6') + c(16.5, 13.5, 3) + p('M19.5 10.5v8a3 3 0 0 1-5.5 1.7') },
        NotebookPen: { line: p('M15 3H8a2.5 2.5 0 0 0-2.5 2.5v13A2.5 2.5 0 0 0 8 21h9a2.5 2.5 0 0 0 2.5-2.5V14') + p('M3.5 7.5h3') + p('M3.5 12h3') + p('M3.5 16.5h3') + p('M18.6 3.9a1.8 1.8 0 0 1 2.5 2.5L14 13.5l-3.3.8.8-3.3z'), tone: rect(5.5, 3, 14, 18, 2.5) },
        TextQuote: { line: p('M3.5 5.5h17') + p('M8.5 12h12') + p('M8.5 18h12') + p('M3.5 11.5v7') },
        LetterSpacing: { line: p('M3.5 18.5h17') + p('M6 16l-2.5 2.5L6 21') + p('M18 16l2.5 2.5L18 21') + p('M7.5 12.5l4.5-9 4.5 9') + p('M9.25 9h5.5') },
        Baseline: { line: p('M4 20.5h16') + p('M6.5 16.5L12 4.5l5.5 12') + p('M8.5 12.5h7') },
        Heading4: { line: p('M4 6v12') + p('M12 6v12') + p('M4 12h8') + p('M19 18V8l-3.5 6.5h5') },
        Heading5: { line: p('M4 6v12') + p('M12 6v12') + p('M4 12h8') + p('M20 8h-4.25l-.5 3.75a3.25 3.25 0 1 1-.25 5.5') },
        Heading6: { line: p('M4 6v12') + p('M12 6v12') + p('M4 12h8') + c(18, 15.25, 2.75) + p('M20 8.25c-2.5 0-4.75 2-4.75 7') },
        CaseUpper: { line: p('M2.5 18L6.5 6l4 12') + p('M4 14h5') + p('M14 6h3.5a3 3 0 0 1 0 6H14z') + p('M14 12h4a3 3 0 0 1 0 6h-4z') },
        CaseLower: { line: c(7, 14.5, 3.5) + p('M10.5 11v7') + p('M14 5.5V18') + c(17.25, 14.75, 3.25) },
        Overline: { line: p('M5 3.5h14') + '<ellipse cx="12" cy="14" rx="5.5" ry="6.5"/>' },
        Whitespace: { line: p('M3.5 13.5v3a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5v-3') },
        TextSelect: { line: corners + p('M10 3.5h4') + p('M10 20.5h4') + p('M3.5 10v4') + p('M20.5 10v4') + p('M7.5 9h9') + p('M7.5 12h9') + p('M7.5 15h6') },
    },
    'Time and calendar': {
        Calendar: { line: rect(3.5, 5, 17, 16, 4) + p('M8 3v4') + p('M16 3v4') + p('M3.5 10.5h17') + dot(8, 14) + dot(12, 14) + dot(16, 14) + dot(8, 17.5) + dot(12, 17.5), tone: p('M3.5 9a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v1.5h-17z') },
        Clock: { line: ring + p('M12 7.5V12l3 2'), tone: ring },
        CalendarClock: { line: p('M20.5 10V9a4 4 0 0 0-4-4h-9a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h3') + calendarTop + p('M3.5 10.5h8') + c(16.5, 16.5, 4.5) + p('M16.5 14.5v2l1.25 1'), tone: c(16.5, 16.5, 4.5) },
        CalendarCheck: { line: calendarBox + p('M9 15.5l2 2 4-4'), tone: calendarTone },
        CalendarPlus: { line: calendarBox + p('M12 13v6') + p('M9 16h6'), tone: calendarTone },
        Alarm: { line: c(12, 13, 7.5) + p('M12 9.5V13l2.5 1.5') + p('M3 5.5l3-2.5') + p('M21 5.5l-3-2.5') + p('M6.75 18.5L5 20.5') + p('M17.25 18.5L19 20.5'), tone: c(12, 13, 7.5) },
        Timer: { line: c(12, 13.5, 7.5) + p('M10 2.5h4') + p('M12 2.5V6') + p('M12 13.5l3-3') + p('M18.4 6.6l1.4-1.4'), tone: c(12, 13.5, 7.5) },
        Hourglass: { line: p('M6 2.5h12') + p('M6 21.5h12') + p('M7.5 2.5v2.8a4 4 0 0 0 1.4 3L12 11l3.1-2.7a4 4 0 0 0 1.4-3V2.5') + p('M7.5 21.5v-2.8a4 4 0 0 1 1.4-3L12 13l3.1 2.7a4 4 0 0 1 1.4 3v2.8'), tone: p('M7.5 21.5v-2.8a4 4 0 0 1 1.4-3L12 13l3.1 2.7a4 4 0 0 1 1.4 3v2.8z') },
        CalendarX: { line: calendarBox + p('M10 14l4 4') + p('M14 14l-4 4'), tone: calendarTone },
        CalendarRange: { line: calendarBox + dot(7.5, 14) + p('M11 14h5.5') + p('M7.5 17.5H13') + dot(16.5, 17.5), tone: calendarTone },
        ClockAlert: { line: arc(11, 12, 8.5, 40, 320) + p('M11 7.5V12l2.5 1.5') + p('M21 8v5') + dot(21, 16.5), tone: c(11, 12, 8.5) },
        ClockCheck: { line: arc(11, 11, 8.5, 80, 370) + p('M11 6.5V11l2.5 1.5') + p('M15 18.5l2 2 4-4.5'), tone: c(11, 11, 8.5) },
        CalendarMinus: { line: calendarBox + p('M9.5 15.75h5'), tone: calendarTone },
        CalendarSearch: { line: calendarBox + c(11.5, 15.25, 2.5) + p('M13.3 17.05l1.7 1.7'), tone: calendarTone },
        CalendarHeart: { line: calendarBox + p(heartSmall(12, 15.75)), tone: calendarTone },
        CalendarOff: { line: p('M7.5 5h9a4 4 0 0 1 4 4v8a4 4 0 0 1-.24 1.37') + p('M17.87 20.76A4 4 0 0 1 16.5 21h-9a4 4 0 0 1-4-4V9a4 4 0 0 1 .2-1.25') + p('M8 3v1.5') + p('M16 3v4') + p('M3.5 10.5H9') + p('M12 10.5h8.5') + p('M3 3l18 18') },
        CalendarSync: { line: calendarBox + syncSmall(12, 15.75), tone: calendarTone },
        ClockPlus: { line: arc(11, 11, 8.5, 80, 370) + p('M11 6.5V11l2.5 1.5') + p('M18 15v6') + p('M15 18h6'), tone: c(11, 11, 8.5) },
        AlarmOff: { line: arc(12, 13, 7.5, -115, 25) + arc(12, 13, 7.5, 55, 215) + alarmBells + p('M3 3l18 18') },
        AlarmPlus: { line: c(12, 13, 7.5) + p('M12 10v6') + p('M9 13h6') + p('M3 5.5l3-2.5') + alarmBells, tone: c(12, 13, 7.5) },
        TimerOff: { line: arc(12, 13.5, 7.5, -112, 22) + arc(12, 13.5, 7.5, 52, 218) + p('M10 2.5h4') + p('M12 2.5V6') + p('M18.4 6.6l1.4-1.4') + p('M3 3l18 18') },
        TimerReset: { line: p('M10 2.5h4') + p('M12 13.5V10') + p('M4.5 13a7.5 7.5 0 0 1 7.5-6.5 7.5 7.5 0 1 1-5 13.1L4.5 17.5') + p('M8.5 17.5h-4v4') },
    },
    Transport: {
        Truck: { line: p('M5.5 17.5h-1a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2H12a2 2 0 0 1 2 2v11') + p('M9.5 17.5H15') + p('M19 17.5h.5a1.5 1.5 0 0 0 1.5-1.5v-2.4a1.5 1.5 0 0 0-.3-.9L17.9 9a1.5 1.5 0 0 0-1.2-.6H14') + c(7.5, 17.5, 2) + c(17, 17.5, 2), tone: p('M4.5 4.5H12a2 2 0 0 1 2 2v9H2.5v-9a2 2 0 0 1 2-2z') },
        Plane: { line: p('M12 2.5c1 0 1.7 1 1.7 2.3v4.7l7.3 4.3v2l-7.3-2.2V18l2.3 1.8v1.7L12 20.5l-4 1v-1.7l2.3-1.8v-4.4L3 15.8v-2l7.3-4.3V4.8c0-1.3.7-2.3 1.7-2.3z'), tone: p('M12 2.5c1 0 1.7 1 1.7 2.3v4.7l7.3 4.3v2l-7.3-2.2V18l2.3 1.8v1.7L12 20.5l-4 1v-1.7l2.3-1.8v-4.4L3 15.8v-2l7.3-4.3V4.8c0-1.3.7-2.3 1.7-2.3z') },
        Rocket: { line: p('M12 2.8c3 2 4.5 5.2 4.5 8.7v5h-9v-5c0-3.5 1.5-6.7 4.5-8.7z') + p('M7.5 12.5l-2.4 1.8a1.5 1.5 0 0 0-.6 1.2v3l3-1.5') + p('M16.5 12.5l2.4 1.8a1.5 1.5 0 0 1 .6 1.2v3l-3-1.5') + c(12, 9.5, 1.5) + p('M12 19v2.5'), tone: p('M12 2.8c3 2 4.5 5.2 4.5 8.7v5h-9v-5c0-3.5 1.5-6.7 4.5-8.7z') },
        Car: { line: p('M5 17H3.5a1 1 0 0 1-1-1v-3.3a2 2 0 0 1 1.3-1.9L6 10l2.4-3.4A2 2 0 0 1 10 5.8h5.2a2 2 0 0 1 1.6.8l2.7 3.4 1.8.8a2 2 0 0 1 1.2 1.8V16a1 1 0 0 1-1 1h-1.5') + p('M9.5 17h5') + c(7.25, 17, 2.25) + c(16.75, 17, 2.25) + p('M6 10h13.5'), tone: p('M6 10l2.4-3.4A2 2 0 0 1 10 5.8h5.2a2 2 0 0 1 1.6.8l2.7 3.4z') },
        Bus: { line: rect(4.5, 3, 15, 15.5, 3) + p('M4.5 12h15') + p('M7 18.5v2') + p('M17 18.5v2') + dot(8, 15.25) + dot(16, 15.25) + p('M2.5 8v2.5') + p('M21.5 8v2.5'), tone: p('M4.5 12V6a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v6z') },
        Bike: { line: c(5.5, 16.5, 3.5) + c(18.5, 16.5, 3.5) + p('M5.5 16.5L9 9l3 7.5z') + p('M9 9h6.5l3 7.5') + p('M12 16.5L15.5 9') + p('M7.5 7h3') + p('M15.5 9l-1-3h2') },
        Fuel: { line: p('M4 20.5V5.5A2.5 2.5 0 0 1 6.5 3h5A2.5 2.5 0 0 1 14 5.5v15') + p('M2.5 20.5h13') + p('M4 10h10') + p('M14 13h1.5a1.5 1.5 0 0 1 1.5 1.5v2a1.5 1.5 0 0 0 3 0V8.5L17.5 6'), tone: p('M4 10V5.5A2.5 2.5 0 0 1 6.5 3h5A2.5 2.5 0 0 1 14 5.5V10z') },
        Motorbike: { line: c(5.5, 16.5, 3.5) + c(18.5, 16.5, 3.5) + p('M18.5 16.5L15.5 7.5h-2') + p('M5.5 16.5L8 12h9') + rect(9.5, 13.5, 4.5, 3.5, 1) + p('M7.5 9.5h4.5l1.5 2.5'), tone: rect(9.5, 13.5, 4.5, 3.5, 1) },
        Train: { line: rect(5, 3, 14, 14, 3) + p('M5 10h14') + p('M10 6h4') + dot(8.5, 13.5) + dot(15.5, 13.5) + p('M8 17l-2.5 4.5') + p('M16 17l2.5 4.5'), tone: rect(5, 3, 14, 14, 3) },
        Ship: { line: p('M3 13.5h18l-2.3 4.4a1 1 0 0 1-.9.6H6.2a1 1 0 0 1-.9-.6z') + p('M7 13.5v-4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v4') + p('M12 8.5V4h3') + p('M2.5 21.5c1.2 0 1.8-1 3-1s1.8 1 3 1 1.8-1 3-1 1.8 1 3 1 1.8-1 3-1 1.8 1 3 1'), tone: p('M3 13.5h18l-2.3 4.4a1 1 0 0 1-.9.6H6.2a1 1 0 0 1-.9-.6z') },
        Parking: { line: sq + p('M9.5 17V7H13a3 3 0 0 1 0 6H9.5'), tone: sq },
        EvCharger: { line: p('M4 20.5V5.5A2.5 2.5 0 0 1 6.5 3h5A2.5 2.5 0 0 1 14 5.5v15') + p('M2.5 20.5h13') + p('M10 7.5L8 11h3l-2 3.5') + p('M14 12.5h1.5A1.5 1.5 0 0 1 17 14v2.5a1.5 1.5 0 0 0 3 0V9.5') + rect(18.25, 6, 3.5, 3.5, 1) + p('M19.25 6V4.5') + p('M20.75 6V4.5'), tone: p('M4 20.5V5.5A2.5 2.5 0 0 1 6.5 3h5A2.5 2.5 0 0 1 14 5.5v15z') },
        CarFront: { line: p('M3.5 17.5v-4a2 2 0 0 1 .6-1.4L6 10l1.5-3.6A2 2 0 0 1 9.3 5h5.4a2 2 0 0 1 1.8 1.4L18 10l1.9 2.1a2 2 0 0 1 .6 1.4v4z') + p('M6 10h12') + p('M5.5 17.5v2') + p('M18.5 17.5v2') + dot(7, 14) + dot(17, 14), tone: p('M6 10l1.5-3.6A2 2 0 0 1 9.3 5h5.4a2 2 0 0 1 1.8 1.4L18 10z') },
        Tricycle: { line: p('M3 5.5A1.5 1.5 0 0 1 4.5 4h10.8a2 2 0 0 1 1.8 1.1l3.4 6.9v4.5') + p('M4.5 4v12') + p('M4.5 16H6') + p('M10 16h6') + p('M7 11.5h4l1 4.5') + c(8, 17.5, 2) + c(18, 17.5, 2), tone: p('M3 5.5A1.5 1.5 0 0 1 4.5 4h10.8a2 2 0 0 1 1.8 1.1L18.5 8H3z') },
        Scooter: { line: c(5, 18, 2.5) + c(19, 18, 2.5) + p('M7.5 18H13a6 6 0 0 1 4.9-5.4') + p('M19 18L16.5 4H14') },
        Sailboat: { line: p('M3 18h18l-1.6 2.6a1 1 0 0 1-.9.5h-13a1 1 0 0 1-.9-.5z') + p('M12 18V2.5') + p('M12 3l7.5 12H12') + p('M10 6.5L5 15h5'), tone: p('M12 3l7.5 12H12z') + p('M10 6.5L5 15h5z') },
        Anchor: { line: c(12, 5, 2.5) + p('M12 7.5v14') + p('M5.5 12.5H3a9 9 0 0 0 18 0h-2.5') + p('M8.5 10.5h7'), tone: c(12, 5, 2.5) },
        TrafficLight: { line: rect(7, 2.5, 10, 19, 3) + c(12, 7, 1.75) + c(12, 12, 1.75) + c(12, 17, 1.75) + p('M7 7H4.5') + p('M19.5 7H17'), tone: rect(7, 2.5, 10, 19, 3) },
        Forklift: { line: p('M3 16.5v-7a1 1 0 0 1 1-1h4.5l3 5v3') + c(6, 18.5, 2) + c(12, 18.5, 2) + p('M8 18.5h2') + p('M15 3v16.5') + p('M15 19.5h6.5') + p('M3 13h8'), tone: p('M3 13V9.5a1 1 0 0 1 1-1h4.5l2.7 4.5z') },
        Taxi: { line: p('M3.5 17.5v-4a2 2 0 0 1 .6-1.4L6 10l1.5-3.6A2 2 0 0 1 9.3 5h5.4a2 2 0 0 1 1.8 1.4L18 10l1.9 2.1a2 2 0 0 1 .6 1.4v4z') + p('M6 10h12') + p('M5.5 17.5v2') + p('M18.5 17.5v2') + dot(7, 14) + dot(17, 14) + rect(10, 2.5, 4, 2.5, 0.75), tone: p('M6 10l1.5-3.6A2 2 0 0 1 9.3 5h5.4a2 2 0 0 1 1.8 1.4L18 10z') },
        Helicopter: { line: p('M13 9H9a4 4 0 0 0-4 4v1a3 3 0 0 0 3 3h7.5a1.5 1.5 0 0 0 1.5-1.5V13a4 4 0 0 0-4-4z') + p('M17 13h4.5') + p('M21.5 11v4') + p('M3 5.5h16') + p('M11 5.5V9') + p('M7 20.5h10') + p('M9 17v3.5') + p('M15 17v3.5'), tone: p('M13 9H9a4 4 0 0 0-4 4v1a3 3 0 0 0 3 3h7.5a1.5 1.5 0 0 0 1.5-1.5V13a4 4 0 0 0-4-4z') },
        SteeringWheel: { line: ring + c(12, 12, 2.5) + p('M9.5 12h-7') + p('M14.5 12h7') + p('M12 14.5v7'), tone: c(12, 12, 2.5) },
        Van: { line: p('M5 17H3.5a1 1 0 0 1-1-1V7.5a2 2 0 0 1 2-2h10.4a2 2 0 0 1 1.6.8l3 4 1.6.7a1.5 1.5 0 0 1 .9 1.4V16a1 1 0 0 1-1 1h-1.5') + p('M9.5 17h5') + c(7.25, 17, 2.25) + c(16.75, 17, 2.25) + p('M14.5 5.5v5h5.5'), tone: p('M14.5 5.5h.4a2 2 0 0 1 1.6.8l3.2 4.2h-5.2z') },
    },
    Weather: {
        Sun: { line: c(12, 12, 4) + p('M12 2.5V4') + p('M12 20v1.5') + p('M2.5 12H4') + p('M20 12h1.5') + p('M5.3 5.3l1.05 1.05') + p('M17.65 17.65l1.05 1.05') + p('M5.3 18.7l1.05-1.05') + p('M17.65 6.35l1.05-1.05'), tone: c(12, 12, 4) },
        Moon: { line: p('M12 3.5a6.5 6.5 0 0 0 8.5 8.5 8.5 8.5 0 1 1-8.5-8.5z'), tone: p('M12 3.5a6.5 6.5 0 0 0 8.5 8.5 8.5 8.5 0 1 1-8.5-8.5z') },
        Droplet: { line: p('M12 21.5a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5S12.5 5.5 12 2.5c-.5 3-2 5-4 6.5s-3 3.5-3 5.5a7 7 0 0 0 7 7z'), tone: p('M12 21.5a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5S12.5 5.5 12 2.5c-.5 3-2 5-4 6.5s-3 3.5-3 5.5a7 7 0 0 0 7 7z') },
        Thermometer: { line: p('M14 13.8V4a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z') + p('M12 17.3V9.5'), tone: p('M14 13.8V4a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z') },
        CloudRain: { line: p('M7.5 15a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 16.5 15z') + p('M8.5 18l-1 2.5') + p('M12.5 18l-1 2.5') + p('M16.5 18l-1 2.5'), tone: p('M7.5 15a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 16.5 15z') },
        Wind: { line: p('M3 8h8a2.25 2.25 0 1 0-2.25-2.25') + p('M3 12h14.5a2.5 2.5 0 1 0-2.5-2.5') + p('M3 16h10a2.5 2.5 0 1 1-2.5 2.5') },
        CloudSun: { line: c(8, 8, 3) + p('M8 2.5v1') + p('M2.5 8h1') + p('M4.1 4.1l.7.7') + p('M11.9 4.1l-.7.7') + p('M4.1 11.9l.7-.7') + p('M10 20a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 19 20z'), tone: p('M10 20a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 19 20z') },
        CloudLightning: { line: p('M9 15H7.5a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 16.5 15H15') + p('M12.5 12.5L10 16.5h4l-2.5 4'), tone: p(cloudSmall) },
        Snowflake: { line: snowArm + turn(60, snowArm) + turn(120, snowArm) },
        Umbrella: { line: p('M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z') + p('M12 12v6.5a2 2 0 0 1-4 0') + p('M12 3V2'), tone: p('M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z') },
        CloudMoon: { line: p(smallMoon) + p('M10 20a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 19 20z'), tone: p('M10 20a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 19 20z') },
        CloudSnow: { line: p(cloudSmall) + dot(8.5, 18) + dot(12.5, 18) + dot(16.5, 18) + dot(10.5, 21) + dot(14.5, 21), tone: p(cloudSmall) },
        CloudDrizzle: { line: p(cloudSmall) + p('M8.5 18v1') + p('M12.5 18v1') + p('M16.5 18v1') + p('M10.5 20.5v1') + p('M14.5 20.5v1'), tone: p(cloudSmall) },
        Cloudy: { line: p('M6.5 20a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 15.5 20z') + p('M11.5 7.8A4.5 4.5 0 0 1 20 10a3 3 0 0 1-.6 5.9'), tone: p('M6.5 20a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 15.5 20z') },
        Rainbow: { line: p('M2.5 18a9.5 9.5 0 0 1 19 0') + p('M6 18a6 6 0 0 1 12 0') + p('M9.5 18a2.5 2.5 0 0 1 5 0') },
        Sunrise: { line: p('M2.5 18.5h19') + p('M7.5 18.5a4.5 4.5 0 0 1 9 0') + sunRays(12, 18.5, [-165, -125, -55, -15]) + p('M12 9V3') + p('M9.5 5.5L12 3l2.5 2.5') },
        Sunset: { line: p('M2.5 18.5h19') + p('M7.5 18.5a4.5 4.5 0 0 1 9 0') + sunRays(12, 18.5, [-165, -125, -55, -15]) + p('M12 3v6') + p('M9.5 6.5L12 9l2.5-2.5') },
        Waves: { line: wave(7) + wave(12.5) + wave(18) },
        Droplets: { line: p('M6.5 14a3.5 3.5 0 0 0 3.5-3.5c0-1-.5-2-1.5-2.8S6.8 6 6.5 4.5c-.3 1.5-1 2.4-2 3.2S3 9.5 3 10.5A3.5 3.5 0 0 0 6.5 14z') + p('M15 21.5a5.5 5.5 0 0 0 5.5-5.5c0-1.6-.8-3-2.3-4.3S15.4 8.8 15 6.5c-.4 2.3-1.7 3.9-3.2 5.2S9.5 14.4 9.5 16a5.5 5.5 0 0 0 5.5 5.5z'), tone: p('M15 21.5a5.5 5.5 0 0 0 5.5-5.5c0-1.6-.8-3-2.3-4.3S15.4 8.8 15 6.5c-.4 2.3-1.7 3.9-3.2 5.2S9.5 14.4 9.5 16a5.5 5.5 0 0 0 5.5 5.5z') },
        MoonStar: { line: p('M12 3.5a6.5 6.5 0 0 0 8.5 8.5 8.5 8.5 0 1 1-8.5-8.5z') + p(spark(18, 5.5, 2.5)), tone: p('M12 3.5a6.5 6.5 0 0 0 8.5 8.5 8.5 8.5 0 1 1-8.5-8.5z') },
        CloudFog: { line: p(cloudSmall) + p('M5 18h14') + p('M8 21h8'), tone: p(cloudSmall) },
        CloudHail: { line: p(cloudSmall) + c(8.5, 18, 1) + c(12.5, 18, 1) + c(16.5, 18, 1) + c(10.5, 21, 0.9) + c(14.5, 21, 0.9), tone: p(cloudSmall) },
        CloudSunRain: { line: sunSmall(7, 7, 2.5, 3.75, 4.5) + p('M10 18a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 19 18z') + p('M11.5 20l-.6 1.5') + p('M15.5 20l-.6 1.5'), tone: p('M10 18a3.5 3.5 0 0 1-.7-6.9 5 5 0 0 1 9.7 1.1A3 3 0 0 1 19 18z') },
        Tornado: { line: p('M3 4h18') + p('M5.5 8h13') + p('M8 12h11') + p('M9 16h7') + p('M10.5 20h2.5') },
        ThermometerSun: { line: thermoRight + sunSmall(7, 9, 2.5, 3.75, 4.75), tone: p('M19 13.8V4a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z') },
        ThermometerSnowflake: { line: thermoRight + p('M7 4v10') + p('M2.7 6.5l8.6 5') + p('M2.7 11.5l8.6-5'), tone: p('M19 13.8V4a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z') },
        Haze: { line: p('M7 13a5 5 0 0 1 10 0') + sunRays(12, 13, [-180, -135, -90, -45, 0]) + p('M3 16.5h3') + p('M9 16.5h12') + p('M5 20h9') + p('M17 20h2'), tone: p('M7 13a5 5 0 0 1 10 0z') },
        SunDim: { line: c(12, 12, 4) + Array.from({ length: 8 }, (_, i) => p(`M${polar(8, i * 45)}h.01`)).join(''), tone: c(12, 12, 4) },
    },
};

export const icons = Object.assign({}, ...Object.values(groups));
