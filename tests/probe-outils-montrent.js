/* « AVEC LES OUTILS DE GÉOMÉTRIE, IL FAUT QU'IL MONTRE LA CONSTRUCTION. »
 *
 * Et « j'ai demandé un triangle équilatéral MNP » — capture à l'appui : le
 * logiciel avait tracé CDH.
 *
 * DEUX DÉFAUTS, DEUX FAMILLES.
 *
 * 1. L'ADJECTIF MANGEAIT LES LETTRES. La règle qui met les sommets en
 *    majuscules ne regardait que le mot JUSTE APRÈS la forme ; dans « triangle
 *    ÉQUILATÉRAL mnp » elle y trouvait un mot français et renonçait. Mesuré :
 *
 *      « trace un triangle mnp »               → MNP
 *      « trace un triangle equilateral mnp »   → ABC
 *      « trace un triangle isocele mnp »       → ABC
 *      « trace un triangle bleu mnp »          → ABC
 *
 *    Elle enjambe maintenant les qualificatifs. La liste reste COURTE à
 *    dessein : enjamber tout mot connu ferait revenir le défaut qu'elle
 *    corrige, où « un triangle TEL que AB = 5 cm » partait en sommets. Les
 *    pièges sont donc mesurés avec les cas qui marchent.
 *
 * 2. DEUX INSTRUMENTS NE SORTAIENT JAMAIS. Le reste du logiciel montrait déjà
 *    la construction — douze animations pour la médiatrice, vingt-sept pour
 *    l'hexagone — mais :
 *
 *      « avec le compas trace un cercle de centre O et de rayon 5 cm » → 0
 *      « avec le rapporteur trace un angle de 40 degrés »              → 0
 *
 *    Le compas pour le geste le plus élémentaire qui soit, et le rapporteur
 *    qui n'avait JAMAIS servi — le lecteur sait le piloter depuis toujours,
 *    personne ne le lui avait demandé.
 *
 * TROIS DÉFAUTS DE PLUS, TROUVÉS EN MESURANT CELUI-LÀ :
 *   — le cercle naissait APRÈS que le compas ait disparu (ordre des entités) ;
 *   — le rapporteur posé en « move » restait invisible : la durée se calcule
 *     sur le chemin parcouru, et un chemin nul donne la durée plancher ;
 *   — posé, il annonçait 140° pour un angle de 40 : son zéro était à l'autre
 *     bout, et une animation n'avait aucun moyen de le retourner.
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

    console.log('\n=== les lettres survivent à l\'adjectif ===');
    const lettres = await page.evaluate(() => {
        const a = window.app;
        const dit = (t) => {
            a.entities = []; a.historyPast = [];
            if (a.consignesListe) a.consignesListe().length = 0;
            if (a.cslOublier) a.cslOublier();
            let r;
            try { r = a.consigneDictee(t); } catch (e) { return { t, boum: e.message }; }
            try { a.stopAnimation(); } catch (e) { void e; }
            return {
                t,
                noms: a.entities.filter(e => e instanceof Point && e.label).map(e => e.label).join(''),
                msg: (r && r.message) || ''
            };
        };
        return [
            'trace un triangle mnp', 'trace un triangle equilateral mnp',
            'trace un triangle isocele mnp', 'trace un triangle rectangle mnp',
            'trace un triangle bleu mnp', 'trace un carre bleu mnpq',
            'trace un hexagone regulier abcdef', 'trace un triangle equilateral m n p',
            'trace un triangle tel que AB = 5 cm', 'trace un triangle qui est isocele',
            'trace un carre bleu'
        ].map(dit);
    });
    const att = {
        'trace un triangle mnp': 'MNP',
        'trace un triangle equilateral mnp': 'MNP',
        'trace un triangle isocele mnp': 'MNP',
        'trace un triangle rectangle mnp': 'MNP',
        'trace un triangle bleu mnp': 'MNP',
        'trace un carre bleu mnpq': 'MNPQ',
        'trace un hexagone regulier abcdef': 'ABCDEF',
        'trace un triangle equilateral m n p': 'MNP',
        /* LES PIÈGES : ce ne sont PAS des sommets. */
        'trace un triangle tel que AB = 5 cm': 'ABC',
        'trace un triangle qui est isocele': 'ABC',
        'trace un carre bleu': 'ABCD'
    };
    lettres.forEach(l => ck('« ' + l.t + ' »', !l.boum && l.noms === att[l.t],
        l.boum ? 'BOUM ' + l.boum : l.noms + (l.noms === att[l.t] ? '' : ' au lieu de ' + att[l.t])));
    /* La couleur dictée ne doit pas être mangée par la mise en majuscules. */
    const bleu = lettres.find(l => l.t === 'trace un carre bleu mnpq');
    ck('« carré bleu MNPQ » garde SA COULEUR', /bleu/i.test(bleu.msg), bleu.msg.slice(0, 40));

    console.log('\n=== avec les outils, la construction se montre ===');
    const gestes = await page.evaluate(() => {
        const a = window.app;
        const essai = (t, prep) => {
            a.entities = []; a.historyPast = [];
            if (a.consignesListe) a.consignesListe().length = 0;
            if (a.cslOublier) a.cslOublier();
            (prep || []).forEach(q => { try { a.executerConsigneAvec(q, false); } catch (e) { void e; } });
            const n0 = a.entities.length;
            let r;
            try { r = a.consigneDictee(t); } catch (e) { return { t, boum: e.message }; }
            try { a.stopAnimation(); } catch (e) { void e; }
            const neufs = a.entities.slice(n0);
            const anim = neufs.filter(e => e instanceof ToolAnimation);
            return {
                t, n: anim.length,
                outils: [...new Set(anim.map(e => e.widgetType))].join(','),
                ordre: neufs.map(e => e instanceof ToolAnimation ? 'a:' + e.widgetType : e.constructor.name),
                ok: !!(r && r.ok)
            };
        };
        const CER = ['Trace un cercle de centre O et de rayon 5 cm'];
        return {
            cercle: essai('avec le compas trace un cercle de centre O et de rayon 5 cm'),
            cercleNu: essai('trace un cercle de centre O et de rayon 5 cm'),
            arc: essai('avec le compas trace un arc de ce cercle', CER),
            angle: essai('avec le rapporteur trace un angle de 40 degres'),
            angleNomme: essai('avec les instruments trace un angle ABC de 40 degres'),
            angleNu: essai('trace un angle ABC de 40 degres'),
            triangle: essai('avec les instruments trace un triangle equilateral MNP'),
            mediatrice: essai('avec les instruments trace la mediatrice de [AB]'),
            segment: essai('avec la regle trace le segment [AB]')
        };
    });
    const montre = (cle, nom, mini, outil) => {
        const g = gestes[cle];
        ck(nom, !g.boum && g.n >= mini && (!outil || g.outils.indexOf(outil) >= 0),
            g.boum ? 'BOUM ' + g.boum : g.n + ' animation(s) [' + g.outils + ']');
    };
    montre('cercle', 'le compas trace le cercle', 3, 'compass');
    montre('arc', 'le compas trace l\'arc', 2, 'compass');
    montre('angle', 'le rapporteur sort pour l\'angle', 4, 'protractor');
    montre('angleNomme', 'et pour l\'angle qu\'on nomme', 4, 'protractor');
    montre('triangle', 'le triangle équilatéral se construit', 8);
    montre('mediatrice', 'la médiatrice se construit', 6);
    montre('segment', 'la règle trace le segment', 1, 'ruler');
    ck('sans les outils, aucun instrument pour le cercle', gestes.cercleNu.n === 0,
        gestes.cercleNu.n + ' animation(s)');
    ck('sans les outils, aucun instrument pour l\'angle', gestes.angleNu.n === 0,
        gestes.angleNu.n + ' animation(s)');

    console.log('\n=== le trait naît sous l\'instrument, pas après ===');
    const ordreC = gestes.cercle.ordre || [];
    const iCercle = ordreC.indexOf('Circle');
    const iRange = ordreC.indexOf('a:compassHide');
    ck('le cercle est posé AVANT que le compas soit rangé',
        iCercle >= 0 && iRange >= 0 && iCercle < iRange,
        ordreC.join(' | '));
    const ordreA = gestes.arc.ordre || [];
    ck('l\'arc aussi',
        ordreA.indexOf('Arc') >= 0 && ordreA.indexOf('a:compassHide') > ordreA.indexOf('Arc'),
        ordreA.join(' | '));

    console.log('\n=== le rapporteur se pose juste, et se lit du bon côté ===');
    const rap = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.consignesListe) a.consignesListe().length = 0;
        if (a.cslOublier) a.cslOublier();
        a.consigneDictee('avec le rapporteur trace un angle ABC de 40 degres');
        try { a.stopAnimation(); } catch (e) { void e; }
        const an = a.entities.find(e => e instanceof ToolAnimation && e.widgetType === 'protractor');
        const B = a.entities.find(e => e instanceof Point && e.label === 'B');
        const A = a.entities.find(e => e instanceof Point && e.label === 'A');
        if (!an || !B || !A) return { manque: true };
        /* appliqué pour de vrai : c'est le lecteur qui doit savoir retourner
           la graduation, pas la sonde qui doit le supposer. */
        a.applyInterpolation(an, 0.5);
        const w = a.protractorWidget;
        return {
            dx: Math.round(an.startState.x - B.x), dy: Math.round(an.startState.y - B.y),
            ecart: Math.round(Math.abs(an.startState.angle
                - Math.atan2(A.y - B.y, A.x - B.x)) * 1000) / 1000,
            duree: an.originalType,
            retourne: !!(w && w.isReversed),
            surB: !!(w && Math.round(Math.hypot(w.x - B.x, w.y - B.y)) < 2)
        };
    });
    ck('son centre est sur le sommet', !rap.manque && rap.dx === 0 && rap.dy === 0,
        rap.manque ? 'pas d\'animation de rapporteur' : 'écart (' + rap.dx + ',' + rap.dy + ')');
    ck('il est aligné sur le premier côté', !rap.manque && rap.ecart < 0.01,
        rap.manque ? '' : rap.ecart + ' rad d\'écart');
    ck('il se pose en « trace », donc on a le temps de le voir',
        rap.duree === 'trace', String(rap.duree));
    ck('le lecteur le retourne : 40° se lit 40, pas 140', rap.retourne === true,
        'isReversed = ' + rap.retourne);
    ck('et le lecteur le met bien sur le sommet', rap.surB === true);

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
