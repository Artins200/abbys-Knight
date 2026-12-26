/* ============================================================
   ФИНАЛ, часть 2½ — «ДЕРЖУ»
   ------------------------------------------------------------------
   Только для рыцаря, у которого есть костяной спутник. Замок лопнул, и
   скелетика выбросило следом за хозяином. Рыцарь пикирует, ловит его за
   руку и держит, пока хватает сил; бездна тянет вниз. Рука соскальзывает,
   шарф рвётся — и в кулаке остаётся синий лоскут.

   Сцена без слов. После неё реликвии «Костяное яйцо» у рыцаря нет.

       ArtsBackFarewell.begin(next, {sword})
   ============================================================ */
;(function farewell028(){

    "use strict";

    const T = window.ArtsBackTheatre;
    const F = window.ArtsBackFallenCastle;
    const Wings = window.ArtsBackWings;
    const mood = window.ArtsBackKnightMood;
    const Skel = window.ArtsBackBones;
    const X = window.ArtsBackChibi;
    const R = window.ArtsBackPixelRig;

    if(!T || !F || !Wings || !mood || !Skel || !X || !R)return;

    const {px, glow, soft, clamp} = T;
    const {hash, mix, material, TAU} = R;
    const wait = T.wait, tween = T.tween;
    const snd = (name, o) => T.sfx(name, o);
    const EGG = 6;                         /* «Костяное яйцо» */

    /* где у рыцаря в позе clutch ладонь, относительно ступней */
    const PALM = [3, 3.6];

    let S = null, film = null, closeup = null;

    /* ============================================================
       КРУПНЫЙ ПЛАН: ЛАТНАЯ ПЕРЧАТКА И КОСТЯНАЯ КИСТЬ
       ============================================================ */

    const PLATE = material(["#10142a", "#2c3656", "#566488", "#8ea2c4", "#cfe0f0", "#ffffff"], {metal:true});
    const GOLD = material(["#3a1f10", "#7a4a1c", "#c18a34", "#f6cb62", "#fff4b8"], {metal:true});
    const HIDE = material(["#1c1018", "#3a2228", "#664038", "#946250"]);
    const BONE = material(["#3a2e40", "#74646c", "#b4a28e", "#e6dabc", "#fffbe6"]);
    const BLUE = Skel.BLUE, DARK = Skel.DARK;

    /* slip: 0 — держит за запястье, 1 — рука ушла; rag — натяжение шарфа 0..1, torn — порван */
    function hands(slip, shake, rag, torn, t){
        const s = closeup = closeup || new X.Sheet(210, 190, 105, 84), rig = s.rig;
        const jx = Math.sin(t * 53) * shake * 1.3, jy = Math.sin(t * 41) * shake * .8, down = slip * 58;

        rig.begin(1, 1);
        rig.push(jx, jy, .1 + Math.sin(t * 3) * .015);

        /* предплечье рыцаря уходит вверх за кадр */
        rig.next();
        rig.poly([-19, -100, 22, -100, 17, -24, -15, -24], HIDE, {v:.45, cyl:[0, 20]});
        rig.next();
        rig.poly([-26, -100, 29, -100, 21, -42, 12, -34, -11, -34, -20, -42], PLATE, {v:.5, bevel:4, cyl:[1, 26]});
        rig.next();
        rig.poly([-21, -45, 22, -45, 18, -36, 12, -31, -11, -31, -18, -36], GOLD, {v:.55, bevel:2});
        rig.next();
        rig.poly([-4, -100, 6, -100, 3, -52, 1, -47, -1, -52], GOLD, {v:.6, bevel:1.4});

        /* большой палец — за костью */
        rig.next();
        rig.limb(13, -16, 6.4, 21, -2, 6, HIDE);
        rig.limb(21, -2, 6, 13, 12, 5.2, HIDE);
        rig.next();
        rig.limb(15, -13, 5, 21, -3, 5.4, PLATE);

        /* ладонь */
        rig.next();
        rig.ball(0, -6, 19, 19, HIDE);

        /* ---------- костяная рука ---------- */
        rig.push(-1 + slip * 2, down, -.06 + slip * .1 + Math.sin(t * 2.2) * .02);

        if(slip < 1.3){
            /* лучевая и локтевая */
            rig.next();
            rig.limb(-6, 24, 4.6, -7, 118, 3.6, BONE);
            rig.next();
            rig.limb(5, 24, 5, 7, 118, 4, BONE);
            rig.ball(-6, 22, 6, 5, BONE);
            rig.ball(5, 22, 6.6, 5.4, BONE);

            /* запястье и пясть */
            for(const [x, y, r] of [[-7, 13, 4.4], [0, 14, 4.8], [7, 13, 4.4]]){
                rig.next();
                rig.ball(x, y, r, r * .9, BONE);
            }

            const grip = clamp(1 - slip * 1.2, 0, 1);

            for(let i = 0; i < 4; i++){
                const x = -10 + i * 6.6, l = [17, 20, 19, 15][i], bend = grip * 9;

                rig.next();
                rig.limb(x * .7, 9, 2.6, x, -8, 2.7, BONE);
                rig.next();
                rig.ball(x, -9, 3.3, 3.3, BONE);
                rig.limb(x, -10, 2.4, x + 1 - grip * 1.4, -10 - l * .62, 2.2, BONE);
                rig.next();
                rig.ball(x + 1 - grip * 1.4, -11 - l * .62, 2.8, 2.8, BONE);
                rig.limb(x + 1 - grip * 1.4, -11 - l * .62, 2.1, x + 2 + bend * .3, -11 - l * 1.15 + bend * .5, 1.7, BONE);
            }

            /* большой */
            rig.next();
            rig.limb(9, 9, 2.8, 17, -2, 2.6, BONE);
            rig.next();
            rig.ball(17, -3, 3, 3, BONE);
            rig.limb(17, -4, 2.2, 15, -14, 1.7, BONE);

            /* трещины расходятся по кости */
            const crack = clamp((slip - .2) * 1.8, 0, 1);

            rig.next(R.F_FLAT);

            for(const c0 of [[-9, 40, 6, -5], [2, 52, 7, 4], [-3, 12, 5, 6], [4, 30, 5, -5], [-9, -2, 3, 6]]){
                let [x, y, dx, dy] = c0;

                for(let i = 0; i < 4 * crack; i++){
                    const x1 = x + dx * (.5 + hash(i, dx)), y1 = y + dy * (.5 + hash(i, dy) * .8);

                    rig.line(x, y, x1, y1, DARK, .1, .8);
                    [x, y, dy] = [x1, y1, -dy * .8];
                }
            }
        }

        rig.pop();

        /* ---------- шарф: бежит через кулак, натягивается, рвётся ---------- */
        if(rag > 0){
            const end = torn ? 26 + Math.sin(t * 9) * 3 : 118, w = torn ? 6.4 : mix(7.5, 4.4, rag);

            for(const f of [0, 1]){
                rig.next();
                rig.tube([-2 + f * 5, -8, 1 + f * 3 + Math.sin(t * 8) * (1 - rag) * 5, 22, (torn ? 8 + Math.sin(t * 7) * 5 : 1) + f * 4, 44 * (end / 118) + 6, (torn ? 14 : 2) + f * 4, end], w * (1 - f * .3), torn ? 1.4 : w * (1 - f * .3), BLUE);
            }

            if(!torn && rag > .7){
                rig.next(R.F_FLAT);
                for(let i = 0; i < 5; i++)rig.line(-5 + i * 2.6, 50 + hash(i, 3) * 6, -5 + i * 2.6, 60 + hash(i, 5) * 9, DARK, .1, .9);
            }
        }

        /* ---------- пальцы перчатки поверх ---------- */
        const open = clamp((slip - .55) * 1.4, 0, 1) * (rag > 0 ? 1 - rag : 1);

        for(let i = 3; i >= 0; i--){
            const y = -19 + i * 9.4 + open * i * 1.2, x0 = -18 + i * .7, x1 = 14 - i * 1.1 - open * 5;

            rig.next();
            rig.limb(x0 + 1, y - 2, 6.1, mix(x0, x1, .45), y + 1.4, 5.8, HIDE);
            rig.limb(mix(x0, x1, .45), y + 1.4, 5.8, x1, y + 1.2 - open * 2, 4.9, HIDE);
            rig.next();
            rig.poly([x0 - 5, y - 7, x0 + 7, y - 6.4, x0 + 8, y + 3.4, x0 - 4.4, y + 3], PLATE, {v:.58, bevel:2.4});
            rig.next();
            rig.poly([x0 + 9.4, y - 4.6, x0 + 20, y - 3.6, x0 + 20, y + 4.8, x0 + 9.4, y + 4.4], PLATE, {v:.66, bevel:2.2});
            rig.next();
            rig.poly([x1 - 6, y - 2.6, x1 + 2.4, y - 1.6 - open, x1 + 3, y + 3.6 - open * 2, x1 - 6, y + 4.6], PLATE, {v:.74, bevel:1.8});
            rig.next();
            rig.ball(x0 + 8.6, y - 1.6, 2.5, 3.6, GOLD);
        }

        rig.pop();
        s.bake({outline:"#07040f", rim:"#ffe2a0", rimK:.42, back:"#a04cff", backK:.42});

        return s.canvas;
    }

    /* ============================================================
       КАДР
       ============================================================ */

    /* воронка: две спирали из пиксельного шума крутятся навстречу взгляду,
       положенные на бок; в середине — чёрная глотка */
    const discs = [];

    function spiral(n){
        if(discs[n])return discs[n];

        const N = 176, g = T.layer(N, N), img = g.createImageData(N, N), D = img.data;
        const ramp = [["#12062a", "#2c1260", "#5a2aa8", "#9a56e8", "#e0a8ff"], ["#1c0634", "#4a1070", "#9a2a9a", "#ff6ab0", "#ffe0c0"]][n].map(c0 => [1, 3, 5].map(i => parseInt(c0.slice(i, i + 2), 16)));

        for(let y = 0; y < N; y++)for(let x = 0; x < N; x++){
            const dx = x - N / 2 + .5, dy = y - N / 2 + .5, r = Math.hypot(dx, dy) / (N / 2), a0 = Math.atan2(dy, dx);

            if(r > 1)continue;

            const arm = .5 + .5 * Math.sin(a0 * (3 + n) + Math.log(r + .06) * 7.5), f = R.noise(Math.cos(a0) * 3 + r * 9 + 20, Math.sin(a0) * 3 + n * 9 + 20);
            const v = clamp(arm * .62 + f * .5 + (1 - r) * .34 - r * r * .5 - .12, 0, .999), dither = ((x & 1) * 2 + (y & 1) * 3 & 3) / 4;

            if(v < .16 + dither * .16 || r > .62 && hash(x, y) < (r - .62) * 2.4)continue;

            const c0 = ramp[Math.min(4, Math.floor(v * 5 + (dither - .4) * .7))] || ramp[0], i = (y * N + x) * 4;

            D[i] = c0[0];
            D[i + 1] = c0[1];
            D[i + 2] = c0[2];
            D[i + 3] = 255;
        }

        g.putImageData(img, 0, 0);

        return discs[n] = g.canvas;
    }

    function maw(q, x, y, k, t){
        if(k <= .01)return;

        glow(q, x, y, 200 * k, "#7a2cff", .6, 1.3, .6);
        q.save();
        q.translate(x, y);
        q.scale(k, k * .36);
        q.imageSmoothingEnabled = false;

        for(const [n, r, v, al] of [[0, 158, 1.1, .85], [1, 92, 2.1, .8]]){
            q.save();
            q.rotate(t * v);
            q.globalAlpha = al;
            q.drawImage(spiral(n), -r, -r, r * 2, r * 2);
            q.restore();
        }

        q.restore();
        q.fillStyle = "#ff9ad0";
        q.beginPath();
        q.ellipse(x, y, 21 * k, 7.4 * k, 0, 0, TAU);
        q.fill();
        q.fillStyle = "#06020e";
        q.beginPath();
        q.ellipse(x, y + .6, 19 * k, 6.4 * k, 0, 0, TAU);
        q.fill();
        glow(q, x, y, 70 * k, "#ff5ab0", .4, 1.2, .5);
    }

    /* теневой ус из воронки: k — вырос, wrap — обвил ногу */
    function tendril(q, x0, y0, x1, y1, k, t){
        if(k <= 0)return;

        const n = 40;

        for(const [w, col] of [[3.4, "#0a0418"], [2.4, "#4a1c92"], [1, "#c07aff"]]){
            q.fillStyle = col;

            for(let i = 0; i <= n * k; i++){
                const u = i / n, s = Math.sin(u * 7 - t * 5) * 9 * (1 - u) * Math.min(1, u * 5);
                const r = w * mix(1.6, .55, u);

                q.fillRect(mix(x0, x1, u) + s - r / 2, mix(y0, y1, u) - r / 2, r, r + 1);
            }
        }

        if(k >= 1)for(let i = 0; i < 16; i++){
            const a = i / 16 * TAU * 1.6 + t, u = i / 16;

            q.fillStyle = Math.sin(a) > 0 ? "#c07aff" : "#4a1c92";
            if(Math.sin(a) > -.3)q.fillRect(x1 + Math.cos(a) * 2 - .75, y1 - 2.5 + u * 5.5 + Math.sin(a) * .8, 1.5, 1.5);
        }
    }

    function world(q){
        const w = VW, h = VH, t = S.t, H = S.hero, b = S.bones;

        q.drawImage(F.sky("void", w, h), 0, Math.round(-S.drop * 6) % 1);
        glow(q, w / 2, h - 10, 230, "#8a3ae0", .4);

        /* облака и обломки летят вверх, пока падаем, и вниз — пока висим */
        F.clouds(q, t * 9, h - 104 - S.alt * .06, w, ["#2c1848", "#1d0f34", "#3a2058"], 3, 110);
        maw(q, S.mx, S.my, S.maw, t);

        for(let i = 0; i < 46; i++){
            const z = .4 + hash(i, 3) * 1, x = hash(i, 1) * w, y = ((hash(i, 2) * (h + 60) + S.scroll * z) % (h + 60) + h + 60) % (h + 60) - 30;
            const pull = S.maw * .4 * clamp((y - h * .4) / h, 0, 1), X0 = mix(x, S.mx, pull), s = 1 + z * 2.4;

            q.fillStyle = z > 1 ? "#0a0616" : "#241440";
            q.fillRect(X0, y, s, s * .8);
            q.fillStyle = z > 1 ? "#5a3a86" : "#3c2560";
            q.fillRect(X0, y, s, .5);
        }

        if(S.speed > .05)for(let i = 0; i < 40; i++){
            const x = hash(i, 21) * w, v = 500 + hash(i, 22) * 500, y = h + 60 - (hash(i, 23) * (h + 120) + t * v) % (h + 120);

            q.globalAlpha = S.speed * (.16 + hash(i, 24) * .3);
            q.fillStyle = "#d8b8ff";
            q.fillRect(x, y, .75, 26 + hash(i, 25) * 40);
        }

        q.globalAlpha = 1;

        /* тяга воронки */
        if(S.maw > .2 && S.speed < .5)for(let i = 0; i < 26; i++){
            const u = (hash(i, 31) + t * (.5 + hash(i, 32) * .7)) % 1, x = mix(S.mx + (hash(i, 33) - .5) * 230, S.mx, u * u), y = mix(20 + hash(i, 34) * 90, S.my, u * u);

            q.globalAlpha = Math.sin(u * Math.PI) * .5 * S.maw;
            q.fillStyle = "#b48aff";
            q.fillRect(x, y, .75, 6 + u * 12);
        }

        q.globalAlpha = 1;

        /* скелетик падает — он уже позади рыцаря, у самой воронки */
        const bone = () => {
            if(!b.show)return;

            glow(q, b.x, b.y - (b.free ? 8 : -8) * b.k, 20 * b.k + 6, "#5cc8ff", .34 * b.lit);
            b.body.draw(q, b.x, b.y, {face:b.face, k:b.k, rot:b.rot, alpha:b.alpha, hold:!b.free, tint:"#7a3cff", tintK:b.dark});
        };

        if(b.free)bone();
        else if(S.vine > 0){
            const p = b.body.p, k = b.k, g = b.body.grip || [0, -20];

            tendril(q, S.mx, S.my, b.x + (p.ax - g[0]) * k * b.face, b.y + (p.ay - g[1]) * k - 1, S.vine, t);
        }

        if(S.wings > 0){
            glow(q, H.x, H.y - 14, (46 + S.flare * 60) * S.wings, "#ffb84a", (.5 + S.flare * .5) * (1 - S.tire * .4));
            q.save();
            q.translate(H.x, H.y - 13);
            q.rotate(H.rot * .9);
            Wings.draw(q, "sun", 0, -2, {open:S.wings, flap:S.flap});
            q.restore();
        }

        q.save();
        q.translate(Math.round(H.x * 2) / 2, Math.round((H.y - 12) * 2) / 2);
        q.rotate(H.rot);
        S.knight.draw(q, 0, 12);
        q.restore();

        if(!b.free)bone();

        /* лоскут в ладони */
        if(S.scrap > 0){
            const [hx, hy] = S.scrapAt;

            for(let i = 0; i < 13; i++){
                const u = i / 12, y = Math.sin(t * 8 - u * 5) * 2.2 * u;

                q.fillStyle = "#0e1838";
                q.fillRect(H.x + hx - i - .5, H.y + hy + y - .5 + u * 2, 1.5, 3.5 - u);
            }

            for(let i = 0; i < 13; i++){
                const u = i / 12, y = Math.sin(t * 8 - u * 5) * 2.2 * u;

                q.fillStyle = i % 4 === 1 ? "#8cc8ff" : "#3a78d0";
                q.fillRect(H.x + hx - i, H.y + hy + y + u * 2, 1, 2.5 - u);
            }
        }

        for(const s of S.sparks){
            q.globalAlpha = clamp(s.life / s.max * 1.6, 0, 1);
            q.fillStyle = s.col;
            q.fillRect(s.x - s.s / 2, s.y - s.s / 2, s.s, s.s);
        }

        q.globalAlpha = 1;

        for(const s of S.rings){
            const k = s.t / s.max;

            q.globalAlpha = 1 - k;
            q.strokeStyle = s.col;
            q.lineWidth = (1 - k) * 4 + .5;
            q.beginPath();
            q.arc(s.x, s.y, s.r * (1 - (1 - k) ** 3), 0, TAU);
            q.stroke();
        }

        q.globalAlpha = 1;
    }

    function close(q){
        const w = VW, h = VH, t = S.t, c0 = S.close;

        q.fillStyle = "#0b0518";
        q.fillRect(0, 0, w, h);
        q.drawImage(F.sky("void", w, h), 0, 0, w, h);
        glow(q, w * .52, h + 20, 300, "#8a2cff", .75);
        glow(q, w * .5, -30, 220, "#ffb84a", .55);

        for(let i = 0; i < 40; i++){
            const x = hash(i, 41) * w, v = 160 + hash(i, 42) * 260, y = (hash(i, 43) * (h + 80) + t * v) % (h + 80) - 40;

            q.globalAlpha = .2 + hash(i, 44) * .3;
            q.fillStyle = i % 3 ? "#8a5cd0" : "#ffcf80";
            q.fillRect(x, y, 1, 14 + hash(i, 45) * 26);
        }

        q.globalAlpha = 1;

        const img = hands(c0.slip, c0.shake, c0.rag, c0.torn, t), z = 1.55;

        q.imageSmoothingEnabled = false;
        q.drawImage(img, Math.round(w / 2 - 105 * z), Math.round(h * .46 - 84 * z), 210 * z, 190 * z);

        for(const s of S.chips){
            q.globalAlpha = clamp(s.life * 3, 0, 1);
            q.fillStyle = s.col;
            q.fillRect(s.x, s.y, s.s, s.s);
        }

        q.globalAlpha = 1;
    }

    /* ============================================================
       ПОСТАНОВКА
       ============================================================ */

    function spark(x, y, n, col, v){
        for(let i = 0; i < n; i++){
            const a = Math.random() * TAU, s = (.3 + Math.random()) * v;

            S.sparks.push({x, y, vx:Math.cos(a) * s, vy:Math.sin(a) * s, life:.3 + Math.random() * .5, max:.8, col, s:Math.random() < .3 ? 1.5 : 1});
        }
    }

    function chips(n, col, v){
        for(let i = 0; i < n; i++){
            const a = Math.random() * TAU, s = (.3 + Math.random()) * v;

            S.chips.push({x:VW / 2 + (Math.random() - .5) * 60, y:VH * .46 + (Math.random() - .3) * 50, vx:Math.cos(a) * s, vy:Math.sin(a) * s, life:.4 + Math.random() * .6, col, s:1 + Math.floor(Math.random() * 3)});
        }
    }

    const jolt = v => { S.shake = Math.max(S.shake, v); };

    /* рука рыцаря в мире: туда же подвешен скелетик */
    function hang(){
        const H = S.hero, b = S.bones;

        b.x = H.x + PALM[0];
        b.y = H.y + PALM[1] + S.give;
    }

    /* реликвии больше нет: со всеми, у кого она записана */
    function forget(){
        const i = held.indexOf(EGG);

        if(i >= 0)held.splice(i, 1);
        window.ArtsBackFarewell.lost = true;
    }

    function begin(next, o){
        /* Запоминаем получение до forget(): финальный cameo не должен
           зависеть от того, что реликвия уже отдана прощанию. */
        window.ArtsBackFarewell.obtained = held.includes(EGG);
        const w = VW, h = VH, knight = new mood.Puppet(0, 0, {sword:o && o.sword || 0, hp:3, max:6}), body = new Skel.Bones();

        knight.aloft = true;
        knight.act("swoop", {k:1}).eyes("shock");
        body.act("fall").look = "wide";
        S = {
            t:0, white:1, black:0, bars:1, shake:0, speed:1, scroll:0, alt:0, drop:0, maw:.25, mx:w / 2 + 16, my:h - 70, knight,
            hero:{x:w / 2 - 50, y:-60, rot:2.5, bob:0}, bones:{body, x:w / 2 + 20, y:h * .4, rot:0, k:.95, face:-1, show:true, free:true, lit:1, dark:0, alpha:1, spin:0},
            wings:.25, flap:0, beat:6, flare:0, tire:0, give:0, vine:0, scrap:0, scrapAt:[0, 0],
            cx:w / 2, cy:h / 2, z:2, tx:w / 2, ty:h / 2, tz:2, rate:4, slow:1, sparks:[], rings:[], chips:[], close:null, up:0, note:0, floaty:true
        };

        const H = S.hero, b = S.bones;

        function* script(){
            /* ---------- 1. погоня за падающим ---------- */
            snd("wing", {vol:.6, rate:1.3});
            yield tween(1.15, k => {
                const e = soft(k);

                S.white = Math.max(0, 1 - k * 3);
                b.x = w / 2 + 24 + Math.sin(k * 5) * 7;
                b.y = h * .5 + 26 + Math.sin(k * 7) * 4;
                b.rot = Math.sin(k * 8) * .34;
                H.x = mix(w / 2 - 60, b.x - 21, e);
                H.y = mix(-40, b.y - 62, e);
                H.rot = mix(2.6, 2.72, e);
            });

            /* пальцы едва коснулись — мимо */
            snd("spin", {vol:.35, rate:1.6});
            spark(b.x - 2, b.y - 22, 6, "#fff0b0", 50);
            yield tween(.5, k => {
                const e = Math.sin(k * Math.PI);

                b.rot = mix(b.rot, -.2, k * .3);
                b.y = h * .5 + 26 + e * 13;
                H.y = b.y - 62 - e * 20;
                H.x = b.x - 21 - e * 6;
            });
            S.wings = .1;
            snd("wing", {vol:.9, rate:.9});
            yield tween(.3, k => {
                H.y = mix(b.y - 66, b.y - 50, k * k);
                H.x = mix(b.x - 24, b.x - 18, k);
            });

            /* ---------- 2. поймал ---------- */
            const cx = b.x, cy = b.y - 20;

            yield T.now(() => T.slow(.4, 1.1));
            S.white = .75;
            S.slow = .12;
            S.rings.push({x:cx, y:cy, r:70, t:0, max:.5, col:"#fff0b0"}, {x:cx, y:cy, r:40, t:0, max:.4, col:"#ffffff"});
            spark(cx, cy, 34, "#ffe08a", 130);
            snd("clang", {vol:1});
            snd("boom", {vol:.5});
            jolt(1.6);
            knight.act("clutch", {k:1, restart:true}).eyes("hurt");
            knight.mood.strain = .2;
            knight.mood.pull = 0;
            body.act("hang");
            Object.assign(b, {free:false, rot:0, face:-1});
            H.rot = 0;
            H.x = cx - PALM[0];
            H.y = cy - PALM[1];
            S.hold = [H.x, H.y];
            S.wings = 1;
            S.flare = 1;
            hang();
            body.sway.v = 7;
            S.tz = 2.5;
            S.rate = 6;
            yield wait(.12);
            S.slow = 1;
            S.beat = 17;
            snd("wing", {vol:1, rate:.8});

            /* тормозят: рывок вниз, и крылья держат */
            yield tween(.9, k => {
                S.speed = Math.max(0, 1 - k * 1.8);
                S.dip = Math.sin(Math.min(1, k * 1.15) * Math.PI) * 24;
            });
            S.dip = 0;
            S.speed = 0;
            body.look = "";
            yield wait(.7);

            /* ---------- 3. бездна тянет ---------- */
            snd("titan", {vol:.8, rate:.7});
            snd("roar4", {vol:.6, rate:.6, gap:0});
            jolt(1);
            yield tween(1, k => { S.maw = mix(.25, 1, soft(k)); S.tire = k * .4; knight.mood.strain = .2 + k * .25; });
            snd("spin", {vol:.4, rate:.6});
            yield tween(.55, k => { S.vine = k; });
            S.vine = 1;
            body.act("climb").look = "wide";
            snd("land", {vol:.8, rate:.7});
            jolt(1.4);
            body.sway.v = -5;
            yield tween(.8, k => {
                S.dip = soft(k * 2.4) * 15;
                knight.mood.strain = .45 + k * .3;
            });

            /* ---------- 4. рука соскальзывает ---------- */
            S.close = {slip:0, shake:.5, rag:0, torn:false};
            snd("crunch", {vol:.35, rate:1.5});
            yield wait(.55);
            snd("crunch", {vol:.8});
            chips(14, "#fff0b0", 150);
            S.close.shake = 1;
            yield tween(.18, k => { S.close.slip = soft(k) * .3; });
            S.close.shake = .7;
            yield wait(.55);

            /* рывок изо всех сил: почти вытащил */
            S.close = null;
            S.give = 1.5;
            S.tz = 2.8;
            knight.eyes("closed");
            snd("heart", {vol:1, gap:0});
            snd("wing", {vol:1, rate:1.2});
            S.beat = 26;
            S.flare = .8;
            yield tween(1.25, k => {
                const e = soft(k);

                knight.mood.pull = e;
                knight.mood.strain = .6 + e * .4;
                S.dip = mix(15, -13, e);
                S.give = 1.5 - e * 3.6;
            });
            body.look = "";
            yield wait(.3);
            snd("titan", {vol:.7, rate:.9});
            body.look = "wide";
            jolt(1.7);
            body.sway.v = 8;
            S.beat = 14;
            yield tween(.28, k => {
                knight.mood.pull = 1 - k;
                S.dip = mix(-13, 22, k * k);
                S.give = -2.1 + k * 4;
                S.tire = .4 + k * .4;
            });

            S.close = {slip:.3, shake:1, rag:0, torn:false};
            snd("crunch", {vol:.9, rate:.9});
            chips(22, "#fff0b0", 190);
            chips(16, "#f1e8c8", 130);
            yield tween(.2, k => { S.close.slip = .3 + soft(k) * .34; });
            yield wait(.65);

            /* ---------- 5. «хватит» ---------- */
            S.close = null;
            S.give = 3;
            S.tz = 3.1;
            S.rate = 5;
            knight.eyes("wide");
            knight.mood.strain = 1;
            body.act("pat").look = "calm";
            snd("heart", {vol:.9, gap:0, rate:.85});
            yield wait(.5);
            snd("step", {vol:.5, rate:1.8, gap:0});
            yield wait(.62);
            snd("step", {vol:.5, rate:1.8, gap:0});
            yield wait(.9);

            /* ---------- 6. пальцы разжались ---------- */
            yield T.now(() => T.slow(.35, 1.4));
            S.close = {slip:.64, shake:.8, rag:0, torn:false};
            yield wait(.35);
            snd("crunch", {vol:1, rate:.8});
            chips(20, "#f1e8c8", 170);
            yield tween(.5, k => { S.close.slip = .64 + k * k * .9; });

            /* успел схватить за шарф */
            S.close.rag = .01;
            S.close.shake = 1.3;
            snd("clothes", {vol:1});
            snd("land", {vol:.7});
            yield tween(.16, k => { S.close.rag = k; });
            yield wait(.75);
            snd("rip", {vol:1});
            chips(26, "#4a8ce0", 210);
            S.close.torn = true;
            S.close.shake = .2;
            yield wait(.65);

            /* ---------- 7. падение ---------- */
            S.close = null;
            snd("heart", {vol:1, gap:0, rate:.7});
            body.bare = true;
            body.act("fall").look = "wide";
            hang();
            Object.assign(b, {free:true, y:b.y + 14, face:-1});
            knight.act("loss").eyes("shock");
            knight.mood.strain = 0;
            S.scrap = 1;
            S.scrapAt = PALM.slice();
            S.vine = 0;
            S.beat = 6;
            S.slow = .5;
            S.rate = 3;
            S.tz = 2.2;

            const x0 = b.x, y0 = b.y;

            yield tween(2.7, k => {
                const e = k * k * .75 + k * .25;

                b.x = mix(x0, S.mx, e);
                b.y = mix(y0, S.my + 2, e);
                b.k = mix(.95, .2, Math.pow(k, .8));
                b.rot = Math.sin(k * 5) * .3 * (1 - k);
                b.dark = k * .55;
                S.dip = mix(22, 0, soft(k));

                if(k > .34 && body.name !== "wave"){
                    body.act("wave").look = "calm";
                    knight.eyes("wide");
                }

                S.ty = mix(H.y + 9, H.y + 24, soft(k * 1.6));
                S.aim = true;
            });

            /* синий огонёк мигнул и погас */
            snd("pop", {vol:.6, rate:.7});
            S.rings.push({x:S.mx, y:S.my, r:34, t:0, max:.8, col:"#8ce8ff"});
            spark(S.mx, S.my - 2, 18, "#8ce8ff", 40);
            b.show = false;
            S.slow = 1;
            snd("titan", {vol:.35, rate:1.3});
            yield tween(1, k => { S.maw = 1 - soft(k); });
            S.note = .001;
            knight.eyes("sad");
            snd("heart", {vol:.8, gap:0, rate:.6});
            yield T.title("СИНИЙ ЛОСКУТ", "всё, что осталось в кулаке", 2.8, {color:"#8ae8ff"});
            yield wait(.4);

            /* ---------- 8. лоскут ---------- */
            S.aim = false;
            S.tz = 3.4;
            S.rate = 3;
            knight.act("carry");
            yield tween(.45, k => { S.scrapAt = [mix(PALM[0], 9, soft(k)), mix(PALM[1], -10, soft(k))]; });
            yield wait(1.5);
            knight.eyes("closed");
            yield wait(.6);
            snd("crunch", {vol:.7, rate:.8});
            snd("heart", {vol:1, gap:0, rate:.8});
            jolt(.5);
            knight.eyes("");
            yield wait(.45);

            /* ---------- 9. вверх ---------- */
            S.beat = 24;
            S.flare = 1.4;
            S.tz = 2;
            snd("rage", {vol:.9});
            snd("choir", {vol:.4});
            S.rings.push({x:H.x, y:H.y - 14, r:130, t:0, max:.6, col:"#ffd060"}, {x:H.x, y:H.y - 14, r:80, t:0, max:.5, col:"#ffffff"});
            spark(H.x, H.y - 14, 60, "#ffd060", 170);
            jolt(1.8);
            knight.act("triumph", {restart:true});
            S.scrap = 0;
            yield wait(.35);
            snd("wing", {vol:1, rate:.7});
            S.up = .001;
            yield wait(.55);
            yield tween(.35, k => { S.white = soft(k); });
        }

        T.music = "quiet";
        T.start({
            skippable:true, script,
            update(real){
                const dt = real * S.slow;

                S.t += dt;
                S.shake = Math.max(0, S.shake - real * 2.2);
                S.flare = Math.max(0, S.flare - real * 1.2);
                if(S.hold && S.white > 0 && !S.up)S.white = Math.max(0, S.white - real * 4);
                S.scroll += dt * (S.speed > 0 ? -S.speed * 420 : 26 + S.maw * 60);
                S.alt += dt * S.speed * 200;
                S.flap += dt * S.beat;
                if(S.note)S.note += real;

                if(S.hold){
                    /* крылья держат неровно: проваливается и взлетает с каждым взмахом */
                    const v = knight.mood.strain || 0;

                    H.x = S.hold[0] + Math.sin(S.t * 1.7) * 2;
                    H.y = S.hold[1] + (S.dip || 0) + Math.sin(S.flap) * (1.4 + v * 1.4);

                    if(S.up){
                        S.up += real;
                        S.hold[1] -= S.up * S.up * 900 * real;
                        S.speed = 0;
                    }
                }

                if(!b.free)hang();

                body.update(dt, {vx:b.free ? 0 : Math.sin(S.t * 3) * 12, vy:b.free ? 160 : 0, pull:b.free ? 0 : Math.sin(S.t * 2.1) * .12});
                knight.update(dt);
                knight.mood.pant = S.hold && !S.up && !S.scrap ? 1 : 0;

                if(!S.aim){
                    S.tx = S.hold ? H.x + (S.scrap ? 3 : 6) : (H.x + b.x) / 2;
                    S.ty = S.hold ? H.y + (S.scrap ? -14 : 9) : b.y - 34;
                }else S.tx = mix(H.x, S.mx, .5);

                if(S.up)S.ty = S.cy;

                const k = 1 - Math.exp(-real * S.rate);

                S.cx += (S.tx - S.cx) * k;
                S.cy += (S.ty - S.cy) * k;
                S.z += (S.tz - S.z) * k;

                /* напряжение роняет солнечные перья */
                if(S.hold && !S.up && Math.random() < dt * (4 + (knight.mood.strain || 0) * 26))S.sparks.push({x:H.x + (Math.random() - .5) * 56, y:H.y - 16 + (Math.random() - .5) * 20, vx:(Math.random() - .5) * 14, vy:30 + Math.random() * 40, life:1, max:1, col:Math.random() < .4 ? "#fff0b0" : "#ffb03a", s:1.5});

                for(const s of S.sparks){ s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; }
                for(const s of S.chips){ s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; }
                for(const s of S.rings)s.t += dt;
                S.sparks = S.sparks.filter(s => s.life > 0);
                S.chips = S.chips.filter(s => s.life > 0);
                S.rings = S.rings.filter(s => s.t < s.max);
            },
            draw(q){
                const jx = Math.sin(S.t * 71) * S.shake * 4, jy = Math.sin(S.t * 57) * S.shake * 3;

                if(S.close){
                    q.save();
                    q.translate(Math.round(jx), Math.round(jy));
                    close(q);
                    q.restore();
                }else{
                    film = T.film(film, w, h);
                    world(film);

                    const vw = w / S.z, vh = h / S.z;

                    q.imageSmoothingEnabled = false;
                    T.blit(q, film, clamp(S.cx - vw / 2 + jx / S.z, 0, w - vw), clamp(S.cy - vh / 2 + jy / S.z, 0, h - vh), vw, vh, 0, 0, w, h);
                }

                if(S.up)for(let i = 0; i < 34; i++){
                    q.globalAlpha = Math.min(1, S.up * 2) * .5;
                    px(q, (i * 97.3) % w, ((i * 53 + S.t * (520 + i % 5 * 90)) % (h + 80)) - 60, 1, 44, "#ffd890");
                }

                q.globalAlpha = 1;
                px(q, 0, 0, w, 24, "#05040a");
                px(q, 0, h - 24, w, 24, "#05040a");

                if(S.note){
                    q.globalAlpha = soft(S.note / .7) * (1 - soft((S.note - 3.4) / .7));
                    q.font = "bold 9px monospace";
                    q.textAlign = "center";
                    q.textBaseline = "middle";
                    q.fillStyle = "#8cc8ff";
                    q.fillText("КОСТЯНОЙ СПУТНИК ПОТЕРЯН", w / 2, h - 12);
                    q.globalAlpha = 1;
                }

                for(const [k, col] of [[S.white, "#fff6e0"], [S.black, "#05030a"]])if(k > 0){
                    q.globalAlpha = Math.min(1, k);
                    px(q, 0, 0, w, h, col);
                    q.globalAlpha = 1;
                }
            },
            end(){
                T.music = "";
                forget();
                S = null;
                next();
            }
        });
    }

    window.ArtsBackFarewell = {
        version:"0.28",
        begin,
        lost:false,
        obtained:false,
        /* есть ли с кем прощаться */
        due(){ try{ return held.includes(EGG); }catch(error){ return false; } },
        get state(){ return S; }
    };
})();
