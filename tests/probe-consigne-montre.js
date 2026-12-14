/* CE QUE LA PHRASE MONTRE AU LIEU DE LE NOMMER.
 *
 * Deux plaintes d'usage, une même cause : la feuille porte un objet, la phrase
 * le désigne sans le décrire, et le lecteur ne le reconnaît pas.
 *
 * 1. « Place les points d'intersection des deux cercles » REFUSAIT — « De quoi
 *    et de quoi ? » — alors que les deux cercles étaient là et qu'il n'y en
 *    avait pas d'autres. Le lecteur ne connaissait que « le cercle de centre A »
 *    et « C1 » ; « les deux cercles » ne nomme rien, il MONTRE. C'est la
 *    tournure du manuel, et tant qu'il n'y a que deux cercles elle est sans
 *    ambiguïté. À trois, on continue de demander lesquels : deviner, ce serait
 *    poser un point que personne n'a voulu.
 *
 * 2. LE PLURIEL EST UNE DEMANDE. Même quand la phrase était comprise, « Place
 *    LES POINTS d'intersection de C1 et C2 » n'en posait qu'UN et annonçait
 *    « celui du haut est pris ». Deux cercles sécants se coupent en deux points ;
 *    la phrase en demandait deux, la feuille en recevait un, et la moitié du
 *    travail passait pour le tout. Au singulier rien ne change.
 *
 * 3. « Trace l'hexagone inscrit dans le cercle C1 » en fabriquait un SECOND, de
 *    centre G et de rayon 3 cm, à côté du C1 qu'on venait de tracer. La figure
 *    portait deux cercles et l'hexagone n'était inscrit dans aucun de ceux qu'on
 *    avait demandés.
 *
 * ET CE QUI NE DOIT PAS BOUGER. « Un hexagone régulier inscrit dans UN cercle de
 * rayon 3 cm » demande qu'on le trace : l'article indéfini n'est pas une
 * désignation, et cette phrase-là est au catalogue. De même « dans le cercle »
 * tout court ne vaut que s'il n'y en a qu'un sur la feuille.
 *
 * ON MESURE LA FIGURE OBTENUE, pas le message : le nombre de cercles, la
 * distance des sommets au cercle, le nombre de points posés. Un message juste
 * sur une figure fausse est le pire des deux.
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
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && window.app.entities);
    await page.waitForTimeout(500);

    /* On joue une suite de phrases sur une feuille neuve et on rend l'état de
       la figure. La mémoire des noms de cercles est vidée aussi : sans cela,
       « C1 » d'un essai précédent survivrait et le suivant mesurerait un
       fantôme. */
    const jouer = (phrases) => page.evaluate((phrases) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (typeof a.cslOublier === 'function') a.cslOublier();
        const dits = [];
        for (const ph of phrases) {
            let r;
            try { r = a.executerConsigne(ph); } catch (e) { r = { ok: false, message: 'ERREUR ' + e.message }; }
            dits.push({ ok: !!(r && r.ok), msg: (r && r.message) || String(r) });
        }
        const cercles = a.entities.filter(e => e.constructor.name === 'Circle' && e.p1 && e.p2);
        const poly = a.entities.filter(e => e.constructor.name === 'Polygon').pop();
        const C = cercles[0];
        const R = C ? Math.hypot(C.p2.x - C.p1.x, C.p2.y - C.p1.y) : 0;
        return {
            dits,
            cercles: cercles.length,
            rayon: +R.toFixed(1),
            centre: C ? (C.p1.label || '·') : '-',
            points: a.entities.filter(e => e.constructor.name === 'Point' && e.label).map(e => e.label),
            ecarts: (poly && C) ? poly.points.map(q => +(Math.hypot(q.x - C.p1.x, q.y - C.p1.y) - R).toFixed(2)) : null,
        };
    }, phrases);

    const DEUX_CERCLES = [
        'Trace un cercle C1 de centre A et de rayon 4 cm',
        'Trace un cercle C2 de centre B et de rayon 4 cm',
    ];

    // ==================================================================
    console.log('\n=== 1. « les deux cercles » désigne ceux qui sont là ===');
    let r = await jouer(DEUX_CERCLES.concat(["Place les points d'intersection des deux cercles"]));
    const d1 = r.dits[2];
    ck('la phrase est comprise', d1.ok, d1.msg.slice(0, 110));
    const neufs = r.points.filter(l => !['A', 'B'].includes(l));
    ck('  et DEUX points sont posés, pas un', neufs.length === 2,
       'points posés : ' + (neufs.join(', ') || 'aucun'));
    ck('  sans fabriquer de cercle de plus', r.cercles === 2, r.cercles + ' cercle(s)');

    console.log('\n=== 2. à trois cercles, on ne devine pas ===');
    r = await jouer(DEUX_CERCLES.concat([
        'Trace un cercle C3 de centre E et de rayon 3 cm',
        "Place les points d'intersection des deux cercles",
    ]));
    const d2 = r.dits[3];
    ck('la phrase est refusée, et elle demande lesquels', !d2.ok && /De quoi/.test(d2.msg),
       d2.msg.slice(0, 90));

    console.log('\n=== 3. le pluriel pose les deux points, le singulier un seul ===');
    r = await jouer(DEUX_CERCLES.concat(["Place les points d'intersection de C1 et C2"]));
    const pl = r.points.filter(l => !['A', 'B'].includes(l));
    ck('« les points » : deux points posés', r.dits[2].ok && pl.length === 2,
       r.dits[2].msg.slice(0, 100));
    r = await jouer(DEUX_CERCLES.concat(['Place le point I intersection de C1 et C2']));
    const sg = r.points.filter(l => !['A', 'B'].includes(l));
    ck('« le point I » : un seul, et c\'est I', r.dits[2].ok && sg.length === 1 && sg[0] === 'I',
       'points posés : ' + (sg.join(', ') || 'aucun'));

    // ==================================================================
    console.log('\n=== 4. l\'hexagone s\'inscrit dans le cercle qui est là ===');
    r = await jouer([
        'Trace un cercle C1 de centre O et de rayon 4 cm',
        "Trace l'hexagone inscrit dans le cercle C1",
    ]);
    ck('la phrase est comprise', r.dits[1].ok, r.dits[1].msg.slice(0, 110));
    ck('  et la feuille ne porte toujours qu\'UN cercle', r.cercles === 1, r.cercles + ' cercle(s)');
    ck('  celui qu\'on avait tracé : centre O, rayon 4 cm', r.centre === 'O' && Math.abs(r.rayon - 200) < 1,
       'centre ' + r.centre + ', rayon ' + r.rayon + ' px');
    ck('  et les six sommets sont SUR ce cercle',
       !!r.ecarts && r.ecarts.length === 6 && r.ecarts.every(e => Math.abs(e) < 0.5),
       r.ecarts ? 'écarts au cercle : ' + r.ecarts.join(', ') + ' px' : 'PAS DE POLYGONE');

    console.log('\n=== 5. « dans UN cercle de rayon 3 cm » en trace encore un ===');
    r = await jouer([
        'Trace un cercle C1 de centre O et de rayon 4 cm',
        'Trace un hexagone régulier inscrit dans un cercle de rayon 3 cm',
    ]);
    ck('la phrase du catalogue trace son propre cercle', r.dits[1].ok && r.cercles === 2,
       r.cercles + ' cercle(s) — ' + r.dits[1].msg.slice(0, 80));
    /* ET SANS RAYON NON PLUS. La phrase ci-dessus porte « de rayon 3 cm », et
       une autre garde suffisait à la retenir : sabotée, la règle de l'article
       restait verte. « UN cercle » tout court est le vrai cas — article
       indéfini, aucun rayon, un cercle déjà sur la feuille. On en trace un
       second, parce que « un » ne désigne pas. */
    r = await jouer([
        'Trace un cercle C1 de centre O et de rayon 4 cm',
        'Trace un hexagone régulier inscrit dans un cercle',
    ]);
    ck('  « dans UN cercle », sans rayon, en trace un second', r.dits[1].ok && r.cercles === 2,
       r.cercles + ' cercle(s) — ' + r.dits[1].msg.slice(0, 80));

    console.log('\n=== 6. « dans le cercle » tout court ===');
    r = await jouer([
        'Trace un cercle de centre O et de rayon 4 cm',
        "Trace l'hexagone inscrit dans le cercle",
    ]);
    ck('un seul cercle sur la feuille : c\'est celui-là', r.dits[1].ok && r.cercles === 1,
       r.cercles + ' cercle(s) — ' + r.dits[1].msg.slice(0, 80));
    r = await jouer(DEUX_CERCLES.concat(["Trace l'hexagone inscrit dans le cercle"]));
    ck('deux cercles : on ne devine pas, on en trace un', r.dits[2].ok && r.cercles === 3,
       r.cercles + ' cercle(s) — ' + r.dits[2].msg.slice(0, 80));

    // ==================================================================
    console.log('\n=== 7. le nom d\'un cercle n\'est pas un nom de point ===');
    /* LE C FANTÔME. « Place le point I intersection de C1 et C2 » posait DEUX
       points : I, et un C que personne n'avait demandé — le C de « C1 » était lu
       comme un nom de point libre, et la branche « deux noms, deux points » le
       prenait pour le second. Le défaut est ANTÉRIEUR au reste de cette sonde :
       mesuré identique sur la version d'avant. Une majuscule suivie d'un chiffre
       nomme un cercle, c'est la convention du logiciel lui-même. */
    r = await jouer(DEUX_CERCLES.concat(['Place le point I intersection de C1 et C2']));
    const seul = r.points.filter(l => !['A', 'B'].includes(l));
    ck('un seul point est posé, et c\'est I',
       r.dits[2].ok && seul.length === 1 && seul[0] === 'I',
       'points posés : ' + (seul.join(', ') || 'aucun'));
    r = await jouer(DEUX_CERCLES.concat(['Place le point M intersection de C1 et C2']));
    const seulM = r.points.filter(l => !['A', 'B'].includes(l));
    ck('  et c\'est bien le nom de la phrase, pas une lettre du cercle',
       seulM.length === 1 && seulM[0] === 'M',
       'points posés : ' + (seulM.join(', ') || 'aucun'));

    ck('aucune erreur de page', erreurs.length === 0, erreurs.slice(0, 2).join(' | ') || 'rien');
    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
