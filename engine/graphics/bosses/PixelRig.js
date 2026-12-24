/* ============================================================
   ARTSBACK ENGINE II — PIXEL RIG
   ------------------------------------------------------------------
   Маленький программный растеризатор для больших персонажей.
   Рисует в сетке игры 1:1 (без сглаживания), освещает объём по
   палитре, сам делает внешний контур, разделение частей и контровой
   свет. Не зависит от игры и DOM: на выходе обычный Uint32-буфер.

   Координаты модели: (0,0) — точка между стоп, +x — вперёд, -y — вверх.
   ============================================================ */
;(function pixelRig023(root){

"use strict";

const TAU = Math.PI * 2;

/* свет слева-сверху: одинаков для всех боссов и не зависит от разворота */
const LX = -.52, LY = -.66, LZ = .54;

const F_GLOW = 1;    /* светится сам: без контура, теней и контрового света */
const F_GLASS = 2;   /* полупрозрачный пиксель */
const F_FLAT = 4;    /* не отбрасывает линию разделения на то, что под ним */

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, k) => a + (b - a) * k;

function pack(hex, alpha){
    const v = parseInt(hex.slice(1, 7), 16);
    const a = alpha === undefined ? 255 : alpha;

    return ((a << 24) | ((v & 255) << 16) | (v & 0xff00) | (v >> 16 & 255)) >>> 0;
}

function blend(a, b, k){
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;

    return ((a & 0xff000000) | (l & 255) << 16 | (g & 255) << 8 | (r & 255)) >>> 0;
}

function hash(x, y){
    let h = (x * 374761393 + y * 668265263) | 0;

    h = Math.imul(h ^ (h >>> 13), 1274126177);

    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* гладкий шум: туманности, растворение, пар */
function noise(x, y){
    const ix = Math.floor(x), iy = Math.floor(y);
    let fx = x - ix, fy = y - iy;

    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);

    return mix(
        mix(hash(ix, iy), hash(ix + 1, iy), fx),
        mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx),
        fy
    );
}

/* палитра материала: от тени к блику */
function material(ramp, options){
    const o = options || {};

    return {
        ramp:Uint32Array.from(ramp, hex => pack(hex)),
        n:ramp.length,
        metal:!!o.metal,
        glow:!!o.glow,
        amb:o.amb === undefined ? .42 : o.amb,
        dif:o.dif === undefined ? .55 : o.dif,
        fn:o.fn || null
    };
}

/* двухзвенная обратная кинематика: возвращает [локоть x, y, кисть x, y] */
function ik(ax, ay, tx, ty, l1, l2, bend){
    let dx = tx - ax, dy = ty - ay;
    let d = Math.hypot(dx, dy) || .001;
    const reach = l1 + l2 - .2;
    const near = Math.abs(l1 - l2) + .2;

    if(d > reach || d < near){
        const k = clamp(d, near, reach) / d;

        dx *= k;
        dy *= k;
        d *= k;
    }

    const base = Math.atan2(dy, dx);
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const e = base + a * bend;

    return [ax + Math.cos(e) * l1, ay + Math.sin(e) * l1, ax + dx, ay + dy];
}

class PixelRig{

    /* density — пикселей буфера на одну единицу модели: 1 у боссов,
       2 у рыцаря и других маленьких персонажей */
    constructor(width, height, originX, originY, density){
        const den = this.den = density || 1;
        const size = width * den * height * den;

        this.w = width * den;
        this.h = height * den;
        this.ox = originX * den;
        this.oy = originY * den;

        this.col = new Uint32Array(size);
        this.out = new Uint32Array(size);
        this.id = new Uint16Array(size);
        this.fl = new Uint8Array(size);

        this.glows = [];
        this.stack = [];
        this.m = [1, 0, 0, 1, 0, 0];
        this.part = 1;
        this.flags = 0;
        this.shift = 0;
        this.alpha = 1;
        this.clip = null;
    }

    begin(scaleX, scaleY){
        this.col.fill(0);
        this.id.fill(0);
        this.fl.fill(0);
        this.glows.length = 0;
        this.stack.length = 0;
        this.m = [(scaleX === undefined ? 1 : scaleX) * this.den, 0, 0, (scaleY || 1) * this.den, this.ox + .5, this.oy + .5];
        this.part = 1;
        this.flags = 0;
        this.shift = 0;
        this.alpha = 1;
        this.clip = null;
    }

    /* ---------- преобразования ---------- */

    push(x, y, angle, sx, sy){
        this.stack.push(this.m);

        const m = this.m;
        const ca = Math.cos(angle || 0), sa = Math.sin(angle || 0);
        const kx = sx === undefined ? 1 : sx;
        const ky = sy === undefined ? kx : sy;
        const px = x || 0, py = y || 0;

        this.m = [
            (m[0] * ca + m[2] * sa) * kx, (m[1] * ca + m[3] * sa) * kx,
            (m[2] * ca - m[0] * sa) * ky, (m[3] * ca - m[1] * sa) * ky,
            m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]
        ];
    }

    pop(){
        this.m = this.stack.pop();
    }

    sx(x, y){
        return this.m[0] * x + this.m[2] * y + this.m[4];
    }

    sy(x, y){
        return this.m[1] * x + this.m[3] * y + this.m[5];
    }

    /* точка модели в координатах корня — для шлейфов и ткани */
    at(x, y){
        return [(this.sx(x, y) - this.ox - .5) / this.den, (this.sy(x, y) - this.oy - .5) / this.den];
    }

    /* новая часть: линия разделения появится там, где она лежит поверх прежних */
    next(flags){
        this.part++;
        this.flags = flags || 0;
    }

    /* ---------- запись пикселя ---------- */

    put(x, y, packed, flags){
        if(x < 1 || y < 1 || x >= this.w - 1 || y >= this.h - 1)return;

        const i = y * this.w + x;

        if(this.alpha < 1){
            const under = this.col[i];

            if(under >>> 24 === 255){
                this.col[i] = blend(under, packed, this.alpha);
            }else{
                const a = Math.max(under >>> 24, Math.round(255 * this.alpha));

                this.col[i] = ((packed & 0xffffff) | (a << 24)) >>> 0;
                this.id[i] = this.part;
                this.fl[i] = F_GLOW | F_GLASS;
            }

            return;
        }

        this.col[i] = packed;
        this.id[i] = this.part;
        this.fl[i] = flags;
    }

    shade(x, y, m, v){
        if(this.clip && !this.clip((x + .5 - this.ox) / this.den, (y + .5 - this.oy) / this.den))return;

        v += this.shift;

        if(m.fn){
            const c = m.fn((x - this.ox) / this.den, (y - this.oy) / this.den, v, this);

            if(c){
                this.put(x, y, c, this.flags | (m.glow ? F_GLOW : 0));
                return;
            }
        }

        const k = clamp((v * m.n) | 0, 0, m.n - 1);

        this.put(x, y, m.ramp[k], this.flags | (m.glow ? F_GLOW : 0));
    }

    light(m, nx, ny, nz){
        const d = nx * LX + ny * LY + nz * LZ;

        if(m.metal){
            return .33 + .5 * d +
                (d > .86 ? .26 : 0) +
                (d < -.2 ? (-d - .2) * .5 : 0);
        }

        return m.amb + m.dif * d;
    }

    /* ---------- примитивы ---------- */

    /* конечность: сужающаяся капсула с цилиндрическим светом */
    limb(x1, y1, r1, x2, y2, r2, m){
        const ax = this.sx(x1, y1), ay = this.sy(x1, y1);
        const bx = this.sx(x2, y2), by = this.sy(x2, y2);
        const k = Math.sqrt(Math.abs(this.m[0] * this.m[3] - this.m[1] * this.m[2])) || 1;
        const ra = r1 * k, rb = r2 * k, r = Math.max(ra, rb);
        const dx = bx - ax, dy = by - ay;
        const len = dx * dx + dy * dy || .0001;
        const x0 = Math.floor(Math.min(ax, bx) - r), x9 = Math.ceil(Math.max(ax, bx) + r);
        const y0 = Math.floor(Math.min(ay, by) - r), y9 = Math.ceil(Math.max(ay, by) + r);

        for(let y = y0; y <= y9; y++){
            for(let x = x0; x <= x9; x++){
                const px = x + .5 - ax, py = y + .5 - ay;
                const t = clamp((px * dx + py * dy) / len, 0, 1);
                const qx = px - dx * t, qy = py - dy * t;
                const rr = mix(ra, rb, t);
                const d2 = qx * qx + qy * qy;

                if(d2 > rr * rr)continue;

                const nx = qx / rr, ny = qy / rr;

                this.shade(x, y, m, this.light(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))));
            }
        }
    }

    /* гибкая трубка по точкам [x,y,x,y…]: корни, щупальца, рога */
    tube(points, r1, r2, m){
        const n = (points.length >> 1) - 1;

        for(let i = 0; i < n; i++){
            this.limb(
                points[i * 2], points[i * 2 + 1], mix(r1, r2, i / n),
                points[i * 2 + 2], points[i * 2 + 3], mix(r1, r2, (i + 1) / n), m
            );
        }
    }

    /* эллипсоид */
    ball(cx, cy, rx, ry, m, angle){
        this.push(cx, cy, angle || 0);

        const a = this.m;
        const det = a[0] * a[3] - a[1] * a[2] || .0001;
        const ex = Math.abs(a[0]) * rx + Math.abs(a[2]) * ry;
        const ey = Math.abs(a[1]) * rx + Math.abs(a[3]) * ry;

        for(let y = Math.floor(a[5] - ey); y <= a[5] + ey; y++){
            for(let x = Math.floor(a[4] - ex); x <= a[4] + ex; x++){
                const px = x + .5 - a[4], py = y + .5 - a[5];
                const u = (a[3] * px - a[2] * py) / det / rx;
                const v = (a[0] * py - a[1] * px) / det / ry;
                const d = u * u + v * v;

                if(d > 1)continue;

                const nx = px / Math.max(1, ex), ny = py / Math.max(1, ey);

                this.shade(x, y, m, this.light(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))));
            }
        }

        this.pop();
    }

    /* многоугольник. o.v — базовый тон, o.bevel — фаска, o.cyl — [центр, полуширина],
       o.grad — [x1,y1,x2,y2,v1,v2] */
    poly(points, m, o){
        const n = points.length >> 1;
        const X = new Array(n), Y = new Array(n);
        let x0 = 1e9, x9 = -1e9, y0 = 1e9, y9 = -1e9, area = 0;

        for(let i = 0; i < n; i++){
            X[i] = this.sx(points[i * 2], points[i * 2 + 1]);
            Y[i] = this.sy(points[i * 2], points[i * 2 + 1]);
            x0 = Math.min(x0, X[i]);
            x9 = Math.max(x9, X[i]);
            y0 = Math.min(y0, Y[i]);
            y9 = Math.max(y9, Y[i]);
        }

        for(let i = 0; i < n; i++){
            const j = (i + 1) % n;

            area += X[i] * Y[j] - X[j] * Y[i];
        }

        const wind = area < 0 ? -1 : 1;
        const base = o && o.v !== undefined ? o.v : .5;
        const bevel = (o && o.bevel || 0) * this.den;
        const power = o && o.power || .34;
        const cyl = o && o.cyl;
        const grad = o && o.grad;
        let gx = 0, gy = 0, gl = 1, hx = 0, hw = 1, hc = 0, hs = 0;

        if(grad){
            gx = this.sx(grad[0], grad[1]);
            gy = this.sy(grad[0], grad[1]);
            hc = this.sx(grad[2], grad[3]) - gx;
            hs = this.sy(grad[2], grad[3]) - gy;
            gl = hc * hc + hs * hs || 1;
        }

        if(cyl){
            hx = this.sx(cyl[0], (points[1] + points[points.length - 1]) / 2);
            hw = Math.max(1, Math.abs(this.sx(cyl[0] + cyl[1], 0) - this.sx(cyl[0], 0)));
        }

        for(let y = Math.floor(y0); y <= y9; y++){
            const py = y + .5;

            for(let x = Math.floor(x0); x <= x9; x++){
                const px = x + .5;
                let inside = false;

                for(let i = 0, j = n - 1; i < n; j = i++){
                    if((Y[i] > py) !== (Y[j] > py) &&
                        px < (X[j] - X[i]) * (py - Y[i]) / (Y[j] - Y[i]) + X[i])inside = !inside;
                }

                if(!inside)continue;

                let v = base;

                if(grad){
                    v += mix(grad[4], grad[5], clamp(((px - gx) * hc + (py - gy) * hs) / gl, 0, 1));
                }

                if(cyl){
                    const nx = clamp((px - hx) / hw, -1, 1);

                    v += this.light(m, nx, -.25, Math.sqrt(1 - nx * nx)) - .5;
                }

                if(bevel){
                    let best = 1e9, bn = 0;

                    for(let i = 0; i < n; i++){
                        const j = (i + 1) % n;
                        const ex = X[j] - X[i], ey = Y[j] - Y[i];
                        const l = ex * ex + ey * ey;

                        if(l < .01)continue;

                        const t = clamp(((px - X[i]) * ex + (py - Y[i]) * ey) / l, 0, 1);
                        const d = Math.hypot(px - X[i] - ex * t, py - Y[i] - ey * t);

                        if(d < best){
                            const s = Math.sqrt(l);

                            best = d;
                            bn = (ey / s * LX - ex / s * LY) * wind;
                        }
                    }

                    if(best < bevel)v += bn * power;
                }

                this.shade(x, y, m, v);
            }
        }
    }

    /* полотно: сетка точек rows×cols в координатах корня.
       fn(u,v) → тон; cut(u,v) → true, если пиксель вырезан (рваный край) */
    mesh(grid, cols, rows, m, fn, cut){
        for(let r = 0; r < rows - 1; r++){
            for(let q = 0; q < cols - 1; q++){
                const a = r * cols + q, b = a + 1, d = a + cols, e = d + 1;

                this.tri(grid, a, b, d, cols, rows, m, fn, cut);
                this.tri(grid, b, e, d, cols, rows, m, fn, cut);
            }
        }
    }

    tri(g, a, b, d, cols, rows, m, fn, cut){
        const ax = this.sx(g[a * 2], g[a * 2 + 1]), ay = this.sy(g[a * 2], g[a * 2 + 1]);
        const bx = this.sx(g[b * 2], g[b * 2 + 1]), by = this.sy(g[b * 2], g[b * 2 + 1]);
        const dx = this.sx(g[d * 2], g[d * 2 + 1]), dy = this.sy(g[d * 2], g[d * 2 + 1]);
        const det = (by - dy) * (ax - dx) + (dx - bx) * (ay - dy);

        if(Math.abs(det) < .001)return;

        const ua = (a % cols) / (cols - 1), va = ((a / cols) | 0) / (rows - 1);
        const ub = (b % cols) / (cols - 1), vb = ((b / cols) | 0) / (rows - 1);
        const ud = (d % cols) / (cols - 1), vd = ((d / cols) | 0) / (rows - 1);
        const x0 = Math.floor(Math.min(ax, bx, dx)), x9 = Math.max(ax, bx, dx);
        const y0 = Math.floor(Math.min(ay, by, dy)), y9 = Math.max(ay, by, dy);

        for(let y = y0; y <= y9; y++){
            for(let x = x0; x <= x9; x++){
                const px = x + .5 - dx, py = y + .5 - dy;
                const i = ((by - dy) * px + (dx - bx) * py) / det;
                const j = ((dy - ay) * px + (ax - dx) * py) / det;
                const k = 1 - i - j;

                if(i < -.02 || j < -.02 || k < -.02)continue;

                const u = ua * i + ub * j + ud * k;
                const v = va * i + vb * j + vd * k;

                if(cut && cut(u, v))continue;

                this.shade(x, y, m, fn(u, v));
            }
        }
    }

    /* линия толщиной в пиксель (или два) */
    line(x1, y1, x2, y2, m, v, wide){
        const ax = this.sx(x1, y1), ay = this.sy(x1, y1);
        const bx = this.sx(x2, y2), by = this.sy(x2, y2);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));

        for(let i = 0; i <= n; i++){
            const x = Math.floor(mix(ax, bx, i / n)), y = Math.floor(mix(ay, by, i / n));

            this.shade(x, y, m, v);

            if(wide)this.shade(x + 1, y, m, v);

            /* на плотном листе линия остаётся толщиной в единицу модели */
            for(let j = 1; j < this.den; j++){
                this.shade(x + j, y, m, v);
                this.shade(x, y + j, m, v);
            }
        }
    }

    /* волосок: ровно один пиксель листа */
    hair(x1, y1, x2, y2, m, v){
        const ax = this.sx(x1, y1), ay = this.sy(x1, y1);
        const bx = this.sx(x2, y2), by = this.sy(x2, y2);
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));

        for(let i = 0; i <= n; i++)this.shade(Math.floor(mix(ax, bx, i / n)), Math.floor(mix(ay, by, i / n)), m, v);
    }

    /* точка из n×n пикселей листа */
    pip(x, y, m, v, n){
        const px = Math.floor(this.sx(x, y)), py = Math.floor(this.sy(x, y)), s = n || 1;

        for(let j = 0; j < s; j++)for(let i = 0; i < s; i++)this.shade(px + i, py + j, m, v);
    }

    dot(x, y, m, v, size){
        const px = Math.floor(this.sx(x, y)), py = Math.floor(this.sy(x, y));
        const s = (size || 1) * this.den;

        for(let j = 0; j < s; j++)for(let i = 0; i < s; i++)this.shade(px + i, py + j, m, v);
    }

    /* ручной пиксель-арт: строки + палитра {символ:[материал, тон]} */
    stamp(rows, palette, ax, ay){
        const a = this.m;
        const det = a[0] * a[3] - a[1] * a[2] || .0001;
        const h = rows.length, w = rows[0].length;
        let x0 = 1e9, x9 = -1e9, y0 = 1e9, y9 = -1e9;

        for(const [cx, cy] of [[-ax, -ay], [w - ax, -ay], [-ax, h - ay], [w - ax, h - ay]]){
            x0 = Math.min(x0, this.sx(cx, cy));
            x9 = Math.max(x9, this.sx(cx, cy));
            y0 = Math.min(y0, this.sy(cx, cy));
            y9 = Math.max(y9, this.sy(cx, cy));
        }

        for(let y = Math.floor(y0); y <= y9; y++){
            for(let x = Math.floor(x0); x <= x9; x++){
                const px = x + .5 - a[4], py = y + .5 - a[5];
                const u = Math.floor((a[3] * px - a[2] * py) / det + ax);
                const v = Math.floor((a[0] * py - a[1] * px) / det + ay);

                if(u < 0 || v < 0 || u >= w || v >= h)continue;

                const p = palette[rows[v][u]];

                if(p)this.shade(x, y, p[0], p[1]);
            }
        }
    }

    glow(x, y, r, hex, alpha){
        if(r <= 0 || alpha <= .01)return;

        this.glows.push([
            (this.sx(x, y) - this.ox) / this.den, (this.sy(x, y) - this.oy) / this.den,
            r, hex, Math.min(1, alpha)
        ]);
    }

    /* ---------- сборка кадра ---------- */

    /* o: {outline, rim, rimK, back, backK, flash, tint, tintK, melt, meltCol} */
    finish(o){
        const {w, h, col, out, id, fl} = this;
        const ink = pack(o.outline || "#0b0912");
        const rim = pack(o.rim || "#ffffff"), rimK = o.rimK === undefined ? .2 : o.rimK;
        const back = pack(o.back || "#ffffff"), backK = o.backK || 0;
        const white = pack("#ffffff"), flash = o.flash || 0;
        const tint = pack(o.tint || "#7fdcff"), tintK = o.tintK || 0;
        const melt = o.melt || 0;
        const hot = pack(o.meltCol || "#ffcf6a"), black = pack("#05040a");

        out.fill(0);

        for(let y = 1; y < h - 1; y++){
            for(let x = 1; x < w - 1; x++){
                const i = y * w + x;
                let c = col[i];

                if(!c){
                    /* внешний контур */
                    if(
                        (col[i - 1] && !(fl[i - 1] & F_GLOW)) ||
                        (col[i + 1] && !(fl[i + 1] & F_GLOW)) ||
                        (col[i - w] && !(fl[i - w] & F_GLOW)) ||
                        (col[i + w] && !(fl[i + w] & F_GLOW))
                    )c = ink;
                    else continue;
                }else if(!(fl[i] & F_GLOW)){
                    const me = id[i];
                    const L = i - 1, R = i + 1, U = i - w, D = i + w;

                    if(
                        (id[L] > me && !(fl[L] & 5)) ||
                        (id[R] > me && !(fl[R] & 5)) ||
                        (id[U] > me && !(fl[U] & 5)) ||
                        (id[D] > me && !(fl[D] & 5))
                    ){
                        c = blend(c, ink, .62);
                    }else if(!col[U] || !col[L]){
                        c = blend(c, rim, rimK);
                    }else if(backK && (!col[R] || !col[R + 1])){
                        c = blend(c, back, backK);
                    }
                }

                if(tintK)c = blend(c, tint, tintK);
                if(flash)c = blend(c, white, flash);

                if(melt > 0){
                    const q =
                        noise(x * .16 / this.den, y * .16 / this.den) * .6 +
                        hash(x / this.den >> 1, y / this.den >> 1) * .25 +
                        (1 - y / h) * .15;

                    if(q < melt)continue;

                    if(q < melt + .05)c = hot;
                    else if(q < melt + .11)c = blend(c, black, .7);
                }

                out[i] = c;
            }
        }

        return out;
    }
}

/* ============================================================
   ТКАНЬ — верле с возвратом к форме покоя
   ============================================================ */

class Cloth{

    /* rest(q,r) → [x,y] относительно якоря колонки; якоря задаются каждый кадр */
    constructor(cols, rows, rest, options){
        const o = options || {};

        this.cols = cols;
        this.rows = rows;
        this.rest = rest;
        this.stiff = o.stiff === undefined ? .06 : o.stiff;
        this.damp = o.damp || .86;
        this.wind = o.wind === undefined ? .05 : o.wind;
        this.speed = o.speed || 1.7;
        this.p = new Float32Array(cols * rows * 2);
        this.v = new Float32Array(cols * rows * 2);
        this.ready = false;
        this.left = 0;
    }

    step(dt, anchors, pushX, pushY, time){
        const {cols, rows, p, v} = this;

        if(!this.ready){
            for(let r = 0; r < rows; r++)for(let q = 0; q < cols; q++){
                const i = (r * cols + q) * 2, o = this.rest(q, r);

                p[i] = anchors[q * 2] + o[0];
                p[i + 1] = anchors[q * 2 + 1] + o[1];
            }

            this.ready = true;
        }

        this.left = Math.min(this.left + dt, .06);

        while(this.left >= 1 / 60){
            this.left -= 1 / 60;

            for(let q = 0; q < cols; q++){
                v[q * 2] = anchors[q * 2] - p[q * 2];
                v[q * 2 + 1] = anchors[q * 2 + 1] - p[q * 2 + 1];
                p[q * 2] = anchors[q * 2];
                p[q * 2 + 1] = anchors[q * 2 + 1];
            }

            for(let r = 1; r < rows; r++){
                const k = r / (rows - 1);

                for(let q = 0; q < cols; q++){
                    const i = (r * cols + q) * 2;
                    const up = i - cols * 2;
                    const o = this.rest(q, r), b = this.rest(q, r - 1);

                    /* цель: форма покоя относительно предыдущего ряда */
                    const tx = p[up] + o[0] - b[0];
                    const ty = p[up + 1] + o[1] - b[1];
                    const gust =
                        Math.sin(time * this.speed + q * .55 - r * .62) * this.wind +
                        Math.sin(time * this.speed * .41 + r * .3) * this.wind * .7;

                    v[i] = (v[i] + (tx - p[i]) * this.stiff + pushX * k + gust * k) * this.damp;
                    v[i + 1] = (v[i + 1] + (ty - p[i + 1]) * this.stiff * 1.5 + pushY * k) * this.damp;
                    const ox = p[i], oy = p[i + 1];

                    p[i] += v[i];
                    p[i + 1] += v[i + 1];

                    /* длина нити не растягивается */
                    const len = Math.hypot(o[0] - b[0], o[1] - b[1]) || 1;
                    const dx = p[i] - p[up], dy = p[i + 1] - p[up + 1];
                    const d = Math.hypot(dx, dy) || 1;

                    if(d > len * 1.12 || d < len * .8){
                        const f = clamp(d, len * .8, len * 1.12) / d;

                        p[i] = p[up] + dx * f;
                        p[i + 1] = p[up + 1] + dy * f;

                        /* скорость — по фактическому сдвигу, иначе ткань раскачивается */
                        v[i] = clamp(p[i] - ox, -5, 5);
                        v[i + 1] = clamp(p[i + 1] - oy, -5, 5);
                    }
                }
            }
        }

        return p;
    }
}

const api = {
    PixelRig, Cloth, material, pack, blend, noise, hash, ik, clamp, mix, TAU,
    F_GLOW, F_FLAT
};

root.ArtsBackPixelRig = api;

if(typeof module === "object" && module && module.exports)module.exports = api;

})(typeof window !== "undefined" ? window : globalThis);
