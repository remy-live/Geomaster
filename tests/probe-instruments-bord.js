/* LE TRAIT NE QUITTE PAS LE BORD OÙ IL A COMMENCÉ.
 *
 * « Mesure tout ce qui doit l'être. »
 *
 * L'équerre n'avait jamais été mesurée comme la règle. Relevé AVANT, équerre
 * couchée à 20° et main tremblant de ±4 px, outil segment, écart entre le trait
 * obtenu et le bord longé :
 *
 *                      0–6 px du bord    8 px      12–20 px
 *     grand côté            0,00°       2,25°       0,59°
 *     petit côté            0,00°       3,84°       0,99°
 *     hypoténuse            0,63°       0,63°       0,63°
 *     règle (bord gradué)   0,00°       2,25°       0,59°
 *
 * TROIS CHOSES SE LISENT LÀ-DEDANS.
 *
 * 1. LÀ OÙ L'INSTRUMENT ACCROCHE, IL EST EXACT — et l'angle droit entre les
 *    deux traits de l'équerre tombe à 89,985°, juste à 0,015°.
 * 2. LA BANDE DES 8 PX EST LE DÉFAUT, et la règle l'a comme l'équerre. Le seuil
 *    vaut 10 px : une main qui tremble le franchit EN COURS DE GESTE, un bout
 *    s'accroche et l'autre non, et le trait sort de deux à quatre degrés de
 *    travers EN AYANT L'AIR tracé à l'instrument. Un presque-juste est pire
 *    qu'un faux : l'élève croit sa perpendiculaire perpendiculaire.
 * 3. L'HYPOTÉNUSE NE GUIDE RIEN, ET ELLE N'EST PAS CORRIGÉE ICI. Les 0,63°
 *    identiques à toute distance sont le tremblement de la main seul : le code
 *    ne connaît que les deux côtés de l'angle droit. L'accrocher a été essayé
 *    et MESURÉ : cela ne suffit pas, parce que l'animation du crayon calcule son
 *    abscisse avec la portée du grand côté (width) ou du petit (height), et
 *    l'hypoténuse n'a ni l'une ni l'autre — le crayon part dans le vide et le
 *    Segment ne naît jamais, la feuille ne garde qu'un point. Un bord qui avale
 *    le trait est pire que pas de bord. Cette sonde ne mesure donc PAS le
 *    troisième bord : il faut d'abord lui donner sa portée.
 *
 * LA RÈGLE ÉCRITE, ET SES DEUX GARDES. Sur une feuille, le crayon pressé contre
 * la règle ne peut pas la quitter : le trait EST le bord. Le bord est donc
 * retenu à l'appui et le second bout y est ramené par projection, aussi loin
 * que la main s'en écarte. Les deux gardes comptent autant que la règle :
 *
 *   · UN POINT DÉJÀ POSÉ PASSE AVANT LE BORD, sinon « trace [AB] » avec A sur
 *     la règle et B ailleurs devenait impossible ;
 *   · LE GESTE QUI COMMENCE HORS DE LA BANDE N'ACCROCHE PAS. C'est le cas
 *     symétrique du défaut : déplacer le bout déjà posé serait pire, alors le
 *     trait reste à main levée — et il en a l'air.
 *
 * ET LE DEPART SUR LE COIN EST UN CAS A PART, trouve apres coup : « le crayon
 * s'aimante bien sur le debut de la regle puis ne s'aimante plus sur le cote ».
 * Les gestes ci-dessus partent tous a 40 ou 60 px du bout, et le defaut se
 * cachait la. Le zero de la regle et le coin de l'angle droit de l'equerre
 * avaient leur propre branche a l'appui : elle accordait l'accroche sans
 * retenir de bord, et la garde du geste-hors-bande prenait alors tout le reste
 * du trait pour un depart a main levee. Mesure AVANT, regle couchee a 20°,
 * depart a moins de 10 px du zero : le crayon s'ecartait du bord de 6 puis 10
 * puis 14 px, exactement le tremblement demande — aucune accroche. Le meme
 * trait parti de 40 px du zero restait a 0. A plat le defaut ne se voyait pas,
 * le guide d'alignement horizontal tenant le trait a la place de la regle.
 * Le coin de l'equerre porte DEUX bords : on garde les deux a l'appui et c'est
 * le premier vrai mouvement qui tranche.
 *
 * CE QUI SE MESURE ICI EST LE TRAIT OBTENU, jamais le seuil ni la fonction
 * d'accroche : c'est l'angle du Segment sur la feuille et la distance de ses
 * bouts au bord. Et LE CANEVAS N'EST PAS LA PAGE — il est décalé de la barre
 * d'outils, et un clic Playwright se donne en coordonnées de fenêtre. Sans
 * cette conversion on ne mesure que son propre décalage ; c'est l'erreur qui a
 * d'abord fait croire que rien n'accrochait.
 */
const { chromium } = require('playwright');
const path = require('path');
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};
const POSE = 20;

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const page = await nav.newPage({ viewport: { width: 1400, height: 950 } });
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && window.app.entities);
    await page.waitForTimeout(600);

    const cadre = await page.evaluate(() => {
        const r = window.app.canvas.getBoundingClientRect();
        return { g: r.left, h: r.top };
    });

    const poser = (quoi) => page.evaluate((quoi) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        ['setsquare', 'ruler'].forEach((n) => {
            const veut = n === quoi;
            if (!!(a.activeWidgets && a.activeWidgets[n]) !== veut) a.toggleWidget(n);
        });
        const w = quoi === 'setsquare' ? a.setSquareWidget : a.rulerWidget;
        if (!w) return null;
        if (quoi === 'setsquare') { w.x = 340; w.y = 560; w.scale = 1; }
        else { w.x = 300; w.y = 420; }
        w.angle = 20 * Math.PI / 180;
        a.render();
        return { grand: w.width, petit: w.height };
    }, quoi);

    /* LE GESTE QUI DISCRIMINE. Une main qui tremble autour du bord repasse par
       hasard dans la bande au dernier point, et les deux bouts s'accrochent même
       sans correction : mesuré, un tel geste passait DÉJÀ sur la version d'avant.
       Ce qui distingue vraiment, c'est la main qui DÉRIVE : elle commence sur le
       bord et s'en éloigne régulièrement jusqu'à le quitter. Le premier bout
       s'accroche, le dernier non — c'est là que le trait sortait de travers en
       ayant l'air tracé à l'instrument. Le geste part donc à la distance
       demandée et s'écarte de `tremble` pixels de plus au fil de la route. Un
       geste qui commencerait hors de la bande est un autre cas, et il a sa
       section. Le calcul des points se fait DANS la page, dans le repère de
       l'instrument. */
    const longer = async (calc, d, tremble) => {
        const pts = await page.evaluate(([calc, d, tremble]) => {
            const a = window.app;
            a.entities = a.entities.filter((e) => e.constructor.name === 'Point' && e.label === 'B');
            a.historyPast = [];
            a.setTool('segment'); a.render();
            return new Function('app', 'd', 'tremble', calc)(a, d, tremble);
        }, [calc, d, tremble]);
        if (!pts || !pts.length) return { quoi: 'pas de geste' };
        await page.mouse.move(cadre.g + pts[0][0], cadre.h + pts[0][1]);
        await page.mouse.down();
        for (const p of pts.slice(1)) await page.mouse.move(cadre.g + p[0], cadre.h + p[1], { steps: 2 });
        await page.mouse.up();
        /* ON ATTEND LE TRAIT, PAS UNE DURÉE. Tracer le long d'un instrument joue
           l'animation du crayon qui en suit le bord, et le Segment ne naît qu'à
           la fin : un délai fixe de 170 ms suffisait pour les deux côtés de
           l'angle droit et pas pour l'hypoténuse, ce qui faisait rougir une
           correction qui marchait. On attend donc la chose elle-même, avec une
           sortie de secours pour que la sonde ÉCHOUE au lieu de pendre. */
        try {
            await page.waitForFunction(
                () => window.app.entities.some((e) => e.constructor.name === 'Segment'
                                                     && e.p1 && e.p2),
                { timeout: 6000 });
        } catch (e) { void e; }
        await page.waitForTimeout(120);
        return page.evaluate(() => {
            const a = window.app;
            const s = a.entities.filter((e) => e.constructor.name === 'Segment').pop();
            if (!s || !s.p1 || !s.p2) return { quoi: a.entities.map((e) => e.constructor.name).join('+') || 'rien' };
            return { a: { x: s.p1.x, y: s.p1.y }, b: { x: s.p2.x, y: s.p2.y } };
        });
    };
    const ecart = (r, att) => {
        if (!r || !r.a) return null;
        const ang = Math.atan2(r.b.y - r.a.y, r.b.x - r.a.x) * 180 / Math.PI;
        let e = Math.abs(ang - att) % 180;
        if (e > 90) e = 180 - e;
        return +e.toFixed(2);
    };

    const LONG_GRAND = `
        const w = app.setSquareWidget, o = [];
        for (let i = 0; i <= 18; i++) { const t = 60 + (280 * i) / 18;
            const e = d + (tremble * i) / 18;
            const g = w.toGlobal(t, -e); o.push([g.x, g.y]); } return o;`;
    const LONG_PETIT = `
        const w = app.setSquareWidget, o = [];
        for (let i = 0; i <= 18; i++) { const t = 40 + (170 * i) / 18;
            const e = d + (tremble * i) / 18;
            const g = w.toGlobal(-e, t); o.push([g.x, g.y]); } return o;`;
    const LONG_HYP = `
        const w = app.setSquareWidget, o = [];
        const A = w.toGlobal(w.width, 0), B = w.toGlobal(0, w.height);
        const ux = B.x - A.x, uy = B.y - A.y, L = Math.hypot(ux, uy);
        const C = w.toGlobal(0, 0);
        let nx = -uy / L, ny = ux / L;
        if ((C.x - A.x) * nx + (C.y - A.y) * ny > 0) { nx = -nx; ny = -ny; }
        for (let i = 0; i <= 18; i++) { const t = 0.12 + (0.76 * i) / 18;
            const e = d + (tremble * i) / 18;
            o.push([A.x + ux * t + nx * e, A.y + uy * t + ny * e]); } return o;`;
    const LONG_REGLE = `
        const w = app.rulerWidget, o = [];
        for (let i = 0; i <= 18; i++) { const t = 60 + (280 * i) / 18;
            const e = d + (tremble * i) / 18;
            const g = w.toGlobal(t, -e); o.push([g.x, g.y]); } return o;`;

    /* LES MEMES GESTES, MAIS PARTIS DU BOUT. Ceux d'en haut commencent a 40 ou
       60 px du bout de l'instrument ; ceux-ci partent a 3 ou 4 px du zero de la
       regle et du coin de l'equerre, la ou la branche de l'appui est une autre.
       Sur l'equerre on longe les DEUX cotes depuis le meme coin : si le code
       tranchait au hasard entre eux, l'un des deux traits sortirait a 90° de ce
       qu'on demande. */
    const DU_ZERO_REGLE = `
        const w = app.rulerWidget, o = [];
        for (let i = 0; i <= 18; i++) { const t = 3 + (330 * i) / 18;
            const e = d + (tremble * i) / 18;
            const g = w.toGlobal(t, -e); o.push([g.x, g.y]); } return o;`;
    const DU_COIN_GRAND = `
        const w = app.setSquareWidget, o = [];
        for (let i = 0; i <= 18; i++) { const t = 4 + (300 * i) / 18;
            const e = d + (tremble * i) / 18;
            const g = w.toGlobal(t, -e); o.push([g.x, g.y]); } return o;`;
    const DU_COIN_PETIT = `
        const w = app.setSquareWidget, o = [];
        for (let i = 0; i <= 18; i++) { const t = 4 + (180 * i) / 18;
            const e = d + (tremble * i) / 18;
            const g = w.toGlobal(-e, t); o.push([g.x, g.y]); } return o;`;

    // ==================================================================
    console.log('\n=== 1. les deux côtés de l\'angle droit de l\'équerre ===');
    const dims = await poser('setsquare');
    ck('l\'équerre est sortie et couchée à 20°', !!dims,
       dims ? dims.grand + ' × ' + dims.petit + ' px' : 'PAS D\'ÉQUERRE');
    if (dims) {
        const gardes = {};
        for (const [nom, calc, att] of [['grand côté', LONG_GRAND, POSE],
                                        ['petit côté', LONG_PETIT, POSE + 90]]) {
            for (const d of [0, 3, 6]) {
                const r = await longer(calc, d, 18);
                const e = ecart(r, att);
                ck(`${nom}, mine partie de ${d} px : le trait épouse le bord`,
                   e !== null && e <= 0.1,
                   r.quoi ? r.quoi : 'écart ' + e + '° (il en faut au plus 0,1)');
                if (d === 6) gardes[nom] = r;
            }
        }
        /* L'ANGLE DROIT : la seule chose que l'équerre promet. */
        const g = gardes['grand côté'], p = gardes['petit côté'];
        if (g && g.a && p && p.a) {
            const a1 = Math.atan2(g.b.y - g.a.y, g.b.x - g.a.x);
            const a2 = Math.atan2(p.b.y - p.a.y, p.b.x - p.a.x);
            let dd = Math.abs((a1 - a2) * 180 / Math.PI) % 180;
            if (dd > 90) dd = 180 - dd;
            ck('et les deux traits se coupent à l\'équerre', Math.abs(dd - 90) <= 0.1,
               dd.toFixed(3) + '° (écart ' + Math.abs(dd - 90).toFixed(3) + '°)');
        } else ck('et les deux traits se coupent à l\'équerre', false, 'un trait manque');
    }

    // ==================================================================
    console.log('\n=== 2. la règle a le même profil ===');
    const dimR = await poser('ruler');
    ck('la règle est sortie et couchée à 20°', !!dimR, dimR ? dimR.grand + ' px de long' : 'PAS DE RÈGLE');
    if (dimR) {
        for (const d of [0, 3, 6]) {
            const r = await longer(LONG_REGLE, d, 18);
            const e = ecart(r, POSE);
            ck(`mine partie de ${d} px du bord gradué : le trait l'épouse`,
               e !== null && e <= 0.1,
               r.quoi ? r.quoi : 'écart ' + e + '° (il en faut au plus 0,1)');
        }
    }

    // ==================================================================
    /* LES DEUX GARDES. Elles valent autant que la règle : sans elles, la
       correction casse un geste courant et en laisse un faux. */
    console.log('\n=== 3. un point déjà posé passe avant le bord ===');
    const versPoint = await page.evaluate(() => {
        const a = window.app;
        a.entities = [];
        if (!a.activeWidgets.ruler) a.toggleWidget('ruler');
        const w = a.rulerWidget; w.x = 300; w.y = 420; w.angle = 20 * Math.PI / 180;
        const B = { x: 900, y: 250 };
        a.addEntity(new Point(B.x, B.y, 'B'));
        a.setTool('segment'); a.render();
        const d = w.toGlobal(80, -3);
        return { depart: d, B };
    });
    await page.mouse.move(cadre.g + versPoint.depart.x, cadre.h + versPoint.depart.y);
    await page.mouse.down();
    await page.mouse.move(cadre.g + versPoint.B.x + 6, cadre.h + versPoint.B.y - 5, { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    const vp = await page.evaluate((B) => {
        const a = window.app, w = a.rulerWidget;
        const s = a.entities.filter((e) => e.constructor.name === 'Segment').pop();
        if (!s || !s.p1 || !s.p2) return { quoi: 'pas de segment' };
        const nx = -Math.sin(w.angle), ny = Math.cos(w.angle);
        return { bord: +Math.abs((s.p1.x - w.x) * nx + (s.p1.y - w.y) * ny).toFixed(2),
                 versB: +Math.hypot(s.p2.x - B.x, s.p2.y - B.y).toFixed(2) };
    }, versPoint.B);
    ck('le trait part bien du bord', !vp.quoi && vp.bord <= 0.5,
       vp.quoi || vp.bord + ' px du bord');
    ck('  et il finit exactement sur B, pas sur le bord prolongé',
       !vp.quoi && vp.versB <= 0.5, vp.quoi || vp.versB + ' px de B');

    console.log('\n=== 4. le geste qui commence hors de la bande reste à main levée ===');
    /* On part à 20 px du bord — clairement hors de l'instrument — et l'on y
       entre. Le trait ne doit PAS être présenté comme tracé à la règle : il
       garde le tremblement de la main. */
    await poser('ruler');
    const dehors = await longer(`
        const w = app.rulerWidget, o = [];
        for (let i = 0; i <= 18; i++) { const t = 60 + (280 * i) / 18;
            const e = 20 - (18 * i) / 18;
            const g = w.toGlobal(t, -e); o.push([g.x, g.y]); } return o;`, 0, 0);
    const eD = ecart(dehors, POSE);
    ck('il n\'est pas collé au bord, et il ne le prétend pas',
       eD !== null && eD > 0.5, dehors.quoi ? dehors.quoi : 'écart ' + eD + '° (il en faut plus de 0,5)');

    // ==================================================================
    console.log('\n=== 5. le trait qui part du zéro, et du coin de l\'angle droit ===');
    /* Le bout de l'instrument est l'endroit le plus naturel pour commencer, et
       c'est celui qui n'accrochait pas. On repart donc de 3 ou 4 px du zéro et
       du coin, main dérivant jusqu'à 18 px : le trait doit épouser le bord
       comme les autres, et sur l'équerre épouser CELUI QU'ON LONGE. */
    const dimZ = await poser('ruler');
    ck('la règle est ressortie', !!dimZ, dimZ ? dimZ.grand + ' px de long' : 'PAS DE RÈGLE');
    if (dimZ) {
        for (const d of [0, 4]) {
            const r = await longer(DU_ZERO_REGLE, d, 18);
            const e = ecart(r, POSE);
            ck(`règle, mine posée à ${d} px du bord juste après le zéro`,
               e !== null && e <= 0.1,
               r.quoi ? r.quoi : 'écart ' + e + '° (il en faut au plus 0,1)');
        }
    }
    const dimC = await poser('setsquare');
    ck('l\'équerre est ressortie', !!dimC, dimC ? dimC.grand + ' × ' + dimC.petit + ' px' : 'PAS D\'ÉQUERRE');
    if (dimC) {
        for (const [nom, calc, att] of [['grand côté', DU_COIN_GRAND, POSE],
                                        ['petit côté', DU_COIN_PETIT, POSE + 90]]) {
            for (const d of [0, 4]) {
                const r = await longer(calc, d, 18);
                const e = ecart(r, att);
                ck(`équerre, du coin le long du ${nom}, mine à ${d} px`,
                   e !== null && e <= 0.1,
                   r.quoi ? r.quoi : 'écart ' + e + '° (il en faut au plus 0,1)');
            }
        }
    }

    ck('aucune erreur de page', erreurs.length === 0, erreurs.slice(0, 2).join(' | ') || 'rien');
    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
