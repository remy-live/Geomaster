/* LE MODE TABLEAU — l'écran nu, et la figure qui ne se déplace plus.
 *
 * « En fait ta maquette c'est un mode spécial avec vraiment peu de choses sur
 *   du one shot » — « On dessine et on ne peut bouger les points. »
 *
 * CE QUE LA SONDE MESURE, et pourquoi chaque mesure est là :
 *
 * 1. LE TROISIÈME CRAN. Le mode n'ajoute aucun bouton : il est le cran suivant
 *    du bouton projecteur, dont l'appui long est déjà pris par le réglage du
 *    grossissement. On compte donc les crans à la souris, sur le vrai bouton.
 *
 * 2. L'ÉCRAN EST NU. On ne croit pas une classe CSS sur parole : on COMPTE les
 *    cibles réellement visibles à l'écran — tout ce qui se clique, boîte non
 *    nulle, dans le cadre du navigateur — avant et après.
 *
 * 3. LA FIGURE NE SAUTE PAS. L'en-tête et la colonne d'outils libèrent 50 px
 *    de haut et 90 de large : sans compensation, la figure glisse d'autant au
 *    moment même où la classe la regarde. On mesure la place d'un sommet À
 *    L'ÉCRAN, avant, pendant, après.
 *
 * 4. LE VERROU. Un vrai glissement de souris sur un sommet : il ne bouge plus
 *    au tableau, et il bouge encore hors du tableau. Les deux moitiés comptent
 *    — « 0 px de déplacement » est aussi ce que mesure une sonde qui n'a pas
 *    réussi à attraper le point.
 *
 * 5. ON CRÉE TOUJOURS. Le verrou ne tient que l'outil flèche. Un tracé à la
 *    souris doit créer son segment, et la règle doit se prendre et se déplacer
 *    comme hors du tableau : ce sont les outils de base, et ils ne changent pas.
 *
 * 6. LE BANDEAU DIT L'ÉTAPE OÙ L'ON EST. Pas un texte de son cru : celui qui
 *    est attaché à l'étape, le même que transporte le lien de la séance. Et il
 *    se lit du fond de la salle — on mesure la taille réelle de ses lettres.
 *
 * 7. ON REVIENT. Échap et le bouton « Quitter » rendent l'écran entier.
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
    await page.waitForTimeout(900);
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
    });

    /* L'état de l'écran, mesuré : ce qui s'affiche, et combien de choses
       s'offrent au doigt. */
    const ecran = () => page.evaluate(() => {
        const voir = (el) => {
            if (!el) return { la: false };
            const r = el.getBoundingClientRect(), s = getComputedStyle(el);
            return {
                la: s.display !== 'none' && s.visibility !== 'hidden'
                    && r.width > 0 && r.height > 0,
                w: Math.round(r.width), h: Math.round(r.height),
                taille: parseFloat(s.fontSize) || 0,
            };
        };
        const o = {};
        ['btn-projection', 'replayBar', 'rightPanel', 'zoomWidget',
         'gmTableauConsigne', 'gmTableauBarre', 'gmTbQuitter', 'gmTableauRang']
            .forEach(i => { o[i] = voir(document.getElementById(i)); });
        o.header = voir(document.querySelector('header'));
        o.toolbar = voir(document.querySelector('.toolbar'));
        /* LES CIBLES, COMPTÉES. Tout ce qui se clique, d'au moins 4 px de côté,
           visible et dans le cadre : c'est ce qu'un œil voit à l'écran, pas ce
           qu'une feuille de style prétend. */
        o.cibles = Array.from(document.querySelectorAll(
            'button, input, select, textarea, a[href], [onclick]')).filter(el => {
            const r = el.getBoundingClientRect();
            if (r.width < 4 || r.height < 4) return false;
            if (r.bottom < 0 || r.top > window.innerHeight) return false;
            if (r.right < 0 || r.left > window.innerWidth) return false;
            const s = getComputedStyle(el);
            return s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
        }).length;
        const a = window.app;
        o.tableau = !!a.modeTableau;
        o.facteur = Math.round((a.facteurProjection || 1) * 100) / 100;
        o.classeCran = !!document.getElementById('btn-projection')
            && document.getElementById('btn-projection').classList.contains('gm-cran-tableau');
        o.feuille = (() => {
            const b = a.canvas.parentElement.getBoundingClientRect();
            return { w: Math.round(b.width), h: Math.round(b.height),
                     x: Math.round(b.left), y: Math.round(b.top) };
        })();
        const A = a.entities.find(e => e instanceof Point && e.label === 'A');
        if (A) {
            const b = a.canvas.getBoundingClientRect(), v = a.view;
            o.A = { x: Math.round((b.left + v.x + A.x * v.zoom) * 10) / 10,
                    y: Math.round((b.top + v.y + A.y * v.zoom) * 10) / 10,
                    mx: Math.round(A.x * 10) / 10, my: Math.round(A.y * 10) / 10 };
        }
        o.bandeau = (document.getElementById('gmTableauConsigne') || {}).textContent || '';
        o.rang = (document.getElementById('gmTableauRang') || {}).textContent || '';
        return o;
    });

    const poserTriangle = () => page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = []; a.historyFuture = [];
        a.view = { x: 0, y: 0, zoom: 1 };
        a.stepInstructions = {};
        a._cslSujet = null;
        if (a.cslOublier) a.cslOublier();
        a.setTool('move');
        /* Trois sommets libres, posés en clair : la sonde doit pouvoir les
           attraper à la souris, donc ils sont dans la fenêtre. */
        const A = new Point(420, 300, 'A'), B = new Point(760, 300, 'B'),
              C = new Point(560, 560, 'C');
        a.entities.push(A, B, C);
        a.entities.push(new Segment(A, B), new Segment(B, C), new Segment(C, A));
        a.saveState();
        a.render();
        return a.entities.length;
    });

    const clicProjo = async () => {
        await page.click('#btn-projection');
        await page.waitForTimeout(250);
    };

    const tirer = async (x, y, dx, dy) => {
        await page.mouse.move(x, y);
        await page.mouse.down();
        for (let k = 1; k <= 12; k++) {
            await page.mouse.move(x + dx * k / 12, y + dy * k / 12);
            await page.waitForTimeout(12);
        }
        await page.mouse.up();
        await page.waitForTimeout(150);
    };

    console.log('\n=== 1. trois crans sur le bouton projecteur ===');
    await poserTriangle();
    const e0 = await ecran();
    ck('au repos : ni projection ni tableau', e0.facteur === 1 && !e0.tableau,
       `facteur ${e0.facteur}, tableau ${e0.tableau}, ${e0.cibles} cibles à l'écran`);
    await clicProjo();
    const e1 = await ecran();
    ck('premier appui : projection seule, écran inchangé',
       e1.facteur > 1 && !e1.tableau && e1.header.la && e1.toolbar.la,
       `facteur ${e1.facteur}, tableau ${e1.tableau}, ${e1.cibles} cibles`);
    await clicProjo();
    const e2 = await ecran();
    ck('deuxième appui : mode tableau', e2.tableau === true,
       `facteur ${e2.facteur}, classe du bouton « cran tableau » : ${e2.classeCran}`);

    console.log('\n=== 2. l\'écran est nu ===');
    ck('en-tête, colonne d\'outils, panneau et barre de lecture partis',
       !e2.header.la && !e2.toolbar.la && !e2.rightPanel.la && !e2.replayBar.la,
       `en-tête ${e2.header.la}, outils ${e2.toolbar.la}, panneau ${e2.rightPanel.la}, lecture ${e2.replayBar.la}`);
    ck('il reste moins de dix cibles à l\'écran', e2.cibles < 10,
       `${e0.cibles} cibles en mode ordinaire, ${e2.cibles} au tableau`);
    ck('la feuille a repris la place de l\'en-tête et des outils',
       e2.feuille.w > e0.feuille.w + 80 && e2.feuille.h > e0.feuille.h + 40,
       `${e0.feuille.w}×${e0.feuille.h} puis ${e2.feuille.w}×${e2.feuille.h}`);
    ck('la barre du tableau est là, et ses touches font 56 px ou plus',
       e2.gmTableauBarre.la && e2.gmTbQuitter.la && e2.gmTbQuitter.h >= 56,
       `barre ${e2.gmTableauBarre.w}×${e2.gmTableauBarre.h}, « Quitter » ${e2.gmTbQuitter.w}×${e2.gmTbQuitter.h}`);

    console.log('\n=== 3. la figure ne saute pas en entrant ===');
    const saut = Math.round(Math.hypot(e2.A.x - e1.A.x, e2.A.y - e1.A.y) * 10) / 10;
    ck('A reste à sa place à l\'écran', saut <= 1.5,
       `A en (${e1.A.x} ; ${e1.A.y}) puis (${e2.A.x} ; ${e2.A.y}) — ${saut} px`);

    console.log('\n=== 4. le verrou : on ne déplace plus les points ===');
    await page.waitForTimeout(100);
    await tirer(e2.A.x, e2.A.y, 130, -60);
    const e3 = await ecran();
    const bouge = Math.round(Math.hypot(e3.A.mx - e2.A.mx, e3.A.my - e2.A.my) * 10) / 10;
    ck('tiré de 143 px à la souris, A n\'a pas bougé', bouge === 0,
       `déplacement du point sur la feuille : ${bouge} px`);

    console.log('\n=== 5. mais on construit, et les instruments se manient ===');
    const trace = await page.evaluate(() => {
        const a = window.app;
        a.setTool('line');
        return a.entities.length;
    });
    await tirer(400, 700, 260, 0);
    const apresTrace = await page.evaluate(() => {
        const a = window.app;
        const n = a.entities.length;
        a.setTool('move');
        return n;
    });
    ck('un tracé à la souris crée encore son trait', apresTrace > trace,
       `${trace} objets avant, ${apresTrace} après`);

    const regle = await page.evaluate(() => {
        const a = window.app;
        a.activeWidgets.ruler = true;
        a.rulerWidget = new RulerWidget(500, 760);
        a.rulerWidget.angle = 0;
        a.render();
        /* On cherche un point du monde que la règle reconnaît comme sa zone
           « déplacer » : on ne devine pas sa géométrie, on la lui demande. */
        const w = a.rulerWidget;
        for (let dx = -200; dx <= 200; dx += 10) {
            for (let dy = -40; dy <= 40; dy += 5) {
                if (w.getHitZone(w.x + dx, w.y + dy) === 'move') {
                    const b = a.canvas.getBoundingClientRect(), v = a.view;
                    return { ok: true, ou: { x: b.left + v.x + (w.x + dx) * v.zoom,
                                             y: b.top + v.y + (w.y + dy) * v.zoom },
                             x: w.x, y: w.y };
                }
            }
        }
        return { ok: false };
    });
    if (!regle.ok) ck('la règle offre une prise', false, 'aucune zone « move » trouvée');
    else {
        await tirer(regle.ou.x, regle.ou.y, 120, -40);
        const ap = await page.evaluate(() => ({ x: window.app.rulerWidget.x, y: window.app.rulerWidget.y }));
        const d = Math.round(Math.hypot(ap.x - regle.x, ap.y - regle.y));
        ck('la règle se prend et se déplace comme toujours', d > 80,
           `déplacée de ${d} px (geste de 126 px)`);
    }

    console.log('\n=== 6. le bandeau dit l\'étape où l\'on est ===');
    const etapes = await page.evaluate(() => {
        const a = window.app;
        const n = a.entities.length;
        /* Deux consignes attachées à deux étapes : exactement ce qu'écrit le
           studio, et ce que transporte le lien de la séance. */
        a.stepInstructions = { 1: 'On place les trois sommets.',
                               4: 'On referme le triangle.' };
        a.replayIndex = n;
        /* La sonde doit ÉCHOUER, pas tomber : sur une version où le mode
           n'existe pas, ni la méthode ni le bandeau ne sont là. */
        if (a.majTableau) a.majTableau(true);
        const el = document.getElementById('gmTableauConsigne');
        const er = document.getElementById('gmTableauRang');
        return { n, bandeau: el ? el.textContent : '(pas de bandeau)',
                 rang: er ? er.textContent : '',
                 taille: el ? parseFloat(getComputedStyle(el).fontSize) : 0 };
    });
    ck('la dernière consigne posée est au tableau',
       etapes.bandeau === 'On referme le triangle.',
       `« ${etapes.bandeau} » · rang ${etapes.rang || '(vide)'}`);
    ck('elle se lit du fond de la salle', etapes.taille >= 30,
       `${etapes.taille} px de hauteur de lettre`);
    const recul = await page.evaluate(() => {
        const a = window.app;
        const lire = () => {
            const el = document.getElementById('gmTableauConsigne');
            const er = document.getElementById('gmTableauRang');
            return { b: el ? el.textContent : '(pas de bandeau)',
                     r: er ? er.textContent : '', i: a.replayIndex };
        };
        a.allerEtape(-1);
        const un = lire();
        a.allerEtape(-1);
        a.allerEtape(-1);
        a.allerEtape(-1);
        return { un, deux: lire() };
    });
    ck('en revenant d\'une étape, le bandeau change de texte',
       recul.un.b !== recul.deux.b || recul.deux.b === 'On place les trois sommets.',
       `étape ${recul.un.i} : « ${recul.un.b} » (${recul.un.r}) → étape ${recul.deux.i} : « ${recul.deux.b} » (${recul.deux.r})`);

    console.log('\n=== 7. on revient, et l\'écran est rendu ===');
    const quitteur = await page.$('#gmTbQuitter');
    if (quitteur) await quitteur.click();
    else ck('le bouton « Quitter » existe', false, 'absent de la page');
    await page.waitForTimeout(250);
    const e4 = await ecran();
    ck('« Quitter » rend l\'en-tête, les outils, le panneau et la barre',
       !e4.tableau && e4.header.la && e4.toolbar.la && e4.replayBar.la,
       `${e4.cibles} cibles de retour (${e0.cibles} au départ)`);
    ck('et la projection est éteinte avec lui', e4.facteur === 1 && !e4.classeCran,
       `facteur ${e4.facteur}`);
    const saut2 = Math.round(Math.hypot(e4.A.x - e2.A.x, e4.A.y - e2.A.y) * 10) / 10;
    ck('A est revenu à sa place à l\'écran', saut2 <= 1.5,
       `(${e2.A.x} ; ${e2.A.y}) puis (${e4.A.x} ; ${e4.A.y}) — ${saut2} px`);

    console.log('\n=== 8. et hors du tableau, on déplace de nouveau ===');
    const av5 = await ecran();
    await tirer(av5.A.x, av5.A.y, 130, -60);
    const ap5 = await ecran();
    const bouge2 = Math.round(Math.hypot(ap5.A.mx - av5.A.mx, ap5.A.my - av5.A.my));
    ck('le même geste déplace A de nouveau', bouge2 > 100,
       `${bouge2} px — le verrou ne tenait que le tableau`);

    console.log('\n=== 9. Échap est la sortie de secours ===');
    await clicProjo(); await clicProjo();
    const e6 = await ecran();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    const e7 = await ecran();
    ck('Échap sort du tableau', e6.tableau === true && e7.tableau === false,
       `tableau ${e6.tableau} puis ${e7.tableau}`);

    ck('aucune erreur de page', erreurs.length === 0, erreurs.join(' | ') || 'rien');

    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
