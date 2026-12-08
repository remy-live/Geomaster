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
 * 6. PLUS DE BANDEAU. Il a eu trois vies — fixe, puis éditable, puis
 *    optionnel — et aucune ne valait le haut de l'écran : « enlève le titre en
 *    haut ». On ne mesure pas l'absence d'une boîte : on COMPTE ce qui occupe
 *    encore le premier tiers de l'écran, consignes attachées ou non. Le rang
 *    « 3/7 » reste, lui, dans la barre du bas.
 *
 * 6 bis. LE TRAIT : plein ou pointillé, et son épaisseur, sous une seule
 *    touche. L'épaisseur se mesure sur le TRAIT POSÉ, pas sur le réglage, et
 *    le crayon en main ne doit pas s'éteindre quand on épaissit son trait.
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
        const visibles = Array.from(document.querySelectorAll(
            'button, input, select, textarea, a[href], [onclick]')).filter(el => {
            const r = el.getBoundingClientRect();
            if (r.width < 4 || r.height < 4) return false;
            if (r.bottom < 0 || r.top > window.innerHeight) return false;
            if (r.right < 0 || r.left > window.innerWidth) return false;
            const s = getComputedStyle(el);
            return s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
        });
        o.cibles = visibles.length;
        /* DEUX PROMESSES, DEUX MESURES. Les touches se visent par leur hauteur ;
           un curseur se vise par sa POIGNÉE et sa longueur — les confondre
           ferait dire « la plus petite cible fait 10 px » d'une barre de 1100
           px de long. */
        const bts = visibles.filter(el => el.tagName === 'BUTTON');
        const curs = visibles.filter(el => el.type === 'range');
        o.pluspetite = bts.length
            ? Math.round(Math.min(...bts.map(el => el.getBoundingClientRect().height))) : 0;
        o.curseurs = curs.length;
        o.curseurMin = curs.length
            ? Math.round(Math.min(...curs.map(el => el.getBoundingClientRect().height))) : 0;
        o.curseurLong = curs.length
            ? Math.round(Math.min(...curs.map(el => el.getBoundingClientRect().width))) : 0;
        const a = window.app;
        o.tableau = !!a.modeTableau;
        o.facteur = Math.round((a.facteurProjection || 1) * 100) / 100;
        o.boutonTableau = !!document.getElementById('btn-tableau')
            && document.getElementById('btn-tableau').classList.contains('active');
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
        const st = a.globalStyle || {};
        o.couleur = st.color;
        o.largeur = st.width;
        o.outil = a.currentTool;
        o.trousse = document.querySelectorAll('#gmTbCrayons button, #gmTbInstruments button').length;
        /* Les îlots posés en bas de l'écran : il ne doit y en avoir qu'un. */
        o.ilots = Array.from(document.querySelectorAll('body > div')).filter(el => {
            const st = getComputedStyle(el);
            if (st.position !== 'fixed' || st.display === 'none') return false;
            const r = el.getBoundingClientRect();
            /* Le message du logiciel est lui aussi une boîte fixe posée en
               bas : ce n'est pas une barre, il ne porte aucune touche. */
            return r.height > 40 && r.width > 200 && r.bottom > window.innerHeight - 140
                && el.querySelector('button');
        }).length;
        o.allumes = Array.from(document.querySelectorAll('#gmTableauBarre button.actif')).map(b => b.id);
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

    /* Sur une version où ces touches n'existent pas, un clic Playwright ATTEND
       sa cible et finit par lever une exception : la sonde doit ÉCHOUER, pas
       tomber. On vise donc toujours à travers ce garde-fou. */
    /* UNE SONDE ÉCHOUE, ELLE NE RESTE PAS PENDUE. Les crayons sont passés
       dans un tiroir : viser l'un d'eux tiroir fermé faisait attendre
       Playwright trente secondes, puis tuait la sonde au milieu d'une
       section — et les deux suivantes ne tournaient plus du tout. On attend
       quatre secondes, puis on rend « non cliqué » : l'assertion qui suit
       vire au rouge, ce qui est exactement ce qu'on voulait savoir. */
    const clicTb = async (sel) => {
        const el = await page.$(sel);
        if (!el) return false;
        try { await el.click({ timeout: 4000 }); }
        catch (e) { return false; }
        await page.waitForTimeout(150);
        return true;
    };
    /* L'APPUI LONG, UN VRAI : on enfonce, on attend, on relâche. */
    const appuiLong = async (sel) => {
        const b = await page.$(sel);
        if (!b) return false;
        const r = await b.boundingBox();
        if (!r) return false;
        await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
        await page.mouse.down();
        await page.waitForTimeout(700);
        await page.mouse.up();
        await page.waitForTimeout(200);
        return true;
    };
    /* LES CRAYONS ONT CHANGÉ DE MAISON. « Pour les couleurs, il faut cliquer,
       elle s'affiche au-dessus et on choisit. » Ils ne sont plus cinq touches
       de la barre mais cinq choix dans un tiroir ; la sonde mesure les MÊMES
       choses — le trait posé, l'échantillon, le crayon allumé — par le chemin
       qu'on emprunte maintenant. Choisir referme le tiroir ; l'appui long le
       laisse ouvert, et on le referme nous-même pour ne rien laisser traîner
       devant la section suivante. */
    const prendreCrayonTb = async (i) => {
        await clicTb('#gmTbCrayon');
        const ok = await clicTb('#gmTbCrayon-' + i);
        await page.waitForTimeout(150);
        return ok;
    };
    const longCrayonTb = async (i) => {
        await clicTb('#gmTbCrayon');
        const ok = await appuiLong('#gmTbCrayon-' + i);
        await clicTb('#gmTbCrayon');
        return ok;
    };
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

    console.log('\n=== 1. une porte à elle ===');
    await poserTriangle();
    /* Compté AVANT d'entrer : la trousse ne se remplit qu'à la première
       entrée dans le mode, et tant qu'on n'y va pas elle ne coûte rien à la
       page — pas une cible, pas une ligne dans la recherche de commandes. */
    const trousseAvant = await page.evaluate(() =>
        document.querySelectorAll('#gmTbCrayons button, #gmTbInstruments button').length);
    const e0 = await ecran();
    ck('au repos : ni projection ni tableau', e0.facteur === 1 && !e0.tableau,
       `facteur ${e0.facteur}, tableau ${e0.tableau}, ${e0.cibles} cibles à l'écran`);
    await clicProjo();
    const eProj = await ecran();
    ck('le projecteur allume la projection, et rien d\'autre',
       eProj.facteur > 1 && !eProj.tableau && eProj.header.la && eProj.toolbar.la,
       `facteur ${eProj.facteur}, tableau ${eProj.tableau}, ${eProj.cibles} cibles`);
    /* DEUX CRANS, PAS TROIS. Le mode tableau a été le troisième cran du
       projecteur le temps d'une version : éteindre la projection obligeait
       alors à traverser le tableau, pour un réglage qu'on allume et qu'on
       éteint vingt fois dans une heure. */
    await clicProjo();
    const e1 = await ecran();
    ck('et un second appui l\'éteint — deux crans, pas trois',
       e1.facteur === 1 && !e1.tableau,
       `facteur ${e1.facteur}, tableau ${e1.tableau}`);
    const porte = await clicTb('#btn-tableau');
    if (!porte) ck('l\'icône du mode tableau existe', false, '#btn-tableau absent de la page');
    await page.waitForTimeout(200);
    const e2 = await ecran();
    ck('l\'icône du tableau ouvre le mode', e2.tableau === true,
       `tableau ${e2.tableau}, bouton allumé : ${e2.boutonTableau}`);
    /* « Le mode projecteur ne doit pas forcément être activé » : deux
       réglages indépendants, deux boutons voisins. Le mode a allumé la
       projection le temps d'une version ; il n'y touche plus. */
    ck('et il ne touche pas à la projection', e2.facteur === e1.facteur,
       `facteur ${e1.facteur} avant, ${e2.facteur} au tableau`);

    console.log('\n=== 2. l\'écran est nu ===');
    ck('en-tête, colonne d\'outils, panneau et barre de lecture partis',
       !e2.header.la && !e2.toolbar.la && !e2.rightPanel.la && !e2.replayBar.la,
       `en-tête ${e2.header.la}, outils ${e2.toolbar.la}, panneau ${e2.rightPanel.la}, lecture ${e2.replayBar.la}`);
    /* LE NOMBRE A CHANGÉ QUAND LA TROUSSE EST ARRIVÉE, et c'est normal : le
       mode ne promet pas quatre cibles, il promet PEU de cibles et des cibles
       GROSSES. On exige donc les deux ensemble — moins de vingt, et pas une
       en dessous de 56 px de haut. */
    /* 44 px, ET PLUS DE PALIERS. La touche est descendue de 54 à 44 après les
       maquettes : « je veux bien garder le 44 px ». 44 px est la limite basse
       d'une cible tactile, et c'est le PLANCHER de la sonde — pas une valeur
       approchée. En dessous, on ne vise plus au doigt à bout de bras. */
    ck('il reste moins de vingt-cinq cibles, et les touches font 44 px au moins',
       e2.cibles < 25 && e2.pluspetite >= 44,
       `${e0.cibles} cibles en mode ordinaire, ${e2.cibles} au tableau — la plus petite touche fait ${e2.pluspetite} px`);
    ck('la feuille a repris la place de l\'en-tête et des outils',
       e2.feuille.w > e0.feuille.w + 80 && e2.feuille.h > e0.feuille.h + 40,
       `${e0.feuille.w}×${e0.feuille.h} puis ${e2.feuille.w}×${e2.feuille.h}`);
    /* UNE SEULE BARRE : « ne fais qu'une barre en bas, pas deux barres ».
       On vérifie donc qu'il n'y a qu'un îlot, et qu'il tient sur UNE rangée
       sur un écran de classe — une barre repliée en trois, c'est trois
       barres. */
    /* UNE SEULE BARRE : « ne fais qu'une barre en bas, pas deux barres ». Elle
       porte deux rangées — le rejeu au-dessus, les outils en dessous — mais
       c'est un seul bandeau, et il ne doit pas manger le quart de l'écran. */
    ck('il n\'y a qu\'une barre, et elle ne mange pas l\'écran',
       e2.ilots === 1 && e2.gmTableauBarre.h <= 170,
       `${e2.ilots} îlot(s), ${e2.gmTableauBarre.w}×${e2.gmTableauBarre.h} px`);
    ck('la barre du tableau est là, et ses touches font 44 px ou plus',
       e2.gmTableauBarre.la && e2.gmTbQuitter.la && e2.gmTbQuitter.h >= 44,
       `barre ${e2.gmTableauBarre.w}×${e2.gmTableauBarre.h}, « Quitter » ${e2.gmTbQuitter.w}×${e2.gmTbQuitter.h}`);

    console.log('\n=== 3. la figure ne saute pas en entrant ===');
    const saut = Math.round(Math.hypot(e2.A.x - e1.A.x, e2.A.y - e1.A.y) * 10) / 10;
    ck('A reste à sa place à l\'écran', saut <= 1.5,
       `A en (${e1.A.x} ; ${e1.A.y}) puis (${e2.A.x} ; ${e2.A.y}) — ${saut} px`);
    /* ENTRER NE DOIT RIEN RÉGLER À LA PLACE DU PROFESSEUR. Le mode ouvre une
       trousse, il ne prend pas un crayon : la couleur en cours est celle
       d'avant, et aucun crayon ne s'allume tant qu'elle ne correspond à
       aucun d'eux. */
    ck('la couleur en cours n\'a pas changé en entrant',
       e2.couleur === e1.couleur && e2.largeur === e1.largeur,
       `${e1.couleur} à ${e1.largeur} px, puis ${e2.couleur} à ${e2.largeur} px`);

    /* ON ENTRE AVEC UN CRAYON EN MAIN. « J'ai l'impression que ça ne marche
       pas, le fait de poser un point quand rien n'est dessiné » : sur une
       feuille vide, un appui ne posait RIEN, parce que l'outil en main était la
       flèche — et la flèche est justement verrouillée ici. */
    ck('le mode donne un outil de tracé, pas la flèche', e2.outil !== 'move',
       `outil en main : ${e2.outil}`);
    const garde = await page.evaluate(() => {
        const a = window.app;
        a._gardeFigure = a.entities.slice();
        a.entities = []; a.render();
        return a.entities.length;
    });
    /* À LA VRAIE SOURIS : un appui lancé à la main, sans le mouvement qui le
       précède, posait DEUX points — la sonde aurait signalé un défaut qui
       n'appartient qu'à sa façon de frapper. */
    await page.mouse.click(300, 250);
    await page.waitForTimeout(250);
    const surVide = await page.evaluate(() => {
        const a = window.app;
        const r = { vide: 0,
                    pts: a.entities.filter(e => e instanceof Point).length,
                    vus: a.entities.filter(e => e instanceof Point && e.visible !== false).length };
        a.entities = a._gardeFigure || [];
        a._gardeFigure = null;
        a.render();
        return r;
    });
    ck('et sur une feuille VIDE, un appui pose son point',
       garde === 0 && surVide.pts === 1 && surVide.vus === 1, JSON.stringify(surVide));

    /* « Quand je clique dans le mode spécial pour faire apparaître un point, ne
       fais pas apparaître la règle. » Une règle était dessinée en aide sous le
       curseur pendant le geste de création — mesuré : douze graduations le
       doigt posé, zéro au relâché. Dans l'éditeur elle montre qu'on trace « à
       la règle » ; au tableau, les instruments sont de VRAIS objets qu'on sort
       de la barre. On compte donc les graduations que le dessin porte PENDANT
       l'appui, au tableau et hors du tableau : la même mesure des deux côtés,
       pour prouver qu'on n'a pas retiré l'aide partout. */
    const graduationsPendantAppui = () => page.evaluate(() => {
        const a = window.app, ctx = a.ctx;
        const b = a.canvas.getBoundingClientRect();
        const x = b.left + 250, y = b.top + 180;
        const ev = (t, bt, cible) => (cible || a.canvas).dispatchEvent(new PointerEvent(t, {
            bubbles: true, cancelable: true, clientX: x, clientY: y,
            pointerId: 9, pointerType: 'mouse', button: 0, buttons: bt }));
        ev('pointerdown', 1);
        ev('pointermove', 1);
        let vus = [];
        const vrai = ctx.fillText.bind(ctx);
        ctx.fillText = (t, ...z) => { vus.push(String(t)); return vrai(t, ...z); };
        a.render();
        ctx.fillText = vrai;
        ev('pointerup', 0, window);
        return vus.filter(t => /^\d+$/.test(t)).length;
    });
    const gradTableau = await graduationsPendantAppui();
    ck('au tableau, poser un point ne fait paraître aucune règle',
       gradTableau === 0, `${gradTableau} graduation(s) dessinée(s) pendant l'appui`);

    console.log('\n=== 4. le verrou : on ne déplace plus les points ===');
    /* Le verrou ne tient que la FLÈCHE, et le mode ne la donne plus : on la
       reprend ici, sinon le geste tracerait un segment et le point ne
       bougerait pas pour une tout autre raison. */
    await page.evaluate(() => window.app.setTool('move'));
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
        /* Plus haut que la barre : un instrument posé sous elle ne se prend
           pas, et la sonde mesurerait alors le couvercle, pas la règle. */
        a.rulerWidget = new RulerWidget(500, 600);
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

    console.log('\n=== 6. plus de bandeau : rien au-dessus de la figure ===');
    /* « Enlève le titre en haut. » Le bandeau a eu trois vies — fixe, puis
       éditable, puis optionnel — et aucune ne valait le haut de l'écran : au
       tableau, ce qui est écrit est écrit au tableau, de la main du
       professeur, pas dans une boîte de texte. On mesure qu'il n'y a plus
       rien là-haut, consignes attachées ou non. */
    const etapes = await page.evaluate(() => {
        const a = window.app;
        const n = a.entities.length;
        /* Deux consignes attachées : si un bandeau existait encore, c'est
           maintenant qu'il s'afficherait. */
        a.stepInstructions = { 1: 'On place les trois sommets.',
                               4: 'On referme le triangle.' };
        a.replayIndex = n;
        /* La sonde doit ÉCHOUER, pas tomber : sur une version où le mode
           n'existe pas, la méthode n'est pas là. */
        if (a.majTableau) a.majTableau(true);
        /* Ce qui occupe le haut de l'écran : toute boîte fixe, visible, large
           et posée dans le premier tiers, qui porte du texte. */
        const haut = Array.from(document.querySelectorAll('body *')).filter((el) => {
            const st = getComputedStyle(el);
            if (st.position !== 'fixed' || st.display === 'none'
                || st.visibility === 'hidden' || parseFloat(st.opacity) < 0.05) return false;
            const r = el.getBoundingClientRect();
            return r.width > 200 && r.height > 20 && r.top < window.innerHeight / 3
                && String(el.textContent || '').trim().length > 0;
        }).map((el) => el.id || el.className || el.tagName);
        return { n, bandeau: !!document.getElementById('gmTableauConsigne'), haut,
                 rang: (document.getElementById('gmTableauRang') || {}).textContent || '' };
    });
    ck('le bandeau du haut n\'existe plus', etapes.bandeau === false,
       `#gmTableauConsigne présent : ${etapes.bandeau}`);
    ck('et rien d\'autre ne s\'installe en haut de l\'écran', etapes.haut.length === 0,
       etapes.haut.join(' · ') || 'rien');
    /* LE RANG RESTE, LUI : c'est le « 3/7 » de la barre, et il dit où l'on en
       est sans rien écrire au-dessus de la figure. */
    const recul = await page.evaluate(() => {
        const a = window.app;
        const lire = () => ({ r: (document.getElementById('gmTableauRang') || {}).textContent || '',
                              i: a.replayIndex });
        a.allerEtape(-1);
        const un = lire();
        a.allerEtape(-1);
        a.allerEtape(-1);
        a.allerEtape(-1);
        return { un, deux: lire() };
    });
    ck('le rang de la barre change quand on recule d\'une étape',
       recul.un.r !== '' && recul.un.r !== recul.deux.r,
       `étape ${recul.un.i} : « ${recul.un.r} » → étape ${recul.deux.i} : « ${recul.deux.r} »`);

    console.log('\n=== 7. la trousse : instruments, crayons, pointill\u00e9s, trac\u00e9 libre, gomme, lien ===');
    ck('elle n\'existe pas tant qu\'on n\'est pas allé au tableau', trousseAvant === 0,
       `${trousseAvant} touche(s) avant la première entrée, ${e2.trousse} après`);
    /* DIX, ET NON QUATORZE. Les cinq crayons sont devenus UNE touche — celle
       du crayon qu'on tient — et les quatre autres sont rendues à la barre.
       Mesuré : les crayons occupaient 594 px des 1372 px de la barre. */
    ck('et elle en porte onze', e2.trousse === 11,
       `${e2.trousse} touches : quatre instruments, le crayon en main, le réglage du `
       + `trait, le tracé libre, la gomme, l'aimant, le fond et les noms des points`);

    const styleCourant = () => page.evaluate(() => {
        const a = window.app, st = a.globalStyle || {};
        return {
            couleur: String(st.color || '').toLowerCase(),
            largeur: st.width,
            pointille: (st.dash || []).length,
            outil: a.currentTool,
            /* Les crayons et la gomme : ce dont parlent ces contrôles. La
               touche des noms s'allume aussi, mais elle dit autre chose — les
               mêler ferait rougir « le rouge est seul allumé » pour une raison
               qui n'a rien à voir avec les crayons. */
            allumes: Array.from(document.querySelectorAll(
                '#gmTableauBarre button.actif, #gmCrayonsModale button.actif'))
                .map(b => b.id).filter(id => /^gmTbCrayon-|^gmTbGomme$/.test(id)),
        };
    });
    /* Ce que le crayon trace VRAIMENT : on relit le dernier segment posé sur la
       feuille, pas le réglage qu'on vient d'écrire. */
    const dernierTrait = () => page.evaluate(() => {
        const a = window.app;
        const seg = a.entities.filter(e => e instanceof Segment).pop();
        if (!seg) return null;
        return { couleur: String(seg.color || '').toLowerCase(),
                 largeur: seg.lineWidth, pointille: (seg.dash || []).length };
    });

    await page.evaluate(() => window.app.setTool('segment'));
    await prendreCrayonTb(3);
    const rouge = await styleCourant();
    ck('le feutre rouge se prend, et lui seul s\'allume',
       rouge.couleur === '#c0392b' && rouge.largeur === 3
       && rouge.allumes.length === 1 && rouge.allumes[0] === 'gmTbCrayon-3',
       `${rouge.couleur} à ${rouge.largeur} px, allumés : ${JSON.stringify(rouge.allumes)}`);
    await tirer(360, 260, 220, 60);
    const traitRouge = await dernierTrait();
    ck('et le trait posé est rouge, à la bonne épaisseur',
       !!traitRouge && traitRouge.couleur === '#c0392b' && traitRouge.largeur === 3
       && traitRouge.pointille === 0, JSON.stringify(traitRouge));

    await longCrayonTb(3);
    const pointille = await styleCourant();
    await clicTb('#gmTbCrayon');
    const echantillon = await page.evaluate(() => {
        const l = document.querySelector('#gmTbCrayon-3 .gm-crayon-trait line');
        return l ? (l.getAttribute('stroke-dasharray') || '') : '(absent)';
    });
    /* ET LA TOUCHE DE LA BARRE LE DIT AUSSI : c'est le crayon qu'on tient
       qu'elle montre, pointillé compris — sans quoi il faudrait ouvrir le
       tiroir pour savoir avec quoi l'on écrit. */
    const echantillonBarre = await page.evaluate(() => {
        const l = document.querySelector('#gmTbCrayon .gm-crayon-trait line');
        return l ? (l.getAttribute('stroke-dasharray') || '') : '(absent)';
    });
    await clicTb('#gmTbCrayon');
    ck('l\'appui long met CE crayon en pointillés, échantillon compris',
       pointille.pointille === 2 && /\d/.test(echantillon),
       `trait du logiciel : ${pointille.pointille} valeurs · échantillon du tiroir : « ${echantillon} »`);
    ck('et la touche de la barre montre le même trait', /\d/.test(echantillonBarre),
       `échantillon de la barre : « ${echantillonBarre} »`);
    await tirer(360, 360, 220, 60);
    const traitPointille = await dernierTrait();
    ck('et le trait posé est pointillé', !!traitPointille && traitPointille.pointille === 2,
       JSON.stringify(traitPointille));
    await longCrayonTb(3);
    const replein = await styleCourant();
    ck('un second appui long le rend plein', replein.pointille === 0,
       `${replein.pointille} valeur(s) de pointillé`);

    /* LE CRAYON ALLUMÉ SUIT LE STYLE, PAS LE CLIC. La couleur peut venir
       d'ailleurs — d'un lien rouvert, d'un Ctrl+Z : on la pose ici comme le
       ferait la palette, sans toucher à la trousse. */
    await page.evaluate(() => window.app.setGlobalColor('#27ae60'));
    await page.evaluate(() => window.app.render());
    await page.waitForTimeout(150);
    const vert = await styleCourant();
    ck('un style posé ailleurs allume le crayon correspondant',
       vert.allumes.length === 1 && vert.allumes[0] === 'gmTbCrayon-4',
       `allumés : ${JSON.stringify(vert.allumes)}`);

    /* « Il faudrait avoir les pointillés et l'outil pour tracer librement. »
       L'appui long sur un crayon fait déjà le pointillé ; un geste caché
       n'existe pas, et la bascule est maintenant sous les yeux. La touche ne
       bascule plus rien toute seule : elle OUVRE les réglages du trait, qui
       sont mesurés en entier plus bas. */
    await prendreCrayonTb(3);
    await clicTb('#gmTbPointilles');
    const ptModale = await page.evaluate(() => {
        const m = document.getElementById('gmTraitModale');
        return !!(m && m.classList.contains('ouverte'));
    });
    ck('la touche du trait ouvre ses réglages', ptModale === true,
       `réglages ouverts : ${ptModale}`);
    await page.evaluate(() => { if (window.app.fermerModaleTrait) window.app.fermerModaleTrait(); });
    await page.waitForTimeout(120);

    await clicTb('#gmTbStylo');
    const stylo = await page.evaluate(() => ({
        outil: window.app.currentTool,
        allume: !!document.querySelector('#gmTbStylo.actif') }));
    ck('la touche du tracé libre prend le stylo',
       stylo.outil === 'stylo' && stylo.allume === true, JSON.stringify(stylo));
    await clicTb('#gmTbStylo');
    const apresStylo = await page.evaluate(() => window.app.currentTool);
    ck('et un second appui le repose', apresStylo !== 'stylo', String(apresStylo));

    /* « Il faudrait juste un bouton pour partager en lien. » Celui du tableau
       donne le lien ÉLÈVE : devant la classe, ce qu'on donne est une figure à
       regarder. */
    const lien = await page.evaluate(() => window.app.partagerLienTableau());
    ck('le bouton du lien donne le lien élève, avec la figure dedans',
       typeof lien === 'string' && lien.includes('mode=lecture') && lien.includes('fig='),
       lien ? (lien.slice(0, 64) + '… (' + lien.length + ' car.)') : String(lien));

    console.log('\n=== 8. la gomme, et ce qu\'elle ne doit pas faire ===');
    const avantGomme = await page.evaluate(() => window.app.entities.length);
    await clicTb('#gmTbGomme');
    const gommeArmee = await styleCourant();
    ck('la gomme s\'arme, et aucun crayon ne reste allumé',
       gommeArmee.outil === 'delete' && gommeArmee.allumes.length === 1
       && gommeArmee.allumes[0] === 'gmTbGomme',
       `outil ${gommeArmee.outil}, allumés : ${JSON.stringify(gommeArmee.allumes)}`);
    /* On efface le trait rouge qu'on vient de poser : on vise son MILIEU. */
    await page.mouse.click(470, 290);
    await page.waitForTimeout(250);
    const apresGomme = await page.evaluate(() => window.app.entities.length);
    ck('elle efface ce qu\'on touche', apresGomme < avantGomme,
       `${avantGomme} objets, puis ${apresGomme}`);
    await prendreCrayonTb(1);
    const reprise = await styleCourant();
    ck('reprendre un crayon désarme la gomme', reprise.outil === 'segment'
       && reprise.allumes.length === 1 && reprise.allumes[0] === 'gmTbCrayon-1',
       `outil ${reprise.outil}, allumés : ${JSON.stringify(reprise.allumes)}`);

    console.log('\n=== 9. les instruments sortent et se rangent ===');
    const touche = () => page.evaluate(() => {
        const b = document.getElementById('gmTbInstr-compass');
        if (!b) return { sorti: null, allume: null };
        b.click();
        return { sorti: !!window.app.activeWidgets.compass,
                 allume: b.classList.contains('actif') };
    });
    const compas1 = await touche();
    ck('le compas sort et sa touche s\'allume', compas1.sorti && compas1.allume,
       JSON.stringify(compas1));
    const compas2 = await touche();
    ck('un second appui le range', !compas2.sorti && !compas2.allume, JSON.stringify(compas2));

    console.log('\n=== 10. la couronne de lettres ===');
    /* La place de la lettre à l'écran, calculée comme le logiciel la calcule :
       angle du nom, distance au point, zoom et grossissement compris. */
    const placeLettre = (nom) => page.evaluate((nom) => {
        const a = window.app;
        const p = a.entities.find(e => e instanceof Point && e.label === nom);
        if (!p) return null;
        const b = a.canvas.getBoundingClientRect(), z = a.view.zoom;
        const fs = p.fontSize || 14;
        const ang = (p.labelAngle !== undefined) ? p.labelAngle : -Math.PI / 2;
        const d = (p.padding + fs / 2) * (typeof gmGros === 'function' ? gmGros() : 1);
        return { x: b.left + (p.x + Math.cos(ang) * d) * z + a.view.x,
                 y: b.top + (p.y + Math.sin(ang) * d) * z + a.view.y };
    }, nom);
    const couronne = () => page.evaluate(() => {
        const h = document.querySelector('#gmCouronne.ouverte');
        const noms = window.app.entities
            .filter(e => e instanceof Point && e.label).map(e => e.label);
        /* Sur une version sans couronne, tous ces relevés doivent valoir
           QUELQUE CHOSE : une sonde qui lit une propriété de `undefined`
           tombe, et une sonde qui tombe ne dit rien. */
        if (!h) return { ouverte: false, noms, lettres: 0, pris: [], nom: '', prime: false, taille: 0, diametre: 0 };
        return {
            ouverte: true, noms,
            lettres: h.querySelectorAll('.gm-c-lettre').length,
            pris: Array.from(h.querySelectorAll('.gm-c-lettre.pris')).map(b => b.dataset.lettre),
            nom: (document.getElementById('gmCouronneNom') || {}).textContent,
            prime: !!document.querySelector('#gmCouronnePrime.actif'),
            taille: Math.round((h.querySelector('.gm-c-lettre') || {}).getBoundingClientRect
                ? h.querySelector('.gm-c-lettre').getBoundingClientRect().height : 0),
            /* Le diamètre, mesuré sur les pastilles elles-mêmes : la plus à
               gauche et la plus à droite, bords compris. */
            diametre: (() => {
                const L = Array.from(h.querySelectorAll('.gm-c-lettre'))
                    .map(b => b.getBoundingClientRect());
                if (!L.length) return 0;
                return Math.round(Math.max(...L.map(r => r.right)) - Math.min(...L.map(r => r.left)));
            })(),
        };
    });
    /* L'APPUI LONG SUR LA LETTRE. « La roue des points se met en route quand
       on appuie longtemps sur la lettre du point (sinon ça apparaît trop
       souvent). » On appuie à la vraie souris, sans relâcher, et l'on attend. */
    const appuiLettre = async (ou, ms) => {
        await page.mouse.move(ou.x, ou.y);
        await page.waitForTimeout(80);
        await page.mouse.down();
        await page.waitForTimeout(ms);
        await page.mouse.up();
        await page.waitForTimeout(250);
    };
    const toucherLettre = async (L) => {
        const b = await page.$('#gmCouronneL-' + L);
        if (!b) return false;
        await b.click();
        await page.waitForTimeout(150);
        return true;
    };

    await page.evaluate(() => window.app.setTool('move'));
    const placeC = await placeLettre('C');
    if (!placeC) ck('la lettre C est sur la feuille', false, 'point C introuvable');
    /* UN APPUI BREF N'OUVRE PLUS RIEN. « Ça apparaît trop souvent » : les
       lettres entourent les points, on les frôle en traçant, et la couronne
       venait couvrir la figure au milieu d'une construction. On mesure aussi
       ce que la feuille porte avant et après : un appui bref qui ouvrirait
       autre chose se verrait là. */
    const nAvantBref = await page.evaluate(() => window.app.entities.length);
    if (placeC) await appuiLettre(placeC, 120);
    const cBref = await couronne();
    const nApresBref = await page.evaluate(() => window.app.entities.length);
    ck('un appui bref sur la lettre n\'ouvre pas la couronne',
       cBref.ouverte === false && nApresBref === nAvantBref,
       `ouverte : ${cBref.ouverte}, ${nAvantBref} objets puis ${nApresBref}`);
    if (placeC) await appuiLettre(placeC, 700);
    const c0 = await couronne();
    /* « Le cercle de lettres doit être plus petit. » Les vingt-six pastilles
       se touchent sur le cercle : leur taille en fixe le rayon. À 44 px, la
       couronne fait 414 px de diamètre au lieu de 536 — elle cesse de couvrir
       la figure qu'on renomme — et chaque lettre reste deux fois plus large
       qu'une pulpe de doigt. La sonde tient les DEUX : plus petite qu'avant,
       et jamais sous 44. */
    ck('un appui long sur la lettre ouvre les vingt-six',
       c0.ouverte && c0.lettres === 26 && c0.taille >= 44 && c0.taille < 56,
       `ouverte : ${c0.ouverte}, ${c0.lettres} lettres de ${c0.taille} px`);
    ck('et la couronne tient dans 420 px', c0.diametre > 0 && c0.diametre <= 420,
       `${c0.diametre} px de diamètre (536 avant)`);
    /* Les grisées doivent être EXACTEMENT les lettres que la feuille porte
       déjà, celle du point mise à part — calculées ici, et non recopiées :
       la feuille en porte neuf à ce stade de la sonde, et une liste écrite à
       la main aurait vérifié ma mémoire plutôt que le logiciel. */
    const dejaPrises = c0.noms.filter(n => /^[A-Z]$/.test(n) && n !== 'C').sort().join('');
    ck('les lettres d\u00e9j\u00e0 prises se voient AVANT d\'être touchées',
       !!c0.pris && c0.pris.slice().sort().join('') === dejaPrises,
       `grisées : ${JSON.stringify(c0.pris)} — la feuille porte ${JSON.stringify(c0.noms)}`);
    ck('et le nom du point est écrit au centre', c0.nom === 'C', `« ${c0.nom} »`);

    await toucherLettre('M');
    const c1 = await couronne();
    ck('toucher une lettre renomme le point, et la couronne reste ouverte',
       c1.ouverte && c1.noms.includes('M') && !c1.noms.includes('C') && c1.nom === 'M',
       `la feuille porte ${JSON.stringify(c1.noms)}, au centre « ${c1.nom} »`);

    await clicTb('#gmCouronnePrime');
    const c2 = await couronne();
    ck('le prime s\'ajoute — « il faut pouvoir ajouter le \' »',
       c2.noms.includes("M'") && c2.nom === "M'" && c2.prime === true,
       `la feuille porte ${JSON.stringify(c2.noms)}`);

    /* LE PRIME FAIT UN AUTRE NOM, et c'est tout son intérêt : A est pris,
       A' ne l'est pas. La couronne doit le dire. */
    const c3 = await couronne();
    ck('prime posé, les lettres prises ne sont plus les mêmes',
       c3.pris.length === 0,
       `grisées avec le prime : ${JSON.stringify(c3.pris)} (sans le prime : ${JSON.stringify(c0.pris)})`);
    await toucherLettre('A');
    const c4 = await couronne();
    ck('A\' est libre alors que A est pris', c4.noms.includes("A'") && c4.noms.includes('A'),
       `la feuille porte ${JSON.stringify(c4.noms)}`);

    await clicTb('#gmCouronnePrime');
    const c5 = await couronne();
    ck('un second appui retire le prime, et le refus se fait entendre',
       c5.nom === "A'" && c5.noms.filter(n => n === 'A').length === 1,
       `au centre « ${c5.nom} », la feuille porte ${JSON.stringify(c5.noms)}`);

    const avantZ = await page.evaluate(() => window.app.entities
        .filter(e => e instanceof Point && e.label).map(e => e.label).join(''));
    await page.keyboard.press('Control+z');
    await page.waitForTimeout(250);
    const c6 = await couronne();
    ck('Ctrl+Z défait le renommage, et la couronne lâche le point disparu',
       !c6.ouverte && c6.noms.join('') !== avantZ,
       `avant : ${avantZ}, après : ${c6.noms.join('')} — couronne ouverte : ${c6.ouverte}`);

    /* Échap referme d'abord la couronne, et ne quitte PAS le tableau : on
       ferme ce qu'on vient d'ouvrir, pas tout le reste. */
    const placeB = await placeLettre('B');
    if (placeB) await appuiLettre(placeB, 700);
    const c7 = await couronne();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    const c8 = await page.evaluate(() => ({
        ouverte: !!document.querySelector('#gmCouronne.ouverte'),
        tableau: !!window.app.modeTableau }));
    ck('Échap referme la couronne sans quitter le tableau',
       c7.ouverte && !c8.ouverte && c8.tableau === true,
       `couronne ${c7.ouverte} → ${c8.ouverte}, tableau ${c8.tableau}`);

    console.log('\n=== 11. le trait : plein ou pointillé, et son épaisseur ===');
    /* « Avoir l'épaisseur serait quand même pas mal. » Les deux réglages d'un
       même trait vont ensemble, sous la même touche, dans une modale posée
       au-dessus d'elle : c'est la forme qu'ont déjà prise les réglages du
       rejeu et ceux des noms — on n'invente pas une troisième façon d'ouvrir
       un réglage. */
    const lireTrait = () => page.evaluate(() => {
        const m = document.getElementById('gmTraitModale');
        const b = document.getElementById('gmTbPointilles');
        const barre = document.getElementById('gmTableauBarre');
        const r = m ? m.getBoundingClientRect() : null;
        const st = window.app.globalStyle || {};
        return {
            ouverte: !!(m && m.classList.contains('ouverte')),
            h: r ? Math.round(r.height) : 0,
            l: r ? Math.round(r.width) : 0,
            surLaBarre: (r && barre) ? Math.round(window.innerHeight - barre.offsetHeight - r.bottom) : null,
            ecartAuBouton: (r && b) ? Math.round(Math.abs((r.left + r.width / 2)
                - (b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2))) : null,
            largeur: st.width,
            pointille: (st.dash || []).length,
            allumes: Array.from(document.querySelectorAll('#gmTraitModale .actif'))
                .map((x) => String(x.textContent || '').trim()),
            crayonAllume: !!document.querySelector('#gmTbCrayon-3.actif'),
            /* La touche de la barre EST le crayon : elle doit rester rouge
               pendant qu'on épaissit son trait. */
            barreRouge: ((document.querySelector('#gmTbCrayon .gm-crayon-mine path') || {})
                .getAttribute ? document.querySelector('#gmTbCrayon .gm-crayon-mine path')
                    .getAttribute('fill') : null),
        };
    });
    await page.evaluate(() => { window.app.setTool('segment'); });
    const tr0 = await lireTrait();
    ck('au repos, les réglages du trait ne prennent pas de place', tr0.ouverte === false,
       `ouverts : ${tr0.ouverte}`);
    await prendreCrayonTb(3);
    await clicTb('#gmTbPointilles');
    const tr1 = await lireTrait();
    ck('la touche du trait ouvre ses réglages juste au-dessus d\'elle',
       tr1.ouverte === true && tr1.h <= 220 && tr1.surLaBarre >= 0
       && tr1.surLaBarre <= 40 && tr1.ecartAuBouton <= 400,
       `${tr1.l}×${tr1.h} px, à ${tr1.surLaBarre} px au-dessus de la barre, `
       + `centre à ${tr1.ecartAuBouton} px du bouton`);
    /* L'ÉPAISSEUR SE MESURE SUR LE TRAIT POSÉ, pas sur le réglage : c'est le
       trait qu'on voit du fond de la salle, pas la valeur. */
    await page.evaluate(() => {
        const b = document.querySelector('.gm-tr-ep[data-ep="6"]'); if (b) b.click(); });
    await page.waitForTimeout(150);
    const tr2 = await lireTrait();
    await tirer(360, 420, 220, 60);
    const traitEpais = await dernierTrait();
    ck('« Épais » épaissit le trait que l\'on pose',
       tr2.largeur === 6 && !!traitEpais && traitEpais.largeur === 6,
       `réglage ${tr2.largeur} px, trait posé ${traitEpais && traitEpais.largeur} px`);
    /* ET LE CRAYON NE TOMBE PAS DE LA MAIN. Le crayon allumé se reconnaissait
       à sa couleur ET à son épaisseur : le feutre rouge se serait éteint dès
       qu'on épaissit son trait, et l'on ne saurait plus avec quoi l'on écrit. */
    ck('le crayon en main reste allumé quand on change l\'épaisseur',
       tr2.crayonAllume === true, `feutre rouge allumé : ${tr2.crayonAllume}`);
    ck('et la touche de la barre reste rouge — c\'est elle, le crayon en main',
       String(tr2.barreRouge || '').toLowerCase() === '#c0392b',
       `la mine de la barre : ${tr2.barreRouge}`);
    await page.evaluate(() => {
        const b = document.querySelector('.gm-tr-dash[data-dash="1"]'); if (b) b.click(); });
    await page.waitForTimeout(150);
    const tr3 = await lireTrait();
    await tirer(360, 500, 220, 60);
    const traitPt = await dernierTrait();
    ck('« Pointillés » pointille le trait que l\'on pose',
       tr3.pointille === 2 && !!traitPt && traitPt.pointille === 2,
       `réglage ${tr3.pointille} valeurs, trait posé ${traitPt && traitPt.pointille}`);
    ck('et les deux réglages choisis sont ceux qui s\'allument',
       tr3.allumes.indexOf('Pointillés') >= 0 && tr3.allumes.indexOf('Épais') >= 0,
       tr3.allumes.join(' · ') || 'aucun');
    await page.evaluate(() => {
        const d = document.querySelector('.gm-tr-dash[data-dash="0"]'); if (d) d.click();
        const e = document.querySelector('.gm-tr-ep[data-ep="2"]'); if (e) e.click(); });
    await page.waitForTimeout(150);
    const tr4 = await lireTrait();
    ck('on revient au trait plein et fin', tr4.pointille === 0 && tr4.largeur === 2,
       `${tr4.largeur} px, ${tr4.pointille} valeur(s) de pointillé`);
    /* ET CES RÉGLAGES-LÀ SE REFERMENT AUSSI dès qu'on retouche la feuille. */
    await page.mouse.click(1150, 300);
    await page.waitForTimeout(200);
    const tr5 = await lireTrait();
    ck('toucher la feuille referme les réglages du trait', tr5.ouverte === false,
       `ouverts : ${tr5.ouverte}`);

    console.log('\n=== 12. le play, et les bornes ===');
    const plan = await page.evaluate(() => {
        const a = window.app;
        a.vitesseAvant = a.playbackSpeed;
        a.playbackSpeed = 40;           // la sonde n'attend pas une leçon entière
        a.stepInstructions = {};
        const n = a.entities.length;
        /* Deux étapes posées à des index connus : ce sont les mêmes bornes qui
           donnent le « 3/7 » de la barre, on n'en invente pas d'autres. */
        /* Des bornes neutres : loopEndIndex traîne la taille d'une figure
           plus ancienne, et c'est le PAS-À-PAS qu'on mesure ici. */
        a.loopStartIndex = 0; a.loopEndIndex = n; a.passageChoisiTableau = false;
        a.stepInstructions[Math.max(1, Math.floor(n / 3))] = 'un tiers';
        a.stepInstructions[Math.max(2, Math.floor(2 * n / 3))] = 'deux tiers';
        a.replayIndex = n;
        if (a.majTableau) a.majTableau(true);
        return { n, bornes: a.bornesEtapes() };
    });
    /* Les réglages du rejeu : où ils sont, et ce qu'ils prennent. */
    const modale = () => page.evaluate(() => {
        const m = document.getElementById('gmRejeuModale');
        const r = m ? m.getBoundingClientRect() : null;
        const barre = document.getElementById('gmTableauBarre');
        const play = document.getElementById('gmTbPlay');
        return {
            ouverte: !!(m && m.classList.contains('ouverte')),
            h: r ? Math.round(r.height) : 0,
            l: r ? Math.round(r.width) : 0,
            surLaBarre: (r && barre) ? Math.round(window.innerHeight - barre.offsetHeight - r.bottom) : null,
            ecartAuBouton: (r && play) ? Math.round(Math.abs((r.left + r.width / 2)
                - (play.getBoundingClientRect().left + play.getBoundingClientRect().width / 2))) : null,
            vitesse: window.app.playbackSpeed,
        };
    });
    const attendreArret = async (max = 12000) => {
        const t0 = Date.now();
        while (Date.now() - t0 < max) {
            const r = await page.evaluate(() => ({ joue: !!window.app.isPlaying,
                                                   i: window.app.replayIndex }));
            if (!r.joue) return r;
            await page.waitForTimeout(100);
        }
        return await page.evaluate(() => ({ joue: !!window.app.isPlaying, i: window.app.replayIndex }));
    };
    const mAvant = await modale();
    ck('au repos, aucune modale ne prend de place', mAvant.ouverte === false,
       `ouverte : ${mAvant.ouverte}`);
    await clicTb('#gmTbPlay');
    const p1 = await attendreArret();
    ck('▶ lit, puis s\'arrête à l\'étape suivante',
       p1.joue === false && p1.i === plan.bornes[1],
       `arrêté à ${p1.i}, bornes ${JSON.stringify(plan.bornes)}`);
    await clicTb('#gmTbPlay');
    const p2 = await attendreArret();
    ck('et un second appui mène à la borne d\'après',
       p2.joue === false && p2.i === plan.bornes[2],
       `arrêté à ${p2.i}`);
    /* L'appui long lit TOUT : le rejeu va au bout, et stopAnimation remet
       l'index à la fin de la figure — ce qui distingue sans ambiguïté les
       deux lectures. */
    await appuiLong('#gmTbPlay');
    const p3 = await attendreArret();
    ck('l\'appui long lit toute la construction', p3.joue === false && p3.i === plan.n,
       `index ${p3.i} pour ${plan.n} objets`);

    /* « L'ANIMATION BLOQUE SUR LE TRACÉ DE CHAQUE POINT, IL FAUT RELANCER LE
       PLAY. » Mesuré sur sa figure : dix-neuf objets, aucune consigne
       attachée, et douze crans — un par objet, parce qu'une figure sans
       étapes se dévoile pièce à pièce avec les flèches. C'est juste pour les
       flèches ; c'est absurde pour le ▶, qu'il fallait alors rappuyer douze
       fois. Pas de consigne, pas d'étape : un seul appui lit tout. */
    const sansC = await page.evaluate(() => {
        const a = window.app;
        a.stepInstructions = {};
        a.passageChoisiTableau = false;
        a.arretTableau = null;
        a.loopStartIndex = 0; a.loopEndIndex = a.entities.length;
        a.replayIndex = a.entities.length;
        if (a.majTableau) a.majTableau(true);
        return { n: a.entities.length, crans: a.bornesEtapes().length };
    });
    await clicTb('#gmTbPlay');
    const p4 = await attendreArret();
    ck('sans consigne posée, un seul ▶ lit toute la figure',
       p4.joue === false && p4.i === sansC.n && sansC.crans > 3,
       `arrêté à ${p4.i} pour ${sansC.n} objets, alors que les flèches ont ${sansC.crans} crans`);
    /* On remet les deux consignes : la suite mesure les bornes. */
    await page.evaluate((n) => {
        const a = window.app;
        a.stepInstructions = {};
        a.stepInstructions[Math.max(1, Math.floor(n / 3))] = 'un tiers';
        a.stepInstructions[Math.max(2, Math.floor(2 * n / 3))] = 'deux tiers';
        if (a.majTableau) a.majTableau(true);
    }, plan.n);

    /* LES RÉGLAGES DU REJEU SONT DANS UNE MODALE, au-dessus du bouton qui
       l'ouvre : « je n'aime pas du tout le play qui prend de la place ; il
       faudrait cliquer sur le play et avoir une petite modale au-dessus avec
       juste un slider qui place le début, la fin, et la boucle et la
       vitesse ». Le curseur a vécu une version dans la barre, sur une seconde
       rangée : cinquante pixels de haut en permanence pour un réglage qu'on
       touche une fois par leçon. */
    await page.evaluate(() => { const a = window.app; a.replayIndex = 0; a.fastForward(0); if (a.majTableau) a.majTableau(true); });
    await clicTb('#gmTbPlay');
    await page.waitForTimeout(250);
    const mApres = await modale();
    const curseurs = await page.evaluate(() => {
        const L = Array.from(document.querySelectorAll('#gmRejeuModale input[type=range]'))
            .map(el => el.getBoundingClientRect());
        return { n: L.length,
                 h: L.length ? Math.round(Math.min(...L.map(r => r.height))) : 0,
                 l: L.length ? Math.round(Math.min(...L.map(r => r.width))) : 0 };
    });
    ck('ses deux curseurs se prennent au doigt',
       curseurs.n === 2 && curseurs.h >= 28 && curseurs.l >= 200,
       `${curseurs.n} curseur(s), ${curseurs.h} px de haut, ${curseurs.l} px de long`);
    /* LA BORNE RESTE À 200 — « je n'aime pas du tout le play qui prend de la
       place ». La rangée des réglages a pris la touche « à la fin » et le
       tiroir est passé à 211 px : c'était un SVG sans largeur ni hauteur,
       qui en réclame 300 par défaut et coupait le libellé en trois lignes.
       Dessin dimensionné, le tiroir mesure 174 px avec sa touche de plus. */
    ck('le play ouvre les réglages, juste au-dessus de lui',
       mApres.ouverte === true && mApres.h <= 200 && mApres.surLaBarre >= 0
       && mApres.surLaBarre <= 40 && mApres.ecartAuBouton <= 400,
       `${mApres.l}×${mApres.h} px, à ${mApres.surLaBarre} px au-dessus de la barre, `
       + `centre à ${mApres.ecartAuBouton} px du bouton`);
    await page.evaluate(() => { const a = window.app; if (a.isPlaying) a.pauseAnimation(); });
    await clicTb('#gmTbBoucle');
    await page.waitForTimeout(300);
    const l1 = await page.evaluate(() => ({
        boucle: !!window.app.isLooping,
        joue: !!window.app.isPlaying,
        a: window.app.loopStartIndex, b: window.app.loopEndIndex,
        allumee: !!document.querySelector('#gmTbBoucle.actif'),
    }));
    ck('la touche de boucle fait tourner le passage entier',
       l1.boucle === true && l1.allumee === true && l1.joue === true
       && l1.a === 0 && l1.b === plan.n,
       `boucle de ${l1.a} à ${l1.b}, touche allumée : ${l1.allumee}, en lecture : ${l1.joue}`);
    /* On tire la borne de fin : le passage se resserre, pour de vrai.
       LE CURSEUR PORTE DES CRANS D'ÉTAPE, pas des numéros d'objet : on lui
       donne le RANG de la borne visée, et l'on vérifie que la figure, elle,
       s'arrête bien sur l'OBJET de cette borne. */
    const l2 = await page.evaluate((rang) => {
        const f = document.getElementById('gmTbFin');
        if (!f) return { b: null };
        f.value = String(rang);
        f.dispatchEvent(new Event('input', { bubbles: true }));
        return { b: window.app.loopEndIndex, a: window.app.loopStartIndex,
                 ecrit: f.value };
    }, 1);
    ck('tirer la borne de fin resserre le passage', l2.b === plan.bornes[1],
       `fin ${JSON.stringify(l2)}`);
    /* Et une borne ne passe pas l'autre : on pousse celle qu'on ne tient pas. */
    const l3 = await page.evaluate(() => {
        const d = document.getElementById('gmTbDebut');
        if (!d) return { a: null, b: null };
        const f2 = document.getElementById('gmTbFin');
        d.value = String((parseInt(f2.value, 10) | 0) + 3);
        d.dispatchEvent(new Event('input', { bubbles: true }));
        return { a: window.app.loopStartIndex, b: window.app.loopEndIndex };
    });
    ck('une borne ne passe pas l\'autre', l3.a !== null && l3.a < l3.b,
       `début ${l3.a}, fin ${l3.b}`);
    await clicTb('#gmTbBoucle');
    await page.waitForTimeout(300);
    const l4 = await page.evaluate(() => ({ boucle: !!window.app.isLooping,
                                            joue: !!window.app.isPlaying,
                                            allumee: !!document.querySelector('#gmTbBoucle.actif') }));
    ck('un second appui l\'arrête', !l4.boucle && !l4.joue && !l4.allumee, JSON.stringify(l4));
    /* ON TIRE LA POIGNÉE DE DÉBUT, LA FIGURE SUIT : c'est le geste qui
       remplace le pas-à-pas, et il doit défaire la figure pour de bon. */
    await page.evaluate((n) => {
        /* Des bornes CONNUES : les essais précédents les ont poussées l'une
           contre l'autre, et la sonde mesurerait leurs restes. */
        const a = window.app;
        a.loopStartIndex = 0; a.loopEndIndex = n;
        if (a.majTableau) a.majTableau(true);
    }, plan.n);
    const glisse = await page.evaluate((rang) => {
        const c = document.getElementById('gmTbDebut');
        if (!c) return { i: null, max: null };
        c.value = String(rang);
        c.dispatchEvent(new Event('input', { bubbles: true }));
        const a = window.app;
        return { i: a.replayIndex, max: c.max, a: a.loopStartIndex };
    }, 1);
    /* ET LE CURSEUR EST GRADUÉ EN ÉTAPES. « Le player avec le trait et les
       disques du slider c'est bizarre » : il allait de 0 au nombre d'OBJETS,
       soit quatre-vingt-dix positions pour douze étapes sur sa figure. */
    ck('tirer la poignée de début ramène la figure à cette étape',
       glisse.i === plan.bornes[1]
       && String(glisse.max) === String(plan.bornes.length - 1),
       `étape ${glisse.i}, curseur gradué jusqu'à ${glisse.max} pour `
       + `${plan.bornes.length - 1} crans et ${plan.n} objets`);
    /* « LE PLAY NE FONCTIONNE PAS ENTRE LES CRANS DU SWITCH. » On pose les
       deux poignées sur un passage, on appuie sur ▶ — et la lecture repartait
       de là où elle en était, jusqu'à l'étape suivante, sans rien savoir des
       bornes qu'on venait de poser. */
    const passage = await page.evaluate((n) => {
        const a = window.app;
        a.isLooping = false;
        if (a.isPlaying) a.stopAnimation();
        /* On ralentit POUR MESURER LE DÉPART : à 40 ms par pas, la lecture a
           déjà traversé le passage avant qu'on ait pu lire où elle commence,
           et la sonde dirait « départ à 8 » d'une lecture partie de 4. */
        a.playbackSpeed = 500;
        a.loopStartIndex = Math.max(1, Math.floor(n / 4));
        a.loopEndIndex = Math.max(a.loopStartIndex + 2, Math.floor(n / 2));
        a.passageChoisiTableau = true;
        a.replayIndex = n;
        if (a.majTableau) a.majTableau(true);
        return { a: a.loopStartIndex, b: a.loopEndIndex };
    }, plan.n);
    await clicTb('#gmTbPlay');
    await page.waitForTimeout(120);
    const departPassage = await page.evaluate(() => ({ i: window.app.replayIndex,
                                                       joue: !!window.app.isPlaying,
                                                       arret: window.app.arretTableau }));
    const finPassage = await attendreArret();
    ck('▶ joue le passage posé entre les deux poignées',
       departPassage.i === passage.a && departPassage.joue === true
       && finPassage.i === passage.b,
       `départ à ${departPassage.i} (borne ${passage.a}), arrêt à ${finPassage.i} (borne ${passage.b})`);

    /* LA VITESSE : trois crans, ceux de l'interface élève. */
    const v1 = await page.evaluate(() => {
        const b = document.querySelector('.gm-rj-vitesse[data-vitesse="250"]');
        if (!b) return { v: null };
        b.click();
        return { v: window.app.playbackSpeed,
                 allumee: Array.from(document.querySelectorAll('.gm-rj-vitesse.actif'))
                     .map(x => x.dataset.vitesse).join(',') };
    });
    ck('la vitesse se choisit, et la touche choisie s\'allume',
       v1.v === 250 && v1.allumee === '250', JSON.stringify(v1));
    await page.evaluate(() => { const b = document.querySelector('.gm-rj-vitesse[data-vitesse="500"]'); if (b) b.click(); });
    /* ET LA MODALE SE REFERME DÈS QU'ON RETOUCHE LA FEUILLE : un réglage
       oublié finit par couvrir la figure. */
    await page.mouse.click(1150, 300);
    await page.waitForTimeout(200);
    const mFerme = await modale();
    ck('toucher la feuille referme les réglages', mFerme.ouverte === false,
       `ouverte : ${mFerme.ouverte}`);
    await page.evaluate(() => { const a = window.app; a.playbackSpeed = a.vitesseAvant || 500; });

    console.log('\n=== 12 bis. les noms des points ===');
    const noms = () => page.evaluate(() => {
        const m = document.getElementById('gmNomsModale');
        const r = m ? m.getBoundingClientRect() : null;
        const a = window.app;
        return {
            ouverte: !!(m && m.classList.contains('ouverte')),
            h: r ? Math.round(r.height) : 0,
            touche: !!document.querySelector('#gmTbNoms.actif'),
            montres: !!a.globalLabelsEnabled,
            style: a.defaultPointStyle,
            /* Ce que la FEUILLE porte : on ne croit pas le drapeau sur parole. */
            lettresVues: a.entities.filter(e => e instanceof Point
                && e.showLabel !== false && (e.label || '') !== '').length,
            choix: Array.from(document.querySelectorAll('#gmNomsModale .actif'))
                .map(b => b.textContent.trim()).join(','),
        };
    });
    await page.evaluate(() => { const a = window.app; a.sansPoints = false; a.setTool('segment'); if (a.majTableau) a.majTableau(true); });
    await clicTb('#gmTbNoms');
    await page.waitForTimeout(250);
    const n1 = await noms();
    ck('la touche « A » ouvre les réglages des noms',
       n1.ouverte === true && n1.h <= 240 && n1.lettresVues > 0,
       `${n1.h} px, ${n1.lettresVues} lettres sur la feuille, choix : ${n1.choix}`);
    await page.evaluate(() => {
        const b = document.querySelector('.gm-nm-choix[data-noms="0"]');
        if (b) b.click();
    });
    await page.waitForTimeout(200);
    const n2 = await noms();
    ck('« Masquer » retire les lettres de la feuille, pour de bon',
       n2.montres === false && n2.lettresVues === 0 && n2.touche === false,
       `${n2.lettresVues} lettre(s) visible(s), touche allumée : ${n2.touche}`);
    await page.evaluate(() => {
        const b = document.querySelector('.gm-nm-choix[data-noms="1"]');
        if (b) b.click();
    });
    await page.waitForTimeout(200);
    const n3 = await noms();
    ck('et « Afficher » les rend', n3.montres === true && n3.lettresVues === n1.lettresVues,
       `${n3.lettresVues} lettre(s) (il y en avait ${n1.lettresVues})`);
    await page.evaluate(() => {
        const b = document.querySelector('.gm-nm-style[data-style="dot"]');
        if (b) b.click();
    });
    await page.waitForTimeout(200);
    const n4 = await noms();
    ck('le style du point se choisit, et la touche choisie s\'allume',
       n4.style === 'dot' && /Disque/.test(n4.choix), `${n4.style} — ${n4.choix}`);
    await page.evaluate(() => {
        const b = document.querySelector('.gm-nm-style[data-style="cross"]');
        if (b) b.click();
    });
    await page.mouse.click(1150, 300);
    await page.waitForTimeout(200);
    const n5 = await noms();
    ck('toucher la feuille referme ces réglages aussi', n5.ouverte === false,
       `ouverte : ${n5.ouverte}`);

    console.log('\n=== 13. des traits sans points ===');
    /* UNE LECTURE EN COURS VERROUILLE L'INTERFACE — c'est la règle du
       logiciel, et la sonde s'y est prise les doigts : les tracés qui
       suivent ne créaient rien du tout. On repose la lecture. */
    await page.evaluate(() => {
        const a = window.app;
        a.isLooping = false;
        if (a.isPlaying) a.stopAnimation();
        if (a.majTableau) a.majTableau(true);
    });
    await page.waitForTimeout(200);
    const tracerLa = async (x, y) => {
        const avant = await page.evaluate(() => window.app.entities
            .filter(e => e instanceof Point).length);
        await tirer(x, y, 170, 90);
        return page.evaluate((avant) => {
            const a = window.app;
            const pts = a.entities.filter(e => e instanceof Point);
            const neufs = pts.slice(avant);
            return { nes: neufs.length,
                     vus: neufs.filter(p => p.visible !== false).length,
                     nommes: neufs.filter(p => (p.label || '') !== '').length,
                     traits: a.entities.filter(e => e instanceof Segment).length };
        }, avant);
    };
    /* « SANS POINTS » A CHANGÉ DE MAISON. Ce n'est plus une touche de la
       barre : c'est un réglage DU TRAIT, et il vit désormais dans la modale
       du trait, avec le plein, le pointillé et l'épaisseur. La sonde mesure
       la MÊME chose qu'avant — un trait nu, un trait avec ses points — par
       le chemin que l'on emprunte maintenant. */
    const boutsDuTrait = async (sans) => {
        await clicTb('#gmTbPointilles');
        const sel = `.gm-tr-bouts[data-sp="${sans ? 1 : 0}"]`;
        const dispo = await page.evaluate((s2) => {
            const b = document.querySelector(s2);
            return !!(b && b.offsetParent);
        }, sel);
        if (dispo) await page.click(sel);
        await page.waitForTimeout(180);
        await clicTb('#gmTbPointilles');
        return dispo;
    };
    await page.evaluate(() => window.app.setTool('segment'));
    const avecPoints = await tracerLa(940, 200);
    ck('par défaut, un trait pose ses deux points',
       avecPoints.nes === 2 && avecPoints.vus === 2 && avecPoints.nommes === 2,
       JSON.stringify(avecPoints));
    const joignable = await boutsDuTrait(true);
    ck('le réglage « sans points » se trouve dans la modale du trait',
       joignable === true, joignable ? 'visible' : 'introuvable ou caché');
    await page.evaluate(() => window.app.setTool('segment'));
    const sans = await page.evaluate(() => !!window.app.sansPoints);
    const sansPoints = await tracerLa(940, 380);
    ck('bascule allumée, le trait est nu — ni point montré, ni lettre',
       sans === true && sansPoints.nes === 2 && sansPoints.vus === 0 && sansPoints.nommes === 0,
       JSON.stringify(sansPoints));
    ck('et le trait, lui, est bien là', sansPoints.traits > avecPoints.traits,
       `${avecPoints.traits} segments, puis ${sansPoints.traits}`);
    /* « Le point posé devrait fonctionner même si trait sans point est
       activé. » La bascule cachait tout point neuf, celui qu'on venait de
       poser exprès compris : on appuyait sur la feuille et rien n'apparaissait.
       Elle ne doit effacer que les points qu'un TRAIT fait naître. */
    const avantPose = await page.evaluate(() => window.app.entities
        .filter(e => e instanceof Point).length);
    await page.mouse.click(1180, 250);
    await page.waitForTimeout(200);
    const pose = await page.evaluate((avant) => {
        const a = window.app;
        const pts = a.entities.filter(e => e instanceof Point);
        const neufs = pts.slice(avant);
        return { nes: neufs.length, vus: neufs.filter(p => p.visible !== false).length,
                 sansPoints: !!a.sansPoints };
    }, avantPose);
    ck('bascule allumée, un point POSÉ d\'un appui reste visible',
       pose.sansPoints === true && pose.nes === 1 && pose.vus === 1, JSON.stringify(pose));
    await boutsDuTrait(false);
    await page.evaluate(() => window.app.setTool('segment'));
    const retour = await tracerLa(940, 560);
    ck('éteinte, les points reviennent',
       retour.nes === 2 && retour.vus === 2 && retour.nommes === 2, JSON.stringify(retour));
    /* « Quand on clique quelque part sans règle ou autre, ça crée un point,
       ça me paraît bien. » C'est le comportement du logiciel, et il est
       désormais tenu : un appui franc, sans glissement, pose un point. */
    const avantClic = await page.evaluate(() => window.app.entities
        .filter(e => e instanceof Point).length);
    await page.mouse.click(1150, 620);
    await page.waitForTimeout(200);
    const apresClic = await page.evaluate(() => window.app.entities
        .filter(e => e instanceof Point).length);
    ck('un appui sur la feuille nue pose un point', apresClic === avantClic + 1,
       `${avantClic} points, puis ${apresClic}`);
    await page.evaluate(() => window.app.setTool('move'));

    console.log('\n=== 14. on revient, et l\'écran est rendu ===');
    const quitteur = await page.$('#gmTbQuitter');
    if (quitteur) await quitteur.click();
    else ck('le bouton « Quitter » existe', false, 'absent de la page');
    await page.waitForTimeout(250);
    const e4 = await ecran();
    ck('« Quitter » rend l\'en-tête, les outils, le panneau et la barre',
       !e4.tableau && e4.header.la && e4.toolbar.la && e4.replayBar.la,
       `${e4.cibles} cibles de retour (${e0.cibles} au départ)`);
    ck('et la projection revient où elle était avant le mode',
       e4.facteur === e1.facteur && !e4.boutonTableau,
       `facteur ${e1.facteur} avant, ${e2.facteur} pendant, ${e4.facteur} après`);
    const saut2 = Math.round(Math.hypot(e4.A.x - e2.A.x, e4.A.y - e2.A.y) * 10) / 10;
    ck('A est revenu à sa place à l\'écran', saut2 <= 1.5,
       `(${e2.A.x} ; ${e2.A.y}) puis (${e4.A.x} ; ${e4.A.y}) — ${saut2} px`);

    console.log('\n=== 15. et hors du tableau, on déplace de nouveau ===');
    /* On repose la flèche : la trousse a laissé un crayon en main, et c'est le
       VERROU qu'on mesure ici, pas l'outil courant. Sans cette ligne, le geste
       traçait un segment et le point ne bougeait pas — 0 px, pour une tout
       autre raison. */
    await page.evaluate(() => window.app.setTool('move'));
    const av5 = await ecran();
    await tirer(av5.A.x, av5.A.y, 130, -60);
    const ap5 = await ecran();
    const bouge2 = Math.round(Math.hypot(ap5.A.mx - av5.A.mx, ap5.A.my - av5.A.my));
    ck('le même geste déplace A de nouveau', bouge2 > 100,
       `${bouge2} px — le verrou ne tenait que le tableau`);

    console.log('\n=== hors du tableau, la règle d\'aide est toujours là ===');
    await page.evaluate(() => window.app.setTool('segment'));
    const gradHors = await graduationsPendantAppui();
    ck('hors du tableau, l\'aide n\'a pas été retirée', gradHors > 0,
       `${gradHors} graduation(s) pendant l'appui (0 au tableau)`);
    await page.evaluate(() => window.app.setTool('move'));

    console.log('\n=== et hors du tableau, la lettre n\'ouvre pas la couronne ===');
    const placeHors = await placeLettre('A');
    /* MÊME MAINTENU : hors du tableau il y a un clavier, et renommer passe par
       le double appui qui ouvre le champ de saisie. */
    if (placeHors) {
        await page.mouse.move(placeHors.x, placeHors.y);
        await page.waitForTimeout(80);
        await page.mouse.down();
        await page.waitForTimeout(700);
        await page.mouse.up();
        await page.waitForTimeout(250);
    }
    const horsCouronne = await page.evaluate(() =>
        !!document.querySelector('#gmCouronne.ouverte'));
    ck('hors du tableau, un appui long sur la lettre n\'ouvre pas la couronne',
       horsCouronne === false, `couronne ouverte : ${horsCouronne}`);

    /* ==================================================================
       17. UNE SEULE RANGÉE, À TOUTES LES LARGEURS.

       « On reste sur une rangée. » Mesuré avant la correction : à 1400 la barre
       tenait sur une rangée de 79 px, mais à 1280, 1024 et 900 elle s'enroulait
       sur deux (139 px) et à 768 sur trois (199 px) — un cinquième de l'écran
       mangé par la trousse. Elle ne débordait pas : elle se repliait, et c'est
       la feuille qui payait.

       On ne croit pas une règle CSS sur parole : on compte les ORDONNÉES
       DISTINCTES des vingt touches. Deux ordonnées, deux rangées. Et l'on
       mesure aussi la cible du doigt, parce qu'une rangée obtenue avec des
       touches de 24 px serait une rangée perdue.
       ================================================================== */
    console.log('\n=== 17. une rangée, deux côtés, et un bandeau borné ===');
    await clicTb('#btn-tableau');
    await page.waitForTimeout(200);
    const rangeesA = [];
    for (const L of [1920, 1600, 1400, 1280, 1100, 1024, 960, 900, 820, 768]) {
        await page.setViewportSize({ width: L, height: 900 });
        await page.waitForTimeout(220);
        rangeesA.push(await page.evaluate((largeur) => {
            const bar = document.getElementById('gmTableauBarre');
            if (!bar) return { largeur, rangees: -1, cible: 0 };
            const bt = Array.from(bar.querySelectorAll('button'));
            const hauts = Array.from(new Set(bt.map((k) => Math.round(k.getBoundingClientRect().top))));
            const cible = Math.min.apply(null, bt.map((k) => Math.round(k.getBoundingClientRect().height)));
            const der = bt[bt.length - 1].getBoundingClientRect();
            const prem = bt[0].getBoundingClientRect();
            const g = document.getElementById('gmTbOutils');
            const d = document.getElementById('gmTbLecteur');
            const rg = g ? g.getBoundingClientRect() : null;
            const rd = d ? d.getBoundingClientRect() : null;
            return { largeur, rangees: hauts.length, cible, boutons: bt.length,
                     deborde: der.right > window.innerWidth + 1 || prem.left < -1,
                     deuxCotes: !!(rg && rd),
                     ordre: rg && rd ? Math.round(rd.left - rg.right) : -9999,
                     portee: rg && rd ? Math.round(rd.right - rg.left) : -1 };
        }, L));
    }
    rangeesA.forEach((r) => {
        ck(`${r.largeur} px : une seule rangée`, r.rangees === 1,
           `${r.rangees} rangée(s), ${r.boutons} touches de ${r.cible} px`);
    });
    ck('et rien ne déborde de l\'écran à aucune de ces largeurs',
       rangeesA.every((r) => r.deborde === false),
       rangeesA.filter((r) => r.deborde).map((r) => r.largeur).join(', ') || 'aucun débordement');
    /* LA CIBLE RESTE PRENABLE. 44 px est la limite basse d'une cible tactile ;
       en dessous de 1060 px de fenêtre on descend plus bas, et c'est un choix
       assumé — mais jamais sous 36. */
    const cibles = rangeesA.map((r) => r.cible);
    ck('la touche ne descend jamais sous 36 px', Math.min.apply(null, cibles) >= 36,
       cibles.join(' / ') + ' px');
    /* LES CRAYONS PARTIS, LA BARRE RESPIRE. Elle passait à deux rangées dès
       881 px ; elle tient maintenant jusqu'à 768 px — la largeur d'une
       tablette couchée. Ce n'est pas un réglage de style : c'est de la place
       qu'on a rendue. */
    /* LA TOUCHE NE BOUGE PLUS. Les paliers 54/48/44/40/36 ont vécu : après
       les maquettes, 44 px partout, et l'on ne descend qu'en dessous de
       1000 px de fenêtre, où l'écran se pilote à la souris. */
    ck('et elle tient 44 px tant que la fenêtre fait 1024 px ou plus',
       rangeesA.filter((r) => r.largeur >= 1024).every((r) => r.cible === 44),
       rangeesA.filter((r) => r.largeur >= 1024).map((r) => r.largeur + ':' + r.cible).join(' '));
    /* LES DEUX MÉTIERS SONT SÉPARÉS, ET DANS CET ORDRE. Les outils à gauche,
       le lecteur à droite : on ne mesure pas une classe CSS, on mesure que le
       dernier outil finit avant que la première touche du lecteur commence. */
    ck('la barre a bien ses deux côtés à toutes les largeurs',
       rangeesA.every((r) => r.deuxCotes === true),
       rangeesA.filter((r) => !r.deuxCotes).map((r) => r.largeur).join(', ') || 'les dix');
    ck('les outils finissent toujours avant que le lecteur commence',
       rangeesA.every((r) => r.ordre > 0),
       rangeesA.map((r) => r.largeur + ':' + r.ordre).join(' '));
    /* ET LA RANGÉE NE S'ÉTALE PAS D'UN BORD À L'AUTRE. Mesuré sur les
       maquettes : aux deux bords d'un vidéoprojecteur de 1920, il y a 656 px
       entre le dernier outil et le play, soit 68 cm sur un tableau de 2 m —
       une traversée à chaque étape du rejeu. Le bandeau la borne. */
    ck('et la rangée reste bornée à 1100 px, même sur un écran large',
       rangeesA.filter((r) => r.largeur >= 1280).every((r) => r.portee > 0 && r.portee <= 1100),
       rangeesA.filter((r) => r.largeur >= 1280).map((r) => r.largeur + ':' + r.portee).join(' '));
    await page.setViewportSize({ width: 1400, height: 950 });
    await page.waitForTimeout(220);
    /* LE DESSIN DES TOUCHES. « L'icône undo n'est pas jolie, arrondi moins le
       tour des icônes. » Le ↶ des polices est un crochet fin, plus maigre que
       tout ce qui l'entoure et posé trop haut dans sa touche ; et 16 px
       d'arrondi sur une touche de 44, c'est un galet. */
    const dessin17 = await page.evaluate(() => {
        const bar = document.getElementById('gmTableauBarre');
        const u = document.getElementById('gmTbUndo');
        const ru = u ? u.getBoundingClientRect() : null;
        const bt = Array.from(bar.querySelectorAll('button'));
        const rayons = bt.map((k) => parseFloat(getComputedStyle(k).borderTopLeftRadius) || 0);
        const svgs = bt.filter((k) => k.querySelector('svg')).length;
        return {
            undoDessine: !!(u && u.querySelector('svg')),
            undoGlyphe: u ? (u.textContent || '').trim() : 'pas de touche',
            undoL: ru ? Math.round(ru.width) : 0,
            undoH: ru ? Math.round(ru.height) : 0,
            undoIcone: u && u.querySelector('svg')
                ? Math.round(u.querySelector('svg').getBoundingClientRect().width) : 0,
            rayonMax: Math.max.apply(null, rayons),
            rayonMin: Math.min.apply(null, rayons),
            touches: bt.length, avecDessin: svgs,
        };
    });
    ck('la touche d\'annuler porte un dessin, et plus un glyphe de police',
       dessin17.undoDessine === true && dessin17.undoGlyphe === '',
       `dessin : ${dessin17.undoDessine}, texte restant : « ${dessin17.undoGlyphe} »`);
    /* ET ELLE RESTE CARRÉE. Avec le remplissage des touches à glyphe, le
       dessin la faisait 46 px pour 44 : une touche plus large que ses
       voisines dans une rangée de seize. */
    ck('et elle est carrée comme ses voisines, le dessin à la taille des autres',
       dessin17.undoL === dessin17.undoH && dessin17.undoL === 44
       && dessin17.undoIcone === 24,
       `${dessin17.undoL}×${dessin17.undoH} px, dessin de ${dessin17.undoIcone} px`);
    ck('les touches sont moins arrondies : 10 px et non 16',
       dessin17.rayonMax <= 10 && dessin17.rayonMin > 0,
       `arrondi de ${dessin17.rayonMin} à ${dessin17.rayonMax} px sur ${dessin17.touches} touches, `
       + `dont ${dessin17.avecDessin} dessinées`);

    /* ==================================================================
       18. LE CURSEUR DU REJEU COMPTE LES ÉTAPES, PAS LES OBJETS.

       « Le player avec le trait et les disques du slider c'est bizarre. »
       Mesuré avant : sur une figure de 89 objets à 12 étapes, le curseur allait
       de 0 à 89 par pas de 1 — quatre-vingt-dix positions pour douze étapes. On
       tirait le disque sur huit crans sans que rien ne bouge, puis la figure
       sautait. Et la tête de lecture, un trait de 4 px, se garait AU REPOS sur
       le disque de droite : on la prenait pour un défaut d'affichage.

       La sonde pose une figure dont elle connaît les étapes, puis vérifie
       trois choses qu'on ne peut pas confondre : la course du curseur, le fait
       que CHAQUE cran amène la figure à un état DIFFÉRENT, et la tête — cachée
       quand la figure est entière et qu'on ne joue pas, visible et mobile
       pendant la lecture.
       ================================================================== */
    console.log('\n=== 18. le curseur du rejeu compte les étapes ===');
    await page.evaluate(() => {
        const a = window.app;
        a.entities = [];
        for (let i = 0; i < 12; i++) a.createPointAt(260 + i * 50, 320);
        a.stepInstructions = { 3: 'un', 6: 'deux', 9: 'trois' };
        a.loopStartIndex = 0;
        a.loopEndIndex = a.entities.length;
        a.replayIndex = null;
        a.render();
    });
    await page.waitForTimeout(150);
    /* On ouvre les réglages SANS appuyer sur ▶ : un appui bref lit une étape,
       et la sonde mesurerait une tête de lecture allumée pour cette lecture-là
       au lieu de l'état de repos. */
    await page.evaluate(() => { window.app.ouvrirModaleRejeu(); });
    await page.waitForTimeout(300);
    const rj = () => page.evaluate(() => {
        const d = document.getElementById('gmTbDebut');
        const cr = document.getElementById('gmRjCrans');
        const t = document.getElementById('gmRjTete');
        return {
            bornes: window.app.bornesEtapes(),
            objets: window.app.entities.length,
            max: d ? d.max : null,
            crans: cr ? cr.childElementCount : -1,
            tete: t ? (getComputedStyle(t).display !== 'none') : null,
            teteX: t ? Math.round(t.getBoundingClientRect().left) : null,
            ouverte: !!document.querySelector('#gmRejeuModale.ouverte')
        };
    });
    const r18 = await rj();
    ck('la figure a bien cinq bornes pour douze objets',
       r18.bornes.length === 5 && r18.objets === 12,
       `bornes ${JSON.stringify(r18.bornes)} pour ${r18.objets} objets`);
    ck('le curseur va de 0 à 4, pas de 0 à 12',
       r18.max === String(r18.bornes.length - 1),
       `max = ${r18.max} (il faut ${r18.bornes.length - 1})`);
    ck('et la piste porte un cran par étape', r18.crans === r18.bornes.length,
       `${r18.crans} cran(s) pour ${r18.bornes.length} étapes`);
    /* CHAQUE CRAN DÉPLACE VRAIMENT LA FIGURE. C'est la mesure qui compte : un
       curseur juste en apparence mais qui rendrait deux fois le même état
       n'aurait rien réglé. La dernière position du début est réservée — le
       début ne peut pas être la fin — on compare donc les crans 0 à 3. */
    const etats = await page.evaluate(() => {
        const d = document.getElementById('gmTbDebut');
        const vus = [];
        for (let r = 0; r <= 3; r++) {
            d.value = String(r);
            d.dispatchEvent(new Event('input', { bubbles: true }));
            vus.push(window.app.replayIndex);
        }
        return vus;
    });
    ck('chaque cran amène la figure à un état différent',
       new Set(etats).size === etats.length,
       `états atteints : ${JSON.stringify(etats)}`);
    /* LA TÊTE DE LECTURE. Les deux moitiés comptent : cachée au repos sur une
       figure entière, visible ET MOBILE pendant la lecture. */
    await page.evaluate(() => {
        const a = window.app;
        if (a.isPlaying) a.pauseAnimation();
        a.playbackSpeed = 400;
        a.loopStartIndex = 0;
        a.loopEndIndex = a.entities.length;
        a.passageChoisiTableau = false;
        a.replayIndex = null;
        a.ouvrirModaleRejeu();
        a.majTableau(true);
    });
    await page.waitForTimeout(250);
    const repos = await rj();
    ck('au repos, sur une figure entière, la tête ne se voit pas',
       repos.tete === false && repos.ouverte === true,
       `visible : ${repos.tete}, réglages ouverts : ${repos.ouverte}`);
    await page.evaluate(() => {
        const a = window.app;
        a.replayIndex = 0;
        a.fastForward(0);
        a.lireToutTableau();
        a.ouvrirModaleRejeu();
    });
    await page.waitForTimeout(600);
    const lec1 = await rj();
    await page.waitForTimeout(1600);
    const lec2 = await rj();
    ck('pendant la lecture, elle se voit', lec1.tete === true && lec2.tete === true,
       `${lec1.tete} puis ${lec2.tete}`);
    ck('et elle avance', lec2.teteX > lec1.teteX,
       `x = ${lec1.teteX} puis ${lec2.teteX}`);
    await page.evaluate(() => { if (window.app.isPlaying) window.app.pauseAnimation(); });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    /* ==================================================================
       19. BOUGER UN OUTIL N'EST PAS UNE ÉTAPE
       « Quand on bouge un outil, le compteur d'étape (35/35) laisse place à
         un espace blanc. »
       Mesuré avant, figure de huit points : le compteur disait 8/8 ; la règle
       déplacée, il ne disait plus RIEN. Déplacer un instrument ajoute une
       ToolAnimation aux entités — c'est ainsi que le rejeu saura le reposer —
       donc la position passait de 8 à 9, quand les bornes d'étape ne comptent
       que les objets construits et s'arrêtent à 8. Le rang était cherché par
       égalité : rien à 9, donc − 1, donc vide. La même chose en déplaçant un
       simple point.
       Les deux moitiés comptent : le compteur ne doit pas se vider, ET il ne
       doit pas se mettre à compter une étape de plus — bouger sa règle n'est
       pas construire. On exige donc le MÊME texte qu'avant le geste.
       ================================================================== */
    console.log('\n=== 19. bouger un outil ne vide pas le compteur ===');
    await page.evaluate(() => {
        const a = window.app;
        if (!a.modeTableau) a.entrerTableau();
        a.entities = []; a.historyPast = []; a.historyFuture = [];
        a.stepInstructions = {};
        a.replayIndex = null;
        a.loopStartIndex = 0; a.loopEndIndex = 0;
        a.view = { x: 0, y: 0, zoom: 1 };
        a.setTool('move');
        for (let i = 0; i < 8; i++) a.createPointAt(300 + i * 60, 300 + (i % 2) * 70);
        if (!a.activeWidgets.ruler) a.toggleWidget('ruler');
        a.render(); a.majTableau(true);
    });
    await page.waitForTimeout(350);

    const lireRang = () => page.evaluate(() => ({
        texte: (document.getElementById('gmTableauRang') || {}).textContent || '',
        n: window.app.entities.length,
        dernier: window.app.entities.length
            ? window.app.entities[window.app.entities.length - 1].constructor.name : null,
    }));

    const rAvant = await lireRang();
    ck('le compteur dit bien quelque chose au départ', rAvant.texte === '8/8',
       `« ${rAvant.texte} »`);

    /* on prend la règle par son corps et on la pousse */
    const prise = await page.evaluate(() => {
        const a = window.app, w = a.rulerWidget;
        const g = w.toGlobal(200, 40);
        const rc = a.canvas.getBoundingClientRect(), v = a.view;
        return { x: rc.left + v.x + g.x * v.zoom, y: rc.top + v.y + g.y * v.zoom };
    });
    await page.mouse.move(prise.x, prise.y);
    await page.mouse.down();
    for (let i = 1; i <= 8; i++) {
        await page.mouse.move(prise.x + 10 * i, prise.y + 6 * i);
        await page.waitForTimeout(14);
    }
    await page.mouse.up();
    await page.waitForTimeout(350);
    await page.evaluate(() => window.app.majTableau(true));
    await page.waitForTimeout(150);

    const rApres = await lireRang();
    ck('la règle déplacée, le compteur ne se vide pas', rApres.texte !== '',
       rApres.texte === '' ? 'il est vide' : `« ${rApres.texte} »`);
    ck('et il dit toujours la même chose — bouger n\'est pas construire',
       rApres.texte === rAvant.texte,
       `${rAvant.texte} → ${rApres.texte}`);
    ck('l\'animation du déplacement est bien dans la figure',
       rApres.dernier === 'ToolAnimation' && rApres.n === rAvant.n + 1,
       `${rAvant.n} → ${rApres.n} objets, dernier ${rApres.dernier}`);

    /* et un POINT déplacé, qui ajoute la même sorte d'animation */
    const ptAvant = await lireRang();
    const surPoint = await page.evaluate(() => {
        const a = window.app;
        const P = a.entities.filter(e => e.constructor.name === 'Point')[2];
        const rc = a.canvas.getBoundingClientRect(), v = a.view;
        return { x: rc.left + v.x + P.x * v.zoom, y: rc.top + v.y + P.y * v.zoom };
    });
    await page.mouse.move(surPoint.x, surPoint.y);
    await page.mouse.down();
    for (let i = 1; i <= 6; i++) {
        await page.mouse.move(surPoint.x, surPoint.y - 8 * i);
        await page.waitForTimeout(14);
    }
    await page.mouse.up();
    await page.waitForTimeout(350);
    await page.evaluate(() => window.app.majTableau(true));
    await page.waitForTimeout(150);
    const ptApres = await lireRang();
    ck('un point déplacé ne vide pas le compteur non plus',
       ptApres.texte === ptAvant.texte && ptApres.texte !== '',
       `${ptAvant.texte} → « ${ptApres.texte} »`);

    /* le pas à pas continue de marcher par-dessus les animations */
    await page.evaluate(() => window.app.allerEtape(-1));
    await page.waitForTimeout(250);
    const rRecul = await lireRang();
    ck('le pas en arrière compte toujours juste', rRecul.texte === '7/8',
       `« ${rRecul.texte} »`);
    await page.evaluate(() => window.app.allerEtape(1));
    await page.waitForTimeout(250);
    const rAvance = await lireRang();
    ck('et le pas en avant y revient', rAvance.texte === '8/8', `« ${rAvance.texte} »`);

    /* ==================================================================
       20. LA GOMME TENUE, ET LES RÉGLAGES QUI SE FERMENT
       « Un appui long sur la gomme pour tout effacer (avec validation). »
       « Quand on a la fenêtre de réglage du trait ou le nom des points et que
         l'on clique ailleurs, même sur un outil, il faut que ça disparaisse. »
       Mesuré avant : l'appui long sur la gomme ne faisait RIEN — vider la
       feuille demandait de quitter le tableau. Et le réglage du trait ouvert,
       un clic sur un crayon, sur la règle, sur le stylo le laissait ouvert à
       chaque fois ; même un second appui SUR SA PROPRE TOUCHE, qui ne savait
       qu'ouvrir. Deux façons seulement de s'en débarrasser : la croix, ou
       toucher la feuille.
       Les deux moitiés comptent : la gomme doit toujours s'armer d'un appui
       bref, et le tiroir du rejeu doit GARDER ses compagnons — jouer, avancer,
       reculer — sans quoi il se fermerait sous la main qui s'en sert.
       ================================================================== */
    console.log('\n=== 20. la gomme tenue, et les réglages qui se ferment ===');
    const poserCinq = () => page.evaluate(() => {
        const a = window.app;
        if (!a.modeTableau) a.entrerTableau();
        a.entities = []; a.historyPast = []; a.historyFuture = [];
        a.stepInstructions = {}; a.replayIndex = null;
        a.setTool('segment');
        for (let i = 0; i < 5; i++) a.createPointAt(320 + i * 70, 320);
        if (!a.activeWidgets.ruler) a.toggleWidget('ruler');
        a.render(); a.majTableau(true);
    });
    const figure = () => page.evaluate(() => ({
        n: window.app.entities.length,
        outil: window.app.currentTool,
        regle: !!(window.app.activeWidgets || {}).ruler,
        tableau: !!window.app.modeTableau,
    }));
    const question = () => page.evaluate(() => {
        const m = document.getElementById('customModal');
        if (!m) return { vu: false };
        const z = (el) => parseInt(getComputedStyle(el).zIndex, 10) || 0;
        const barre = document.getElementById('gmTableauBarre');
        return {
            vu: getComputedStyle(m).display !== 'none',
            texte: (document.getElementById('modalMessage') || {}).textContent || '',
            devant: barre ? z(m) > z(barre) : null,
        };
    });
    const tenir = async (sel, ms) => {
        const c = await page.evaluate((s) => {
            const e = document.querySelector(s); if (!e) return null;
            const r = e.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }, sel);
        if (!c) return false;
        await page.mouse.move(c.x, c.y);
        await page.mouse.down();
        await page.waitForTimeout(ms);
        await page.mouse.up();
        await page.waitForTimeout(300);
        return true;
    };

    /* LA BOÎTE EST FERMÉE AVANT QU'ON DEMANDE. Une section précédente peut
       l'avoir laissée ouverte avec un autre texte : sans cette remise à zéro,
       la sonde relevait « Êtes-vous sûr ? » et déclarait que la question
       était posée DEVANT la barre — elle mesurait une boîte qui ne venait pas
       d'elle. On exige donc qu'elle soit fermée d'abord. */
    const refermerBoite = () => page.evaluate(() => {
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
    });
    const cliquerSiVisible = async (sel) => page.evaluate((s) => {
        const e = document.querySelector(s);
        if (!e || !e.offsetParent) return false;
        e.click();
        return true;
    }, sel);

    await poserCinq();
    await refermerBoite();
    await page.waitForTimeout(250);
    ck('la boîte de question est bien fermée avant qu\'on demande',
       (await question()).vu === false);
    await tenir('#gmTbGomme', 800);
    const q20 = await question();
    const f20 = await figure();
    ck('l\'appui long sur la gomme pose la question',
       q20.vu === true && /tout effacer/i.test(q20.texte), `« ${q20.texte} »`);
    ck('et la question passe DEVANT la barre du tableau',
       q20.vu === true && q20.devant === true);
    ck('rien n\'est effacé tant qu\'on n\'a pas répondu', f20.n === 5, f20.n + ' objets');

    /* On répond « annuler » par un clic RÉEL, mais sans mourir si le bouton
       n'est pas là : une sonde doit échouer, pas rester pendue. */
    const annuleVu = await cliquerSiVisible('#customModal .modal-cancel');
    await page.waitForTimeout(300);
    ck('la question offre bien un « annuler »', annuleVu === true);
    await refermerBoite();
    const fAnnule = await figure();
    ck('« annuler » ne perd rien', fAnnule.n === 5, fAnnule.n + ' objets');
    ck('et ne laisse pas la gomme armée derrière elle',
       fAnnule.outil !== 'delete', 'outil = ' + fAnnule.outil);

    await tenir('#gmTbGomme', 800);
    const confirmeVu = await cliquerSiVisible('#btnModalConfirm');
    await page.waitForTimeout(450);
    ck('et un « confirmer »', confirmeVu === true);
    await refermerBoite();
    const fVide = await figure();
    ck('« confirmer » vide la feuille', fVide.n === 0, fVide.n + ' objets');
    ck('et range les instruments — une feuille vide est une table nette',
       fVide.regle === false, 'règle sortie : ' + fVide.regle);
    ck('sans quitter le tableau', fVide.tableau === true);

    /* l'appui BREF garde son sens : la gomme s'arme, et se repose */
    await poserCinq();
    await refermerBoite();
    await page.waitForTimeout(250);
    await tenir('#gmTbGomme', 80);
    await refermerBoite();
    const fBref = await figure();
    ck('un appui bref arme toujours la gomme', fBref.outil === 'delete',
       'outil = ' + fBref.outil);
    await tenir('#gmTbGomme', 80);
    const fBref2 = await figure();
    ck('et un second la repose', fBref2.outil !== 'delete', 'outil = ' + fBref2.outil);
    ck('aucun des deux appuis brefs n\'a effacé la figure', fBref2.n === 5,
       fBref2.n + ' objets');

    /* les réglages se ferment dès qu'on fait autre chose */
    const ouvert = () => page.evaluate(() => ({
        trait: window.app.modaleTraitOuverte(),
        noms: window.app.modaleNomsOuverte(),
        rejeu: window.app.modaleRejeuOuverte(),
    }));
    await clicTb('#gmTbPointilles');
    ck('le réglage du trait s\'ouvre', (await ouvert()).trait === true);
    await clicTb('#gmTbCrayon');
    ck('un clic sur le crayon le ferme', (await ouvert()).trait === false);
    await clicTb('#gmTbCrayon');
    await clicTb('#gmTbPointilles');
    await clicTb('#gmTbInstr-ruler');
    ck('un clic sur un instrument le ferme', (await ouvert()).trait === false);
    await clicTb('#gmTbPointilles');
    await clicTb('#gmTbPointilles');
    ck('et sa propre touche le referme', (await ouvert()).trait === false);

    await clicTb('#gmTbNoms');
    ck('le réglage des noms s\'ouvre', (await ouvert()).noms === true);
    await clicTb('#gmTbGomme');
    ck('un clic sur la gomme le ferme', (await ouvert()).noms === false);
    await clicTb('#gmTbNoms');
    await clicTb('#gmTbNoms');
    ck('et sa propre touche le referme', (await ouvert()).noms === false);
    await page.evaluate(() => { if (window.app.currentTool === 'delete') window.app.setTool('segment'); });

    /* le tiroir du rejeu garde ses compagnons */
    await clicTb('#gmTbPlay');
    await page.waitForTimeout(300);
    ck('▶ ouvre le tiroir du rejeu', (await ouvert()).rejeu === true);
    await clicTb('#gmTbNext');
    await page.waitForTimeout(250);
    ck('« suivant » ne le ferme pas — c\'est pour ça qu\'on l\'a ouvert',
       (await ouvert()).rejeu === true);
    await clicTb('#gmTbInstr-ruler');
    await page.waitForTimeout(250);
    ck('mais prendre un instrument le ferme', (await ouvert()).rejeu === false);
    await page.evaluate(() => {
        const a = window.app;
        if (a.isPlaying && a.stopAnimation) a.stopAnimation();
        a.replayIndex = null;
    });
    await page.waitForTimeout(200);

    /* ====================================================================
       21. L'AIMANT S'ÉTEINT ET SE RALLUME, SANS QUITTER LE TABLEAU
       « On avait pas parlé sur cet écran de l'activation désactivation de
         l'aimant ? » — si, et ça n'avait jamais été fait.
       Mesuré avant : au tableau, isObjectMagnetActive vaut true et le bouton
       qui le bascule n'est pas visible. L'aimant était allumé pour toujours.
       On ne mesure pas la touche : on mesure CE QUE L'AIMANT FAIT. Le point
       fantôme — celui sur lequel le tracé va se poser — doit apparaître
       jusqu'à une dizaine de pixels quand l'aimant est allumé, et NE JAMAIS
       apparaître quand il est éteint. Les deux moitiés comptent.
       ==================================================================== */
    console.log('\n=== 21. l\'aimant s\'éteint et se rallume ===');
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.selectedEntities = []; a.creationStartPoint = null;
        a.historyPast = []; a.historyFuture = [];
        if (!a.isObjectMagnetActive) a.basculerAimantObjet();
        a.createPointAt(400, 300); a.setTool('segment'); a.render();
        if (a.majTableau) a.majTableau(true);
    });
    await page.waitForTimeout(250);
    const toucheAimant = async () => page.evaluate(() => {
        const k = document.getElementById('gmTbAimant');
        const ed = document.getElementById('btnMagnetObject');
        return { existe: !!k, vue: !!(k && k.offsetParent),
                 allumee: !!(k && k.classList.contains('actif')),
                 barree: !!(k && k.innerHTML.indexOf('<line') >= 0),
                 aimant: !!window.app.isObjectMagnetActive,
                 editeur: !!(ed && ed.classList.contains('active')) };
    });
    const fantome = async (ecart) => {
        const q = await page.evaluate((d) => {
            const a = window.app, r = a.canvas.getBoundingClientRect(), v = a.view;
            return { x: r.left + v.x + (400 + d) * v.zoom, y: r.top + v.y + 300 * v.zoom };
        }, ecart);
        await page.mouse.move(q.x - 40, q.y - 40);
        await page.mouse.move(q.x, q.y, { steps: 5 });
        await page.waitForTimeout(110);
        return page.evaluate(() => {
            const g = window.app.ghostSnapPoint;
            return g ? Math.round(g.x) + ',' + Math.round(g.y) : null;
        });
    };
    const a21 = await toucheAimant();
    ck('une touche d\'aimant est posée sur la barre du tableau',
       a21.existe === true && a21.vue === true, JSON.stringify(a21));
    ck('allumée, elle le dit — et rien ne la barre',
       a21.aimant === true && a21.allumee === true && a21.barree === false,
       JSON.stringify(a21));
    const colleOn = [await fantome(3), await fantome(9)];
    ck('aimant allumé : le point fantôme apparaît à 3 px et à 9 px',
       colleOn.every((v) => v === '400,300'), JSON.stringify(colleOn));
    ck('et il lâche quand on s\'éloigne — l\'aimant a une portée, pas tout l\'écran',
       (await fantome(40)) === null);

    /* L'AIMANT A DEUX CHOSES À DIRE, et on les choisit dans son tiroir.
       « En fait l'aimant ça peut être aussi le quadrillage, donc un clic
         dessus et le choix. » */
    const choixAimant = async (quoi, on) => {
        await clicTb('#gmTbAimant');
        const sel = `.gm-am-${quoi}[data-on="${on ? 1 : 0}"]`;
        const vu = await page.evaluate((s2) => {
            const b = document.querySelector(s2);
            return !!(b && b.offsetParent);
        }, sel);
        if (vu) await page.click(sel);
        await page.waitForTimeout(180);
        await clicTb('#gmTbAimant');
        return vu;
    };
    const tiroir21 = await page.evaluate(() => {
        const m = document.getElementById('gmAimantModale');
        return { ouvert: !!(m && m.classList.contains('ouverte')) };
    });
    ck('au repos, le tiroir de l\'aimant ne prend pas de place', tiroir21.ouvert === false);
    await clicTb('#gmTbAimant');
    const t21 = await page.evaluate(() => {
        const m = document.getElementById('gmAimantModale');
        const r = m ? m.getBoundingClientRect() : null;
        const barre = document.getElementById('gmTableauBarre');
        const b = document.getElementById('gmTbAimant');
        return {
            ouvert: !!(m && m.classList.contains('ouverte')),
            h: r ? Math.round(r.height) : 0, l: r ? Math.round(r.width) : 0,
            surLaBarre: (r && barre) ? Math.round(window.innerHeight - barre.offsetHeight - r.bottom) : null,
            ecartAuBouton: (r && b) ? Math.round(Math.abs((r.left + r.width / 2)
                - (b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2))) : null,
            lignes: Array.from(m ? m.querySelectorAll('.gm-nm-label') : [])
                .map((x) => String(x.textContent || '').trim()),
            allumes: Array.from(m ? m.querySelectorAll('.actif') : [])
                .map((x) => String(x.textContent || '').trim()),
        };
    });
    ck('la touche ouvre son tiroir juste au-dessus d\'elle, et il tient dans 240 px',
       t21.ouvert === true && t21.h <= 240 && t21.surLaBarre >= 0 && t21.surLaBarre <= 40
       && t21.ecartAuBouton <= 400,
       `${t21.l}×${t21.h} px, à ${t21.surLaBarre} px au-dessus de la barre, `
       + `centre à ${t21.ecartAuBouton} px du bouton`);
    ck('il offre les deux aimants, et pas un de plus',
       t21.lignes.length === 2 && t21.lignes.indexOf('Les objets') >= 0
       && t21.lignes.indexOf('Le quadrillage') >= 0, t21.lignes.join(' · ') || 'aucune ligne');
    ck('et il dit l\'état où l\'on est : les objets collent, le quadrillage non',
       t21.allumes.length === 2 && t21.allumes[0] === 'Collant' && t21.allumes[1] === 'Libre',
       t21.allumes.join(' · '));
    await clicTb('#gmTbAimant');

    /* LES OBJETS : on les libère, et le point fantôme disparaît. */
    const vuObjets = await choixAimant('objets', false);
    const b21 = await toucheAimant();
    ck('le choix « Libre » des objets est bien dans le tiroir', vuObjets === true);
    ck('les objets libérés, la touche se barre',
       b21.aimant === false && b21.allumee === false && b21.barree === true,
       JSON.stringify(b21));
    ck('le bouton de l\'éditeur dit la même chose — un seul aimant, deux touches',
       b21.editeur === false, JSON.stringify(b21));
    const colleOff = [await fantome(3), await fantome(6), await fantome(9)];
    ck('objets libres : plus aucun point fantôme, à aucune distance',
       colleOff.every((v) => v === null), JSON.stringify(colleOff));

    /* LE QUADRILLAGE : on mesure OÙ TOMBE LE POINT, et non ce que dit le
       drapeau. Posé à 4 px d'un nœud, il doit s'y ranger ; le nœud le plus
       proche de (404 ; 296) est (400 ; 300). */
    const poserA = async (wx, wy) => {
        await page.evaluate(() => {
            const a = window.app;
            a.entities = []; a.selectedEntities = []; a.creationStartPoint = null;
            a.setTool('point'); a.render();
        });
        const q = await page.evaluate((c) => {
            const a = window.app, r = a.canvas.getBoundingClientRect(), v = a.view;
            return { x: r.left + v.x + c[0] * v.zoom, y: r.top + v.y + c[1] * v.zoom };
        }, [wx, wy]);
        await page.mouse.move(q.x - 50, q.y - 50);
        await page.mouse.move(q.x, q.y, { steps: 4 });
        await page.waitForTimeout(60);
        await page.mouse.down(); await page.mouse.up();
        await page.waitForTimeout(150);
        return page.evaluate(() => {
            const pts = window.app.entities.filter((e) => e.constructor.name === 'Point');
            if (!pts.length) return 'aucun point';
            const p2 = pts[pts.length - 1];
            return Math.round(p2.x) + ',' + Math.round(p2.y);
        });
    };
    const libre = await poserA(404, 296);
    ck('quadrillage libre : le point reste où on l\'a posé', libre === '404,296', libre);
    const vuGrille = await choixAimant('grille', true);
    ck('le choix « Collant » du quadrillage est bien dans le tiroir', vuGrille === true);
    const colle = await poserA(404, 296);
    ck('quadrillage collant : le point se range sur le nœud', colle === '400,300', colle);
    const loin = await poserA(425, 322);
    ck('mais seulement s\'il en est près — à 25 px il reste libre',
       loin === '425,322', loin);
    const g21 = await page.evaluate(() => {
        const k = document.getElementById('gmTbAimant');
        const ed = document.getElementById('btnMagnetGrid');
        return { grille: !!window.app.isGridMagnetActive,
                 objets: !!window.app.isObjectMagnetActive,
                 allumee: !!(k && k.classList.contains('actif')),
                 barree: !!(k && k.innerHTML.indexOf('<line') >= 0),
                 editeurGrille: !!(ed && ed.classList.contains('active')) };
    });
    ck('un seul aimant colle, et la touche n\'est plus barrée',
       g21.grille === true && g21.objets === false && g21.allumee === true
       && g21.barree === false, JSON.stringify(g21));
    ck('et le bouton quadrillage de l\'éditeur suit lui aussi',
       g21.editeurGrille === true, JSON.stringify(g21));

    await choixAimant('grille', false);
    await choixAimant('objets', true);
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.createPointAt(400, 300); a.setTool('segment'); a.render();
    });
    await page.waitForTimeout(150);
    const c21 = await toucheAimant();
    ck('on revient comme on était : les objets collent de nouveau',
       c21.aimant === true && c21.allumee === true && c21.barree === false,
       JSON.stringify(c21));
    ck('et le bouton de l\'éditeur se rallume avec lui', c21.editeur === true);
    ck('le point fantôme est revenu', (await fantome(3)) === '400,300');

    /* ====================================================================
       22. LES DIX CRAYONS DANS LEUR TIROIR
       « Je pense que pour les couleurs, il faut cliquer, elle s'affiche
         au-dessus et on choisit, ça libèrera de l'espace. »
       Ce que la sonde mesure ici, c'est la PLACE RENDUE et le chemin ;
       que le crayon trace de la bonne couleur est mesuré en section 7,
       par ce même chemin.
       ==================================================================== */
    console.log('\n=== 22. les dix crayons dans leur tiroir ===');
    await clicTb('#gmTbCrayon');
    const cr22 = await page.evaluate(() => {
        const m = document.getElementById('gmCrayonsModale');
        const r = m ? m.getBoundingClientRect() : null;
        const barre = document.getElementById('gmTableauBarre');
        const b = document.getElementById('gmTbCrayon');
        const ch = Array.from(document.querySelectorAll('#gmCrayonsChoix button'));
        return {
            ouvert: !!(m && m.classList.contains('ouverte')),
            h: r ? Math.round(r.height) : 0, l: r ? Math.round(r.width) : 0,
            surLaBarre: (r && barre) ? Math.round(window.innerHeight - barre.offsetHeight - r.bottom) : null,
            ecartAuBouton: (r && b) ? Math.round(Math.abs((r.left + r.width / 2)
                - (b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2))) : null,
            nb: ch.length, vus: ch.filter((x) => x.offsetParent).length,
            cible: ch.length ? Math.min.apply(null, ch.map((x) =>
                Math.round(x.getBoundingClientRect().width))) : 0,
            touchesBarre: Array.from(barre.querySelectorAll('button'))
                .filter((x) => x.offsetParent).length,
        };
    });
    ck('la touche du crayon ouvre les dix, juste au-dessus d\'elle',
       cr22.ouvert === true && cr22.nb === 10 && cr22.vus === 10
       && cr22.surLaBarre >= 0 && cr22.surLaBarre <= 40 && cr22.ecartAuBouton <= 400,
       `${cr22.l}×${cr22.h} px, ${cr22.vus} crayons, à ${cr22.surLaBarre} px de la barre`);
    /* UN CRAYON QU'ON CHOISIT À TROIS MÈTRES NE DOIT PAS RÉTRÉCIR : il garde
       la taille qu'il avait dans la barre. */
    ck('et chaque crayon garde sa cible de 54 px', cr22.cible >= 44,
       `le plus petit : ${cr22.cible} px`);
    /* DIX-HUIT DEPUIS LA TOUCHE DU PLEIN ÉCRAN — « rajoute aussi dans le mode
       nu un bouton plein écran ». Ce compte était épinglé à dix-sept, et c'est
       cette assertion-ci qui a attrapé l'ajout : elle a rougi avant que je
       n'aie rien dit. On le relève à dix-huit en le DISANT, et la section 28
       mesure que la rangée tient toujours — un compte relevé sans mesurer la
       rangée aurait caché une barre à deux étages. */
    ck('la barre, elle, porte dix-huit touches', cr22.touchesBarre === 18,
       `${cr22.touchesBarre} touches`);
    await page.click('#gmTbCrayon-2');
    await page.waitForTimeout(200);
    const cr23 = await page.evaluate(() => {
        const m = document.getElementById('gmCrayonsModale');
        const mine = document.querySelector('#gmTbCrayon .gm-crayon-mine path');
        return { ouvert: !!(m && m.classList.contains('ouverte')),
                 couleur: String((window.app.globalStyle || {}).color || '').toLowerCase(),
                 mineDeLaBarre: mine ? String(mine.getAttribute('fill')).toLowerCase() : null };
    });
    ck('choisir un crayon referme le tiroir — c\'est pour ça qu\'on l\'a ouvert',
       cr23.ouvert === false, `ouvert : ${cr23.ouvert}`);
    ck('et la touche de la barre devient CE crayon',
       cr23.couleur === '#2980b9' && cr23.mineDeLaBarre === '#2980b9',
       `trait ${cr23.couleur}, mine de la barre ${cr23.mineDeLaBarre}`);
    /* ET LE TIROIR SE FERME COMME LES AUTRES : toucher ailleurs le referme. */
    await clicTb('#gmTbCrayon');
    await clicTb('#gmTbGomme');
    const cr24 = await page.evaluate(() => {
        const m = document.getElementById('gmCrayonsModale');
        return !!(m && m.classList.contains('ouverte'));
    });
    ck('un clic sur un outil le referme, comme les autres réglages', cr24 === false);
    await page.evaluate(() => {
        if (window.app.currentTool === 'delete') window.app.setTool('segment');
    });

    /* ====================================================================
       23. LE GESTE QUI RANGE UN RÉGLAGE NE FAIT QUE LE RANGER
       « Quand une fenêtre est ouverte, pour moi si on clique sur le canvas,
         ça ferme juste la fenêtre, ça ne met pas de point. »
       Mesuré avant : les QUATRE tiroirs se fermaient en posant un point.
       Les deux moitiés comptent : ce geste-là ne crée rien, et le geste
       SUIVANT construit comme toujours — sans quoi on aurait réparé la
       fenêtre en cassant la feuille.
       ==================================================================== */
    console.log('\n=== 23. ranger un réglage ne pose pas de point ===');
    const compte = () => page.evaluate(() => ({
        n: window.app.entities.length,
        tiroirs: ['Trait', 'Noms', 'Rejeu', 'Crayons', 'Aimant']
            .filter((x) => window.app['modale' + x + 'Ouverte']()).join(',') || 'aucun',
    }));
    const videLaFeuille = () => page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.selectedEntities = []; a.creationStartPoint = null;
        a.historyPast = []; a.historyFuture = [];
        a.setTool('point'); a.render();
    });
    for (const [nom, touche] of [['les noms des points', '#gmTbNoms'],
                                 ['le trait', '#gmTbPointilles'],
                                 ['les crayons', '#gmTbCrayon'],
                                 ['l\'aimant', '#gmTbAimant']]) {
        await videLaFeuille();
        await clicTb(touche);
        const avant = await compte();
        await page.mouse.click(300, 300);
        await page.waitForTimeout(220);
        const apres = await compte();
        ck(`${nom} : l'appui range la boîte et ne pose RIEN`,
           avant.tiroirs !== 'aucun' && apres.tiroirs === 'aucun' && apres.n === 0,
           `ouvert : ${avant.tiroirs} · après : ${apres.tiroirs}, ${apres.n} objet(s)`);
    }
    /* ET LE GESTE SUIVANT CONSTRUIT. On n'a pas éteint la feuille. */
    await page.mouse.click(360, 300);
    await page.waitForTimeout(220);
    const suite23 = await compte();
    ck('et le geste suivant pose son point, comme toujours', suite23.n === 1,
       `${suite23.n} objet(s)`);
    /* MAIS UN GLISSEMENT TRACE. La sonde l'a montré du premier coup : on
       choisit « Épais » dans le tiroir du trait, qui reste ouvert, et le
       trait épais qu'on tire aussitôt était avalé. L'appui est mis en
       attente, et s'il part en glissement il est REJOUÉ depuis son point de
       départ — le trait part d'où la main est partie, pas d'où elle en est. */
    await videLaFeuille();
    await page.evaluate(() => window.app.setTool('segment'));
    await clicTb('#gmTbNoms');
    const depart23 = await page.evaluate(() => {
        const a = window.app, r = a.canvas.getBoundingClientRect(), v = a.view;
        return { x: Math.round((300 - r.left - v.x) / v.zoom),
                 y: Math.round((650 - r.top - v.y) / v.zoom) };
    });
    await tirer(300, 650, 200, 50);
    const glisse23 = await compte();
    const trait23 = await page.evaluate(() => {
        const sg = window.app.entities.filter((e) => e instanceof Segment).pop();
        return sg ? { x: Math.round(sg.p1.x), y: Math.round(sg.p1.y) } : null;
    });
    ck('un glissement, lui, range la boîte ET trace — on voulait tracer',
       glisse23.n > 0 && glisse23.tiroirs === 'aucun', JSON.stringify(glisse23));
    ck('et le trait part d\'où la main est partie, pas d\'où elle en est',
       !!trait23 && Math.abs(trait23.x - depart23.x) <= 2
       && Math.abs(trait23.y - depart23.y) <= 2,
       `départ de la main (${depart23.x} ; ${depart23.y}), départ du trait `
       + `${trait23 ? `(${trait23.x} ; ${trait23.y})` : 'aucun trait'}`);
    /* PRENDRE UN INSTRUMENT PAR-DESSUS UN RÉGLAGE OUVERT LE PREND QUAND MÊME.
       Le verrou est posé APRÈS la saisie des instruments : la règle se prend
       du premier coup, réglage ouvert ou non. */
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = []; a.historyFuture = [];
        if (!a.activeWidgets.ruler) a.toggleWidget('ruler');
        a.setTool('segment'); a.render();
    });
    await page.waitForTimeout(200);
    const r23a = await page.evaluate(() => Math.round(window.app.rulerWidget.x));
    await clicTb('#gmTbNoms');
    const prise23 = await page.evaluate(() => {
        const a = window.app, w = a.rulerWidget;
        const r = a.canvas.getBoundingClientRect(), v = a.view;
        const g = w.toGlobal(200, 25);
        return { x: r.left + v.x + g.x * v.zoom, y: r.top + v.y + g.y * v.zoom };
    });
    await page.mouse.move(prise23.x, prise23.y);
    await page.mouse.down();
    await page.mouse.move(prise23.x + 90, prise23.y, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(220);
    const r23b = await page.evaluate(() => ({
        x: Math.round(window.app.rulerWidget.x),
        tiroir: window.app.modaleNomsOuverte(),
    }));
    ck('la règle se prend du premier coup, même par-dessus un réglage ouvert',
       r23b.x === r23a + 90 && r23b.tiroir === false,
       `${r23a} → ${r23b.x} px (il fallait ${r23a + 90}), tiroir ouvert : ${r23b.tiroir}`);
    await page.evaluate(() => {
        const a = window.app;
        if (a.activeWidgets.ruler) a.toggleWidget('ruler');
        a.entities = []; a.historyPast = []; a.historyFuture = [];
        a.setTool('segment'); a.render();
    });
    await page.waitForTimeout(150);

    /* On rend le tableau tel qu'on l'a trouvé : la section suivante y ENTRE,
       et son bouton n'est pas visible quand on y est déjà. Une sonde qui laisse
       traîner son état fait échouer la suivante pour une raison qui n'a rien à
       voir avec ce qu'elle mesure. */
    await page.evaluate(() => {
        const a = window.app;
        a.replayIndex = null;
        if (a.activeWidgets.ruler) a.toggleWidget('ruler');
        a.entities = []; a.historyPast = []; a.historyFuture = [];
        a.render();
    });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    console.log('\n=== 16. Échap est la sortie de secours ===');
    await clicTb('#btn-tableau');
    await page.waitForTimeout(150);
    const e6 = await ecran();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    const e7 = await ecran();
    ck('Échap sort du tableau', e6.tableau === true && e7.tableau === false,
       `tableau ${e6.tableau} puis ${e7.tableau}`);

    /* ======================================================================
       24. LE FOND DE LA FEUILLE, EN CYCLE. « Rajoute un bouton cycle pour le
       fond d'écran (grille / séyes et ce que l'on a déjà). » Les cinq fonds
       existaient dans l'éditeur ; au tableau il fallait SORTIR du mode pour
       passer du quadrillage au séyes.

       ON NE MESURE PAS LE DRAPEAU, ON MESURE LA FEUILLE. Lire gridMode ne
       prouverait rien : un bouton qui change un nombre sans rien redessiner
       passerait au vert. On compte donc les pixels PEINTS du canevas — ni
       transparents, ni blancs — et la teinte qui domine, et l'on exige que
       les cinq fonds laissent cinq signatures différentes.
       ====================================================================== */
    console.log('\n=== 24. le fond de la feuille, en cycle ===');
    await clicTb('#btn-tableau');
    await page.waitForTimeout(250);
    const fondDepart = await page.evaluate(() => window.app.gridMode | 0);
    await page.evaluate(() => {
        window.app.gridMode = 0;
        window.app.cmScale = 1.0;
        window.app.render();
        window.app.majTableau(true);
    });
    await page.waitForTimeout(200);
    const signature = () => page.evaluate(() => {
        const a = window.app;
        const x = a.canvas.getContext('2d');
        const L = 300, H = 220;
        const d = x.getImageData(60, 60, L, H).data;
        let peints = 0;
        const cpt = {};
        for (let i = 0; i < d.length; i += 4) {
            const blanc = d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250;
            if (d[i + 3] > 0 && !blanc) {
                peints += 1;
                const k = d[i] + ',' + d[i + 1] + ',' + d[i + 2];
                cpt[k] = (cpt[k] || 0) + 1;
            }
        }
        const tri = Object.entries(cpt).sort((u, v) => v[1] - u[1])[0];
        const bf = document.getElementById('gmTbFond');
        const be = document.getElementById('btnGrid');
        return { mode: a.gridMode | 0, peints, teinte: tri ? tri[0] : 'aucune',
                 cm: a.cmScale, objets: a.entities.length,
                 dessin: bf ? bf.innerHTML : '', libelle: bf ? bf.getAttribute('aria-label') : '',
                 editeur: be ? (be.innerText || '').trim() : '' };
    });
    const f24 = [await signature()];
    for (let i = 0; i < 5; i += 1) {
        const pris = await clicTb('#gmTbFond');
        if (!pris) break;
        await page.waitForTimeout(220);
        f24.push(await signature());
    }
    ck('la touche du fond existe, et cinq appuis font cinq fonds', f24.length === 6,
       `${f24.length - 1} appui(s) sur six attendus`);
    ck('elle avance d\'un fond à chaque appui, et revient au premier',
       f24.map((f) => f.mode).join('') === '012340',
       'fonds traversés : ' + f24.map((f) => f.mode).join(' → '));
    /* LES CINQ FONDS LAISSENT CINQ TRACES DIFFÉRENTES sur la feuille. Mesuré :
       les carreaux 4944 pixels gris, les points 384 bleutés, l'isométrique
       7608, l'uni AUCUN, le séyes 10802 dont le violet domine. */
    const sig24 = f24.slice(0, 5).map((f) => f.peints + '@' + f.teinte);
    ck('et chacun laisse une trace différente sur la feuille',
       f24.length === 6 && new Set(sig24).size === 5,
       sig24.join('  |  '));
    const uni = f24.find((f) => f.mode === 3);
    ck('le fond « rien du tout » ne peint rien, et lui seul',
       !!uni && uni.peints === 0 && f24.filter((f) => f.peints === 0).length === 1,
       uni ? `uni : ${uni.peints} pixel(s) peint(s)` : 'le fond uni n\'a pas été atteint');
    const seyes = f24.find((f) => f.mode === 4);
    ck('le séyes règle aussi l\'échelle, comme dans l\'éditeur',
       !!seyes && seyes.cm === 0.8 && f24.filter((f) => f.mode !== 4).every((f) => f.cm === 1),
       f24.map((f) => f.mode + ':' + f.cm).join(' '));
    /* L'ICÔNE EST LE FOND, pas le symbole d'un réglage : elle doit donc
       changer avec lui, sans quoi on appuie à l'aveugle. */
    ck('l\'icône de la touche change avec le fond',
       f24.length === 6 && new Set(f24.slice(0, 5).map((f) => f.dessin)).size === 5,
       f24.slice(0, 5).map((f) => f.dessin.length + ' car.').join(' / '));
    ck('et elle le dit à voix haute',
       f24.slice(0, 5).every((f) => /fond de la feuille/.test(f.libelle || ''))
       && new Set(f24.slice(0, 5).map((f) => f.libelle)).size === 5,
       (f24[0].libelle || 'aucun libellé'));
    /* UN SEUL FOND, DEUX BOUTONS. Celui de l'éditeur doit suivre, sans quoi
       il mentirait dès qu'on sort du tableau. */
    /* Le bouton de l'éditeur porte une icône SVG tant qu'on n'y a pas
       touché ; il prend son glyphe au premier changement. On lit donc les
       cinq fonds ATTEINTS par la touche du tableau, pas l'état de départ. */
    ck('le bouton de l\'éditeur dit le même fond',
       f24.length === 6 && f24.slice(1).every((f, i) => f.editeur === ['\u2059', '\u25b3', '\u25a1', '\ud83d\udcd6', '\u25a6'][i]),
       f24.slice(1).map((f) => f.mode + ':' + f.editeur).join(' '));
    ck('et changer de fond ne crée rien sur la feuille',
       f24.length === 6 && f24.every((f) => f.objets === f24[0].objets),
       f24.map((f) => f.objets).join(' → ') + ' objet(s)');
    await page.evaluate((m) => {
        window.app.gridMode = m;
        window.app.cmScale = (m === 4) ? 0.8 : 1.0;
        window.app.render();
    }, fondDepart);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);

    /* ======================================================================
       25. LE TIROIR DU REJEU : CONDUIRE LA LECTURE À LA MAIN. « On ne peut
       déplacer le curseur rouge », « pas la possibilité d'aller à la fin
       direct (comme un bouton stop) », « la boule du slide ne cache pas le
       trait rouge sur les extrémités ».

       ON NE MESURE PAS replayIndex, ON MESURE LA FIGURE. Un rang qui change
       sans que la feuille change n'aurait rien réglé : on compte donc les
       pixels PEINTS du canevas à chaque position, et l'on exige que trois
       positions laissent trois quantités d'encre différentes, croissantes
       avec le rang. Les deux moitiés comptent aussi : glisser sur la piste
       ne doit RIEN créer, et le tiroir doit rester ouvert.
       ====================================================================== */
    console.log('\n=== 25. conduire la lecture à la main ===');
    await clicTb('#btn-tableau');
    await page.waitForTimeout(250);
    await page.evaluate(() => {
        const a = window.app;
        a.entities = [];
        for (let i = 0; i < 12; i++) a.createPointAt(260 + i * 50, 320);
        a.stepInstructions = {};
        a.loopStartIndex = 0;
        a.loopEndIndex = a.entities.length;
        a.replayIndex = null;
        a.passageChoisiTableau = false;
        a.render();
        a.ouvrirModaleRejeu();
        a.majTableau(true);
    });
    await page.waitForTimeout(350);
    const encre25 = () => page.evaluate(() => {
        const a = window.app;
        const x = a.canvas.getContext('2d');
        const d = x.getImageData(240, 280, 680, 90).data;
        let peints = 0;
        for (let i = 0; i < d.length; i += 4) {
            const blanc = d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250;
            if (d[i + 3] > 0 && !blanc) peints += 1;
        }
        const t = document.getElementById('gmRjTete');
        const pos = (a.replayIndex === null || a.replayIndex === undefined)
            ? a.entities.length : a.replayIndex;
        return { peints, pos, objets: a.entities.length, joue: !!a.isPlaying,
                 tete: t ? t.classList.contains('lit') : null,
                 teteX: t ? t.style.left : '',
                 ouverte: !!document.querySelector('#gmRejeuModale.ouverte') };
    });
    const piste25 = await page.evaluate(() => {
        const g = document.getElementById('gmRjGlisse');
        if (!g) return null;
        const r = g.getBoundingClientRect();
        return (r.width > 0) ? { x: r.left, y: r.top + r.height / 2, l: r.width } : null;
    });
    ck('la piste du rejeu offre une bande qu\'on peut saisir',
       !!piste25 && piste25.l > 100, piste25 ? `${Math.round(piste25.l)} px de large` : 'absente');
    const vus25 = [];
    if (piste25) {
        /* UN VRAI GLISSEMENT : on enfonce au milieu, puis on promène le doigt
           sans le lever. C'est le geste décrit, et c'est la capture du pointeur
           qui permet d'atteindre les bouts, que les boules recouvrent. */
        await page.mouse.move(piste25.x + piste25.l * 0.5, piste25.y);
        await page.mouse.down();
        await page.waitForTimeout(160);
        vus25.push(await encre25());
        for (const f of [0.82, 0.18, 0.0, 1.0]) {
            await page.mouse.move(piste25.x + piste25.l * f, piste25.y, { steps: 6 });
            await page.waitForTimeout(160);
            vus25.push(await encre25());
        }
        await page.mouse.up();
        await page.waitForTimeout(150);
    }
    ck('enfoncer au milieu de la piste pose la lecture à mi-figure',
       vus25.length === 5 && vus25[0].pos > 3 && vus25[0].pos < 9,
       vus25.length ? `étape ${vus25[0].pos} sur ${vus25[0].objets}` : 'aucune mesure');
    ck('et le doigt qui glisse emmène la figure avec lui',
       vus25.length === 5 && vus25[1].peints > vus25[0].peints
       && vus25[2].peints < vus25[0].peints,
       vus25.map((v) => v.pos + ':' + v.peints + 'px').join(' '));
    ck('les deux bouts sont atteignables sans lâcher',
       vus25.length === 5 && vus25[3].pos === 0 && vus25[4].pos === vus25[4].objets,
       vus25.length === 5 ? `${vus25[3].pos} puis ${vus25[4].pos}` : 'aucune mesure');
    /* LE FOND PEINT AUSSI. Mesuré : à l'étape 0, la bande lue porte déjà
       5 128 pixels de carreaux. On n'exige donc pas une feuille nue — on
       exige que l'encre CROISSE avec le rang, strictement, sur les cinq
       positions visitées. */
    const tri25 = vus25.slice().sort((a, b) => a.pos - b.pos);
    ck('plus on avance dans la lecture, plus la feuille porte d\'encre',
       tri25.length === 5 && tri25.every((v, i) => i === 0 || v.peints > tri25[i - 1].peints),
       tri25.map((v) => v.pos + ':' + v.peints + 'px').join(' < '));
    /* LA TÊTE SOUS LA BOULE. « Ce qui est pas beau, c'est que la boule du
       slide ne cache pas le trait rouge sur les extrémités. » */
    ck('la tête de lecture s\'efface sous la boule, et se montre entre les deux',
       vus25.length === 5 && vus25[3].tete === false && vus25[4].tete === false
       && vus25[0].tete === true,
       vus25.map((v) => v.pos + ':' + (v.tete ? 'vue' : 'cachée')).join(' '));
    const apres25 = await encre25();
    ck('glisser sur la piste ne crée rien et laisse le tiroir ouvert',
       apres25.objets === 12 && apres25.ouverte === true,
       `${apres25.objets} objet(s), tiroir ${apres25.ouverte ? 'ouvert' : 'fermé'}`);
    /* « PAS LA POSSIBILITÉ D'ALLER À LA FIN DIRECT (COMME UN BOUTON STOP). »
       Deux exigences, pas une : la figure entière, ET la lecture arrêtée —
       un bouton qui montrerait la fin pendant que la lecture continue
       rejouerait tout seul une seconde plus tard. */
    /* UNE SONDE ÉCHOUE, ELLE NE PLANTE PAS : sur une version qui n'a pas
       encore ces méthodes, l'appel direct jetait une exception et les
       mesures suivantes ne tombaient même pas en rouge. */
    await page.evaluate(() => {
        const a = window.app;
        a.playbackSpeed = 400;
        if (typeof a.poserLectureTableau === 'function') a.poserLectureTableau(0);
        else { a.replayIndex = 0; if (a.fastForward) a.fastForward(0); a.render(); }
        if (typeof a.startAnimation === 'function') a.startAnimation();
        else { const b = document.getElementById('gmTbPlay'); if (b) b.click(); }
    });
    await page.waitForTimeout(500);
    const pendant25 = await encre25();
    const prisFin = await clicTb('#gmRjFin');
    await page.waitForTimeout(300);
    const fin25 = await encre25();
    await page.waitForTimeout(800);
    const tard25 = await encre25();
    ck('la touche « à la fin » existe dans le tiroir', prisFin === true,
       prisFin ? 'trouvée' : 'absente');
    ck('un appui amène la figure entière',
       fin25.pos === fin25.objets && fin25.peints >= pendant25.peints,
       `étape ${pendant25.pos} → ${fin25.pos} sur ${fin25.objets}`);
    ck('et il arrête la lecture, qui ne repart pas toute seule',
       pendant25.joue === true && fin25.joue === false && tard25.pos === tard25.objets,
       `lecture ${pendant25.joue} → ${fin25.joue}, encore ${tard25.pos} une seconde après`);

    /* ======================================================================
       26. DIX CRAYONS, EN DEUX RANGÉES DE CINQ. « Resserre les crayons au
       dessus et mets 2 rangées de 5 couleurs », « pour le crayon il est
       aligné vers le haut ».

       LA DEUXIÈME RANGÉE DOIT ÉCRIRE, pas seulement s'afficher : on appuie
       sur un crayon du bas et l'on vérifie que le style POSÉ est le sien.
       Et le dessin de la touche de la barre se mesure en encre, pas en
       boîte : c'est son encre qui était collée en haut.
       ====================================================================== */
    console.log('\n=== 26. dix crayons, en deux rangées de cinq ===');
    /* On ne suppose pas où la section précédente nous laisse : Échap ferme
       le tiroir ouvert AVANT de sortir du tableau, et un appui de plus sur
       le bouton projecteur aurait quitté le mode au lieu d'y entrer — les
       neuf mesures qui suivent auraient alors porté sur des boîtes nulles. */
    await page.evaluate(() => {
        const a = window.app;
        a.fermerReglagesTableau();
        if (!a.modeTableau) a.entrerTableau();
        a.majTableau(true);
    });
    await page.waitForTimeout(300);
    await clicTb('#gmTbCrayon');
    await page.waitForTimeout(300);
    const cr26 = await page.evaluate(() => {
        const ch = document.getElementById('gmCrayonsChoix');
        const m = document.getElementById('gmCrayonsModale');
        if (!ch || !m) return null;
        const bs = [...ch.querySelectorAll('button')];
        const rangs = {};
        bs.forEach((b) => {
            const y = Math.round(b.getBoundingClientRect().top);
            rangs[y] = (rangs[y] || 0) + 1;
        });
        const ecarts = [];
        for (let i = 1; i < bs.length; i++) {
            const a = bs[i - 1].getBoundingClientRect();
            const b = bs[i].getBoundingClientRect();
            if (Math.round(a.top) === Math.round(b.top)) ecarts.push(Math.round(b.left - a.right));
        }
        const encre = (bt) => {
            if (!bt) return null;
            const rb = bt.getBoundingClientRect();
            const mp = bt.querySelector('.gm-crayon-mine path');
            const tl = bt.querySelector('.gm-crayon-trait line');
            if (!mp || !tl) return null;
            const a = mp.getBoundingClientRect(), b = tl.getBoundingClientRect();
            return { haut: Math.round(a.top - rb.top), bas: Math.round(rb.bottom - b.bottom),
                     mine: Math.round(a.height) };
        };
        return {
            nombre: bs.length,
            rangees: Object.values(rangs),
            ecarts,
            largeur: Math.round(m.getBoundingClientRect().width),
            couleurs: bs.map((b) => {
                const p = b.querySelector('.gm-crayon-mine path');
                return p ? (p.getAttribute('fill') || '').toLowerCase() : '';
            }),
            barre: encre(document.getElementById('gmTbCrayon')),
            tiroir: encre(bs[0])
        };
    });
    ck('le tiroir porte dix crayons', !!cr26 && cr26.nombre === 10,
       cr26 ? `${cr26.nombre} crayon(s)` : 'tiroir absent');
    ck('rangés en deux rangées de cinq',
       !!cr26 && cr26.rangees.length === 2 && cr26.rangees.every((n) => n === 5),
       cr26 ? `rangées de ${cr26.rangees.join(' et ')}` : 'aucune mesure');
    ck('et resserrés : plus de 42 px de vide entre deux touches',
       !!cr26 && cr26.ecarts.length === 8 && cr26.ecarts.every((e) => e <= 8),
       cr26 ? `écarts ${cr26.ecarts.join(' ')}` : 'aucune mesure');
    ck('la boîte se règle sur ses crayons au lieu des 430 px d\'avant',
       !!cr26 && cr26.largeur > 0 && cr26.largeur <= 340,
       cr26 ? `${cr26.largeur} px` : 'aucune mesure');
    ck('les dix crayons portent dix couleurs différentes',
       !!cr26 && cr26.couleurs.length === 10
       && new Set(cr26.couleurs).size === 10 && cr26.couleurs.every((c) => /^#[0-9a-f]{6}$/.test(c)),
       cr26 ? cr26.couleurs.join(' ') : 'aucune mesure');
    /* « LE CRAYON EST ALIGNÉ VERS LE HAUT. » Mesuré avant correction : 5 px
       d'encre au-dessus pour 11 en dessous dans la touche de la barre, quand
       le tiroir, lui, était d'aplomb. La touche montre le même objet que le
       tiroir : elle doit le montrer de la même taille et à la même place. */
    ck('le dessin de la touche est d\'aplomb dans sa touche',
       !!cr26 && !!cr26.barre && Math.abs(cr26.barre.haut - cr26.barre.bas) <= 2,
       cr26 && cr26.barre ? `${cr26.barre.haut} px au-dessus, ${cr26.barre.bas} en dessous`
           : 'aucune mesure');
    ck('et c\'est exactement le dessin du tiroir',
       !!cr26 && !!cr26.barre && !!cr26.tiroir
       && cr26.barre.mine === cr26.tiroir.mine && cr26.barre.haut === cr26.tiroir.haut,
       cr26 && cr26.barre && cr26.tiroir
           ? `mine ${cr26.barre.mine} px contre ${cr26.tiroir.mine}, encre à ${cr26.barre.haut}`
           + ` contre ${cr26.tiroir.haut}` : 'aucune mesure');
    /* LA DEUXIÈME RANGÉE ÉCRIT VRAIMENT. */
    const pris26 = await clicTb('#gmTbCrayon-7');
    await page.waitForTimeout(250);
    const pose26 = await page.evaluate(() => {
        const st = window.app.globalStyle || {};
        const b = document.getElementById('gmTbCrayon');
        const m = b ? b.innerHTML.match(/#[0-9a-f]{6}/i) : null;
        return { couleur: String(st.color || '').toLowerCase(),
                 dessin: m ? m[0].toLowerCase() : '' };
    });
    ck('un crayon de la seconde rangée se prend et pose sa couleur',
       pris26 === true && !!cr26 && pose26.couleur === cr26.couleurs[7],
       `posé ${pose26.couleur || 'rien'} pour ${cr26 ? cr26.couleurs[7] : '?'}`);
    ck('et la touche de la barre montre ce crayon-là',
       !!cr26 && pose26.dessin === cr26.couleurs[7],
       `la touche dessine ${pose26.dessin || 'rien'}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);

    /* ======================================================================
       27. LES BOULES TOMBENT SUR LEURS CRANS. « Le diamètre vertical des
       bulles du slide doit être aligné avec le trait du dessous. »

       ON MESURE LA PEINTURE, PAS LE STYLE. Le pouce d'un curseur natif n'est
       pas dans le DOM : on ne peut pas lire sa place, on peut seulement la
       VOIR. La sonde photographie donc la piste, relit l'image pixel par
       pixel, et cherche les colonnes bleues du disque. Les crans, eux, sont
       de vrais éléments : on compare leurs boîtes à l'image pour les crans
       visibles — c'est ce qui autorise à se servir de leur boîte pour les
       deux que la boule recouvre.
       ====================================================================== */
    console.log('\n=== 27. les boules tombent sur leurs crans ===');
    await page.evaluate(() => {
        const a = window.app;
        a.fermerReglagesTableau();
        if (!a.modeTableau) a.entrerTableau();
        a.entities = [];
        for (let i = 0; i < 8; i++) a.createPointAt(320 + i * 60, 330);
        a.stepInstructions = {};
        a.loopStartIndex = 0;
        a.loopEndIndex = a.entities.length;
        a.replayIndex = null;
        a.passageChoisiTableau = false;
        a.render();
        a.ouvrirModaleRejeu();
        a.majTableau(true);
    });
    await page.waitForTimeout(400);
    const dom27 = await page.evaluate(() => {
        const pi = document.querySelector('.gm-rj-piste');
        if (!pi) return null;
        const r = pi.getBoundingClientRect();
        return {
            largeur: Math.round(r.width),
            crans: [...document.querySelectorAll('.gm-rj-cran')].map((c) => {
                const b = c.getBoundingClientRect();
                return Math.round((b.left + b.width / 2 - r.left) * 10) / 10;
            })
        };
    });
    let img27 = null;
    const elPiste = await page.$('.gm-rj-piste');
    if (elPiste) {
        const png = await elPiste.screenshot();
        const vue = await nav.newPage();
        await vue.goto('about:blank');
        img27 = await vue.evaluate(async (b64) => {
            const im = new Image();
            await new Promise((ok) => { im.onload = ok; im.src = 'data:image/png;base64,' + b64; });
            const c = document.createElement('canvas');
            c.width = im.width; c.height = im.height;
            const x = c.getContext('2d');
            x.drawImage(im, 0, 0);
            const d = x.getImageData(0, 0, im.width, im.height).data;
            const colonnes = (y, test) => {
                const out = [];
                for (let i = 0; i < im.width; i++) {
                    const k = (y * im.width + i) * 4;
                    if (test(d[k], d[k + 1], d[k + 2])) out.push(i);
                }
                return out;
            };
            const paquets = (cols, trou) => {
                const g = [];
                let cur = null;
                cols.forEach((i) => {
                    if (cur && i - cur[cur.length - 1] <= trou) cur.push(i);
                    else { cur = [i]; g.push(cur); }
                });
                return g.map((s) => Math.round(((s[0] + s[s.length - 1]) / 2) * 10) / 10);
            };
            /* LE DISQUE DU DÉBUT EST CREUX : un anneau bleu autour de blanc.
               Sur la ligne qui passe par son centre, à 17 px du haut, il
               laisse donc DEUX traces, une par bord — on les recolle (le
               disque fait 28 px) avant de prendre le milieu, sans quoi la
               sonde lirait le bord gauche pour un centre. */
            const bleu = paquets(colonnes(17, (r, v, b) => b > 130 && r < 70 && v > 80 && v < 130), 30);
            /* Les crans sont à 29 px, gris ou noirs selon qu'ils sont dans le
               passage retenu. */
            const marques = paquets(colonnes(29, (r, v, b) => (r < 60 && v < 60 && b < 80)
                || (r > 130 && r < 190 && b > 160 && b < 200)), 3);
            return { largeur: im.width, boules: bleu, marques };
        }, png.toString('base64'));
        await vue.close();
    }
    ck('la piste se laisse photographier, et montre ses deux boules',
       !!dom27 && !!img27 && img27.boules.length >= 2
       && img27.largeur === dom27.largeur,
       img27 ? `${img27.largeur} px, boules vues à ${img27.boules.join(' / ')}`
           : 'aucune image');
    /* On ferme la boucle : pour tous les crans que la boule NE couvre pas,
       la boîte de l'élément et la peinture disent la même chose. */
    const visibles27 = (dom27 && img27)
        ? dom27.crans.filter((x) => x > 28 && x < dom27.largeur - 28) : [];
    ck('chaque cran découvert est peint là où sa boîte l\'annonce',
       visibles27.length >= 3 && !!img27
       && visibles27.every((x) => img27.marques.some((p) => Math.abs(p - x) <= 1.5)),
       visibles27.length ? `${visibles27.length} cran(s) : `
           + visibles27.map((x) => x + '→' + (img27.marques.find((p) => Math.abs(p - x) <= 1.5)
               || 'rien')).join(' ') : 'aucun cran découvert');
    /* ET LA MESURE DEMANDÉE : le centre de chaque boule tombe sur un cran. */
    const bg27 = (img27 && img27.boules.length) ? img27.boules[0] : null;
    const bd27 = (img27 && img27.boules.length) ? img27.boules[img27.boules.length - 1] : null;
    const cr0 = (dom27 && dom27.crans.length) ? dom27.crans[0] : null;
    const crN = (dom27 && dom27.crans.length) ? dom27.crans[dom27.crans.length - 1] : null;
    ck('la boule du début est à l\'aplomb du premier cran',
       bg27 !== null && cr0 !== null && Math.abs(bg27 - cr0) <= 1.5,
       (bg27 === null) ? 'aucune boule' : `boule à ${bg27}, cran à ${cr0}`
           + ` (${Math.round(Math.abs(bg27 - cr0) * 10) / 10} px d'écart)`);
    ck('et la boule de la fin à l\'aplomb du dernier',
       bd27 !== null && crN !== null && Math.abs(bd27 - crN) <= 1.5,
       (bd27 === null) ? 'aucune boule' : `boule à ${bd27}, cran à ${crN}`
           + ` (${Math.round(Math.abs(bd27 - crN) * 10) / 10} px d'écart)`);
    /* LES DEUX MOITIÉS : aligner les crans sur les boules ne doit pas sortir
       la piste de ses bords — un cran posé hors de la piste serait pire. */
    ck('et les crans restent dans la piste',
       !!dom27 && dom27.crans.length > 0
       && dom27.crans.every((x) => x >= 0 && x <= dom27.largeur),
       dom27 ? `de ${dom27.crans[0]} à ${dom27.crans[dom27.crans.length - 1]}`
           + ` pour ${dom27.largeur} px` : 'aucune mesure');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    /* ======================================================================
       28. LE PLEIN ÉCRAN, ET LES DIX-HUIT TOUCHES QUI DOIVENT TENIR.
       « Rajoute aussi dans le mode nu un bouton plein écran (en bas
       toujours). »

       LE SEUL BOUTON DE PLEIN ÉCRAN DU LOGICIEL VIT DANS LA BARRE DU HAUT, et
       ce mode la cache : au tableau, là où projeter plein écran sert le plus,
       il fallait sortir du mode pour y entrer.

       SON DESSIN NE PEUT PAS MENTIR. Les deux icônes sont dans la page et
       c'est « html:fullscreen » — l'état du NAVIGATEUR — qui choisit laquelle
       paraît. Aucun drapeau à tenir d'accord, donc aucun à désynchroniser
       quand on sort par Échap ou par la touche du système. La sonde mesure les
       DEUX SENS : un drapeau qui n'avance jamais, ou qui n'avance qu'une fois,
       passerait un contrôle à sens unique.

       ET LA DIX-HUITIÈME TOUCHE DOIT TENIR DANS LA RANGÉE. Mesuré en la
       posant : à 768 px, la rangée unique se BRISAIT EN DEUX et la barre
       passait de 61 à 99 px. Trois places ont été trouvées, toutes mesurées :
       le rang des étapes gardait 48 px et 22 px de police à toutes les
       largeurs quand tout le reste rétrécit (il suit les paliers : 36 px),
       le 🔗 était un emoji large de 42 px quand les onze dessins au trait de
       la même barre en font 36 (il est dessiné), et « Quitter » gardait 10 px
       de marge au palier le plus serré (4 px, le mot reste). L'écart entre
       touches passe à 1 px sous 880 px, parce qu'avec les seuls trois leviers
       la rangée tenait à ZÉRO pixel près — et une largeur qui passe au pixel
       près ne passe pas.

       SABOTAGE — quatre artefacts cassés, et les comptes sont MESURÉS :
         · la touche retirée : 3 rouges.
         · l'écart rendu à 2 px — la rangée tient alors à zéro près :
           4 rouges, dont la marge de 10 px et la rangée unique à 768.
         · le rang des étapes rendu à ses 48 px fixes : 1 rouge.
         · la spécificité du dessin rendue au mode : 2 rouges, les deux
           icônes paraissant ensemble.
       ====================================================================== */
    console.log('\n=== 28. le plein écran, et dix-huit touches dans une rangée ===');
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.evaluate(() => { const a = window.app; if (!a.modeTableau) a.entrerTableau(); });
    await page.waitForTimeout(350);

    const etat28 = () => page.evaluate(() => {
        const b = document.getElementById('gmTbPleinEcran');
        if (!b) return null;
        const e = b.querySelector('.gm-pe-entrer'), s = b.querySelector('.gm-pe-sortir');
        const r = b.getBoundingClientRect();
        return {
            plein: !!document.fullscreenElement,
            entrer: e ? getComputedStyle(e).display : 'absent',
            sortir: s ? getComputedStyle(s).display : 'absent',
            larg: Math.round(r.width), haut: Math.round(r.height),
            dansLaBarre: !!b.closest('#gmTableauBarre'),
            avantQuitter: b.nextElementSibling && b.nextElementSibling.id === 'gmTbQuitter',
        };
    });
    const a28 = await etat28();
    ck('la touche du plein écran est là', !!a28, a28 ? '' : 'absente');
    if (a28) {
        ck('elle est DANS la barre du bas', a28.dansLaBarre);
        ck('et juste avant « Quitter »', a28.avantQuitter);
        ck('elle fait 44 px comme ses voisines',
            a28.larg === 44 && a28.haut === 44, a28.larg + 'x' + a28.haut);
        ck('au repos, seul le dessin « entrer » paraît',
            a28.entrer !== 'none' && a28.sortir === 'none',
            'entrer ' + a28.entrer + ' / sortir ' + a28.sortir);
        await clicTb('#gmTbPleinEcran');
        await page.waitForTimeout(600);
        const b28 = await etat28();
        ck('le clic met VRAIMENT la page en plein écran', b28.plein, String(b28.plein));
        ck('et le dessin devient « sortir »',
            b28.entrer === 'none' && b28.sortir !== 'none',
            'entrer ' + b28.entrer + ' / sortir ' + b28.sortir);
        /* LES DEUX MOITIÉS : un bouton qui n'entre que dans un sens enferme. */
        await clicTb('#gmTbPleinEcran');
        await page.waitForTimeout(600);
        const c28 = await etat28();
        ck('le second clic en SORT', !c28.plein, String(c28.plein));
        ck('et le dessin redevient « entrer »',
            c28.entrer !== 'none' && c28.sortir === 'none',
            'entrer ' + c28.entrer + ' / sortir ' + c28.sortir);
        /* LA RÈGLE NE TIENT PAS AU MODE. Ma première version accrochait les
           trois sélecteurs à « body.gm-tableau » : Échap quitte le mode, la
           classe tombe, et les DEUX dessins paraissaient ensemble. La barre
           est cachée hors du mode, donc cela ne se voyait pas — on le mesure
           pour que cela ne revienne pas. */
        const hors28 = await page.evaluate(() => {
            const a = window.app;
            if (a.modeTableau) a.quitterTableau();
            const b = document.getElementById('gmTbPleinEcran');
            const e = b.querySelector('.gm-pe-entrer'), s = b.querySelector('.gm-pe-sortir');
            return { entrer: getComputedStyle(e).display, sortir: getComputedStyle(s).display };
        });
        await page.waitForTimeout(250);
        ck('hors du mode, un seul dessin reste choisi',
            hors28.sortir === 'none', 'entrer ' + hors28.entrer + ' / sortir ' + hors28.sortir);
        await page.evaluate(() => { const a = window.app; if (!a.modeTableau) a.entrerTableau(); });
        await page.waitForTimeout(300);
    }

    /* LA RANGÉE RESTE UNE, À TOUTES LES LARGEURS — et c'est la promesse que
       la dix-huitième touche a failli briser. On compte les ORDONNÉES
       DISTINCTES des touches : une feuille de style ne prouve rien, deux
       rangées se mesurent. */
    const rangs28 = [];
    for (const L of [1920, 1400, 1280, 1100, 1024, 900, 768]) {
        await page.setViewportSize({ width: L, height: 900 });
        await page.waitForTimeout(260);
        rangs28.push(await page.evaluate((L) => {
            const barre = document.getElementById('gmTableauBarre');
            if (!barre) return { L, pas: true };
            const t = [...barre.querySelectorAll('button')]
                .filter((b) => b.getBoundingClientRect().width > 0);
            const boites = t.map((b) => b.getBoundingClientRect());
            const ord = [...new Set(boites.map((r) => Math.round(r.top)))];
            const min = Math.min(...boites.map((r) => Math.min(r.width, r.height)));
            const portee = Math.max(...boites.map((r) => r.right)) - Math.min(...boites.map((r) => r.left));
            const rg = document.querySelector('.gm-tb-rangee');
            const cotes = [...rg.querySelectorAll('.gm-tb-cote')]
                .reduce((s, c) => s + c.getBoundingClientRect().width, 0);
            return {
                L, n: t.length, rangees: ord.length, min: Math.round(min),
                portee: Math.round(portee),
                marge: Math.round(rg.getBoundingClientRect().width - cotes),
            };
        }, L));
    }
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.waitForTimeout(250);
    console.log('       ' + rangs28.map((r) => r.L + ':' + r.rangees + 'rg/' + r.min + 'px').join(' '));
    /* UNE ASSERTION SUR UNE LISTE DOIT D'ABORD EXIGER QUE LA LISTE EXISTE :
       « every » d'une liste vide est vrai, et sept largeurs non mesurées
       passeraient au vert. */
    ck('les sept largeurs ont été mesurées',
        rangs28.length === 7 && rangs28.every((r) => !r.pas), String(rangs28.length));
    ck('dix-huit touches, et une seule rangée partout',
        rangs28.length === 7 && rangs28.every((r) => r.n === 18 && r.rangees === 1),
        rangs28.map((r) => r.L + ':' + r.n + '/' + r.rangees).join(' '));
    ck('la plus petite touche ne descend jamais sous 36 px',
        rangs28.length === 7 && rangs28.every((r) => r.min >= 36),
        rangs28.map((r) => r.L + ':' + r.min).join(' '));
    ck('44 px tant que la fenêtre fait 1024 px ou plus',
        rangs28.filter((r) => r.L >= 1024).length === 5
        && rangs28.filter((r) => r.L >= 1024).every((r) => r.min === 44),
        rangs28.filter((r) => r.L >= 1024).map((r) => r.L + ':' + r.min).join(' '));
    ck('la rangée reste bornée à 1100 px sur écran large',
        rangs28.length === 7 && rangs28.every((r) => r.portee > 0 && r.portee <= 1100),
        rangs28.map((r) => r.L + ':' + r.portee).join(' '));
    /* ET IL RESTE DE LA MARGE. Tenir à zéro pixel près n'est pas tenir : une
       police un peu différente, et la rangée se brise. */
    ck('la rangée garde au moins 10 px de marge partout',
        rangs28.length === 7 && rangs28.every((r) => r.marge >= 10),
        rangs28.map((r) => r.L + ':' + r.marge).join(' '));

    ck('aucune erreur de page', erreurs.length === 0, erreurs.join(' | ') || 'rien');

    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
