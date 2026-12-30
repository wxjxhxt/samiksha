/* Soft 3D guide character, drawn live with WebGL. Ported from the Framer code component Samiksha supplied,
   with the engine unchanged and a small plain-JS mount instead of React. */
(function () {
var VERT = "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}"
var FRAG = [
    "precision highp float;",
    "",
    "uniform vec2 uRes;",
    "uniform float uTime;",
    "uniform vec3 uFig;",
    "uniform vec3 uHead;",
    "uniform vec3 uBody;",
    "uniform vec3 uSkyA;",
    "uniform vec3 uSkyB;",
    "uniform vec3 uSkyC;",
    "uniform vec3 uBodyLo;",
    "uniform vec3 uBodyHi;",
    "uniform vec3 uGlowCore;",
    "uniform vec3 uGlowHalo;",
    "uniform vec3 uGlowFx;",
    "uniform vec2 uGlowScr;",
    "uniform vec2 uGrain;",
    "uniform vec4 uPeb[5];",
    "uniform vec3 uPebCol[5];",
    "uniform vec3 uFace;",
    "uniform vec3 uEye;",
    "uniform vec3 uInk;",
    "uniform float uPebK;",
    "uniform float uSoft;",
    "",
    "const float CAM = 4.0;",
    "const float THF = 0.2493;",
    "const vec3 LIGHT = vec3(0.5426, 0.6412, 0.5426);",
    "const float HEAD_S = 1.12;",
    "// How the outline is drawn at Softness 0. At Softness 1 each value returns to the first, feathered look.",
    "const float EDGE_FEATHER = 0.08;",
    "const float EDGE_FEATHER_W = 0.18;",
    "const float EDGE_MILK = 0.24;",
    "const float EDGE_HALO = 0.12;",
    "const float EDGE_HALO_W = 0.05;",
    "const float EDGE_DEEP = 1.00;",
    "const float EDGE_LIT = 0.25;",
    "const float EDGE_TURN = 0.50;",
    "const float EDGE_ORB = 0.25;",
    "const float EDGE_ORB_SHELL = 0.60;",
    "const float EDGE_ORB_CORE = 0.00;",
    "",
    "mat2 rot(float a) { float c = cos(a); float s = sin(a); return mat2(c, -s, s, c); }",
    "float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }",
    "float sdEllipsoid(vec3 p, vec3 r) { float k0 = length(p / r); float k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / max(k1, 0.0001); }",
    "float sdCapsule(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a; vec3 ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }",
    "float sdTorus(vec3 p, vec2 t) { vec2 q = vec2(length(p.xz) - t.x, p.y); return length(q) - t.y; }",
    "float sdRoundBox(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }",
    "float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }",
    "",
    "vec3 toBody(vec3 p) {",
    "    p.y += 1.3;",
    "    p.xy = rot(-uBody.y) * p.xy;",
    "    p.y -= 1.3;",
    "    p.xz = rot(-uBody.x) * p.xz;",
    "    return p;",
    "}",
    "",
    "vec3 toHead(vec3 b) {",
    "    vec3 q = b - vec3(0.0, 0.16, 0.0);",
    "    q.xz = rot(-uHead.x) * q.xz;",
    "    q.yz = rot(uHead.y) * q.yz;",
    "    q.xy = rot(-uHead.z) * q.xy;",
    "    return q / HEAD_S;",
    "}",
    "",
    "float sdHead(vec3 q) {",
    "    float d = sdEllipsoid(q - vec3(0.0, 0.375, -0.05), vec3(0.3, 0.315, 0.345));",
    "    d = smin(d, sdEllipsoid(q - vec3(0.0, 0.215, 0.04), vec3(0.24, 0.225, 0.24)), 0.15);",
    "    d = smin(d, length(q - vec3(0.0, 0.07, 0.15)) - 0.085, 0.12);",
    "    d = smin(d, sdCapsule(q, vec3(0.0, 0.3, 0.25), vec3(0.0, 0.235, 0.283), 0.046), 0.13);",
    "    return d;",
    "}",
    "",
    "float sdTorso(vec3 p) {",
    "    float br = uBody.z;",
    "    float d = sdCapsule(p, vec3(0.0, -0.15, -0.035), vec3(0.0, 0.3, -0.01), 0.172);",
    "    vec3 c = p - vec3(0.0, 0.03, -0.012);",
    "    c.yz = rot(-0.2) * c.yz;",
    "    d = smin(d, sdTorus(c, vec2(0.204, 0.074)), 0.09);",
    "    vec3 s = vec3(sqrt(p.x * p.x + 0.0036), p.y - br, p.z);",
    "    float t = sdCapsule(s, vec3(0.07, -0.09, -0.04), vec3(0.54, -0.4, -0.03), 0.15);",
    "    t = smin(t, sdCapsule(s, vec3(0.0, -0.5, -0.02), vec3(0.57, -0.52, -0.02), 0.2), 0.2);",
    "    t = smin(t, sdEllipsoid(p - vec3(0.0, -0.88, -0.02), vec3(0.68, 0.6, 0.35 + br * 2.0)), 0.2);",
    "    t = smin(t, sdCapsule(s, vec3(0.64, -0.58, -0.02), vec3(0.74, -4.2, -0.02), 0.18), 0.16);",
    "    t = smin(t, sdRoundBox(p - vec3(0.0, -2.7, -0.02), vec3(0.4, 1.8, 0.09), 0.26), 0.2);",
    "    return smin(d, t, 0.13);",
    "}",
    "",
    "float mapFig(vec3 p) {",
    "    vec3 b = toBody(p);",
    "    float hb = length(b - vec3(0.0, 0.55, 0.0)) - 0.68;",
    "    float hd = hb > 0.35 ? hb : sdHead(toHead(b)) * HEAD_S;",
    "    return smin(hd, sdTorso(b), 0.09);",
    "}",
    "",
    "float mapPeb(vec3 p) {",
    "    float d = 1000.0;",
    "    for (int i = 0; i < 5; i++) {",
    "        vec4 s = uPeb[i];",
    "        if (s.w > 0.002) {",
    "            float fi = float(i);",
    "            vec3 o = s.w * 0.42 * vec3(sin(uTime * 0.5 + fi * 2.1), cos(uTime * 0.43 + fi * 1.3), sin(uTime * 0.37 + fi * 4.0));",
    "            float a = length(p - s.xyz) - s.w;",
    "            float b = length(p - s.xyz - o) - s.w * 0.72;",
    "            d = smin(d, smin(a, b, s.w * 0.6), uPebK);",
    "        }",
    "    }",
    "    return d;",
    "}",
    "",
    "float map(vec3 p) {",
    "    float f = uFace.z > 0.5 ? mapFig(p) : 1000.0;",
    "    return smin(f, mapPeb(p), 0.06);",
    "}",
    "",
    "vec3 calcNormal(vec3 p) {",
    "    const vec2 e = vec2(1.0, -1.0) * 0.003;",
    "    return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));",
    "}",
    "",
    "vec3 pebbleColor(vec3 p) {",
    "    vec3 c = vec3(0.0);",
    "    float ws = 0.0;",
    "    for (int i = 0; i < 5; i++) {",
    "        vec4 s = uPeb[i];",
    "        if (s.w > 0.002) {",
    "            float d = max(length(p - s.xyz) - s.w * 1.3, 0.0);",
    "            float w = exp(-d * 18.0);",
    "            c += uPebCol[i] * w;",
    "            ws += w;",
    "        }",
    "    }",
    "    return c / max(ws, 0.0001);",
    "}",
    "",
    "vec3 background(vec2 uv) {",
    "    float t = uTime * 0.06;",
    "    vec2 q = uv + 0.05 * vec2(sin(uv.y * 2.1 + t * 1.7), cos(uv.x * 1.7 - t * 1.3));",
    "    float a = smoothstep(-0.75, 0.85, q.x * 0.55 - q.y * 0.6);",
    "    vec3 col = mix(uSkyA, uSkyC, a);",
    "    vec2 c = q - vec2(0.1, -0.02);",
    "    float b = exp(-dot(c, c) * 1.6);",
    "    col = mix(col, uSkyB, b * 0.75);",
    "    return col;",
    "}",
    "",
    "void main() {",
    "    vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;",
    "    vec3 bg = background(uv);",
    "    vec2 q = (uv - uFig.xy) / uFig.z;",
    "    vec3 ro = vec3(0.0, 0.0, CAM);",
    "    vec3 rd = normalize(vec3(q * (2.0 * THF), -1.0));",
    "    float t = (CAM - 1.7) / -rd.z;",
    "    float tFar = (CAM + 2.2) / -rd.z;",
    "    float minD = 1000.0;",
    "    float tMin = t;",
    "    float hit = 0.0;",
    "    vec3 p = ro;",
    "    for (int i = 0; i < 80; i++) {",
    "        p = ro + rd * t;",
    "        float d = map(p);",
    "        if (d < minD) { minD = d; tMin = t; }",
    "        if (d < 0.0018) { hit = 1.0; break; }",
    "        t += d * 0.8;",
    "        if (t > tFar) break;",
    "    }",
    "",
    "    float soft = clamp(uSoft, 0.0, 1.0);",
    "    float coreAmt = 0.0;",
    "    vec3 milk = vec3(1.0, 0.985, 0.985);",
    "",
    "    // the light that spills past the outline",
    "    float hl = 1.0 - smoothstep(0.0, mix(EDGE_HALO_W, 0.11, soft), minD);",
    "    vec3 col = mix(bg, milk, hl * hl * mix(EDGE_HALO, 0.4, soft));",
    "",
    "    // a clear outline has to be smoothed: a ray that only just misses still carries part of the surface",
    "    float cov = hit;",
    "    if (hit < 0.5) {",
    "        float px = tMin * 2.0 * THF / (uRes.y * uFig.z);",
    "        cov = (1.0 - smoothstep(0.0, px * 1.6, minD - 0.0018)) * (1.0 - smoothstep(0.8, 1.0, soft));",
    "        p = ro + rd * tMin;",
    "        t = tMin;",
    "    }",
    "",
    "    if (cov > 0.003) {",
    "        vec3 n = calcNormal(p);",
    "        float ndv = clamp(dot(n, -rd), 0.0, 1.0);",
    "        float fres = pow(1.0 - ndv, 2.2);",
    "        float wrap = dot(n, LIGHT) * 0.5 + 0.5;",
    "        float df = uFace.z > 0.5 ? mapFig(p) : 1000.0;",
    "        float dp = mapPeb(p);",
    "        float m = smoothstep(-0.025, 0.025, df - dp);",
    "",
    "        vec3 b = toBody(p);",
    "        vec3 h = toHead(b);",
    "        vec3 alb = mix(uBodyLo, uBodyHi, smoothstep(-0.7, 0.72, b.y));",
    "        float headMask = 1.0 - smoothstep(0.0, 0.1, sdHead(h));",
    "        float gd = length((h - vec3(0.0, 0.26, 0.24)) * vec3(1.0, 0.9, 1.0));",
    "        float gi = uGlowFx.x;",
    "        float core = exp(-gd * gd / 0.018) * headMask;",
    "        float mid = exp(-gd * gd / 0.05) * headMask;",
    "        float halo = exp(-gd * gd / 0.12) * headMask;",
    "        alb = mix(alb, uGlowHalo, clamp(halo * 0.85 * gi, 0.0, 1.0));",
    "        alb = mix(alb, mix(uGlowHalo, uGlowCore, 0.6), clamp(mid * 0.9 * gi, 0.0, 1.0));",
    "        alb = mix(alb, uGlowCore, clamp(core * gi, 0.0, 1.0));",
    "        coreAmt = mid * gi * (1.0 - m);",
    "        float key = smoothstep(0.1, 0.95, wrap);",
    "        float skyl = n.y * 0.5 + 0.5;",
    "        vec3 shadeLo = mix(vec3(0.76, 0.79, 0.95), vec3(0.9, 0.7, 0.76), clamp(mid * gi, 0.0, 1.0));",
    "        vec3 shade = mix(shadeLo, vec3(1.05, 1.03, 1.0), key * 0.7 + skyl * 0.3);",
    "        vec3 fc = alb * shade;",
    "        fc = mix(fc, alb, clamp(core * 0.6 * gi, 0.0, 1.0));",
    "",
    "        vec3 pc = pebbleColor(p);",
    "        vec3 shell = mix(uBodyHi, pc, mix(EDGE_ORB_SHELL, 0.25, soft));",
    "        float pg = smoothstep(mix(EDGE_ORB_CORE, 0.2, soft), 1.0, ndv);",
    "        vec3 pcol = mix(shell, pc, pg * 0.6);",
    "        pcol = mix(pcol, pc * pc * 1.06, pow(pg, 3.0) * 0.6);",
    "        pcol *= mix(0.94, 1.04, wrap);",
    "",
    "        vec3 sc = mix(fc, pcol, m);",
    "",
    "        float occ = clamp(map(p + n * 0.07) / 0.07, 0.0, 1.0);",
    "        occ = mix(occ, clamp(map(p + n * 0.2) / 0.2, 0.0, 1.0), 0.5);",
    "        sc *= mix(vec3(0.89, 0.88, 0.96), vec3(1.0), smoothstep(0.1, 0.9, occ));",
    "",
    "        // where the form turns away it deepens toward the body colour, so the outline holds against a pale sky",
    "        float turn = 1.0 - smoothstep(0.0, EDGE_TURN, ndv);",
    "        vec3 deep = mix(vec3(0.9), uBodyLo, 0.5);",
    "        sc *= mix(vec3(1.0), deep, clamp(turn * EDGE_DEEP * (1.0 - soft) * (1.0 - key * EDGE_LIT) * mix(1.0, EDGE_ORB, m), 0.0, 1.0));",
    "        sc = mix(sc, milk, fres * mix(EDGE_MILK, 0.6, soft));",
    "",
    "        if (uFace.x > 0.01) {",
    "            vec2 e = vec2(abs(h.x - uEye.x) - 0.098, h.y - 0.3 - uEye.y);",
    "            vec2 er = vec2(0.03, 0.044 * (1.0 - 0.92 * uFace.y) + 0.004);",
    "            float em = 1.0 - smoothstep(0.72, 1.0, length(e / er));",
    "            float cut = 1.0 - smoothstep(0.8, 1.0, length((e + vec2(0.0, 0.026)) / (er * vec2(1.2, 0.9))));",
    "            em *= 1.0 - cut * uEye.z;",
    "            em *= step(0.12, h.z) * uFace.x * (1.0 - m);",
    "            sc = mix(sc, uInk, em);",
    "        }",
    "",
    "        float haze = smoothstep(CAM - 0.4, CAM + 2.0, t);",
    "        sc = mix(sc, bg, haze * 0.55);",
    "        float feather = 1.0 - smoothstep(0.0, mix(EDGE_FEATHER_W, 0.32, soft), ndv);",
    "        sc = mix(sc, bg, feather * mix(EDGE_FEATHER, 0.6, soft));",
    "        col = mix(col, sc, cov);",
    "    }",
    "",
    "    vec2 dv = uv - uGlowScr;",
    "    float bloom = exp(-dot(dv, dv) / (uGlowFx.y * uGlowFx.y)) * uGlowFx.x * uFace.z;",
    "    col = mix(col, mix(uGlowHalo, vec3(1.0), 0.35), bloom * 0.16);",
    "",
    "    float gt = floor(uTime * 12.0) * uGrain.y;",
    "    float g = hash12(gl_FragCoord.xy + gt * 17.13) - 0.5;",
    "    col += g * uGrain.x * (1.0 + coreAmt * 2.5);",
    "    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);",
    "}",
].join("\n")

var TAU = Math.PI * 2
var CAM = 4.0
var THF = 0.2493
var HEAD_S = 1.12
// How far the top of the head sits above the bottom of the stage, in stage heights, for a figure of size 1.
var HEAD_TOP = 0.795
// Compact framing lets the figure sink a little, so the head leaves more room for the section title above it.
var COMPACT_DROP = 0.05
// Softness of the outline, in percent, when a scene does not set its own. 100 is the first, feathered look.
var SOFT_DEFAULT = 25
var CUE_KEY = "__softStageCues"
var LOOK_KEY = "__softStageLook"

var LOOKS = {
    visitor: [0, 0, 0],
    left: [-0.62, 0.04, -0.03],
    right: [0.62, 0.04, 0.03],
    up: [0, -0.3, 0],
    down: [0, 0.24, 0],
}
var STANDS = { left: -1, center: 0, right: 1 }
var SIZES = { tiny: 0.6, small: 0.82, medium: 1, large: 1.18 }
var LAYOUTS = {
    drift: "drift",
    flow: "flow",
    listen: "listen",
    orbit: "halo",
    offer: "heart",
    none: "none",
}

function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v
}
function damp(cur, target, rate, dt) {
    return cur + (target - cur) * (1 - Math.exp(-rate * dt))
}
function dampArr(cur, target, rate, dt) {
    for (var i = 0; i < cur.length; i++)
        cur[i] = damp(cur[i], target[i], rate, dt)
}
// A softness in percent, or the default when a scene has none.
function softOf(v) {
    return typeof v === "number" && isFinite(v)
        ? Math.max(0, Math.min(100, v))
        : SOFT_DEFAULT
}
function mixc(a, b, t) {
    return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ]
}

// Reads rgb()/rgba()/#hex, including the fallback inside var(--token, rgb(...)).
function parseColor(value, fallback) {
    if (!value) return fallback
    var str = String(value)
    var m = str.match(/rgba?\(([^)]+)\)/g)
    if (m) {
        var nums = m[m.length - 1]
            .replace(/rgba?\(|\)/g, "")
            .split(/[\s,\/]+/)
            .filter(Boolean)
            .map(parseFloat)
        if (nums.length >= 3 && !isNaN(nums[0]))
            return [nums[0] / 255, nums[1] / 255, nums[2] / 255]
    }
    var hex = str.match(/#([0-9a-fA-F]{3,8})/)
    if (hex) {
        var h = hex[1]
        if (h.length < 6) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]
        var n = parseInt(h.slice(0, 6), 16)
        return [
            ((n >> 16) & 255) / 255,
            ((n >> 8) & 255) / 255,
            (n & 255) / 255,
        ]
    }
    return fallback
}

function pebbleLayout(name, t, side) {
    var P = []
    for (var i = 0; i < 5; i++) {
        var x = 0,
            y = 0,
            z = 0,
            r = 0
        if (name === "drift") {
            // "side" points at the content: thoughts stay close on that side and roam further on the other
            var base = [
                [0.98, 0.86, -0.7, 0.19],
                [-1.3, 0.9, -1.0, 0.16],
                [0.94, -0.3, 0.5, 0.11],
                [-1.12, 0.0, 0.5, 0.135],
                [-0.35, 1.22, -1.3, 0.12],
            ][i]
            x = side * base[0] + 0.05 * Math.cos(t * 0.37 + i * 2.3)
            y = base[1] + 0.07 * Math.sin(t * 0.5 + i * 1.7)
            z = base[2]
            r = base[3]
        } else if (name === "flow" || name === "listen") {
            var ph = (t * 0.085 + i * 0.2) % 1
            if (name === "listen") ph = 1 - ph
            x = side * (0.22 + 1.8 * ph)
            y = 0.74 + 0.4 * Math.sin(ph * Math.PI) - 0.28 * ph
            z = 0.36 - 0.5 * ph
            r =
                0.15 *
                Math.pow(Math.sin(Math.PI * Math.min(1, ph * 1.12)), 0.8) *
                (0.72 + 0.07 * ((i * 3) % 5))
        } else if (name === "halo") {
            var a = t * 0.35 + i * (TAU / 5)
            x = Math.cos(a) * 0.66
            z = Math.sin(a) * 0.6
            y = 0.64 + Math.sin(a) * 0.17
            r = 0.085 + 0.02 * (i % 2)
        } else if (name === "heart") {
            var b = t * 0.9 + i * (TAU / 2)
            x = side * 0.56 + (i === 0 ? 0 : Math.cos(b) * 0.2)
            y =
                0.02 +
                0.03 * Math.sin(t * 0.9) +
                (i === 0 ? 0 : Math.sin(b) * 0.2)
            z = 0.5 + (i === 0 ? 0 : Math.sin(b) * 0.1)
            r = i === 0 ? 0.15 : i < 3 ? 0.045 : 0
        }
        P.push([x, y, z, r])
    }
    return P
}

// Simulation: everything that moves, with no WebGL in it, so the bubble still works without a GPU.
function createSim() {
    var S = {
        fig: [0, -0.19, 1],
        head: [0, 0, 0],
        headV: [0, 0, 0],
        body: [0, 0],
        glow: 1,
        pebK: 0.1,
        sky: [
            [0.91, 0.94, 0.89],
            [0.97, 0.92, 0.84],
            [0.98, 0.95, 0.89],
        ],
        glowCol: [
            [0.96, 0.79, 0.55],
            [0.91, 0.87, 0.75],
        ],
        bodyCol: [
            [0.78, 0.84, 0.71],
            [0.95, 0.92, 0.85],
        ],
        ink: [0.16, 0.145, 0.12],
        peb: pebbleLayout("drift", 0, 1),
        pebCol: [
            [0.72, 0.84, 0.65],
            [0.96, 0.82, 0.55],
            [0.82, 0.79, 0.91],
            [0.93, 0.68, 0.59],
            [0.91, 0.87, 0.75],
        ],
        eyes: 1,
        blink: 0,
        gaze: [0, 0],
        happy: 0,
        speak: 0,
        show: 1,
        time: 0,
    }
    var cue = null
    var pointer = [0, 0]
    var pointerOn = 0
    var size = [16, 9]
    var compact = false
    var nextBlink = 2.5
    var first = true
    var maxScale = 0

    // Side by side: the figure stands in one half of the content area. Compact: centred and smaller,
    // so the head sits in the lower half and section intros have room above it.
    // "free" leaves out the cap the stage sets when the spoken line needs room above the head.
    function frameTarget(free) {
        var s = cue.scale
        var x = 0
        var drop = 0
        if (compact) {
            s *= 0.62
            drop = COMPACT_DROP
        } else x = (cue.stand * 0.25 * Math.min(size[0] - 80, 1200)) / size[1]
        if (!free && maxScale > 0 && s > maxScale)
            s = Math.max(maxScale, s * 0.6)
        return [x, -0.5 + s * 0.311 - drop, s]
    }

    function step(dt, still) {
        if (!cue) return
        if (!still) S.time += dt
        var t = S.time
        var k = first ? 1000 : 1
        dampArr(S.fig, frameTarget(false), 2.4 * k, dt)

        var look = cue.look
        var px = pointer[0] * pointerOn
        var py = pointer[1] * pointerOn
        var idleYaw = still
            ? 0
            : 0.035 * Math.sin(t * 0.31) + 0.02 * Math.sin(t * 0.73 + 1.3)
        var idlePitch = still ? 0 : 0.02 * Math.sin(t * 0.41 + 0.7)
        var tgt = [
            look[0] + px * 0.24 + idleYaw,
            look[1] - py * 0.13 + idlePitch,
            look[2] + px * 0.04,
        ]
        if (first) {
            S.head = tgt.slice()
            S.headV = [0, 0, 0]
        } else {
            for (var i = 0; i < 3; i++) {
                var acc = (tgt[i] - S.head[i]) * 38 - S.headV[i] * 9.5
                S.headV[i] += acc * dt
                S.head[i] += S.headV[i] * dt
            }
        }
        dampArr(
            S.body,
            [cue.bodyYaw + px * 0.06 + S.head[0] * 0.18, cue.lean],
            2.2 * k,
            dt
        )
        S.glow = damp(S.glow, cue.glow, 2.5 * k, dt)
        S.pebK = damp(S.pebK, cue.pebbles === "heart" ? 0.2 : 0.1, 2 * k, dt)
        for (var a = 0; a < 3; a++) dampArr(S.sky[a], cue.sky[a], 1.6 * k, dt)
        for (var g = 0; g < 2; g++) {
            dampArr(S.glowCol[g], cue.glowColors[g], 1.8 * k, dt)
            dampArr(S.bodyCol[g], cue.body[g], 1.8 * k, dt)
        }
        dampArr(S.ink, cue.ink, 4 * k, dt)
        var offer = cue.pebbles === "heart"
        for (var c = 0; c < 5; c++) {
            var col = offer
                ? cue.glowColors[c % 2]
                : cue.pebbleColors[c % cue.pebbleColors.length]
            dampArr(S.pebCol[c], col, 1.8 * k, dt)
        }

        var lay = pebbleLayout(cue.pebbles, t, cue.side)
        var moving =
            cue.pebbles === "halo" ||
            cue.pebbles === "flow" ||
            cue.pebbles === "listen"
        for (var p = 0; p < 5; p++) {
            if (S.peb[p][3] < 0.012 && lay[p][3] < 0.03) {
                S.peb[p][0] = lay[p][0]
                S.peb[p][1] = lay[p][1]
                S.peb[p][2] = lay[p][2]
            }
            dampArr(S.peb[p], lay[p], (moving ? 3.4 : 1.9) * k, dt)
        }

        S.eyes = damp(S.eyes, cue.eyes ? 1 : 0, 6 * k, dt)
        if (!still && S.eyes > 0.01) {
            nextBlink -= dt
            if (nextBlink < 0) nextBlink = 2.2 + Math.random() * 3.5
            S.blink =
                nextBlink < 0.14 ? Math.sin((nextBlink / 0.14) * Math.PI) : 0
        } else {
            S.blink = 0
        }
        dampArr(S.gaze, [px * 0.014, -py * 0.01], 6 * k, dt)
        S.happy = damp(S.happy, cue.smile ? 1 : 0, 5 * k, dt)
        S.speak = damp(S.speak, 0, 3, dt)
        first = false
    }

    // Head-local point to stage uv (units of stage height, origin at the centre, y up).
    function headPointToUv(local) {
        var x = local[0] * HEAD_S,
            y = local[1] * HEAD_S,
            z = local[2] * HEAD_S
        var c = Math.cos(S.head[2]),
            s = Math.sin(S.head[2])
        var nx = x * c + y * s
        var ny = -x * s + y * c
        x = nx
        y = ny
        c = Math.cos(S.head[1])
        s = Math.sin(S.head[1])
        ny = y * c - z * s
        var nz = y * s + z * c
        y = ny
        z = nz
        c = Math.cos(S.head[0])
        s = Math.sin(S.head[0])
        nx = x * c + z * s
        nz = -x * s + z * c
        x = nx
        z = nz
        y += 0.16
        c = Math.cos(S.body[0])
        s = Math.sin(S.body[0])
        nx = x * c + z * s
        nz = -x * s + z * c
        x = nx
        z = nz
        y += 1.3
        c = Math.cos(S.body[1])
        s = Math.sin(S.body[1])
        nx = x * c + y * s
        ny = -x * s + y * c
        x = nx
        y = ny - 1.3
        var d = (CAM - z) * 2 * THF
        return [S.fig[0] + (S.fig[2] * x) / d, S.fig[1] + (S.fig[2] * y) / d]
    }

    return {
        state: S,
        setCue: function (next, instant) {
            cue = next
            if (instant) first = true
        },
        hasCue: function () {
            return !!cue
        },
        setPointer: function (x, y, on) {
            pointer = [x, y]
            pointerOn = on ? 1 : 0
        },
        setSize: function (w, h, isCompact) {
            size = [Math.max(1, w), Math.max(1, h)]
            compact = !!isCompact
        },
        // Where the figure wants to stand at its full size: [x, y, scale].
        target: function () {
            return cue ? frameTarget(true) : null
        },
        setMaxScale: function (v) {
            maxScale = v > 0 ? v : 0
        },
        speak: function () {
            S.speak = 1
        },
        step: step,
        settle: function (seconds) {
            first = true
            step(0.016, false)
            var n = Math.round(seconds / 0.016)
            for (var i = 0; i < n; i++) step(0.016, false)
        },
        headPointToUv: headPointToUv,
    }
}

function createRenderer(canvas, preserve) {
    var gl = null
    try {
        gl = canvas.getContext("webgl", {
            antialias: false,
            alpha: false,
            depth: false,
            stencil: false,
            preserveDrawingBuffer: !!preserve,
        })
    } catch (e) {
        gl = null
    }
    if (!gl) return null

    function compile(type, src) {
        var sh = gl.createShader(type)
        gl.shaderSource(sh, src)
        gl.compileShader(sh)
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            gl.deleteShader(sh)
            return null
        }
        return sh
    }
    var vs = compile(gl.VERTEX_SHADER, VERT)
    var fs = compile(gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return null
    var prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
    gl.useProgram(prog)
    var buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW
    )
    var loc = gl.getAttribLocation(prog, "aPos")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    var U = Object.create(null)
    var names = [
        "uRes",
        "uTime",
        "uFig",
        "uHead",
        "uBody",
        "uSkyA",
        "uSkyB",
        "uSkyC",
        "uBodyLo",
        "uBodyHi",
        "uGlowCore",
        "uGlowHalo",
        "uGlowFx",
        "uGlowScr",
        "uGrain",
        "uFace",
        "uEye",
        "uInk",
        "uPebK",
        "uSoft",
    ]
    for (var i = 0; i < names.length; i++)
        U[names[i]] = gl.getUniformLocation(prog, names[i])
    U.uPeb = gl.getUniformLocation(prog, "uPeb[0]")
    U.uPebCol = gl.getUniformLocation(prog, "uPebCol[0]")
    var pf = new Float32Array(20)
    var cf = new Float32Array(15)

    return {
        gl: gl,
        draw: function (sim, grain, grainAnimated, soft) {
            var S = sim.state
            var t = S.time
            gl.viewport(0, 0, canvas.width, canvas.height)
            gl.uniform2f(U.uRes, canvas.width, canvas.height)
            gl.uniform1f(U.uTime, t)
            gl.uniform3f(U.uFig, S.fig[0], S.fig[1], S.fig[2])
            gl.uniform3f(U.uHead, S.head[0], S.head[1], S.head[2])
            gl.uniform3f(
                U.uBody,
                S.body[0],
                S.body[1],
                0.006 * Math.sin(t * 1.35)
            )
            gl.uniform3fv(U.uSkyA, S.sky[0])
            gl.uniform3fv(U.uSkyB, S.sky[1])
            gl.uniform3fv(U.uSkyC, S.sky[2])
            gl.uniform3fv(U.uBodyLo, S.bodyCol[0])
            gl.uniform3fv(U.uBodyHi, S.bodyCol[1])
            gl.uniform3fv(U.uGlowCore, S.glowCol[0])
            gl.uniform3fv(U.uGlowHalo, S.glowCol[1])
            var pulse =
                1 + 0.05 * Math.sin(t * 1.9) + S.speak * 0.12 * Math.sin(t * 11)
            gl.uniform3f(U.uGlowFx, S.glow * pulse, 0.3 * S.fig[2], S.speak)
            var g = sim.headPointToUv([0, 0.25, 0.2])
            gl.uniform2f(U.uGlowScr, g[0], g[1])
            gl.uniform2f(U.uGrain, grain, grainAnimated ? 1 : 0)
            gl.uniform3f(U.uFace, S.eyes, S.blink, S.show)
            gl.uniform3f(U.uEye, S.gaze[0], S.gaze[1], S.happy)
            gl.uniform3fv(U.uInk, S.ink)
            gl.uniform1f(U.uPebK, S.pebK)
            gl.uniform1f(U.uSoft, softOf(soft) / 100)
            for (var i = 0; i < 5; i++) {
                pf.set(S.peb[i], i * 4)
                cf.set(S.pebCol[i], i * 3)
            }
            gl.uniform4fv(U.uPeb, pf)
            gl.uniform3fv(U.uPebCol, cf)
            gl.drawArrays(gl.TRIANGLES, 0, 3)
        },
        destroy: function () {
            var ext = gl.getExtension("WEBGL_lose_context")
            if (ext) ext.loseContext()
        },
    }
}

// Stills for the Framer canvas come from one shared offscreen context, however many scenes and cues it shows.
var stillShared = null
function renderStill(sim, w, h, grain, soft) {
    if (typeof document === "undefined") return ""
    if (!stillShared) {
        var c = document.createElement("canvas")
        var r = createRenderer(c, true)
        if (!r) return ""
        c.addEventListener("webglcontextlost", function () {
            stillShared = null
        })
        stillShared = { canvas: c, renderer: r }
    }
    stillShared.canvas.width = w
    stillShared.canvas.height = h
    stillShared.renderer.draw(sim, grain, false, soft)
    try {
        return stillShared.canvas.toDataURL("image/jpeg", 0.92)
    } catch (e) {
        return ""
    }
}

// The stage ties the simulation to the page: cues, pointer, bubble, sizing and the frame loop.
// Live, it draws into its own canvas every frame. Static (the Framer canvas), it sets one still on an image.
function createStage(els, isStatic) {
    var root = els.root
    var canvas = els.canvas
    var image = els.image
    var pxW = 2
    var pxH = 2
    var built = null
    var stillSig = ""
    var sim = createSim()
    var renderer = null
    var props = null
    var raf = 0
    var disposed = false
    var onScreen = true
    var last = 0
    var cssW = 1
    var cssH = 1
    var budget = 1100000
    var slow = 0
    var fast = 0
    var cueDirty = true
    var cueClock = 0
    var active = null
    var line = null
    var typed = 0
    var bubbleOn = 0
    var bubbleWant = 0
    var bw = 0
    var bh = 0
    var bpos = null
    var bubbleSide = 0
    var besideWant = 0
    var hasLine = false
    var tight = false
    var standSign = 0
    var compact = false
    var colorCache = {}
    var reduce = false
    try {
        reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    } catch (e) {}

    var probe = document.createElement("span")
    probe.style.cssText =
        "position:absolute;width:0;height:0;visibility:hidden;pointer-events:none"
    root.appendChild(probe)

    function colorOf(value, fallback) {
        if (!value) return fallback
        var key = String(value)
        if (colorCache[key]) return colorCache[key]
        var out = null
        if (key.indexOf("var(") >= 0) {
            try {
                probe.style.color = ""
                probe.style.color = key
                out = parseColor(window.getComputedStyle(probe).color, null)
            } catch (e) {}
        }
        if (!out) out = parseColor(key, fallback)
        colorCache[key] = out
        return out
    }

    function buildCue(p) {
        var d = props || {}
        var ch = d.character || {}
        var look = LOOKS[p.look] || LOOKS.visitor
        var stand = STANDS[p.stand] != null ? STANDS[p.stand] : 0
        var side = look[0] > 0.1 ? 1 : look[0] < -0.1 ? -1 : stand > 0 ? -1 : 1
        var white = [1, 1, 1]
        var a = mixc(colorOf(p.sky, [0.95, 0.8, 0.87]), white, 0.38)
        var c = mixc(colorOf(p.skyWarm, [0.98, 0.83, 0.71]), white, 0.38)
        var b = mixc(mixc(a, c, 0.5), white, 0.3)
        var tc =
            d.thoughtColors && d.thoughtColors.length
                ? d.thoughtColors
                : ["#9fe0ac", "#fadb79", "#9db6ff", "#ffb489", "#d9adf2"]
        var pc = []
        for (var i = 0; i < tc.length && i < 5; i++)
            pc.push(colorOf(tc[i], [0.9, 0.8, 0.9]))
        return {
            stand: stand,
            scale: SIZES[p.size] || 1,
            look: look,
            bodyYaw: look[0] * 0.28,
            lean: look[2] * 0.6,
            pebbles: LAYOUTS[p.thoughts] || "drift",
            side: side,
            glow: 1,
            smile: !!p.smile,
            eyes: ch.eyes !== false,
            sky: [a, b, c],
            glowColors: [
                colorOf(ch.glow, [1, 0.39, 0.15]),
                colorOf(ch.glowHalo, [0.96, 0.56, 0.75]),
            ],
            body: [
                colorOf(ch.body, [0.64, 0.7, 0.96]),
                colorOf(ch.bodyLight, [0.96, 0.89, 0.93]),
            ],
            ink: colorOf(ch.eyeColor, [0.13, 0.1, 0.17]),
            soft: softOf(ch.softness),
            pebbleColors: pc,
        }
    }

    function pickCue() {
        var map = window[CUE_KEY]
        if (isStatic || props.followCues === false || !map || !map.size)
            return null
        var focus = window.innerHeight * 0.5
        var best = null
        var bestD = 1e9
        var bestArea = 0
        var prog = 0
        var rects = {}
        map.forEach(function (entry) {
            var el = entry.el
            if (!el || !el.isConnected) return
            var r = el.getBoundingClientRect()
            if (r.width === 0 && r.height === 0) return
            rects[entry.id] = r
            var dist =
                focus < r.top
                    ? r.top - focus
                    : focus > r.bottom
                      ? focus - r.bottom
                      : 0
            var area = r.width * r.height
            var wins = dist < bestD - 0.5
            if (!wins && best && Math.abs(dist - bestD) <= 0.5) {
                // several cues around the same line: the most specific one wins, then the later one in the page
                // (so a card's cue beats its section's, and the top card of a sticky pile speaks)
                wins =
                    area < bestArea - 1 ||
                    (Math.abs(area - bestArea) <= 1 &&
                        !!(best.el.compareDocumentPosition(el) & 4))
            }
            if (wins) {
                bestD = dist
                bestArea = area
                best = entry
                prog = r.top / Math.max(1, window.innerHeight)
            }
        })
        // A cue inside another one keeps the floor while only the outer one is left under the line,
        // so the gaps between cards and the end of a section do not hand the word back to the section.
        if (best && active && active.id !== best.id) {
            var ra = rects[active.id]
            var rb = rects[best.id]
            var held = ra ? map.get(active.id) : null
            if (
                held &&
                rb.top <= ra.top + 1 &&
                rb.bottom >= ra.bottom - 1 &&
                rb.left <= ra.left + 1 &&
                rb.right >= ra.right - 1 &&
                rb.width * rb.height > ra.width * ra.height + 1
            ) {
                best = held
                prog = ra.top / Math.max(1, window.innerHeight)
            }
        }
        return best ? { id: best.id, props: best.props, top: prog } : null
    }

    function refreshCue(instant) {
        if (!props) return
        var picked = pickCue()
        active = picked
        var source = picked ? picked.props : props
        built = buildCue(source)
        sim.setCue(built, instant || !sim.hasCue())
        // looking up means the content sits above the head, so the bubble moves beside it
        bubbleSide =
            source.look === "up"
                ? built.stand === 0
                    ? -built.side
                    : built.side
                : 0
        standSign = built.stand
        var b = props.bubble || {}
        var says = b.show === false ? "" : String(source.says || "")
        var stay = b.stay || "auto"
        var startOnly = stay === "start" || (stay === "auto" && compact)
        // "start": the line shows while the top of the section is near the top of the screen
        var early =
            !picked || (picked.top > -0.2 && (!compact || picked.top < 0.2))
        // a page on a very short screen (a phone on its side) has no room for the line above the head
        var cramped = compact && props.followCues !== false && cssH < 460
        bubbleWant = says && !cramped && (!startOnly || early) ? 1 : 0
        hasLine = !!says && !cramped
        if (says !== line && says) {
            line = says
            typed = isStatic || reduce ? says.length : 0
            els.ghost.textContent = says
            els.live.textContent = says.slice(0, Math.floor(typed))
            els.sr.textContent = says
            bw = els.bubble.offsetWidth
            bh = els.bubble.offsetHeight
        }
        cueDirty = false
    }

    function resize() {
        // layout pixels, so a zoomed Framer canvas or a page transition does not skew the stage
        cssW = Math.max(1, root.offsetWidth)
        cssH = Math.max(1, root.offsetHeight)
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5)
        var q = props && props.motion ? props.motion.quality : "auto"
        var cap = q === "low" ? 420000 : q === "high" ? 1900000 : budget
        var scale = Math.min(dpr, Math.sqrt(cap / (cssW * cssH)))
        pxW = Math.max(2, Math.round(cssW * scale))
        pxH = Math.max(2, Math.round(cssH * scale))
        if (canvas && (canvas.width !== pxW || canvas.height !== pxH)) {
            canvas.width = pxW
            canvas.height = pxH
        }
        var framing = props ? props.framing : "auto"
        compact =
            framing === "compact" ||
            (framing !== "wide" && (isStatic ? cssW : window.innerWidth) < 1200)
        sim.setSize(cssW, cssH, compact)
        bw = els.bubble.offsetWidth
        bh = els.bubble.offsetHeight
    }

    // The left edge of the line when it sits beside a head at mx with radius r, or -1 when it does not fit.
    function besideSlot(side, mx, r) {
        var edge = mx + side * r * 1.02
        var gap = 30 + r * 0.3
        var left = side > 0 ? edge + gap : edge - gap - bw
        return left >= 12 && left + bw <= cssW - 12 ? left : -1
    }

    // Decides where the line goes once the figure has settled: above the head, or beside it.
    // The line never covers the face. A scene that stands on its own moves the line beside the head
    // when there is no room above; on a page, or when that does not fit, the figure steps back instead.
    function planBubble() {
        var b = (props && props.bubble) || {}
        var inset = typeof b.topInset === "number" ? b.topInset : 96
        var goal = sim.target()
        var side = 0
        var cap = 0
        if (goal && hasLine) {
            var r = 0.16 * goal[2] * cssH
            var mx = cssW / 2 + goal[0] * cssH
            if (
                bubbleSide !== 0 &&
                !compact &&
                besideSlot(bubbleSide, mx, r) >= 0
            )
                side = bubbleSide
            if (!side) {
                var need = bh + 12 + inset
                var reach = HEAD_TOP + 0.016
                var span = cssH * (1 + (compact ? COMPACT_DROP : 0))
                tight = span - cssH * goal[2] * reach - need < (tight ? 20 : 0)
                if (tight) {
                    if (
                        props.followCues === false &&
                        !props.asPage &&
                        !compact
                    ) {
                        var inward =
                            standSign > 0
                                ? -1
                                : standSign < 0
                                  ? 1
                                  : built && built.look[0] < 0
                                    ? -1
                                    : 1
                        if (besideSlot(inward, mx, r) >= 0) side = inward
                        else if (besideSlot(-inward, mx, r) >= 0) side = -inward
                    }
                    if (!side)
                        cap = Math.max(0.05, (span - need) / (cssH * reach))
                }
            }
        } else {
            tight = false
        }
        besideWant = side
        sim.setMaxScale(cap)
    }

    function placeBubble(dt, instant) {
        planBubble()
        var b = (props && props.bubble) || {}
        bubbleOn = instant ? bubbleWant : damp(bubbleOn, bubbleWant, 7, dt)
        var S = sim.state
        var headR = 0.16 * S.fig[2] * cssH
        var inset = typeof b.topInset === "number" ? b.topInset : 96
        var ax = 0
        var ay = 0
        var tx = 0
        var ty = 0
        var beside = besideWant
        if (beside) {
            var mid = sim.headPointToUv([0, 0.36, 0])
            ax = cssW / 2 + mid[0] * cssH + beside * headR * 1.02
            ay = cssH / 2 - mid[1] * cssH
            var gap = 30 + headR * 0.3
            tx = beside > 0 ? ax + gap : ax - gap - bw
            tx = Math.max(12, Math.min(cssW - bw - 12, tx))
            ty = Math.min(cssH - bh - 12, ay - bh / 2 - headR * 0.25)
        } else {
            var top = sim.headPointToUv([0, 0.72, 0])
            ax = cssW / 2 + top[0] * cssH
            ay = cssH / 2 - top[1] * cssH
            tx = ax + S.head[0] * headR * 1.5 - bw / 2
            ty = ay - bh - headR * 0.2 - 14
            // keep the line on the character's own half, clear of the content beside it
            if (!compact && standSign < 0) tx = Math.min(tx, cssW / 2 - bw - 8)
            if (!compact && standSign > 0) tx = Math.max(tx, cssW / 2 + 8)
            tx = Math.max(12, Math.min(cssW - bw - 12, tx))
        }
        ty = Math.max(inset, ty)
        if (!bpos || instant) bpos = [tx, ty]
        else dampArr(bpos, [tx, ty], 7, dt)
        var bob = isStatic || reduce ? 0 : Math.sin(S.time * 1.1) * 3
        var st = els.bubble.style
        st.opacity = String(bubbleOn)
        st.filter =
            bubbleOn > 0.98
                ? "none"
                : "blur(" + ((1 - bubbleOn) * 8).toFixed(2) + "px)"
        st.transform =
            "translate3d(" +
            bpos[0].toFixed(1) +
            "px," +
            (bpos[1] + bob + (1 - bubbleOn) * 10).toFixed(1) +
            "px,0)"
        // two small dots that lead from the bubble to the head
        var sx = beside ? (beside > 0 ? 0 : bw) : bw / 2
        var sy = beside ? bh / 2 : bh
        var dx = ax - bpos[0] - sx
        var dy = ay - bpos[1] - sy
        if (beside) dx = beside > 0 ? Math.min(-14, dx) : Math.max(14, dx)
        else dy = Math.max(10, dy)
        els.dot1.style.transform =
            "translate3d(" +
            (sx + dx * 0.34 - 5.5).toFixed(1) +
            "px," +
            (sy + dy * 0.34 - 5.5 + (beside ? 0 : 4)).toFixed(1) +
            "px,0)"
        els.dot2.style.transform =
            "translate3d(" +
            (sx + dx * 0.72 - 3.5).toFixed(1) +
            "px," +
            (sy + dy * 0.72 - 3.5 + (beside ? 3 : 5)).toFixed(1) +
            "px,0)"
    }

    function frame(now) {
        raf = 0
        if (disposed) return
        var dt = last ? Math.max(0, Math.min(0.05, (now - last) / 1000)) : 0.016
        var raw = last ? now - last : 16
        last = now
        cueClock += dt
        if (cueDirty || cueClock > 0.25) {
            cueClock = 0
            refreshCue(false)
        }
        if (line && typed < line.length) {
            typed = Math.min(line.length, typed + dt * (window.__scTypeFast ? 4000 : compact ? 60 : 34))
            els.live.textContent = line.slice(0, Math.floor(typed))
            sim.speak()
        }
        sim.step(dt, reduce)
        if (renderer) {
            var m = props.motion || {}
            var grain = (typeof m.grain === "number" ? m.grain : 55) / 1000
            renderer.draw(
                sim,
                grain,
                !reduce,
                built ? built.soft : SOFT_DEFAULT
            )
        }
        placeBubble(dt, false)

        // adaptive resolution: drop pixels when frames are slow, give them back when there is headroom
        if (raw > 26) slow++
        else if (raw < 19) fast++
        if (slow > 24) {
            slow = 0
            fast = 0
            if (budget > 260000) {
                budget = Math.max(260000, budget * 0.72)
                resize()
            }
        } else if (fast > 360) {
            fast = 0
            slow = 0
            if (budget < 1100000) {
                budget = Math.min(1100000, budget * 1.15)
                resize()
            }
        }
        schedule()
    }

    function schedule() {
        if (disposed || isStatic || raf) return
        if (!onScreen || document.hidden) return
        raf = window.requestAnimationFrame(frame)
    }

    function drawStatic() {
        if (!props) return
        resize()
        refreshCue(true)
        // Scene Cue layers preview their own sections on the Framer canvas, so a scene that follows them steps back
        var map = window[CUE_KEY]
        var yields = props.followCues !== false && !!map && map.size > 0
        var sig = ""
        try {
            sig = JSON.stringify([
                built,
                props.bubble,
                props.motion,
                line,
                pxW,
                pxH,
                yields,
            ])
        } catch (e) {
            sig = String(Math.random())
        }
        if (sig === stillSig) return
        stillSig = sig
        if (yields) {
            if (image) image.style.opacity = "0"
            els.bubble.style.opacity = "0"
            return
        }
        planBubble()
        sim.settle(3)
        var m = props.motion || {}
        var url = renderStill(
            sim,
            pxW,
            pxH,
            (typeof m.grain === "number" ? m.grain : 55) / 1000,
            built ? built.soft : SOFT_DEFAULT
        )
        if (image) {
            if (url) image.src = url
            image.style.opacity = url ? "1" : "0"
        }
        placeBubble(0.016, true)
    }

    function onPointer(e) {
        if (!props || (props.motion && props.motion.followCursor === false))
            return
        var r = root.getBoundingClientRect()
        var c = sim.headPointToUv([0, 0.32, 0])
        var hx = r.left + r.width / 2 + c[0] * r.height
        var hy = r.top + r.height / 2 - c[1] * r.height
        var nx = (e.clientX - hx) / (window.innerWidth * 0.5)
        var ny = (e.clientY - hy) / (window.innerHeight * 0.5)
        sim.setPointer(
            Math.max(-1, Math.min(1, nx)),
            Math.max(-1, Math.min(1, ny)),
            true
        )
    }
    function onLeave() {
        sim.setPointer(0, 0, false)
    }
    function onScroll() {
        cueDirty = true
    }
    function onCues() {
        cueDirty = true
        if (isStatic) drawStatic()
    }
    function onVisibility() {
        last = 0
        schedule()
    }
    function onLost(e) {
        e.preventDefault()
        renderer = null
    }
    function onRestored() {
        renderer = createRenderer(canvas, false)
    }

    if (canvas && !isStatic) {
        renderer = createRenderer(canvas, false)
        canvas.style.opacity = renderer ? "1" : "0"
        canvas.addEventListener("webglcontextlost", onLost)
        canvas.addEventListener("webglcontextrestored", onRestored)
    }

    var ro = null
    if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(function () {
            resize()
            cueDirty = true
            if (isStatic) drawStatic()
        })
        ro.observe(root)
    }
    var io = null
    if (!isStatic) {
        if (typeof IntersectionObserver !== "undefined") {
            io = new IntersectionObserver(function (entries) {
                onScreen = entries[entries.length - 1].isIntersecting
                last = 0
                schedule()
            })
            io.observe(root)
        }
        window.addEventListener("pointermove", onPointer, { passive: true })
        document.documentElement.addEventListener("pointerleave", onLeave)
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        document.addEventListener("visibilitychange", onVisibility)
    }
    window.addEventListener("softstage:cues", onCues)

    return {
        sim: sim,
        _frame: frame,
        setProps: function (next) {
            var firstProps = !props
            props = next
            colorCache = {}
            cueDirty = true
            var b = next.bubble || {}
            els.bubble.style.display = b.show === false ? "none" : "block"
            if (isStatic) {
                drawStatic()
            } else if (firstProps) {
                resize()
                refreshCue(true)
                planBubble()
                sim.settle(0)
                placeBubble(0.016, true)
                schedule()
            } else {
                resize()
                schedule()
            }
        },
        destroy: function () {
            disposed = true
            if (raf) window.cancelAnimationFrame(raf)
            if (ro) ro.disconnect()
            if (io) io.disconnect()
            window.removeEventListener("pointermove", onPointer)
            document.documentElement.removeEventListener(
                "pointerleave",
                onLeave
            )
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onScroll)
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("softstage:cues", onCues)
            if (canvas) {
                canvas.removeEventListener("webglcontextlost", onLost)
                canvas.removeEventListener("webglcontextrestored", onRestored)
            }
            if (probe.parentNode) probe.parentNode.removeChild(probe)
            if (renderer) renderer.destroy()
        },
    }
}

  function el(tag, css, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (parent) parent.appendChild(e); return e; }
  window.SoftCharacter = {
    mount: function (root, props) {
      var fill = (props.bubble && props.bubble.fill) || "rgba(255,255,255,0.8)";
      var ink = (props.bubble && props.bubble.color) || "#1f1a2b";
      if (getComputedStyle(root).position === "static") root.style.position = "relative";
      root.style.overflow = "hidden";
      var canvas = el("canvas", "position:absolute;inset:0;width:100%;height:100%;display:block", root);
      canvas.setAttribute("aria-hidden", "true");
      var bubble = el("div", "position:absolute;left:0;top:0;max-width:min(320px,calc(100% - 24px));padding:12px 20px 13px;border-radius:22px;background:" + fill + ";border:1px solid rgba(255,255,255,.9);box-sizing:border-box;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:" + ink + ";opacity:0;pointer-events:none;will-change:transform,opacity", root);
      bubble.className = "sc-bubble";
      var ghost = el("span", "display:block;visibility:hidden;white-space:pre-wrap", bubble); ghost.setAttribute("aria-hidden", "true");
      var live = el("span", "position:absolute;left:20px;right:20px;top:12px;white-space:pre-wrap", bubble); live.setAttribute("aria-hidden", "true");
      var sr = el("span", "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap", bubble); sr.setAttribute("aria-live", "polite");
      var dot = "position:absolute;left:0;top:0;border-radius:50%;background:" + fill + ";border:1px solid rgba(255,255,255,.9);box-sizing:border-box;will-change:transform";
      var dot1 = el("span", dot + ";width:11px;height:11px", bubble), dot2 = el("span", dot + ";width:7px;height:7px", bubble);
      if (props.bubbleLayer) { var layer = el("div", "position:fixed;left:0;top:0;width:100vw;height:0;z-index:60;pointer-events:none", document.body); layer.appendChild(bubble); }
      var stage = createStage({ root: root, canvas: canvas, image: null, bubble: bubble, ghost: ghost, live: live, sr: sr, dot1: dot1, dot2: dot2 }, false);
      stage.setProps(props);
      return {
        say: function (text) { props = Object.assign({}, props, { says: text }); stage.setProps(props); stage.sim.speak(); },
        set: function (more) { props = Object.assign({}, props, more); stage.setProps(props); },
        destroy: function () { stage.destroy(); }
      };
    }
  };
})();
