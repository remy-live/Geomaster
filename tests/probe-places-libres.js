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
