/* « PEUX-TU RE-VÉRIFIER TOUTES LES CONSTRUCTIONS MAGIQUES ? »
 *
 * Les vingt-deux outils ont été repassés un par un, à la souris, dans une page
 * neuve chacun, avec et sans les instruments. Ce qui est ressorti :
 *
 * 1. « AVEC LES OUTILS » DÉCOCHÉ EFFAÇAIT QUATRE FIGURES SUR VINGT-DEUX.
 *    Mesuré, clics réels, A(400,600) B(640,600) :
 *
 *        rosace            avec : 7 arcs   sans : 0 arc, deux points
 *        graine de vie     avec : 7 arcs   sans : 0 arc, deux points
 *        yin-yang          avec : 9 arcs   sans : 0 arc, un diamètre
 *        cercle circonscrit avec : 13 arcs sans : 0 arc, trois côtés
 *
 *    La case ne retirait plus la construction : elle effaçait la figure. La
 *    cause tenait en une ligne — estTraceDeConstruction répondait « trace de
 *    construction » pour TOUT arc de compas. C'est vrai des deux arcs qui se
 *    croisent pour donner un sommet ; c'est faux quand la figure elle-même
 *    n'est faite que d'arcs. Le bâtisseur le déclare désormais, et sa
 *    déclaration est lue AVANT la règle générale.
 *
 *    L'escargot de Pythagore avait la même blessure par une autre porte : ses
 *    douze hypoténuses sont grises, et le gris vaut construction. Sans les
 *    outils il restait treize traits décousus — 13 segments au lieu de 25.
 *
 * 2. LE TRIANGLE ÉQUILATÉRAL TRAÇAIT CHAQUE CÔTÉ DEUX FOIS. Relevé entité par
 *    entité : AB, AC, BC, puis AB, AC, BC — six segments de 240 px pour un
 *    triangle qui en a trois. Les trois derniers ne servaient qu'à porter les
 *    marques d'égalité. Le losange, lui, les posait sur les côtés existants.
 *
 * 3. DEUX CONSIGNES ANNONÇAIENT AUTRE CHOSE QUE CE QUI SE TRACE. L'hexagone et
 *    le pentagone promettaient « côté du clic » : mesuré, leur centre tombe
 *    EXACTEMENT sur A et le pentagone a des côtés de 282 px pour un [AB] de
 *    240 — [AB] est le rayon, A n'est pas un sommet, et le clic ne choisit
 *    rien. Le yin-yang annonçait « le diamètre » pour un cercle de rayon |AB|.
 *
 * 4. LES ICÔNES. Celle de la rosace montrait trois ellipses croisées, c'est-à-
 *    dire une étoile, là où l'outil trace un cercle et six pétales. Celle de
 *    l'escargot tenait dans 8,5 × 11,5 d'une case de 24 — un confetti dans un
 *    coin. La graine de vie entassait sept cercles de rayon 3,5 : une tache.
 *
 * CE QUE LA SONDE MESURE : la figure obtenue, le dessin des icônes tel que le
 * navigateur le pose (getBBox), et l'accord entre la consigne et la figure.
 * Elle appelle les bâtisseurs en posant isMagicConstructing comme le fait le
 * clic — les mêmes nombres ont d'abord été relevés à la souris.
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
    await page.waitForTimeout(800);
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
        /* le bâtisseur est posé sur une page nue, à la main, sans animation :
           c'est la construction qu'on mesure, pas le film. */
        window.gmBatir = (quoi, avecOutils) => {
            const a = window.app;
            /* UNE SONDE DOIT ROUGIR, PAS TOMBER. Arrêter l'animation relit l'état
               sauvegardé, et un sabotage qui change la liste des entités y laisse
               un point sans ses parents : la sonde mourait au lieu d'accuser. */
            try { if (a.stopAnimation) a.stopAnimation(); } catch (e) { void e; }
            a.entities = []; a.historyPast = []; a.anglePoints = [];
            a.isPlaying = false; a.isToolAnimating = false; a.replayIndex = 0;
            a.magicAnimate = false;
            a.magicUseTools = avecOutils;
            const A = new Point(400, 600, 'A'), B = new Point(640, 600, 'B'),
                  C = new Point(640, 380, 'C');
            a.addEntity(A); a.addEntity(B);
            const seg = new Segment(A, B, { color: '#000000', width: 2 });
            a.addEntity(seg);
            a.isMagicConstructing = true;          /* ce que pose le clic */
            let souci = null;
            try { quoi(a, A, B, C, seg); }
            catch (e) { souci = e.message; }
            finally { a.isMagicConstructing = false; a.magicUseTools = true; }
            const vus = a.entities.filter(e => e && e.visible !== false && e.hidden !== true);
            return {
                arcs: vus.filter(e => e.constructor.name === 'CompassArc'),
                segs: vus.filter(e => e.constructor.name === 'Segment'),
                lignes: vus.filter(e => ['Line', 'Ray'].includes(e.constructor.name)),
                pts: vus.filter(e => e.constructor.name === 'Point'),
                souci,
            };
        };
    });

    const batir = (code) => page.evaluate(code);

    /* ============================================================
       1. LA FIGURE FAITE D'ARCS RESTE QUAND LES OUTILS S'EN VONT
       ============================================================ */
    console.log('\n=== sans les instruments, la figure est toujours là ===');
    const nus = await batir(() => {
        const r = {};
        const AB = 240;
        let o = gmBatir((a, A, B) => a.buildRosette(null, 0, 0, A, B), false);
        r.rosace = o.arcs.length;
        r.rosaceRayons = [...new Set(o.arcs.map(c => Math.round(c.radius)))];
        o = gmBatir((a, A, B) => a.buildSeedOfLife(null, 0, 0, A, B), false);
        r.graine = o.arcs.length;
        o = gmBatir((a, A, B) => a.buildYinYang(null, 0, 0, A, B), false);
        r.yin = o.arcs.length;
        r.yinGrand = o.arcs.length ? Math.round(Math.max(...o.arcs.map(c => c.radius))) : 0;
        o = gmBatir((a, A, B, C) => a.buildCircumscribedCircle(A, B, C), false);
        r.circo = o.arcs.length;
        r.circoCotes = o.segs.length;
        if (o.arcs.length) {
            const c = o.arcs[0];
            r.circoEcarts = [[400, 600], [640, 600], [640, 380]]
                .map(p => +Math.abs(Math.hypot(p[0] - c.center.x, p[1] - c.center.y) - c.radius).toFixed(2));
        } else r.circoEcarts = null;
        o = gmBatir((a, A, B) => a.buildPythagorasSnail(null, 0, 0, A, B), false);
        /* les douze hypoténuses sont les traits gris : ce sont elles qui
           partaient, et ce sont elles qui tiennent la spirale ensemble. */
        r.escargot = o.segs.length;
        r.hypo = o.segs.filter(x => (x.color || '').toLowerCase() === '#999999').length;
        r.AB = AB;
        return r;
    });
    ck('la rosace garde ses sept arcs — avant : zéro',
       nus.rosace === 7, nus.rosace + ' arc(s), rayon(s) ' + nus.rosaceRayons.join('/'));
    ck('la graine de vie garde ses sept cercles — avant : zéro',
       nus.graine === 7, nus.graine + ' arc(s)');
    ck('le yin-yang garde ses cinq arcs — avant : un diamètre tout seul',
       nus.yin === 5, nus.yin + ' arc(s)');
    ck('  et son grand cercle a bien |AB| pour rayon, non pour diamètre',
       nus.yinGrand === 240, nus.yinGrand + ' px pour un [AB] de 240');
    ck('le cercle circonscrit est tracé — avant : trois côtés et rien autour',
       nus.circo === 1 && nus.circoCotes === 3,
       nus.circo + ' cercle, ' + nus.circoCotes + ' côté(s)');
    ck('  et il passe par les trois sommets',
       !!nus.circoEcarts && nus.circoEcarts.every(d => d < 0.5),
       nus.circoEcarts ? 'écarts ' + nus.circoEcarts.join(' / ') + ' px' : 'pas de cercle');
    ck('l\'escargot garde ses douze hypoténuses — avant : aucune',
       nus.hypo === 12, nus.hypo + ' hypoténuse(s) sur ' + nus.escargot + ' segment(s)');

    /* ============================================================
       2. ET LA CASE RETIRE TOUJOURS CE QU'ELLE DOIT RETIRER
       ============================================================ */
    console.log('\n=== la case n\'a pas cessé de faire son travail ===');
    const propre = await batir(() => {
        const r = {};
        let o = gmBatir((a, A, B, C, seg) => a.buildMediatrice(seg, 0, 0), false);
        r.medArcs = o.arcs.length; r.medLignes = o.lignes.length;
        o = gmBatir((a, A, B, C, seg) => a.buildSquare(seg, 0, 0), false);
        r.carreArcs = o.arcs.length; r.carreSegs = o.segs.length;
        o = gmBatir((a, A, B, C, seg) => a.buildMediatrice(seg, 0, 0), true);
        r.medArcsAvec = o.arcs.length;
        return r;
    });
    ck('la médiatrice sans outils : la droite seule, pas ses arcs',
       propre.medArcs === 0 && propre.medLignes === 1,
       propre.medArcs + ' arc(s), ' + propre.medLignes + ' droite(s)');
    ck('  mais avec les outils ils sont bien là',
       propre.medArcsAvec === 4, propre.medArcsAvec + ' arc(s)');
    ck('le carré sans outils : quatre côtés, aucun arc',
       propre.carreArcs === 0 && propre.carreSegs === 4,
       propre.carreSegs + ' côté(s), ' + propre.carreArcs + ' arc(s)');

    /* ============================================================
       3. UN CÔTÉ NE SE TRACE PAS DEUX FOIS
       ============================================================ */
    console.log('\n=== le triangle équilatéral a trois côtés, pas six ===');
    const tri = await batir(() => {
        const o = gmBatir((a, A, B, C, seg) => a.buildEquilateralTriangle(seg, 0, 0), false);
        const cle = (s) => [s.p1, s.p2].map(p => Math.round(p.x) + ',' + Math.round(p.y)).sort().join(' | ');
        const paires = o.segs.map(cle);
        return {
            n: o.segs.length,
            distinctes: [...new Set(paires)].length,
            longueurs: o.segs.map(s => Math.round(Math.hypot(s.p2.x - s.p1.x, s.p2.y - s.p1.y))),
            codes: o.segs.filter(s => s.coding).length,
        };
    });
    ck('trois segments, un par côté — avant : six',
       tri.n === 3, tri.n + ' segment(s)');
    ck('  autant de paires de sommets que de segments : aucun doublon',
       tri.distinctes === 3 && tri.distinctes === tri.n,
       tri.distinctes + ' paire(s) pour ' + tri.n + ' segment(s)');
    ck('  les trois côtés font la même longueur',
       tri.longueurs.length === 3 && new Set(tri.longueurs).size === 1,
       tri.longueurs.join(' / ') + ' px');
    ck('  et chacun porte sa marque d\'égalité',
       tri.codes === 3, tri.codes + ' côté(s) codé(s)');

    /* ============================================================
       4. LA CONSIGNE DIT CE QUE LA FIGURE FAIT
       ============================================================ */
    console.log('\n=== ce qui est annoncé est ce qui est tracé ===');
    const dit = await batir(() => {
        const r = {};
        const centre = (pts) => ({
            x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
            y: pts.reduce((s, p) => s + p.y, 0) / pts.length,
        });
        const releve = (o) => {
            const s = o.pts.filter(p => p.label && p.label !== 'A');
            const c = centre(s);
            return {
                sommets: s.length,
                centre: [+c.x.toFixed(1), +c.y.toFixed(1)],
                rayons: [...new Set(s.map(p => Math.round(Math.hypot(p.x - 400, p.y - 600))))],
            };
        };
        r.hex = releve(gmBatir((a, A, B, C, seg) => a.buildHexagon(seg, 0, 0), false));
        r.pent = releve(gmBatir((a, A, B, C, seg) => a.buildRegularPentagon(seg, 0, 0), false));
        return r;
    });
    ck('l\'hexagone a six sommets, A pour centre et |AB| pour rayon',
       dit.hex.sommets === 6 && Math.abs(dit.hex.centre[0] - 400) < 0.5
         && Math.abs(dit.hex.centre[1] - 600) < 0.5
         && dit.hex.rayons.length === 1 && dit.hex.rayons[0] === 240,
       dit.hex.sommets + ' sommets, centre (' + dit.hex.centre.join(', ')
         + ') pour un A en (400, 600), rayon(s) ' + dit.hex.rayons.join('/'));
    ck('le pentagone de même : A au centre, et pas un sommet',
       dit.pent.sommets === 5 && Math.abs(dit.pent.centre[0] - 400) < 0.5
         && Math.abs(dit.pent.centre[1] - 600) < 0.5
         && dit.pent.rayons.length === 1 && dit.pent.rayons[0] === 240,
       dit.pent.sommets + ' sommets, centre (' + dit.pent.centre.join(', ')
         + '), rayon(s) ' + dit.pent.rayons.join('/'));

    /* LA CONSIGNE TELLE QUE L'ÉLÈVE LA LIT : on choisit l'outil et on relève le
       message affiché, plutôt que la table qui le fabrique. */
    const lire = async (outil) => await page.evaluate((o) => {
        const t = document.getElementById('toast-notification');
        if (t) { t.textContent = ''; t.className = ''; }
        window.app.setTool(o);
        return (document.getElementById('toast-notification') || {}).textContent || '';
    }, outil);
    const cHex = await lire('magic_hexagon');
    const cPent = await lire('magic_pentagon');
    const cYin = await lire('magic_yin_yang');
    const cTri = await lire('magic_triangle');
    ck('la consigne de l\'hexagone annonce le rayon — avant : « côté du clic »',
       /rayon/i.test(cHex) && !/côté du clic/i.test(cHex), '« ' + cHex.trim() + ' »');
    ck('celle du pentagone aussi',
       /rayon/i.test(cPent) && !/côté du clic/i.test(cPent), '« ' + cPent.trim() + ' »');
    ck('celle du yin-yang dit le rayon — avant : « le diamètre »',
       /rayon/i.test(cYin) && !/diam/i.test(cYin), '« ' + cYin.trim() + ' »');
    ck('  et celle du triangle garde son côté, lui qui en a un',
       /côté/i.test(cTri), '« ' + cTri.trim() + ' »');

    /* ============================================================
       5. UNE ICÔNE OCCUPE SA CASE
       ============================================================ */
    console.log('\n=== les vingt-deux icônes remplissent leur case ===');
    const ico = await page.evaluate(() => {
        const m = document.querySelector('.magic-menu-content');
        if (!m) return null;
        const memo = m.style.cssText;
        m.style.display = 'block'; m.style.visibility = 'visible'; m.style.opacity = '1';
        const items = [...document.querySelectorAll('.magic-grid-item')];
        const liste = items.map(it => {
            const svg = it.querySelector('svg');
            if (!svg) return { outil: it.title || '?', w: 0, h: 0, x: 0, y: 0 };
            let bb;
            try { bb = svg.getBBox(); } catch (e) { bb = { x: 0, y: 0, width: 0, height: 0 }; }
            const t = (it.getAttribute('onclick') || '').match(/magic_[a-z_]+/);
            return { outil: t ? t[0] : (it.title || '?'),
                     w: +bb.width.toFixed(1), h: +bb.height.toFixed(1),
                     x: +bb.x.toFixed(1), y: +bb.y.toFixed(1) };
        });
        m.style.cssText = memo;
        return liste;
    });
    ck('les vingt-deux outils sont là', !!ico && ico.length === 22, ico ? ico.length + ' icône(s)' : 'menu introuvable');
    if (ico) {
        const petites = ico.filter(o => Math.min(o.w, o.h) < 11.5 || Math.max(o.w, o.h) < 16);
        const dehors = ico.filter(o => o.x < -0.5 || o.y < -0.5 || o.x + o.w > 24.5 || o.y + o.h > 24.5);
        ck('aucune ne se recroqueville dans un coin de ses 24 unités',
           petites.length === 0,
           petites.length ? petites.map(o => `${o.outil} ${o.w}×${o.h}`).join(', ')
                          : 'la plus petite : ' + ico.map(o => `${o.outil} ${o.w}×${o.h}`)
                              .sort()[0]);
        ck('  et aucune ne déborde',
           dehors.length === 0,
           dehors.length ? dehors.map(o => `${o.outil} à (${o.x}, ${o.y}) ${o.w}×${o.h}`).join(', ') : '');
        const rosace = ico.find(o => o.outil === 'magic_rosette');
        ck('  celle de la rosace est ronde, comme la figure',
           !!rosace && Math.abs(rosace.w - rosace.h) < 1.5 && rosace.w > 17,
           rosace ? rosace.w + ' × ' + rosace.h : 'introuvable');
    }

    /* LES QUATRE ANGLES DROITS DU CARRÉ ET DU RECTANGLE. Le bâtisseur en pose
       quatre à 90,00°, avec les outils comme sans : l'icône doit en montrer
       quatre. J'en avais laissé UN pour que le contour se lise — « mets tous
       les angles droits pour le carré, rectangle ». Ce n'est pas la marque
       qu'il fallait retirer, c'est le contour qu'il fallait épaissir. */
    console.log('\n=== le carré et le rectangle montrent leurs quatre angles droits ===');
    const droits = await page.evaluate(() => {
        const lu = {};
        ['magic_square', 'magic_rectangle'].forEach(nom => {
            const it = [...document.querySelectorAll('.magic-grid-item')]
                .find(x => (x.getAttribute('onclick') || '').includes(nom));
            if (!it) { lu[nom] = null; return; }
            const r = it.querySelector('rect');
            if (!r) { lu[nom] = null; return; }
            const x = +r.getAttribute('x'), y = +r.getAttribute('y');
            const w = +r.getAttribute('width'), h = +r.getAttribute('height');
            const coins = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
            /* chaque sous-tracé commence par un « M » : on relève son point de
               départ et on regarde s'il se pose dans un coin. */
            const departs = [];
            it.querySelectorAll('path').forEach(pa => {
                (pa.getAttribute('d') || '').split(/(?=M)/).forEach(m => {
                    const n = m.match(/-?\d+(?:\.\d+)?/g);
                    if (m.trim().startsWith('M') && n && n.length >= 2)
                        departs.push([+n[0], +n[1]]);
                });
            });
            lu[nom] = {
                marques: coins.map(c => departs.filter(d => Math.hypot(d[0] - c[0], d[1] - c[1]) <= 4).length),
                epaisseur: +(r.getAttribute('stroke-width') || 1),
                departs: departs.length,
            };
        });
        return lu;
    });
    ['magic_square', 'magic_rectangle'].forEach(nom => {
        const d = droits[nom];
        ck(nom === 'magic_square' ? 'le carré porte une marque à chacun de ses quatre coins'
                                  : 'le rectangle aussi',
           !!d && d.marques.length === 4 && d.marques.every(k => k >= 1),
           d ? 'coins marqués : ' + d.marques.join(' · ') : 'icône introuvable');
    });
    ck('  et leur contour est plus épais que les marques, sinon il se hache',
       !!droits.magic_square && !!droits.magic_rectangle
         && droits.magic_square.epaisseur > 1 && droits.magic_rectangle.epaisseur > 1,
       droits.magic_square ? 'contour ' + droits.magic_square.epaisseur
         + ' / ' + droits.magic_rectangle.epaisseur : '');

    /* on remet la page dans l'état que la suite attend */
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        a.isPlaying = false; a.isToolAnimating = false;
        a.isMagicConstructing = false; a.replayIndex = 0;
        a.magicUseTools = true; a.magicAnimate = true;
        ['ruler', 'setsquare', 'protractor', 'compass'].forEach(t => {
            if (a.activeWidgets[t]) a.activeWidgets[t] = false;
        });
        delete window.gmBatir;
        a.render();
    });

    console.log('\n=== aucune erreur JS ===');
    ck('la page n\'a rien cassé', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));

    await nav.close();
    console.log(fail === 0 ? '\n=== tout passe ===' : `\n=== ${fail} ROUGE(S) ===`);
    process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('la sonde est tombée : ' + e.message); process.exit(1); });
