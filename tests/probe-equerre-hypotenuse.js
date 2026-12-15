/* L'ÉQUERRE A TROIS BORDS, ET L'ON TRACE LE LONG DES TROIS.
 *
 * « Quand on dessine au crayon sur le côté droit de l'équerre, il y a un côté
 *   inaccessible. »
 *
 * CE QUI MANQUAIT N'ÉTAIT PAS L'ACCROCHE, C'ÉTAIT LA PORTÉE. Mesuré avant :
 * l'équerre était reconnue en 5 points sur 5 le long de chacun des deux côtés
 * de l'angle droit, et en 0 point sur 5 le long de l'hypoténuse — à toute
 * distance d'elle (−10, −5, 0, +5, +10 px). La cible fantôme n'y paraissait
 * jamais, et aucun trait n'y était ramené : le bord n'existait pas.
 *
 * Mais l'accrocher ne suffisait pas. Tout le long de l'instrument se compte en
 * ABSCISSE depuis son origine, et les deux côtés de l'angle droit partent
 * justement de là : l'hypoténuse, elle, commence au sommet (width, 0) et fait
 * √(width² + height²) de long. Deux choses en découlent, et la seconde ne se
 * voit qu'une fois la première réparée.
 *
 * 1. SANS PORTÉE, LE CRAYON PART DANS LE VIDE. L'animation calculait son
 *    abscisse avec la portée du GRAND côté (width) ou du PETIT (height).
 *
 * 2. DEUX REPÈRES SE CACHAIENT DERRIÈRE UN SEUL. « point(s) » servait à la
 *    fois à placer le crayon sur le TRAIT et à poser l'ORIGINE de l'instrument.
 *    Pour les deux côtés de l'angle droit c'est le même point ; pour
 *    l'hypoténuse les deux repères sont distants de la hauteur issue de
 *    l'angle droit. Relevé au rejeu, équerre 400 × 250, les trois instants :
 *
 *        t=0,2 → crayon à 212 px du trait      après : 0 px
 *        t=0,5 → crayon à 212 px du trait      après : 0 px
 *        t=0,8 → crayon à 212 px du trait      après : 0 px
 *
 *    212 px n'est pas un hasard : 400 × 250 / 471,7 = 212,0, la hauteur issue
 *    de l'angle droit, exactement. Le crayon courait sur une PARALLÈLE au
 *    trait, et rien dans le compte des abscisses ne pouvait le dire.
 *
 * CE QUE LA SONDE MESURE : le dessin et la figure, pas la méthode. Elle fait le
 * geste à la souris, main qui dérive de 28 px et tremble de ±3, puis piège le
 * crayon là où il est peint.
 *
 * ET LES DEUX SOMMETS LOINTAINS RESTENT DES POIGNÉES. On fait tourner l'équerre
 * en les attrapant : mesuré, getHitZone y rend « rotate ». Un bord de plus ne
 * doit pas voler une poignée — on trace à CÔTÉ d'eux, pas dessus.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const page = await nav.newPage({ viewport: { width: 1400, height: 950 } });
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && Array.isArray(window.app.entities),
                               null, { timeout: 25000 });
    /* La sauvegarde automatique s'ouvre 500 ms après l'init et son voile avale
       les clics : on l'attend, on l'efface, et on la débranche. */
    await page.waitForTimeout(800);
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
        /* LE PIÈGE À CRAYON : peu importe qu'il soit peint en image ou en
           chemins, on relève la matrice du contexte à l'instant où il l'est. */
        window.__crayon = [];
        const a = window.app;
        const vraiImg = a.ctx.drawImage.bind(a.ctx);
        a.ctx.drawImage = function (...args) {
            if (args[0] === a.pencilImage) {
                const m = a.ctx.getTransform();
                window.__crayon.push({ a: m.a, b: m.b, e: m.e, f: m.f });
            }
            return vraiImg(...args);
        };
        const vraiP = a.drawPencil.bind(a);
        a.drawPencil = function (ctx) {
            const m = ctx.getTransform();
            window.__crayon.push({ a: m.a, b: m.b, e: m.e, f: m.f });
            return vraiP(ctx);
        };
    });

    /* L'équerre, posée de travers pour que rien ne soit vrai par hasard
       (un bord horizontal se confondrait avec l'axe du monde). */
    const pose = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        a.view = { zoom: 1, x: 0, y: 0 };
        a.showPencil = true; a.showTools = true;
        ['ruler', 'protractor', 'compass'].forEach(t => {
            if (a.activeWidgets[t]) a.toggleWidget(t);
        });
        if (!a.activeWidgets.setsquare) a.toggleWidget('setsquare');
        if (!a.setSquareWidget) a.setSquareWidget = new SetSquareWidget(420, 520);
        const w = a.setSquareWidget;
        w.width = 400; w.height = 250; w.angle = 0.35; w.x = 420; w.y = 520;
        const r = a.canvas.getBoundingClientRect();
        return { posee: !!a.setSquareWidget, left: r.left, top: r.top,
                 hyp: +Math.hypot(w.width, w.height).toFixed(1) };
    });
    ck('l\'équerre est posée, de travers', pose.posee && pose.hyp > 0,
       'hypoténuse ' + pose.hyp + ' px');
    if (!pose.posee) { console.log('\n=== rien à mesurer sans équerre ==='); await nav.close(); process.exit(1); }
    const px = (p) => ({ x: pose.left + p.x, y: pose.top + p.y });

    /* ============================================================
       1. LE TROISIÈME BORD EST RECONNU, SUR TOUTE SA LONGUEUR
       ============================================================ */
    console.log('\n=== l\'équerre est reconnue le long de son troisième bord ===');
    const vu = await page.evaluate(() => {
        const a = window.app, w = a.setSquareWidget;
        const hyp = Math.hypot(w.width, w.height);
        const n = { nx: w.height / hyp, ny: w.width / hyp };   /* vers l'extérieur */
        const surHypo = (f, d) => {
            const g = w.toGlobal(w.width * (1 - f) + n.nx * d, w.height * f + n.ny * d);
            return a.getNearbyWidget(g.x, g.y);
        };
        return {
            long: [0.1, 0.3, 0.5, 0.7, 0.9].map(f => a.getNearbyWidget(
                w.toGlobal(w.width * f, -6).x, w.toGlobal(w.width * f, -6).y)),
            court: [0.1, 0.3, 0.5, 0.7, 0.9].map(f => a.getNearbyWidget(
                w.toGlobal(-6, w.height * f).x, w.toGlobal(-6, w.height * f).y)),
            hypo: [0.1, 0.25, 0.5, 0.75, 0.9].map(f => surHypo(f, 6)),
            autour: [-10, -5, 0, 5, 10].map(d => surHypo(0.5, d)),
            /* au-delà des deux sommets, le bord s'arrête : la droite porteuse
               de l'hypoténuse continue, pas l'équerre */
            avant: surHypo(-0.25, 6), apres: surHypo(1.25, 6)
        };
    });
    ck('le grand côté — il l\'était déjà', vu.long.every(v => v === 'setsquare'), vu.long.join(' · '));
    ck('  le petit aussi', vu.court.every(v => v === 'setsquare'), vu.court.join(' · '));
    ck('  ET L\'HYPOTÉNUSE, sur toute sa longueur',
       vu.hypo.every(v => v === 'setsquare'), vu.hypo.join(' · '));
    ck('  de part et d\'autre d\'elle, à la tolérance du doigt',
       vu.autour.every(v => v === 'setsquare'), vu.autour.join(' · '));
    ck('  mais pas au-delà de ses deux sommets',
       vu.avant === null && vu.apres === null, vu.avant + ' / ' + vu.apres);

    /* ============================================================
       2. LA CIBLE FANTÔME S'Y MONTRE, ET AU BON ENDROIT
       ============================================================ */
    console.log('\n=== la cible fantôme paraît sur le troisième bord ===');
    const cible = await page.evaluate(() => {
        const a = window.app, w = a.setSquareWidget;
        const hyp = Math.hypot(w.width, w.height);
        const n = { nx: w.height / hyp, ny: w.width / hyp };
        const g = w.toGlobal(w.width * 0.5 + n.nx * 6, w.height * 0.5 + n.ny * 6);
        const c = a.cibleInstrument(g.x, g.y);
        if (!c) return { c: null };
        /* la cible doit tomber SUR la droite de l'hypoténuse */
        const l = w.toLocal(c.point.x, c.point.y);
        const ecart = Math.abs(w.height * l.x + w.width * l.y - w.width * w.height) / hyp;
        const bord = Array.isArray(c.bord) && c.bord.length === 2
            ? +Math.hypot(c.bord[1].x - c.bord[0].x, c.bord[1].y - c.bord[0].y).toFixed(1) : null;
        return { c: true, axe: c.axe, type: c.type, ecart: +ecart.toFixed(2), bord,
                 pointe: { x: Math.round(c.point.x), y: Math.round(c.point.y) } };
    });
    ck('une cible, et c\'est bien l\'équerre', cible.c === true && cible.type === 'setsquare',
       cible.c ? cible.type : 'aucune cible');
    if (cible.c) {
        ck('  son axe est le troisième bord', cible.axe === 'h', 'axe « ' + cible.axe + ' »');
        ck('  et elle tombe SUR lui, au pixel', cible.ecart < 0.5,
           cible.ecart + ' px du bord, en (' + cible.pointe.x + ',' + cible.pointe.y + ')');
        ck('  avec un bout de bord à suivre', cible.bord !== null && cible.bord > 60,
           cible.bord + ' px');
    }

    /* ============================================================
       3. LE VRAI GESTE : LA MAIN DÉRIVE, LE TRAIT RESTE AU BORD
       ============================================================ */
    console.log('\n=== le trait naît le long du troisième bord ===');
    const dep = await page.evaluate(() => {
        const a = window.app, w = a.setSquareWidget;
        a.entities = []; a.historyPast = [];
        a.currentTool = 'segment';
        const hyp = Math.hypot(w.width, w.height);
        const n = { nx: w.height / hyp, ny: w.width / hyp };
        const sur = (t, d) => w.toGlobal(w.width * (1 - t / hyp) + n.nx * d,
                                        w.height * (t / hyp) + n.ny * d);
        const V1 = w.toGlobal(w.width, 0), V2 = w.toGlobal(0, w.height);
        return { A: sur(40, 3), B: sur(300, 28),
                 dir: Math.atan2(V2.y - V1.y, V2.x - V1.x) * 180 / Math.PI };
    });
    {
        const A = px(dep.A), B = px(dep.B);
        await page.mouse.move(A.x, A.y);
        await page.mouse.down();
        for (let k = 1; k <= 12; k++)
            await page.mouse.move(A.x + (B.x - A.x) * k / 12 + (k % 2 ? 3 : -3),
                                  A.y + (B.y - A.y) * k / 12 + (k % 2 ? -3 : 3));
        await page.mouse.up();
        await page.waitForTimeout(200);
    }
    const trait = await page.evaluate((dir) => {
        const a = window.app, w = a.setSquareWidget;
        const hyp = Math.hypot(w.width, w.height);
        const traits = a.entities.filter(e => e instanceof Segment);
        if (!traits.length) return { n: 0 };
        const c = MathUtils.getLineCoords(traits[0]);
        const d = Math.atan2(c.p2.y - c.p1.y, c.p2.x - c.p1.x) * 180 / Math.PI;
        let e = Math.abs(d - dir) % 180; e = Math.min(e, 180 - e);
        const loin = (P) => +(Math.abs(w.height * w.toLocal(P.x, P.y).x
            + w.width * w.toLocal(P.x, P.y).y - w.width * w.height) / hyp).toFixed(2);
        return { n: traits.length, ecartAngle: +e.toFixed(2),
                 bouts: [loin(c.p1), loin(c.p2)],
                 L: +Math.hypot(c.p2.x - c.p1.x, c.p2.y - c.p1.y).toFixed(0),
                 anim: a.entities.some(x => x.originalType === 'trace' && x.widgetType === 'setsquare') };
    }, dep.dir);
    ck('un segment est né — avant, aucun', trait.n === 1, trait.n + ' segment(s)');
    if (trait.n) {
        ck('  il suit le bord au centième de degré', trait.ecartAngle < 0.05,
           trait.ecartAngle + '°');
        ck('  ses DEUX bouts sont sur le bord, main dérivée de 28 px comprise',
           trait.bouts.every(d => d < 0.5), trait.bouts.join(' / ') + ' px');
        ck('  et le geste est retenu comme un tracé à l\'équerre', trait.anim === true);
    }

    /* ============================================================
       4. AU REJEU, LE CRAYON EST SUR CE TRAIT-LÀ
       ============================================================ */
    console.log('\n=== et au rejeu le crayon court SUR le trait, pas à côté ===');
    const vus = [];
    for (const t of [0.2, 0.5, 0.8]) {
        const ok = await page.evaluate((t) => {
            const a = window.app;
            const i = a.entities.findIndex(e => e.originalType === 'trace');
            if (i < 0) return false;
            a.isReplaying = true; a.isToolAnimating = true;
            a.replayIndex = i; a.currentAnimProgress = t;
            a.applyInterpolation(a.entities[i], t);
            return true;
        }, t);
        if (!ok) break;
        vus.push({ t, v: await page.evaluate(() => {
            const a = window.app, w = a.setSquareWidget;
            window.__crayon = [];
            a.render();
            const c = window.__crayon[window.__crayon.length - 1];
            if (!c) return null;
            const tr = a.entities.find(e => e instanceof Segment);
            if (!tr) return null;
            const co = MathUtils.getLineCoords(tr);
            const dx = co.p2.x - co.p1.x, dy = co.p2.y - co.p1.y, dl = Math.hypot(dx, dy) || 1;
            const ecart = Math.abs((c.e - co.p1.x) * dy - (c.f - co.p1.y) * dx) / dl;
            const tot = Math.atan2(c.b, c.a);
            const vx = Math.sin(tot), vy = -Math.cos(tot);
            const G = w.toGlobal(w.width / 3, w.height / 3);
            return { x: Math.round(c.e), y: Math.round(c.f), ecart: +ecart.toFixed(1),
                     dedans: a.isPointInsideWidgetBody('setsquare', w, c.e + vx * 30, c.f + vy * 30),
                     memeCote: ((G.x - c.e) * (-dy) + (G.y - c.f) * dx)
                             * (vx * (-dy) + vy * dx) > 0 };
        }) });
        await page.evaluate(() => {
            window.app.isReplaying = false; window.app.isToolAnimating = false;
        });
    }
    ck('un crayon à chaque instant du rejeu', vus.length === 3 && vus.every(o => o.v),
       vus.length + ' relevé(s)');
    if (vus.length === 3 && vus.every(o => o.v)) {
        const ou = vus.map(o => `t=${o.t} (${o.v.x},${o.v.y}) à ${o.v.ecart} px`).join('  ');
        ck('  il ne quitte jamais le trait — avant : 212 px à chaque image',
           vus.every(o => o.v.ecart <= 2), ou);
        ck('  et il avance bien le long du trait',
           Math.hypot(vus[2].v.x - vus[0].v.x, vus[2].v.y - vus[0].v.y) > 80, ou);
        ck('  jamais couché DANS l\'équerre', vus.every(o => !o.v.dedans));
        ck('  toujours du côté opposé à son corps', vus.every(o => !o.v.memeCote));
    }

    /* ============================================================
       5. LES DEUX SOMMETS LOINTAINS RESTENT DES POIGNÉES
       ============================================================ */
    console.log('\n=== les poignées de rotation n\'ont rien perdu ===');
    const zones = await page.evaluate(() => {
        const a = window.app, w = a.setSquareWidget;
        const z = (lx, ly) => { const g = w.toGlobal(lx, ly); return w.getHitZone(g.x, g.y) || null; };
        return { V1: z(w.width, 0), V2: z(0, w.height),
                 coin: z(0, 0), aCote: z(w.width - 6, -6) };
    });
    ck('le sommet (width,0) fait toujours tourner l\'équerre', zones.V1 === 'rotate', zones.V1);
    ck('  le sommet (0,height) aussi', zones.V2 === 'rotate', zones.V2);
    ck('  et juste à côté, la main est libre de tracer',
       zones.aCote === null && zones.coin === null, zones.aCote + ' / ' + zones.coin);

    /* DEUX BORDS SE REJOIGNENT À CHAQUE SOMMET, et le premier mouvement choisit.
       Avant, l'un des deux était toujours le grand ou le petit côté : il n'y
       avait rien à choisir. */
    console.log('\n=== partant d\'un sommet, le geste choisit son bord ===');
    const depuisSommet = async (cible) => {
        const d = await page.evaluate((cible) => {
            const a = window.app, w = a.setSquareWidget;
            a.entities = []; a.historyPast = [];
            a.currentTool = 'segment';
            const hyp = Math.hypot(w.width, w.height);
            const n = { nx: w.height / hyp, ny: w.width / hyp };
            const V0 = w.toGlobal(0, 0), V1 = w.toGlobal(w.width, 0), V2 = w.toGlobal(0, w.height);
            const buts = {
                long: w.toGlobal(w.width * 0.45, -45),
                hypo: w.toGlobal(w.width * 0.45 + n.nx * 45, w.height * 0.55 + n.ny * 45),
                court: w.toGlobal(-45, w.height * 0.45)
            };
            return {
                A: cible === 'court' ? w.toGlobal(-6, w.height - 6) : w.toGlobal(w.width - 6, -6),
                B: buts[cible],
                dirs: {
                    long: Math.atan2(V1.y - V0.y, V1.x - V0.x) * 180 / Math.PI,
                    court: Math.atan2(V2.y - V0.y, V2.x - V0.x) * 180 / Math.PI,
                    hypo: Math.atan2(V2.y - V1.y, V2.x - V1.x) * 180 / Math.PI
                }
            };
        }, cible);
        const A = px(d.A), B = px(d.B);
        await page.mouse.move(A.x, A.y);
        await page.mouse.down();
        for (let k = 1; k <= 12; k++)
            await page.mouse.move(A.x + (B.x - A.x) * k / 12, A.y + (B.y - A.y) * k / 12);
        await page.mouse.up();
        await page.waitForTimeout(180);
        return page.evaluate((d) => {
            const a = window.app;
            const t = a.entities.find(e => e instanceof Segment);
            if (!t) return { n: 0 };
            const c = MathUtils.getLineCoords(t);
            const dir = Math.atan2(c.p2.y - c.p1.y, c.p2.x - c.p1.x) * 180 / Math.PI;
            const ec = (x) => { let v = Math.abs(dir - x) % 180; return +Math.min(v, 180 - v).toFixed(2); };
            return { n: 1, long: ec(d.dirs.long), court: ec(d.dirs.court), hypo: ec(d.dirs.hypo) };
        }, d);
    };
    const versHypo = await depuisSommet('hypo');
    ck('vers l\'hypoténuse, le trait la suit — elle, et pas le grand côté',
       versHypo.n === 1 && versHypo.hypo < 0.05 && versHypo.long > 20,
       versHypo.n ? `hypoténuse ${versHypo.hypo}° · grand côté ${versHypo.long}°` : 'aucun segment');
    const versLong = await depuisSommet('long');
    ck('  vers le grand côté, il suit le grand côté',
       versLong.n === 1 && versLong.long < 2 && versLong.hypo > 20,
       versLong.n ? `grand côté ${versLong.long}° · hypoténuse ${versLong.hypo}°` : 'aucun segment');
    const versCourt = await depuisSommet('court');
    ck('  et depuis l\'autre sommet, le petit côté reste le petit côté',
       versCourt.n === 1 && versCourt.court < 2 && versCourt.hypo > 20,
       versCourt.n ? `petit côté ${versCourt.court}° · hypoténuse ${versCourt.hypo}°` : 'aucun segment');

    /* ============================================================
       6. ET LA RÈGLE N'A TOUJOURS QU'UN BORD
       Un bord de plus à l'équerre ne doit pas en inventer un à la règle.
       ============================================================ */
    console.log('\n=== la règle, elle, n\'a pas changé ===');
    const regle = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.activeWidgets.setsquare) a.toggleWidget('setsquare');
        if (!a.activeWidgets.ruler) a.toggleWidget('ruler');
        if (!a.rulerWidget) a.rulerWidget = new RulerWidget(300, 500);
        const r = a.rulerWidget;
        r.angle = 0; r.x = 300; r.y = 500;
        const c = a.cibleInstrument(500, 500 - 6);
        return { axe: c ? c.axe : null, type: c ? c.type : null,
                 dessous: a.getNearbyWidget(500, 500 + r.height + 6) };
    });
    ck('son unique bord est toujours le bord gradué',
       regle.axe === 'x' && regle.type === 'ruler', regle.type + ' / axe ' + regle.axe);
    ck('  et rien ne s\'accroche sous elle', regle.dessous === null, String(regle.dessous));

    /* ============================================================
       7. UN GESTE NE DOIT RIEN AU GESTE D'AVANT
       « J'ai tracé le dessin là, et quand je veux tracer depuis le point K un
         segment, l'autre extrémité se colle à la perpendiculaire. C'est grave. »
       Le bord suivi est retenu à l'appui — mais le bloc qui le décide était
       sauté quand l'appui tombait SUR UN POINT DÉJÀ POSÉ, et le bord du trait
       précédent restait en mémoire. Mesuré avant, après un trait tracé le long
       de l'équerre, quatre segments partant d'un point à 494 px d'elle :
           vers (700,400) → arrivé en (406,400), à 294 px de la main
           vers (600,300) → arrivé en (406,300), à 194 px
           vers (500,500) → arrivé en (406,500), à  94 px
           vers (300,350) → arrivé en (406,350), à 106 px
       Chaque second bout était rabattu sur x = 406, l'ancien bord. C'est pour
       cela qu'on remet le bord à zéro À CHAQUE appui, avant de le décider.
       ============================================================ */
    console.log('\n=== après un tracé à l\'équerre, le geste suivant est libre ===');
    const depart = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        a.isObjectMagnetActive = true; a.isGridMagnetActive = false;
        if (a.activeWidgets.ruler) a.toggleWidget('ruler');
        if (!a.activeWidgets.setsquare) a.toggleWidget('setsquare');
        const w = a.setSquareWidget;
        w.width = 400; w.height = 250; w.angle = -Math.PI / 2; w.x = 406; w.y = 600;
        a.setTool('line');
        return { A: w.toGlobal(60, -3), B: w.toGlobal(360, -3) };
    });
    {
        const A = px(depart.A), B = px(depart.B);
        await page.mouse.move(A.x, A.y);
        await page.mouse.down();
        await page.mouse.move(B.x, B.y, { steps: 12 });
        await page.mouse.up();
        await page.waitForTimeout(250);
    }
    const borde = await page.evaluate(() => {
        const a = window.app;
        const t = a.entities.filter(e => e instanceof Line || e instanceof Segment);
        const d = t[t.length - 1];
        if (!d) return { n: 0 };
        const c = MathUtils.getLineCoords(d);
        return { n: t.length, quoi: d.constructor.name,
                 p1: { x: Math.round(c.p1.x), y: Math.round(c.p1.y) },
                 p2: { x: Math.round(c.p2.x), y: Math.round(c.p2.y) } };
    });
    ck('le trait de l\'équerre est bien né, collé au bord',
       borde.n === 1 && Math.abs(borde.p1.x - 406) < 2 && Math.abs(borde.p2.x - 406) < 2,
       borde.n ? `${borde.quoi} (${borde.p1.x},${borde.p1.y})→(${borde.p2.x},${borde.p2.y})` : 'aucun trait');
    await page.evaluate(() => {
        const a = window.app;
        a.addEntity(new Point(900, 700, 'K'));
        a.setTool('segment');
        a.render();
    });
    const ecarts = [];
    for (const vers of [[700, 400], [600, 300], [500, 500], [300, 350]]) {
        await page.mouse.move(pose.left + 900, pose.top + 700);
        await page.mouse.down();
        await page.mouse.move(pose.left + vers[0], pose.top + vers[1], { steps: 12 });
        await page.mouse.up();
        await page.waitForTimeout(160);
        ecarts.push(await page.evaluate((cible) => {
            const a = window.app;
            const segs = a.entities.filter(e => e instanceof Segment);
            const s = segs[segs.length - 1];
            if (!s || !s.p2) return { vers: cible, ecart: null };
            const e = Math.round(Math.hypot(s.p2.x - cible[0], s.p2.y - cible[1]));
            a.entities = a.entities.filter(x => x !== s);
            a.render();
            return { vers: cible, ecart: e,
                     p2: { x: Math.round(s.p2.x), y: Math.round(s.p2.y) } };
        }, vers));
    }
    const lus = ecarts.filter(o => o.ecart !== null);
    ck('les quatre segments sont nés', lus.length === 4, lus.length + ' / 4');
    ck('  chacun finit SOUS LA MAIN, pas sur l\'ancien bord',
       lus.length === 4 && lus.every(o => o.ecart <= 2),
       lus.map(o => `(${o.vers}) → ${o.ecart} px`).join('  '));

    /* On rend la page telle que la section suivante l'attend. */
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.activeWidgets.ruler) a.toggleWidget('ruler');
        a.isReplaying = false; a.isToolAnimating = false;
        a.render();
    });

    console.log('\n=== aucune erreur JS ===');
    ck('la page n\'a rien cassé', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));

    await nav.close();
    console.log(fail === 0 ? '\n=== tout passe ===' : `\n=== ${fail} ROUGE(S) ===`);
    process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('la sonde est tombée : ' + e.message); process.exit(1); });
