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
 *
 * ET UN QUATRIÈME, LE PLUS GROS : PERSONNE NE LANÇAIT LE LECTEUR.
 *
 *   « Quand on dit avec les instruments de géométrie, on doit voir la
 *     construction SE METTRE EN ROUTE. »
 *
 * Les animations étaient posées — seize pour un triangle équilatéral — mais
 * isPlaying restait faux et l'index de rejeu était déjà au bout. On voyait donc
 * la figure finie, et les instruments ne sortaient que si l'on pensait à
 * appuyer sur ▶ : jamais à la voix, où la barre du lecteur n'est pas sous la
 * main. Compter les animations ne suffisait pas à le voir — cette sonde les
 * comptait, et elle était verte.
 *
 * Le départ se pose APRÈS saveState, et c'est tout le piège : saveState finit
 * par `replayIndex = entities.length`, que le calcul des bornes ramène à 0.
 * Poser l'index avant l'appel le fait effacer sans un mot — mesuré.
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
    console.log('\n=== un mot français n\'est pas une liste de sommets ===');
    /* RELEVÉ D'UNE VRAIE SÉANCE, et le rapport les comptait RÉUSSIES :
     *   « trace un triangle compas »        → Triangle COM
     *   « trace le triangle avec sa stop »  → Triangle AVE
     *   « trace un triangle sympa »         → Triangle SYM
     * Une figure fausse naissait sans un mot, sous un nom que personne n'avait
     * dit. Le moteur mettait en majuscules TOUT mot de une à six lettres après
     * « triangle » ; la dictée, elle, refusait déjà — elle tient la liste des
     * mots de la langue. Elle l'expose maintenant, et le moteur s'en sert. */
    const MOTS = await page.evaluate(() => {
        const a = window.app;
        const dit = (t) => {
            a.entities = []; a.historyPast = [];
            if (a.consignesListe) a.consignesListe().length = 0;
            if (a.cslOublier) a.cslOublier();
            let r;
            try { r = a.consigneDictee(t); } catch (e) { return { t, boum: e.message }; }
            try { a.stopAnimation(); } catch (e) { void e; }
            return { t, noms: a.entities.filter(e => e instanceof Point && e.label)
                .map(e => e.label).join('') };
        };
        return ['trace un triangle compas', 'trace un triangle sympa',
            'trace le triangle avec sa stop', 'trace un triangle vite',
            'trace un triangle merci', 'trace un triangle iks',
            'trace un triangle abc avec le compas'].map(dit);
    });
    const ATT = {
        'trace un triangle compas': 'ABC',
        'trace un triangle sympa': 'ABC',
        'trace le triangle avec sa stop': 'ABC',
        'trace un triangle vite': 'ABC',
        'trace un triangle merci': 'ABC',
        /* CE QUI N'EST PAS UN MOT RESTE DES SOMMETS : la règle ne doit pas
           avaler les lettres qu'on dicte vraiment. */
        'trace un triangle iks': 'IKS',
        'trace un triangle abc avec le compas': 'ABC'
    };
    MOTS.forEach(v => ck('« ' + v.t + ' »', !v.boum && v.noms === ATT[v.t],
        v.boum ? 'BOUM ' + v.boum : v.noms + (v.noms === ATT[v.t] ? '' : ' au lieu de ' + ATT[v.t])));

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

    console.log('\n=== la construction se met en route toute seule ===');
    const route = await page.evaluate(() => {
        const a = window.app;
        const essai = (t, prep) => {
            a.entities = []; a.historyPast = [];
            if (a.consignesListe) a.consignesListe().length = 0;
            if (a.cslOublier) a.cslOublier();
            try { a.stopAnimation(); } catch (e) { void e; }
            (prep || []).forEach(q => { try { a.executerConsigneAvec(q, false); } catch (e) { void e; } });
            const avant = a.entities.length;
            let r;
            try { r = a.consigneDictee(t); } catch (e) { return { t, boum: e.message }; }
            const vu = { t, ok: !!(r && r.ok), avant, joue: !!a.isPlaying, idx: a.replayIndex };
            try { a.stopAnimation(); } catch (e) { void e; }
            return vu;
        };
        const CHARGEE = ['Trace un triangle ABC', 'Trace un carre DEFG'];
        return {
            nue: essai('avec les instruments trace un triangle equilateral MNP'),
            compas: essai('avec le compas trace un cercle de centre O et de rayon 5 cm'),
            chargee: essai('avec les instruments trace la mediatrice de [AB]', CHARGEE),
            sansOutils: essai('trace un triangle equilateral MNP'),
            /* UN REFUS NE DOIT RIEN LANCER : il n'y a aucune construction à
               montrer, et un lecteur qui démarre sur rien verrouille la barre. */
            refus: essai('avec les instruments trace la bissectrice de l\'angle ZZZ')
        };
    });
    ck('« avec les instruments » démarre le lecteur',
        route.nue.joue === true && route.nue.ok, 'joue = ' + route.nue.joue);
    ck('« avec le compas » aussi', route.compas.joue === true, 'joue = ' + route.compas.joue);
    ck('sur une feuille déjà pleine, il reprend à la consigne, pas à zéro',
        route.chargee.joue === true && route.chargee.idx === route.chargee.avant
            && route.chargee.avant > 0,
        'reprend à ' + route.chargee.idx + ', feuille de ' + route.chargee.avant);
    ck('sans les outils, rien ne démarre', route.sansOutils.joue === false,
        'joue = ' + route.sansOutils.joue);
    ck('un refus ne lance rien', route.refus.ok === false && route.refus.joue === false,
        'ok = ' + route.refus.ok + ', joue = ' + route.refus.joue);

    /* LE BOUTON ▶ NE DOIT PAS AVOIR CHANGÉ : appelé sans argument, il rejoue
       TOUT depuis le début, y compris ce qui précédait la consigne. */
    const bouton = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.consignesListe) a.consignesListe().length = 0;
        if (a.cslOublier) a.cslOublier();
        try { a.stopAnimation(); } catch (e) { void e; }
        a.executerConsigneAvec('Trace un triangle ABC', false);
        a.executerConsigneAvec('Trace un carre DEFG', false);
        a.playFromStart();
        const idx = a.replayIndex;
        try { a.stopAnimation(); } catch (e) { void e; }
        return idx;
    });
    ck('le bouton ▶ rejoue toujours tout depuis le début', bouton === 0, 'index ' + bouton);

    console.log('\n=== et on le voit vraiment à l\'écran ===');
    /* COMPTER LES ANIMATIONS NE PROUVE RIEN DE CE QU'ON VOIT. On regarde donc
       l'écran pendant la lecture : le compas doit être là AVANT que le cercle
       ne soit posé, et parti après. */
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.consignesListe) a.consignesListe().length = 0;
        if (a.cslOublier) a.cslOublier();
        try { a.stopAnimation(); } catch (e) { void e; }
        if (a.setSpeed) a.setSpeed(5);
        a.consigneDictee('avec le compas trace un cercle de centre O et de rayon 5 cm');
    });
    let avantCercle = 0, apresCercle = 0;
    for (let i = 0; i < 40; i++) {
        const v = await page.evaluate(() => {
            const a = window.app;
            return {
                joue: a.isPlaying, idx: a.replayIndex,
                iC: a.entities.findIndex(x => x instanceof Circle),
                compas: !!(a.activeWidgets && a.activeWidgets.compass)
            };
        });
        if (v.compas && v.idx <= v.iC) avantCercle++;
        if (v.compas && v.idx > v.iC) apresCercle++;
        if (!v.joue && i > 3) break;
        await page.waitForTimeout(120);
    }
    await page.evaluate(() => { try { window.app.stopAnimation(); } catch (e) { void e; } });
    ck('le compas est à l\'écran avant que le cercle ne soit tracé',
        avantCercle >= 3, avantCercle + ' image(s)');
    ck('et il n\'y traîne pas une fois le cercle posé', apresCercle === 0,
        apresCercle + ' image(s)');

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
