/* DEUX FIGURES NE SE POSENT PAS AU MÊME ENDROIT.
 *
 * Trois phrases de la classe, le même jour, le même défaut dessous :
 *
 *   « J'ai demandé de mettre un point A sur le cercle puis de tracer un rayon
 *     de ce cercle. A et B se sont retrouvés au même endroit. »
 *   « Idem, le diamètre est dans la continuité du rayon. »
 *   « Idem, quand je veux tracer un rectangle, si j'en demande un autre c'est
 *     au même endroit. »
 *
 * MESURÉ AVANT DE TOUCHER À QUOI QUE CE SOIT. Les trois bâtisseurs du cercle
 * partaient d'un angle écrit en dur, −0,6 radian : le point posé, le rayon, le
 * diamètre et la corde commençaient tous à −34°. Et le centre d'un rectangle de
 * 150 px sur 93 est à 88 px de ses coins et à 46 px de ses côtés — au-dessus
 * des 55 et 42 px que la place libre gardait, donc la place passait pour vide
 * et la seconde figure se couchait sur la première.
 *
 * « IL FAUT UNE PART D'ALÉATOIRE, JE PENSE ? » C'est la tentation, et on ne la
 * prend pas. Ces consignes se rejouent : une figure tirée au sort se
 * redessinerait autrement à chaque relecture, et la leçon préparée chez soi ne
 * donnerait pas celle du tableau. On prend donc mieux que le hasard — LE PLUS
 * GRAND ESPACE LIBRE : au milieu du plus grand arc vide pour un cercle, à côté
 * de ce qui est déjà posé pour une figure. C'est reproductible, et c'est
 * toujours le plus loin possible de ce qui existe, ce que le hasard ne promet
 * jamais. La section 4 tient cette promesse-là.
 *
 * ET LA SECTION 5 TIENT L'AUTRE BOUT : un POINT n'a besoin que de ne toucher
 * personne. L'écart est l'affaire des figures, qui ont une taille et la
 * déclarent ; si on l'appliquait à tout le monde, placer trois points libres
 * les enverrait aux quatre coins de la feuille.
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
    await page.waitForFunction(() => window.app);
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
    });

    /* une leçon jouée d'un bout à l'autre, sur une feuille neuve */
    const lecon = (phrases) => page.evaluate((phrases) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        if (a.consignesListe) a.consignesListe().length = 0;
        const etapes = [];
        phrases.forEach(t => {
            const n0 = a.entities.length;
            let r; try { r = a.executerConsigneAvec(t, false); } catch (e) { return etapes.push({ boum: e.message }); }
            etapes.push({ phrase: t, ok: !!(r && r.ok), msg: (r && r.message) || '',
                neufs: a.entities.slice(n0).filter(e => e instanceof Point)
                    .map(e => ({ l: e.label, x: Math.round(e.x), y: Math.round(e.y) })) });
        });
        const pts = a.entities.filter(e => e instanceof Point)
            .map(e => ({ l: e.label, x: Math.round(e.x), y: Math.round(e.y) }));
        return { etapes, pts };
    }, phrases);

    const CERCLE = ['Trace un cercle de centre O et de rayon 5 cm',
        'Place le point A sur le cercle', 'Trace un rayon de ce cercle',
        'Trace un diamètre de ce cercle', 'Trace une corde de ce cercle'];

    console.log('\n1. le cercle : chaque partie prend un angle libre');
    const c1 = await lecon(CERCLE);
    const boum = c1.etapes.find(e => e.boum);
    ck('aucune phrase ne casse', !boum, boum && boum.boum);
    const O = c1.pts.find(p => p.l === 'O');
    /* LE CERCLE POSE UN POINT DE PLUS, SANS ÉTIQUETTE : celui qui porte son
       rayon. Il compte pour la place libre — l'angle libre l'évite comme les
       autres — mais pas pour ce que l'élève lit au tableau. On mesure donc les
       points NOMMÉS. */
    const bord = c1.pts.filter(p => p.l && p.l !== 'O');
    ck('les cinq phrases ont posé leurs points', bord.length === 6,
        bord.map(p => p.l).join(''));
    let proches = 1e9, pire = '';
    for (let i = 0; i < bord.length; i++) {
        for (let j = i + 1; j < bord.length; j++) {
            const d = Math.hypot(bord[i].x - bord[j].x, bord[i].y - bord[j].y);
            if (d < proches) { proches = d; pire = bord[i].l + '–' + bord[j].l; }
        }
    }
    /* AVANT : A et B tombaient à 0 px l'un de l'autre. Le seuil n'est pas
       « différent », qui serait satisfait par un pixel d'écart : c'est « on les
       distingue au tableau », et un point fait déjà 10 px de large. */
    ck('aucun point n\'en recouvre un autre', proches > 40,
        'les plus proches : ' + pire + ' à ' + Math.round(proches) + ' px');

    console.log('\n2. le diamètre ne prolonge pas le rayon');
    const ang = (p) => Math.atan2(p.y - O.y, p.x - O.x);
    const ecartAngle = (a, b) => {
        let d = Math.abs(a - b) % (Math.PI * 2);
        if (d > Math.PI) d = Math.PI * 2 - d;
        return d * 180 / Math.PI;
    };
    const B = bord.find(p => p.l === 'B'), C = bord.find(p => p.l === 'C'), D = bord.find(p => p.l === 'D');
    /* le rayon est [OB] ; le diamètre [CD]. Le défaut : C tombait sur B, donc
       le diamètre sortait dans l'axe exact du rayon, des deux côtés. */
    ck('le diamètre part ailleurs que le rayon', B && C && ecartAngle(ang(B), ang(C)) > 20,
        B && C ? Math.round(ecartAngle(ang(B), ang(C))) + '°' : 'points manquants');
    ck('  et il reste un vrai diamètre (deux bouts opposés)',
        C && D && Math.abs(ecartAngle(ang(C), ang(D)) - 180) < 2,
        C && D ? Math.round(ecartAngle(ang(C), ang(D))) + '°' : '');

    /* 2 bis. LE DIAMÈTRE A DEUX BOUTS, ET L'ON N'EN REGARDAIT QU'UN.
       « Quand j'ai demandé de tracer un diamètre, il a tracé un diamètre
       perpendiculaire au rayon — et surtout, quand on trace un diamètre, les
       points appartiennent au cercle. »
       Deux promesses à tenir ensemble, et elles tirent en sens contraire : le
       diamètre ne doit pas se coucher sur ce qui est déjà posé (c'est la
       plainte d'octobre, « le diamètre est dans la continuité du rayon »), et
       il ne doit pas non plus poser un POINT DE PLUS à zéro pixel d'un point
       qui existe. La direction se choisit donc modulo π — les deux bouts sont
       la même direction — et quand un bout tombe tout de même sur un point du
       cercle, on prend CE point au lieu de lui coller un jumeau. */
    console.log('\n2 bis. ses deux bouts sont des points du cercle, et pas des jumeaux');
    const bouts = await page.evaluate(async (combien) => {
        const a = window.app;
        const att = (x) => new Promise(z => setTimeout(z, x));
        const releve = async (n, phrase) => {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.consigneDictee('Trace un cercle de centre O et de rayon 5 cm'); await att(1100);
            for (let i = 0; i < n; i++) { a.consigneDictee('Place un point sur le cercle'); await att(1000); }
            const c = a.entities.find(e => e instanceof Circle);
            const O = c.p1, R = a.cslRayon(c);
            const avant = a.entities.filter(e => e instanceof Point && e !== O);
            const seul = avant.filter(e => e.label && Math.abs(Math.hypot(e.x - O.x, e.y - O.y) - R) < 6)[0];
            const nAv = a.entities.length;
            const r = a.consigneDictee(phrase); await att(1200);
            const neufs = a.entities.slice(nAv).filter(e => e instanceof Point);
            const seg = a.entities.slice(nAv).find(e => e.p1 && e.p2 && !(e instanceof Point)
                && !(e instanceof Circle) && typeof e.radius !== 'number');
            /* le recouvrement se mesure sur TOUS les points du cercle, y compris
               celui qui porte le rayon : invisible aujourd'hui, il bouge dès
               qu'on tire sur le cercle, et le jumeau resté derrière se découvre */
            let colle = null;
            neufs.forEach(q => avant.forEach(e => {
                if (Math.hypot(q.x - e.x, q.y - e.y) < 6) {
                    colle = (q.label || '?') + ' sur ' + (e.label ? '« ' + e.label + ' »' : 'le point du rayon');
                }
            }));
            let ecart = null, dessus = null;
            if (seg) {
                const t1 = Math.atan2(seg.p2.y - seg.p1.y, seg.p2.x - seg.p1.x);
                if (seul) {
                    const t2 = Math.atan2(seul.y - O.y, seul.x - O.x);
                    let d = Math.abs((t1 - t2) * 180 / Math.PI) % 180;
                    ecart = Math.round(d > 90 ? 180 - d : d);
                    dessus = Math.min(Math.hypot(seg.p1.x - seul.x, seg.p1.y - seul.y),
                                      Math.hypot(seg.p2.x - seul.x, seg.p2.y - seul.y)) < 6;
                }
                const dc = Math.abs((O.x - seg.p1.x) * (seg.p2.y - seg.p1.y)
                    - (O.y - seg.p1.y) * (seg.p2.x - seg.p1.x))
                    / (Math.hypot(seg.p2.x - seg.p1.x, seg.p2.y - seg.p1.y) || 1);
                var vrai = Math.abs(Math.hypot(seg.p2.x - seg.p1.x, seg.p2.y - seg.p1.y) - 2 * R) < 1
                    && dc < 0.5
                    && Math.abs(Math.hypot(seg.p1.x - O.x, seg.p1.y - O.y) - R) < 0.5
                    && Math.abs(Math.hypot(seg.p2.x - O.x, seg.p2.y - O.y) - R) < 0.5;
            }
            return { msg: (r && (r.message || r.erreur)) || '', colle, ecart, dessus,
                     vrai: !!vrai, noms: neufs.map(q => q.label || '?').join('') };
        };
        const vu = {};
        vu.seul = await releve(1, 'Trace un diamètre');
        vu.foule = await releve(combien, 'Trace un diamètre');
        vu.dit = await releve(1, 'Trace le diamètre [AB]');
        /* DEUX FOIS LE MÊME DIAMÈTRE : la seconde demande ne doit pas poser un
           point de plus sur celui d'en face. C'est la maladresse de classe —
           on redemande parce qu'on n'a pas vu passer la première. */
        vu.deuxFois = await (async () => {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.consigneDictee('Trace un cercle de centre O et de rayon 5 cm'); await att(1100);
            a.consigneDictee('Place un point A sur le cercle'); await att(1000);
            a.consigneDictee('Trace le diamètre [AB]'); await att(1100);
            const n = a.entities.filter(e => e instanceof Point).length;
            const r = a.consigneDictee('Trace un diamètre [AC]'); await att(1100);
            const pts = a.entities.filter(e => e instanceof Point);
            let colle = null;
            for (let i = 0; i < pts.length; i++) {
                for (let j = i + 1; j < pts.length; j++) {
                    if (Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) < 6) {
                        colle = (pts[i].label || '?') + '≈' + (pts[j].label || '?');
                    }
                }
            }
            return { msg: (r && (r.message || r.erreur)) || '', colle, avant: n, apres: pts.length };
        })();
        /* ET DEUX POINTS DU CERCLE QUI NE SONT PAS OPPOSÉS NE FONT PAS UN
           DIAMÈTRE, quoi qu'on en dise. */
        vu.corde = await (async () => {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.consigneDictee('Trace un cercle de centre O et de rayon 5 cm'); await att(1100);
            a.consigneDictee('Place un point A sur le cercle'); await att(1000);
            a.consigneDictee('Place un point B sur le cercle'); await att(1000);
            const n = a.entities.length;
            const r = a.consigneDictee('Trace le diamètre [AB]'); await att(1100);
            return { msg: (r && (r.message || r.erreur)) || '', ok: !!(r && r.ok),
                     neufs: a.entities.length - n };
        })();
        return vu;
    }, 5);
    ck('un diamètre reste un diamètre : deux bouts sur le cercle, le centre dessus',
        bouts.seul.vrai && bouts.foule.vrai, bouts.seul.msg + ' · ' + bouts.foule.msg);
    /* LE ROUAGE 1 : la direction la plus libre modulo π. Sans elle, le plus
       grand arc vide a son MILIEU en face du point déjà posé, donc le second
       bout retombe exactement DESSUS — c'est « le diamètre est dans la
       continuité du rayon », mesuré en octobre et reparu autrement. */
    /* LE SEUIL EST UNE MESURE, PAS UN RÉGLAGE. Deux directions sont prises —
       le point posé et celui qui porte le rayon — donc les deux vides qui
       restent font 180° à eux deux : le plus grand en fait au moins 90, et son
       milieu est à 45° au moins de l'un comme de l'autre. On en garde 40 pour
       l'arrondi. L'ancienne règle, qui ne regardait qu'un bout, mesurait 17°. */
    ck('  il ne se couche pas sur le point déjà posé',
        bouts.seul.dessus === false && bouts.seul.ecart !== null && bouts.seul.ecart >= 40,
        'écart au rayon : ' + bouts.seul.ecart + '° (40° au moins)');
    /* LE ROUAGE 2 : quand un bout tombe sur un point du cercle, on prend ce
       point. Cinq points posés, et l'un des bouts tombe forcément près. */
    ck('  et il ne pose jamais un point sur un point',
        !bouts.seul.colle && !bouts.foule.colle,
        bouts.foule.colle || bouts.seul.colle || 'cinq points posés, aucun jumeau');
    /* LE ROUAGE 3 : les lettres dites arrivent jusqu'au bâtisseur. « Trace le
       diamètre [AB] » répondait « je n'ai pas compris » ; « trace un diamètre
       [AB] » traçait [BC] — les lettres étaient mises en minuscules et les
       crochets retirés avant que le bâtisseur du cercle ne les lise. */
    ck('  deux fois le même diamètre ne fait pas un point de plus',
        !bouts.deuxFois.colle && bouts.deuxFois.apres === bouts.deuxFois.avant,
        bouts.deuxFois.colle ? 'jumeaux ' + bouts.deuxFois.colle
            : bouts.deuxFois.avant + ' points, puis ' + bouts.deuxFois.apres
              + ' · ' + bouts.deuxFois.msg);
    ck('  et deux points qui ne sont pas opposés font une corde, pas un diamètre',
        bouts.corde.ok === false && /corde/.test(bouts.corde.msg) && bouts.corde.neufs === 0,
        '« ' + bouts.corde.msg.slice(0, 64) + ' »');
    ck('et quand on dit ses lettres, ce sont elles qu\'on trace',
        /Diam[èe]tre \[AB\]/.test(bouts.dit.msg) && bouts.dit.vrai,
        '« Trace le diamètre [AB] » → ' + bouts.dit.msg);

    console.log('\n3. une corde n\'est pas un diamètre');
    const E = bord.find(p => p.l === 'E'), F = bord.find(p => p.l === 'F');
    /* LE PLUS GRAND ESPACE LIBRE SE RETOURNE CONTRE LUI-MÊME ICI : quand le
       premier bout de la corde vient d'être posé, le plus grand arc vide est
       exactement en face de lui. Sans interdire cette direction-là, toute corde
       sortirait en diamètre. */
    const milieu = E && F ? Math.hypot((E.x + F.x) / 2 - O.x, (E.y + F.y) / 2 - O.y) : 0;
    ck('son milieu n\'est pas le centre', E && F && milieu > 25,
        E && F ? 'milieu à ' + Math.round(milieu) + ' px du centre' : 'points manquants');

    console.log('\n4. la même leçon rejouée donne la même figure');
    const c2 = await lecon(CERCLE);
    const c3 = await lecon(CERCLE);
    const pareil = JSON.stringify(c2.pts) === JSON.stringify(c3.pts)
        && JSON.stringify(c1.pts) === JSON.stringify(c2.pts);
    ck('trois exécutions, un seul dessin', pareil,
        pareil ? 'au pixel près' : 'la figure a bougé d\'une fois sur l\'autre');

    console.log('\n5. deux figures ne se couchent pas l\'une sur l\'autre');
    const boite = (q) => q.reduce((o, p) => ({
        x0: Math.min(o.x0, p.x), y0: Math.min(o.y0, p.y),
        x1: Math.max(o.x1, p.x), y1: Math.max(o.y1, p.y) }),
        { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
    const recouvrement = (a, b) => {
        const l = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0));
        const h = Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
        const aire = (a.x1 - a.x0) * (a.y1 - a.y0) || 1;
        return Math.round(100 * l * h / aire);
    };
    for (const [quoi, phrases] of [
        ['deux rectangles', ['Trace un rectangle', 'Trace un rectangle']],
        ['deux carrés', ['Trace un carré', 'Trace un carré']],
        ['un rectangle puis un carré', ['Trace un rectangle', 'Trace un carré']],
        ['trois triangles', ['Trace un triangle', 'Trace un triangle', 'Trace un triangle']]]) {
        const r = await lecon(phrases);
        const casse = r.etapes.find(e => e.boum);
        if (casse) { ck(quoi, false, casse.boum); continue; }
        const boites = r.etapes.map(e => boite(e.neufs));
        let pireR = 0;
        for (let i = 0; i < boites.length; i++) {
            for (let j = i + 1; j < boites.length; j++) {
                pireR = Math.max(pireR, recouvrement(boites[i], boites[j]));
            }
        }
        ck(quoi, pireR < 25, 'recouvrement ' + pireR + ' %');
    }

    console.log('\n6. un point reste un point');
    /* L'ÉCART EST L'AFFAIRE DES FIGURES. Si on l'appliquait à tout, poser trois
       points libres les expédierait aux quatre coins. Mesuré ici pour que la
       correction ne déborde pas sur les trente autres appelants. */
    const trois = await lecon(['Place un point A', 'Place un point B', 'Place un point C']);
    const q = trois.pts;
    /* ON NE MESURE PAS L'ÉTENDUE, QUI NE DIT RIEN. Premier jet de cette sonde :
       « les trois points restent sur la même feuille », seuil 420 px. L'écart
       appliqué à tout le monde les écartait de 128 à 176 px — le seuil, deviné,
       laissait passer le sabotage. Ce qu'il faut tenir est le PAS de la
       recherche : un point refusé se décale d'un cran, pas de trois. */
    const pas = q.length === 3 ? Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) : 1e9;
    ck('un point libre se décale d\'un cran, pas de trois', pas > 40 && pas < 130,
        'A→B : ' + Math.round(pas) + ' px');
    ck('  et le troisième aussi', q.length === 3
        && Math.hypot(q[1].x - q[2].x, q[1].y - q[2].y) > 40,
        q.length === 3 ? 'B→C : ' + Math.round(Math.hypot(q[1].x - q[2].x, q[1].y - q[2].y)) + ' px' : '');

    console.log('\n7. un cercle a ses parties, lui aussi');
    /* Mesuré en passant : « trace un triangle et ses médiatrices » marchait
       déjà, mais « trace un cercle et son diamètre » butait — les possessifs ne
       connaissaient que les polygones, qui portent des lettres. */
    for (const [phrase, attendu] of [
        ['trace un cercle et son diamètre', /Diam/],
        ['trace un cercle et son rayon', /Rayon/],
        ['trace un triangle et ses médiatrices', /diatrices/],
        ['trace un carré et ses diagonales', /diagonales/],
        ['trace un segment et son milieu', /milieu/]]) {
        const r = await lecon([phrase]);
        const msg = (r.etapes[0] || {}).msg || (r.etapes[0] || {}).boum || '';
        ck('« ' + phrase + ' »', (r.etapes[0] || {}).ok && attendu.test(msg), msg.slice(0, 54));
    }

    ck('\naucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
