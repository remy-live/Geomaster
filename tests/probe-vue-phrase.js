/* LA VUE SE COMMANDE PAR LA PHRASE — ET LA VUE N'EST PAS LA FIGURE.
 *
 * « Il faudrait des instructions pour zoomer », « j'aimerais bien dire du
 * genre montre en plein écran ou d'autres formules ».
 *
 * Ces phrases ne construisent rien : elles déplacent le regard. Toute la
 * sonde tient dans cette distinction, et c'est elle qui est facile à perdre —
 * une commande de vue qui poserait un objet, qui entrerait dans l'énoncé, ou
 * qui laisserait un bâtisseur voir passer le mot « agrandis » casserait des
 * choses très loin d'ici.
 *
 * ELLES VIVENT DANS LE MOTEUR ÉCRIT. La case « Écrivez ce que vous voulez
 * tracer » les comprend aussi, et la voix n'a rien de particulier : c'est la
 * règle depuis que la dictée a été écrite — un seul moteur, que la phrase
 * vienne du clavier ou du micro. La sonde mesure donc le moteur.
 *
 * CE QU'ELLE NE MESURE PAS, et qui est dit : le vrai plein écran du
 * navigateur. Il est réservé à un geste de l'utilisateur, et un navigateur
 * sans fenêtre n'en donne pas la même réponse qu'un navigateur ordinaire. On
 * mesure donc ce qui est MESURABLE : que le refus soit rattrapé, et que la
 * vue tableau prenne le relais en le disant.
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
    const page = await nav.newPage({ viewport: { width: 1400, height: 1000 } });
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(String(e).slice(0, 160)));
    await page.goto(PAGE);
    await page.waitForTimeout(1600);
    await page.evaluate(() => {
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        const a = window.app;
        a.checkAutoSave = () => {};
        a.entities = []; a.historyPast = [];
        a.consignesListe().length = 0;
        a.view.zoom = 1; a.view.x = 0; a.view.y = 0;
        a.render();
    });

    const dire = (phrase) => page.evaluate((t) => {
        const a = window.app;
        const n0 = a.entities.length;
        let r;
        try { r = a.executerConsigneAvec(t, false) || {}; }
        catch (e) { return { erreur: String(e).slice(0, 90) }; }
        return { ok: !!r.ok, message: r.message || '', vue: !!r.vue,
            zoom: a.view.zoom, vx: a.view.x, vy: a.view.y,
            neufs: a.entities.length - n0, tableau: !!a.modeTableau };
    }, phrase);

    /* ==============================================================
       1. ZOOMER ET DÉZOOMER
       ============================================================== */
    console.log('\n1. zoomer, dézoomer');
    await page.evaluate(() => { window.app.view.zoom = 1; window.app.view.x = 0; window.app.view.y = 0; });
    let r = await dire('Zoome');
    ck('« Zoome » agrandit vraiment', r.ok && r.zoom > 1.2, 'zoom ' + r.zoom.toFixed(2) + ' · ' + r.message);
    ck('  et ne pose aucun objet', r.neufs === 0, r.neufs + ' objet(s) ajouté(s)');
    const z1 = r.zoom;
    r = await dire('Dézoome');
    ck('« Dézoome » le ramène en arrière', r.zoom < z1, z1.toFixed(2) + ' → ' + r.zoom.toFixed(2));
    r = await dire('Zoom avant');
    ck('« Zoom avant » marche aussi', r.ok && r.vue, r.message);
    r = await dire('Taille normale');
    ck('« Taille normale » revient à 100 %', Math.abs(r.zoom - 1) < 0.001, 'zoom ' + r.zoom.toFixed(3));

    /* LES BORNES. Un zoom qui part à l'infini perd la figure pour de bon. */
    await page.evaluate(() => { window.app.view.zoom = 1; });
    for (let i = 0; i < 12; i++) await dire('Zoome');
    r = await dire('Zoome');
    ck('le zoom est borné en haut', r.zoom <= 5.0001 && /davantage/.test(r.message),
        'zoom ' + r.zoom.toFixed(2) + ' · ' + r.message);
    for (let i = 0; i < 14; i++) await dire('Dézoome');
    r = await dire('Dézoome');
    ck('  et en bas', r.zoom >= 0.1999 && /davantage/.test(r.message),
        'zoom ' + r.zoom.toFixed(3) + ' · ' + r.message);

    /* ==============================================================
       2. L'ANCRE : CE QU'ON REGARDE NE GLISSE PAS
       Les deux boutons + et − de la barre font « view.zoom *= 1.1 » sans
       ancre : le point du monde qui reste fixe est celui de l'ORIGINE de la
       vue, c'est-à-dire un coin — donc tout ce qu'on regardait s'en va. Une
       commande dite à la voix doit garder sous les yeux ce qu'on montrait.
       ============================================================== */
    console.log('\n2. ce qu\'on regarde reste au milieu');
    const ancre = await page.evaluate(() => {
        const a = window.app;
        a.view.zoom = 1; a.view.x = 0; a.view.y = 0;
        const b = (a.canvas.parentElement || a.canvas).getBoundingClientRect();
        const cx = b.width / 2, cy = b.height / 2;
        const monde = { x: (cx - a.view.x) / a.view.zoom, y: (cy - a.view.y) / a.view.zoom };
        a.executerConsigneAvec('Zoome', false);
        a.executerConsigneAvec('Zoome', false);
        const apres = { x: monde.x * a.view.zoom + a.view.x, y: monde.y * a.view.zoom + a.view.y };
        /* le même point, mais zoomé comme le font les boutons de la barre */
        a.view.zoom = 1; a.view.x = 0; a.view.y = 0;
        a.view.zoom *= 1.1; a.view.zoom *= 1.1;
        const barre = { x: monde.x * a.view.zoom + a.view.x, y: monde.y * a.view.zoom + a.view.y };
        return { cx, cy, apres, barre };
    });
    ck('après deux zooms, le point du milieu est toujours au milieu',
        Math.abs(ancre.apres.x - ancre.cx) < 1 && Math.abs(ancre.apres.y - ancre.cy) < 1,
        '(' + Math.round(ancre.cx) + ',' + Math.round(ancre.cy) + ') → ('
        + Math.round(ancre.apres.x) + ',' + Math.round(ancre.apres.y) + ')');
    ck('  (et la sonde sait voir le contraire : sans ancre, il glisse)',
        Math.abs(ancre.barre.x - ancre.cx) > 20,
        'sans ancre : (' + Math.round(ancre.barre.x) + ',' + Math.round(ancre.barre.y) + ')');

    /* ==============================================================
       3. MONTRER TOUTE LA FIGURE
       ============================================================== */
    console.log('\n3. montrer toute la figure');
    const tout = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.consignesListe().length = 0;
        const A = new Point(120, 140, 'A'), B = new Point(1800, 1500, 'B');
        a.addEntity(A); a.addEntity(B);
        a.addEntity(new Segment(A, B, { color: '#000', width: 2 }));
        a.view.zoom = 3; a.view.x = 0; a.view.y = 0; a.render();
        const r = a.executerConsigneAvec('Montre tout', false) || {};
        const b = (a.canvas.parentElement || a.canvas).getBoundingClientRect();
        const ecran = a.entities.filter(e => e instanceof Point).map(e => ({
            x: e.x * a.view.zoom + a.view.x, y: e.y * a.view.zoom + a.view.y
        }));
        const mx = (ecran[0].x + ecran[1].x) / 2, my = (ecran[0].y + ecran[1].y) / 2;
        return { message: r.message || '', zoom: a.view.zoom,
            dedans: ecran.every(p => p.x > 0 && p.x < b.width && p.y > 0 && p.y < b.height),
            ecartX: Math.round(Math.abs(mx - b.width / 2)), ecartY: Math.round(Math.abs(my - b.height / 2)),
            points: ecran.map(p => Math.round(p.x) + ',' + Math.round(p.y)).join(' · '),
            l: Math.round(b.width), h: Math.round(b.height) };
    });
    ck('« Montre tout » fait tenir toute la figure à l\'écran',
        tout.dedans, tout.points + ' dans ' + tout.l + '×' + tout.h);
    /* ET IL DOIT LA CENTRER. « Tenir à l'écran » ne suffit pas : en oubliant
       le recentrage, la figure restait dans le cadre par chance et la sonde
       restait verte. On mesure donc l'écart au milieu. */
    /* AU PIXEL, ET PAS « À PEU PRÈS ». Le premier seuil valait 8 % de la
       largeur ; le sabotage qui supprimait le recentrage laissait un écart de
       6,9 % et passait dessous. Le calcul, lui, pose le milieu de la figure
       EXACTEMENT au milieu de l'écran : un seuil large ne mesure donc rien. */
    ck('  et il la CENTRE, il ne la laisse pas où elle était',
        tout.ecartX < 6 && tout.ecartY < 6,
        'écart au milieu : ' + tout.ecartX + ' px en x, ' + tout.ecartY + ' px en y');
    ck('  et le dit avec le zoom obtenu', /zoom/.test(tout.message), tout.message);
    const vide = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.consignesListe().length = 0; a.render();
        const r = a.executerConsigneAvec('Montre tout', false) || {};
        return { ok: !!r.ok, message: r.message || '' };
    });
    /* LA FEUILLE VIDE N'EST PAS UN REFUS. Les bornes de la scène existent
       même sans objet — ce sont celles de la page —, et la cadrer est utile.
       Ce qui ne l'est pas, c'est d'annoncer « toute la FIGURE est visible »
       quand il n'y en a aucune. Mesuré avant : c'est exactement ce qui était
       dit. */
    ck('sur une feuille vide, il cadre la FEUILLE et le dit ainsi',
        vide.ok && /feuille/.test(vide.message) && !/figure/.test(vide.message), vide.message);

    /* les autres formules */
    console.log('\n4. les autres formules');
    for (const [phrase, attendu] of [
        ['Recentre', /figure/], ['Vue d\'ensemble', /figure/], ['Cadre la figure', /figure/],
        ['Zoom arrière', /Zoom/], ['Réduis', /Zoom/], ['Grossis', /Zoom/],
        ['Éloigne', /Zoom/], ['Rapproche', /Zoom/], ['Zoom normal', /normale/]
    ]) {
        await page.evaluate(() => {
            const a = window.app;
            if (!a.entities.length) {
                const A = new Point(400, 400, 'A'), B = new Point(700, 520, 'B');
                a.addEntity(A); a.addEntity(B);
            }
            a.view.zoom = 1.6;
        });
        const x = await dire(phrase);
        ck('« ' + phrase + ' »', x.ok && x.vue && attendu.test(x.message), x.message);
    }

    /* ==============================================================
       5. LE PLEIN ÉCRAN, ET SON RATTRAPAGE
       ============================================================== */
    console.log('\n5. le plein écran, et ce qu\'on fait quand il est refusé');
    const refus = await page.evaluate(async () => {
        const a = window.app;
        const el = document.documentElement;
        const vrai = el.requestFullscreen;
        /* on simule le navigateur ordinaire : il refuse, faute de geste */
        el.requestFullscreen = () => Promise.reject(new Error('gesture required'));
        if (a.modeTableau) a.quitterTableau();
        const r = a.executerConsigneAvec('Montre en plein écran', false) || {};
        await new Promise((z) => setTimeout(z, 700));
        const out = { message: r.message || '', tableau: !!a.modeTableau, neufs: a.entities.length };
        el.requestFullscreen = vrai;
        return out;
    });
    ck('refusé, la vue tableau prend le relais', refus.tableau === true, 'tableau ' + refus.tableau);
    ck('  et la phrase ne pose toujours aucun objet', refus.neufs === 2, refus.neufs + ' objets');
    /* LE CAS QUI A MOTIVÉ LA VÉRIFICATION DIFFÉRÉE : une demande qui ne
       refuse pas et qui ne fait rien. Mesuré sur ce navigateur : la promesse
       se résout, et document.fullscreenElement reste vide. Une promesse tenue
       n'est pas une preuve. Sans cette mesure, le sabotage qui retire la
       vérification à 400 ms ne rougissait pas — la seule prise en défaut
       passait par le refus, que le « catch » attrape déjà. */
    const muet = await page.evaluate(async () => {
        const a = window.app;
        const el = document.documentElement;
        const vrai = el.requestFullscreen;
        el.requestFullscreen = () => Promise.resolve();   /* dit oui, ne fait rien */
        if (a.modeTableau) a.quitterTableau();
        a.executerConsigneAvec('Montre en plein écran', false);
        await new Promise((z) => setTimeout(z, 700));
        const out = { tableau: !!a.modeTableau };
        el.requestFullscreen = vrai;
        return out;
    });
    ck('une demande qui dit oui sans rien faire est rattrapée aussi',
        muet.tableau === true, 'tableau ' + muet.tableau);
    await page.evaluate(() => { if (window.app.modeTableau) window.app.quitterTableau(); });

    const sortie = await page.evaluate(() => {
        const a = window.app;
        if (!a.modeTableau) a.entrerTableau();
        const r = a.executerConsigneAvec('Sors du plein écran', false) || {};
        return { message: r.message || '', tableau: !!a.modeTableau };
    });
    ck('« Sors du plein écran » en sort', sortie.tableau === false, sortie.message);
    const tbl = await dire('Mode tableau');
    ck('« Mode tableau » y entre', tbl.tableau === true, tbl.message);
    const qt = await dire('Quitte le tableau');
    ck('  et « Quitte le tableau » en sort', qt.tableau === false, qt.message);

    /* ==============================================================
       6. LA VUE N'ENTRE PAS DANS L'ÉNONCÉ
       Une consigne rejouée ne doit pas rezoomer : « Zoome » n'est pas une
       étape de construction.
       ============================================================== */
    console.log('\n6. la vue n\'entre pas dans l\'énoncé');
    const liste = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.consignesListe().length = 0; a.view.zoom = 1;
        a.consigneDictee('trace le segment ab');
        a.consigneDictee('zoome');
        a.consigneDictee('montre tout');
        const l = a.consignesListe().filter((c) => (c.texte || '').trim());
        return { n: l.length, textes: l.map((c) => c.texte).join(' | '), zoom: a.view.zoom };
    });
    ck('seule la construction reste dans la liste',
        liste.n === 1 && /segment/.test(liste.textes), liste.n + ' : « ' + liste.textes + ' »');
    ck('  et la vue a tout de même bougé', Math.abs(liste.zoom - 1) > 0.01, 'zoom ' + liste.zoom.toFixed(2));

    /* ==============================================================
       7. CE QUI N'EST PAS UNE COMMANDE DE VUE
       ============================================================== */
    console.log('\n7. ce qui n\'est pas une commande de vue');
    const seg = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.consignesListe().length = 0;
        const r = a.executerConsigneAvec('Trace le segment [AB]', false) || {};
        return { ok: !!r.ok, vue: !!r.vue, n: a.entities.length };
    });
    ck('« Trace le segment [AB] » construit encore', seg.ok && !seg.vue && seg.n >= 3,
        seg.n + ' objets, vue=' + seg.vue);
    /* UN IMPÉRATIF NU N'EN EST UN QU'EN TÊTE DE PHRASE. C'est la suite
       complète qui a trouvé celui-ci, pas cette sonde : « le point le plus
       ÉLOIGNÉ de la droite (OQ) » partait dézoomer. Un seul mot suffisait à
       détourner la phrase — le défaut que ce dépôt poursuit depuis toujours,
       commis ici en ajoutant les commandes de vue. */
    const participe = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.consignesListe().length = 0; a.view.zoom = 1;
        const r = a.executerConsigneAvec('Place le point le plus éloigné de la droite (OQ)', false) || {};
        const z1 = a.view.zoom;
        a.entities = []; a.consignesListe().length = 0;
        const r2 = a.executerConsigneAvec('Trace le cadre du triangle ABC', false) || {};
        return { vue1: !!r.vue, zoom1: z1, vue2: !!r2.vue, zoom2: a.view.zoom };
    });
    ck('« le plus ÉLOIGNÉ de la droite » n\'est pas un dézoom',
        !participe.vue1 && Math.abs(participe.zoom1 - 1) < 0.001,
        'vue=' + participe.vue1 + ' zoom ' + participe.zoom1.toFixed(2));
    ck('« le CADRE du triangle » n\'est pas un cadrage',
        !participe.vue2 && Math.abs(participe.zoom2 - 1) < 0.001,
        'vue=' + participe.vue2 + ' zoom ' + participe.zoom2.toFixed(2));
    /* mais l'impératif, lui, commande toujours */
    const imperatifs = await page.evaluate(() =>
        ['Éloigne', 'Réduis', 'Cadre la figure', 'Recentre', 'Agrandis', 'Grossis', 'Rapproche']
            .map((t) => {
                const a = window.app;
                a.view.zoom = 1.6;
                const r = a.executerConsigneAvec(t, false) || {};
                return t + (r.vue ? ' ✓' : ' ✗');
            }));
    ck('  et les sept impératifs commandent encore, en tête de phrase',
        imperatifs.every((x) => / ✓$/.test(x)), imperatifs.join(' · '));

    const homo = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.consignesListe().length = 0;
        a.view.zoom = 1;
        const r = a.executerConsigneAvec('Agrandis le triangle ABC de rapport 2', false) || {};
        return { vue: !!r.vue, zoom: a.view.zoom };
    });
    ck('une phrase qui porte un RAPPORT n\'est pas un zoom',
        !homo.vue && Math.abs(homo.zoom - 1) < 0.001, 'vue=' + homo.vue + ' zoom ' + homo.zoom);

    await page.evaluate(() => {
        const a = window.app;
        if (a.modeTableau) a.quitterTableau();
        a.entities = []; a.consignesListe().length = 0;
        a.view.zoom = 1; a.view.x = 0; a.view.y = 0;
        a.render();
    });

    console.log('\n=== aucune erreur JS ===');
    ck('la page n\'a rien cassé', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));

    await nav.close();
    console.log(fail === 0 ? '\n=== tout passe ===' : `\n=== ${fail} ROUGE(S) ===`);
    process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('la sonde est tombée : ' + e.message); process.exit(1); });
