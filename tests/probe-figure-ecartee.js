/* « EST-CE QUE QUAND ON NE PRÉCISE PAS, IL FAUT ESSAYER DE VOIR OÙ IL Y A DE
 *   LA PLACE POUR TRACER ? »
 *
 * Oui, et la capture d'une vraie séance le criait : un cube, un pavé droit, une
 * rosace et deux cercles empilés au même endroit, la feuille illisible.
 *
 * Mesuré avant de rien toucher : la place libre était cherchée pour le CENTRE
 * de la figure, pas pour la figure. Un triangle trouvait un centre dégagé À
 * L'INTÉRIEUR d'un carré déjà tracé. Trente-deux bâtisseurs demandent une
 * place, et aucun ne connaît sa taille au moment où il la demande ; on écarte
 * donc la figure APRÈS COUP, quand sa taille n'est plus une hypothèse.
 *
 * CE QUE CETTE SONDE PROTÈGE SURTOUT, c'est le contraire : une figure qui
 * S'APPUIE sur une autre ne doit JAMAIS bouger. Une corde de ce cercle, un
 * diamètre, un point sur le cercle, les médiatrices d'un triangle — les
 * déplacer ne serait pas un défaut d'esthétique, ce serait une faute de
 * géométrie. Le corpus d'attaches est donc le premier, et le plus surveillé.
 *
 * LE SEUIL EST UNE MESURE, PAS UN RÉGLAGE. Un point bâti sur un objet y est à
 * zéro, ou à 2,8·10⁻¹⁴ quand la trigonométrie a parlé. Un point qui passe par
 * là n'est jamais descendu sous 2,4 px. Premier essai à deux pixels : un cube
 * avait un sommet à 1,28 px d'une médiatrice, par hasard, et restait planté au
 * milieu du cercle.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

/* LA SONDE SE CALCULE SES PROPRES BOÎTES. Mesuré : tant qu'elle demandait
   la sienne au logiciel, retirer le rayon des cercles ne la faisait pas
   rougir — les deux rétrécissaient ensemble, et une rosace réduite à son
   centre ne chevauchait plus rien, sur le papier comme dans la mesure. */
const BOITE = `(function (liste) {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    const manger = (x, y) => {
        if (!isFinite(x) || !isFinite(y)) return;
        if (x < x1) x1 = x; if (x > x2) x2 = x;
        if (y < y1) y1 = y; if (y > y2) y2 = y;
    };
    liste.forEach(e => {
        if (e.visible === false) return;
        if (e instanceof Point) { manger(e.x, e.y); return; }
        const c = e.center || e.centre || e.p1;
        let r = 0;
        if (typeof e.radius === 'number') r = e.radius;
        else if (e.p1 && e.p2 && (e instanceof Circle)) {
            r = Math.hypot(e.p2.x - e.p1.x, e.p2.y - e.p1.y);
        }
        if (c && r > 0) { manger(c.x - r, c.y - r); manger(c.x + r, c.y + r); }
    });
    if (x1 === Infinity) return null;
    return { x1, y1, x2, y2 };
})`;

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const ctx = await nav.newContext({ viewport: { width: 1500, height: 950 } });
    const page = await ctx.newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(String(e).slice(0, 120)));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app);
    await page.waitForTimeout(600);
    await page.evaluate(() => {
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
    });

    console.log('\n=== ce qui s\'appuie ne bouge pas ===');
    /* LE PREMIER CORPUS, ET LE PLUS IMPORTANT. */
    const colles = await page.evaluate(() => {
        const a = window.app;
        const cas = [
            ['trace un cercle de centre o et de rayon 5 cm', 'trace une corde de ce cercle'],
            ['trace un cercle de centre o et de rayon 5 cm', 'trace un diametre'],
            ['trace un cercle de centre o et de rayon 5 cm', 'place le point a sur le cercle'],
            ['trace un triangle abc', 'trace les mediatrices du triangle abc'],
            ['trace un segment ab', 'place le milieu de ab']
        ];
        return cas.map(([prep, ph]) => {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.consigneDictee(prep);
            try { a.stopAnimation(); } catch (e) { void e; }
            const vieux = a.entities.slice();
            const av = a.entities.length;
            const r = a.consigneDictee(ph);
            try { a.stopAnimation(); } catch (e) { void e; }
            const np = a.entities.slice(av).filter(e => e instanceof Point);
            let d = Infinity;
            np.forEach(q => vieux.forEach(e => {
                if (e.visible === false) return;
                const x = a.cslDistanceA(q, e);
                if (x < d) d = x;
            }));
            return { ph, ok: r.ok, d, n: np.length };
        });
    });
    colles.forEach(v => {
        /* un point au moins doit être resté EXACTEMENT sur la figure d'avant */
        ck('« ' + v.ph + ' » reste collée', v.ok && v.n > 0 && v.d < 0.01,
            'distance mini = ' + (v.d === Infinity ? '∞' : v.d.toExponential(1))
            + (v.d >= 0.01 ? ' — la figure a été arrachée à son support' : ''));
    });

    console.log('\n=== et ce qui ne s\'appuie sur rien va se mettre à côté ===');
    const libres = await page.evaluate((src) => {
        const a = window.app;
        const boite = eval(src);
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        const groupes = [];
        /* ON MESURE OBJET PAR OBJET, PAS RECTANGLE CONTRE RECTANGLE.
         *
         * Premier critère : la boîte de la figure neuve contre la boîte de
         * chaque figure d'avant. Il a déclaré un chevauchement là où le dessin
         * n'en a aucun — un cube à 7 px du RECTANGLE de la rosace, et à 82 px
         * de son arc le plus proche. Une rosace est une fleur d'arcs : son
         * rectangle n'enferme presque que du vide, et deux figures qui ne se
         * touchent nulle part étaient comptées l'une sur l'autre.
         *
         * Ce n'est pas la sonde qu'on tue, c'est le grain qu'on corrige : le
         * rangement, lui, a toujours raisonné objet par objet, et c'est bien ce
         * que « posées l'une sur l'autre » veut dire. Mesuré après correction :
         * chaque figure garde de 81 à 115 px de tout objet des précédentes,
         * donc le seuil de 40 px garde toute sa marge de manœuvre. */
        const chevauche = (x, y) => !(x.x2 < y.x1 - 8 || x.x1 > y.x2 + 8
            || x.y2 < y.y1 - 8 || x.y1 > y.y2 + 8);
        /* ET DEUX FIGURES COLLÉES L'UNE À L'AUTRE SONT AUSSI ILLISIBLES QUE
           deux figures superposées : on exige un vrai blanc entre elles. */
        const ecart = (x, y) => Math.max(x.x1 - y.x2, y.x1 - x.x2,
            x.y1 - y.y2, y.y1 - x.y2);
        return ['trace un carre de 5 cm de cote', 'trace un triangle',
            'trace une rosace', 'trace un cube', 'trace un pave droit',
            'trace un hexagone'].map(ph => {
            const av = a.entities.length;
            const pageAvant = a.pageActive || 0;
            const r = a.consigneDictee(ph);
            try { a.stopAnimation(); } catch (e) { void e; }
            /* ET LA FIGURE NEUVE N'EST PLUS FORCÉMENT AU BOUT DE LA LISTE.
               Quand la feuille est pleine, elle part sur une page blanche : la
               liste des objets est alors celle de la page neuve, et « ce qui
               vient après l'indice d'avant » ne veut plus rien dire. Deux
               figures de deux pages différentes ne peuvent pas se chevaucher —
               la promesse est la même, le décompte suit les pages. */
            const tourne = (a.pageActive || 0) !== pageAvant;
            const miens = tourne ? a.entities.slice() : a.entities.slice(av);
            const B = boite(miens);
            const objets = miens.map(e => boite([e])).filter(Boolean);
            let n = 0, serre = 0;
            /* ON RELIT LES BOÎTES, AU LIEU DE LES GARDER.
               Le rangement peut maintenant POUSSER une figure déjà posée pour
               faire de la place à la suivante — « il y avait de la place, il
               faut vraiment optimiser l'espace libre ». Une boîte relevée à la
               création ne dit donc plus où la figure est. Mesuré : trois rouges
               de cette seule cause, des chevauchements avec des fantômes. Ce
               n'est pas la promesse qu'on change — deux figures ne doivent pas
               se poser l'une sur l'autre, et c'est toujours ce qu'on mesure,
               objet par objet — c'est le MOMENT où on la mesure. */
            groupes.forEach(G => {
                if (G.page !== (a.pageActive || 0)) return;
                const F = a.entities.slice(G.debut, G.fin).map(e => boite([e])).filter(Boolean);
                if (F.some(x => objets.some(y => chevauche(x, y)))) n++;
                let mini = Infinity;
                F.forEach(x => objets.forEach(y => {
                    const g = ecart(x, y);
                    if (g < mini) mini = g;
                }));
                if (mini < 40) serre++;
            });
            groupes.push({ page: a.pageActive || 0,
                           debut: tourne ? 0 : av, fin: a.entities.length });
            /* ET PAS POUSSÉE HORS DE LA FEUILLE : une figure dehors est pire
               qu'une figure superposée — on ne la retrouve plus. */
            const W = (a.canvas && a.canvas.width) || 3000;
            const H = (a.canvas && a.canvas.height) || 2000;
            const dedans = !!B && B.x1 >= 0 && B.y1 >= 0 && B.x2 <= W && B.y2 <= H;
            return { ph, ok: r.ok, n, dedans, serre, page: (a.pageActive || 0) + 1 };
        });
    }, BOITE);
    libres.forEach(v => ck('« ' + v.ph + ' » ne tombe sur rien', v.ok && v.n === 0,
        v.n + ' chevauchement(s)'));
    ck('et aucune n\'est poussée hors de la feuille', libres.every(v => v.dedans),
        libres.filter(v => !v.dedans).map(v => v.ph).join(' · '));
    ck('aucune n\'est collée à sa voisine non plus',
        libres.every(v => v.serre === 0),
        libres.filter(v => v.serre).map(v => v.ph).join(' · ') || 'au moins 40 px partout');

    console.log('\n=== mais un cercle garde le droit d\'en couper un autre ===');
    /* ET CE N'EST PAS UN OUBLI, C'EST LA GÉOMÉTRIE. La suite complète l'a dit
       en dix-neuf rouges : écarter tout ce qui ne s'appuie sur rien, c'était
       écarter deux cercles de même rayon jusqu'à ce qu'ils ne se coupent plus —
       et la construction au compas, celle de toutes les médiatrices du
       programme, devenait impossible. Deux cercles qui se chevauchent ne sont
       pas un défaut de rangement : c'est le dessin. L'écarteur s'en tient donc
       aux vraies figures — au moins trois points neufs et un trait pour les
       relier. */
    const compas = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        a.consigneDictee('trace un cercle c1 de centre a et de rayon 4 cm');
        try { a.stopAnimation(); } catch (e) { void e; }
        a.consigneDictee('trace un cercle c2 de centre b et de rayon 4 cm');
        try { a.stopAnimation(); } catch (e) { void e; }
        const A = a.entities.find(e => e.label === 'A');
        const B = a.entities.find(e => e.label === 'B');
        if (!A || !B) return { d: null };
        /* 4 cm valent 200 px ; pour que les deux cercles se coupent il faut que
           leurs centres soient à moins de 400 px. */
        return { d: Math.hypot(A.x - B.x, A.y - B.y) };
    });
    ck('deux cercles de 4 cm tracés l\'un après l\'autre se coupent encore',
        compas.d !== null && compas.d < 400,
        compas.d === null ? 'centres introuvables'
            : 'centres à ' + Math.round(compas.d) + ' px, pour des rayons de 200');

    console.log('\n=== une place demandée se respecte ===');
    /* « EN BAS À DROITE » EST UN ORDRE, PAS UNE SUGGESTION. */
    /* ET LA MESURE EST LA COMPARAISON, PAS UNE RÉGION. Mesuré : exiger
       seulement « plus bas et plus à droite que la vue » laissait passer le
       retrait du drapeau — l'écarteur poussait le triangle à droite du carré,
       ce qui est AUSSI en bas à droite. On demande donc la MÊME place qu'il
       aurait prise sur une feuille vide : c'est cela, respecter l'ordre. */
    const demande = await page.evaluate((src) => {
        const a = window.app;
        const boite = eval(src);
        const pose = (avant) => {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            avant.forEach(x => {
                a.consigneDictee(x);
                try { a.stopAnimation(); } catch (e) { void e; }
            });
            const av = a.entities.length;
            a.consigneDictee('trace un triangle en bas a droite');
            try { a.stopAnimation(); } catch (e) { void e; }
            return boite(a.entities.slice(av));
        };
        /* ET LES DEUX FIGURES SE DISPUTENT LE MÊME COIN. Mesuré : un carré au
           centre et un triangle « en bas à droite » ne se gênaient pas, donc
           retirer le drapeau ne changeait rien et le sabotage restait vert — la
           sonde ne mesurait pas ce qu'elle croyait. On demande donc les DEUX
           en bas à droite : là, sans le drapeau, l'écarteur chasse le second. */
        return {
            seul: pose([]),
            encombre: pose(['trace un carre de 5 cm de cote en bas a droite'])
        };
    }, BOITE);
    const bouge = demande.seul && demande.encombre
        ? Math.max(Math.abs(demande.seul.x1 - demande.encombre.x1),
            Math.abs(demande.seul.y1 - demande.encombre.y1)) : Infinity;
    ck('un triangle « en bas à droite » y reste, feuille vide ou pleine',
        bouge < 1, bouge === Infinity ? 'pas de boîte' : 'écart de ' + Math.round(bouge) + ' px');

    console.log('\n=== le déplacement tient, et ne coûte pas une annulation de plus ===');
    const tenue = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        a.consigneDictee('trace un carre de 5 cm de cote');
        try { a.stopAnimation(); } catch (e) { void e; }
        const nCarre = a.entities.length;
        const av = a.entities.length;
        a.consigneDictee('trace un triangle');
        const apresTrace = a.cslBoite(a.entities.slice(av));
        /* L'INSTANTANÉ EST PRIS AVANT LE DÉPLACEMENT : sans mise à jour, un
           arrêt de l'animation remettait la figure là où elle gênait. */
        try { a.stopAnimation(); } catch (e) { void e; }
        const apresArret = a.cslBoite(a.entities.slice(av));
        /* ET UNE SEULE ANNULATION DOIT SUFFIRE À EFFACER LA FIGURE. */
        a.undo();
        return {
            bouge: apresTrace && apresArret
                && Math.abs(apresTrace.x1 - apresArret.x1) < 1
                && Math.abs(apresTrace.y1 - apresArret.y1) < 1,
            apresUndo: a.entities.length, nCarre
        };
    });
    ck('l\'arrêt de l\'animation ne défait pas le déplacement', tenue.bouge === true,
        tenue.bouge ? '' : 'la figure est revenue là où elle gênait');
    ck('une seule annulation efface la figure déplacée',
        tenue.apresUndo === tenue.nCarre,
        tenue.apresUndo + ' objets au lieu de ' + tenue.nCarre);

    console.log('\n=== la séance qui a posé la question ===');
    /* Relevé tel quel : cercle, corde, diamètre, triangle, médiatrices, carré
       demandé en bas à droite, cube, pavé droit, rosace. */
    const seance = await page.evaluate((src) => {
        const a = window.app;
        const boite = eval(src);
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        const chevauche = (x, y) => !(x.x2 < y.x1 - 8 || x.x1 > y.x2 + 8
            || x.y2 < y.y1 - 8 || x.y1 > y.y2 + 8);
        const dessus = [];
        ['trace un cercle de centre a et de rayon 5 cm', 'trace une corde',
            'trace un diametre', 'trace un triangle efg',
            'trace les mediatrices du triangle efg', 'trace un carre en bas a droite',
            'trace un cube', 'trace un pave droit', 'trace une rosace'].forEach(ph => {
            const av = a.entities.length;
            /* TOUT CE QUI EST DÉJÀ LÀ, pas seulement les volumes entre eux :
               sur la capture, c'est SUR LE CERCLE que le cube s'était posé.
               Mais OBJET PAR OBJET, et non contre un rectangle qui les enferme
               tous : une fois trois médiatrices tracées, ce rectangle couvre la
               feuille, et une figure posée dans un vrai trou aurait été
               comptée comme empilée. Mesuré — la sonde accusait le code. */
            const avant = a.entities.slice().filter(e => e.visible !== false)
                .map(e => boite([e])).filter(Boolean);
            const r = a.consigneDictee(ph);
            try { a.stopAnimation(); } catch (e) { void e; }
            if (!r.ok) return;
            if (!/cube|pave|rosace/.test(ph)) return;
            const B = boite(a.entities.slice(av));
            /* marge zéro : la sonde ne redemande pas l'écart confortable que le
               code s'impose, elle demande seulement qu'on ne dessine pas PAR
               DESSUS. Deux exigences différentes, donc une vraie mesure. */
            if (B && avant.some(o => !(B.x2 < o.x1 || B.x1 > o.x2
                || B.y2 < o.y1 || B.y1 > o.y2))) dessus.push(ph);
        });
        return { dessus, n: a.entities.length };
    }, BOITE);
    ck('le cube, le pavé et la rosace ne se posent plus sur la figure d\'avant',
        seance.dessus.length === 0,
        seance.dessus.length ? seance.dessus.join(' · ') : seance.n + ' objets');

    console.log('\n=== deux carrés d\'affilée restent côte à côte ===');
    /* ET PAS EN BANDEAU. L'écarteur cherche en tournant autour de l'endroit
       voulu, et s'arrête à la PREMIÈRE place libre : la seconde figure se pose
       donc tout près de la première, pas au bout d'une file qui s'allonge vers
       la droite à chaque consigne. */
    const tranquille = await page.evaluate((src) => {
        const a = window.app;
        const boite = eval(src);
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        a.consigneDictee('trace un carre de 5 cm de cote');
        try { a.stopAnimation(); } catch (e) { void e; }
        const A = boite(a.entities.slice());
        const av = a.entities.length;
        a.consigneDictee('trace un carre de 5 cm de cote');
        try { a.stopAnimation(); } catch (e) { void e; }
        return { A, B: boite(a.entities.slice(av)) };
    }, BOITE);
    ck('le second carré ne part pas à droite du premier',
        tranquille.B && tranquille.B.x1 < tranquille.A.x2,
        'second carré en x = ' + Math.round(tranquille.B.x1)
        + ', premier finit en ' + Math.round(tranquille.A.x2));

    console.log('\n=== et la feuille a des bords ===');
    /* UNE FIGURE POUSSÉE DEHORS EST PIRE QU'UNE FIGURE SUPERPOSÉE : on ne la
       retrouve plus. Dix figures d'affilée finissent par buter sur le bord
       droit ; à ce moment-là l'écarteur doit renoncer, pas déborder. */
    const bords = await page.evaluate((src) => {
        const a = window.app;
        const boite = eval(src);
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        const W = (a.canvas && a.canvas.width) || 3000;
        const H = (a.canvas && a.canvas.height) || 2000;
        const dehors = [];
        for (let i = 0; i < 10; i++) {
            const av = a.entities.length;
            const r = a.consigneDictee('trace un carre de 5 cm de cote');
            try { a.stopAnimation(); } catch (e) { void e; }
            if (!r.ok) continue;
            const B = boite(a.entities.slice(av));
            if (!B) continue;
            if (B.x1 < 0 || B.y1 < 0 || B.x2 > W || B.y2 > H) {
                dehors.push('n°' + (i + 1) + ' [' + Math.round(B.x1) + ','
                    + Math.round(B.y1) + '→' + Math.round(B.x2) + ',' + Math.round(B.y2) + ']');
            }
        }
        return { dehors, W, H };
    }, BOITE);
    ck('dix carrés d\'affilée restent tous sur la feuille',
        bords.dehors.length === 0,
        bords.dehors.length ? bords.dehors.slice(0, 3).join(' · ') + ' — feuille '
            + bords.W + '×' + bords.H : 'feuille ' + bords.W + '×' + bords.H);

    console.log('\n=== et la FENÊTRE a des bords, qui ne sont pas ceux de la feuille ===');
    /* LA FEUILLE FAIT 3000 × 2000 ; L'ÉCRAN N'EN MONTRE QU'UN MORCEAU — 1333 × 849
       sur un portable de 1440 × 900, moins encore hors du plein écran. Tant que
       le rangement ne regardait que les bords de la feuille, une figure avait le
       droit d'aller se poser là où personne ne la voit.

       Ce n'est pas une inquiétude de principe, c'est un rapport d'usage :
       « quand j'ai demandé le rectangle je n'étais pas en plein écran mais
       c'était quand même fort collé en bas ; pour le losange j'étais en plein
       écran et ça reste fort collé en bas. » Mesuré en rejouant la séance : le
       losange pendait 31 px sous le bas de la fenêtre, l'hexagone 234 px à
       droite.

       On rejoue donc la séance en mesurant contre LA FENÊTRE. Le seuil n'est pas
       « toutes » : quand l'écran est plein, il vaut mieux une figure hors de vue
       qu'une figure posée sur une autre, et la mesure dit où est ce moment —
       huit figures dans 1333 × 849, la neuvième ne tient plus nulle part. */
    const fenetre = await page.evaluate((src) => {
        const a = window.app;
        const boite = eval(src);
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        /* LA SONDE SE CALCULE SA PROPRE FENÊTRE. Demander la sienne au code
           reviendrait à le laisser se noter lui-même. */
        const vue = () => {
            const c = a.canvas.parentElement.getBoundingClientRect();
            const z = a.view.zoom || 1;
            const gx = Math.max(0, -c.left), gy = Math.max(0, -c.top);
            const dx = Math.min(c.width, window.innerWidth - c.left);
            const dy = Math.min(c.height, window.innerHeight - c.top);
            return { x1: (gx - a.view.x) / z, y1: (gy - a.view.y) / z,
                     x2: (dx - a.view.x) / z, y2: (dy - a.view.y) / z };
        };
        const V = vue();
        const dehors = [];
        const suite = ['trace moi un cercle de centre o et de rayon 5 cm',
            'ajoute une corde du cercle', 'trace un diametre du cercle',
            'trace moi un carre', 'trace moi un rectangle', 'trace moi un losange',
            'trace moi un triangle', 'trace moi un hexagone'];
        suite.forEach((ph, i) => {
            const av = a.entities.length;
            const r = a.consigneDictee(ph);
            try { a.stopAnimation(); } catch (e) { void e; }
            if (!r || !r.ok) return;
            const B = boite(a.entities.slice(av));
            if (!B) return;
            if (B.x1 < V.x1 || B.y1 < V.y1 || B.x2 > V.x2 || B.y2 > V.y2) {
                dehors.push('n°' + (i + 1) + ' (' + ph.slice(0, 22) + ') déborde de '
                    + Math.round(Math.max(V.x1 - B.x1, B.x2 - V.x2, V.y1 - B.y1, B.y2 - V.y2)) + ' px');
            }
        });
        return { dehors, vue: Math.round(V.x2 - V.x1) + '×' + Math.round(V.y2 - V.y1),
                 feuille: a.canvas.width + '×' + a.canvas.height };
    }, BOITE);
    ck('les huit figures de la séance tiennent dans la fenêtre',
        fenetre.dehors.length === 0,
        fenetre.dehors.length ? fenetre.dehors.slice(0, 3).join(' · ')
            : 'fenêtre ' + fenetre.vue + ' dans une feuille de ' + fenetre.feuille);

    console.log('\n=== les outils suivent la figure qu\'ils tracent ===');
    /* « LES FIGURES SONT SORTIES DU CANEVAS VISIBLE ALORS QUE LES OUTILS DE
       GÉOMÉTRIE ÉTAIENT AU CENTRE. » Le fichier joint au rapport le disait
       chiffre pour chiffre : animation de règle en (633,8 ; 596,2), segment [AB]
       tracé en y = 1103. Le rangement déplaçait les POINTS — arcs, segments,
       angles et polygones suivent les leurs — mais pas les animations d'outils,
       qui portent leurs propres coordonnées. Au rejeu, le compas tournait au
       milieu de l'écran et l'arc apparaissait trente centimètres plus bas.

       ON NE MESURE PAS « L'OUTIL EST PRÈS DE LA FIGURE », qui demanderait un
       seuil inventé. On mesure que LA GÉOMÉTRIE RELATIVE NE CHANGE PAS : la même
       figure bâtie sans rangement et avec rangement doit donner exactement les
       mêmes écarts entre chaque outil et le premier point. C'est vrai au
       centième de pixel ou c'est faux.

       La première version de ce correctif a échoué sur six animations de règle,
       et la sonde l'a dit : elles passent le MÊME objet pour leur début et leur
       fin, et se décalaient deux fois — 369 px au lieu de 185. */
    const outils = await page.evaluate(async (suites) => {
        const a = window.app;
        const releve = async (avecRangement, suite) => {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            const vrai = a.cslEcarter.bind(a);
            if (!avecRangement) a.cslEcarter = () => false;
            for (const ph of suite.slice(0, -1)) {
                a.consigneDictee(ph);
                await new Promise(x => setTimeout(x, 700));
                try { a.stopAnimation(); } catch (e) { void e; }
            }
            const av = a.entities.length;
            const pageAvant = a.pageActive || 0;
            a.consigneDictee(suite[suite.length - 1]);
            await new Promise(x => setTimeout(x, 1700));
            try { a.stopAnimation(); } catch (e) { void e; }
            /* même remarque : sur une feuille pleine, la figure neuve part sur
               une page blanche, et c'est la page entière qui est la figure */
            const neufs = ((a.pageActive || 0) !== pageAvant)
                ? a.entities.slice() : a.entities.slice(av);
            const pts = neufs.filter(e => e.constructor.name === 'Point');
            a.cslEcarter = vrai;
            if (!pts.length) return null;
            const ref = { x: pts[0].x, y: pts[0].y };
            return neufs.filter(e => e.startState && typeof e.startState.x === 'number')
                .map(e => [
                    +(e.startState.x - ref.x).toFixed(2), +(e.startState.y - ref.y).toFixed(2),
                    (e.endState && typeof e.endState.x === 'number')
                        ? +(e.endState.x - ref.x).toFixed(2) : null,
                    (e.endState && typeof e.endState.y === 'number')
                        ? +(e.endState.y - ref.y).toFixed(2) : null
                ]);
        };
        const out = [];
        for (const [nom, suite] of suites) {
            const sans = await releve(false, suite);
            const avec = await releve(true, suite);
            if (!sans || !avec || sans.length !== avec.length) {
                out.push({ nom, n: 0, faux: -1 }); continue;
            }
            let faux = 0;
            sans.forEach((s, i) => {
                const v = avec[i];
                for (let k = 0; k < 4; k++) {
                    if (s[k] === null) continue;
                    if (Math.abs(s[k] - v[k]) > 0.01) { faux++; return; }
                }
            });
            out.push({ nom, n: sans.length, faux });
        }
        return out;
    }, [
        ['triangle et médiatrices', ['trace un cercle de centre o et de rayon 5 cm',
            'montre-nous comment on trace un triangle abc et ses mediatrices']],
        ['carré montré', ['trace un cercle de centre o et de rayon 5 cm',
            'montre-nous comment on trace un carre']],
        ['hexagone aux instruments', ['trace un cercle de centre o et de rayon 5 cm',
            'avec les instruments trace un hexagone']]
    ]);
    outils.forEach(v => {
        ck('les outils du ' + v.nom + ' restent sur leur figure',
            v.faux === 0 && v.n > 0,
            v.faux < 0 ? 'les deux relevés n\'ont pas la même taille'
                : v.n + ' animations situées, ' + v.faux + ' mal placée(s)');
    });

    console.log('\n=== une figure qu\'on ne voit pas est une consigne exécutée dans le noir ===');
    /* LE RANGEMENT GARDE LA FEUILLE EN SECOURS, et c'est la bonne règle : mieux
       vaut une figure hors de vue qu'une figure posée sur une autre. Mais hors de
       vue veut dire invisible. Mesuré sur la séance du rapport — un cercle de
       5 cm puis un triangle et ses médiatrices : la seconde figure fait 540 × 544
       et la première 500 × 500 ; dans une fenêtre de 1332 × 849 il n'existe AUCUN
       emplacement où les deux tiennent côte à côte. Le rangement faisait ce qu'il
       pouvait, et l'on ne voyait rien. On recadre donc, et SEULEMENT quand la
       figure neuve sort du champ. */
    const envue = await page.evaluate(async (suite) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        /* La sonde se calcule sa propre fenêtre plutôt que de demander la sienne
           au code qu'elle juge. */
        const vue = () => {
            const c = a.canvas.parentElement.getBoundingClientRect();
            const z = a.view.zoom || 1;
            const gx = Math.max(0, -c.left), gy = Math.max(0, -c.top);
            const dx = Math.min(c.width, window.innerWidth - c.left);
            const dy = Math.min(c.height, window.innerHeight - c.top);
            return { x1: (gx - a.view.x) / z, y1: (gy - a.view.y) / z,
                     x2: (dx - a.view.x) / z, y2: (dy - a.view.y) / z };
        };
        const out = [];
        for (const ph of suite) {
            const av = a.entities.length;
            a.consigneDictee(ph);
            await new Promise(x => setTimeout(x, 1500));
            try { a.stopAnimation(); } catch (e) { void e; }
            const neufs = a.entities.slice(av).filter(e => e.visible !== false);
            const B = a.cslBoite(neufs);
            if (!B) continue;
            const V = vue();
            const marge = Math.max(V.x1 - B.x1, B.x2 - V.x2, V.y1 - B.y1, B.y2 - V.y2);
            out.push({ ph, hors: marge > 0, marge: Math.round(marge), zoom: +a.view.zoom.toFixed(2) });
        }
        return out;
    }, ['trace un cercle de centre o et de rayon 5 cm',
        'montre-nous comment on trace un triangle abc et ses mediatrices',
        'montre-nous comment on trace un carre',
        'trace moi un hexagone',
        'montre moi comment on trace un losange']);
    /* UNE SECTION REND LE BANC COMME ELLE L'A TROUVÉ. Celle-ci recadre par
       construction — c'est ce qu'elle mesure — et laissait la vue à 0,58 : la
       section suivante trouvait une fenêtre deux fois plus grande que celle
       qu'elle avait toujours eue, et son verdict changeait. Un déplacement de
       vue mesuré ici ne doit rien dire sur le reste de la sonde. */
    await page.evaluate(() => {
        const a = window.app;
        a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        a.render();
    });

    const invisibles = envue.filter(v => v.hors);
    ck('chaque figure neuve est amenée sous les yeux',
        invisibles.length === 0,
        invisibles.length
            ? invisibles.map(v => '« ' + v.ph.slice(0, 32) + '… » déborde de ' + v.marge + ' px').join(' · ')
            : envue.length + ' consignes, zoom final ' + envue[envue.length - 1].zoom);

    console.log('\n=== passer à côté n\'est pas être construit dessus ===');
    /* LE SEUIL, MIS EN SCÈNE. Dans une vraie séance, un cube avait un sommet à
       1,28 px d'une médiatrice par pur hasard, et refusait de bouger. On ne
       peut pas attendre que le hasard se reproduise : on le fabrique.

       PAS AVEC UN POINT : mesuré, la recherche de place évite les points, et
       poser un témoin près d'un sommet déplaçait le carré de cent pixels avant
       même que l'écarteur ait son mot à dire — la mise en scène se détruisait
       elle-même. C'est d'ailleurs ce qui explique d'où vient le hasard dans la
       vraie vie : jamais d'un point, toujours d'un TRAIT qui passe loin du
       centre de la figure et tout près d'un de ses sommets.

       On trace donc le carré seul, on relève son côté haut, et on recommence
       avec un long segment posé 1,3 px au-dessus. Le carré doit s'écarter : il
       frôle ce trait, il n'est pas bâti dessus. */
    const frole = await page.evaluate(() => {
        const a = window.app;
        const carre = () => {
            const av = a.entities.length;
            a.consigneDictee('trace un carre de 5 cm de cote');
            try { a.stopAnimation(); } catch (e) { void e; }
            return a.entities.slice(av).filter(e => e instanceof Point);
        };
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        const seul = carre().map(q => ({ x: q.x, y: q.y }));
        const hautY = Math.min(...seul.map(q => q.y));
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        /* ses deux bouts sont loin : ce sont des points, et les points, eux,
           seraient évités */
        const g = new Point(80, hautY - 1.3, '');
        const d = new Point(2900, hautY - 1.3, '');
        a.addEntity(g); a.addEntity(d);
        a.addEntity(new Segment(g, d));
        const pts = carre();
        /* distance de chaque sommet à la droite du témoin */
        const dist = pts.map(q => Math.abs(q.y - (hautY - 1.3)));
        return { d: Math.min(...dist), n: pts.length, hautY };
    });
    ck('un carré qui frôle un trait à 1,3 px s\'écarte quand même',
        frole.n > 0 && frole.d > 40,
        'sommet le plus proche du trait : ' + (isFinite(frole.d) ? frole.d.toFixed(1) + ' px' : '—'));

    console.log('\n=== un repère de construction ne pousse personne ===');
    /* LES CONSTRUCTIONS AUX INSTRUMENTS LAISSENT DES POINTS INVISIBLES — neuf
       sur quatre-vingt-quatre pour un triangle et ses médiatrices. Ils ne sont
       pas dessinés ; ils ne doivent donc pas interdire un emplacement. Sinon la
       feuille se remplit de trous qu'on ne voit pas. */
    const fantomes = await page.evaluate((src) => {
        const a = window.app;
        const boite = eval(src);
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        a.consigneDictee('trace un triangle abc');
        try { a.stopAnimation(); } catch (e) { void e; }
        a.consigneDictee('trace les mediatrices du triangle abc');
        try { a.stopAnimation(); } catch (e) { void e; }
        /* on ne garde QUE les repères invisibles, plus un objet visible au loin
           pour que la feuille ne soit pas vide */
        const caches = a.entities.filter(e => e instanceof Point && e.visible === false);
        a.entities = caches.slice();
        a.entities.push(new Point(2600, 1700, 'Z'));
        a.historyPast = [];
        const av = a.entities.length;
        a.consigneDictee('trace un carre de 5 cm de cote');
        try { a.stopAnimation(); } catch (e) { void e; }
        const B = boite(a.entities.slice(av));
        const dedans = caches.filter(q => B && q.x >= B.x1 && q.x <= B.x2
            && q.y >= B.y1 && q.y <= B.y2).length;
        return { caches: caches.length, dedans };
    }, BOITE);
    ck('un carré peut se poser sur des repères invisibles',
        fantomes.caches > 0 && fantomes.dedans > 0,
        fantomes.dedans + ' repère(s) sous le carré, sur ' + fantomes.caches + ' cachés');

    console.log('\n=== on fait glisser la feuille avant de changer l\'échelle ===');
    /* « Le problème quand on dessine des droites, c'est que quand je demande de
       tracer une autre rosace, il dézoome très fort. »

       C'était vrai, et c'était le recadrage ajouté le matin même : dès que la
       figure neuve sortait du champ, il recadrait sur TOUTE la scène. Rejoué, la
       séance du rapport — rectangle, rosace, (AB), (BC), rosace — tombait à 0,71
       sur la dernière consigne, et cela s'aggrave tout seul : chaque figure qui
       ne tient pas recadre sur une scène plus large, donc rapetisse encore.

       LES DROITES N'Y SONT POUR RIEN, et c'est la sonde qui le dit : la rosace
       tombe au même pixel sans elles, et la boîte d'une droite est celle de ses
       deux points, pas celle de la feuille. La plainte visait le bon symptôme et
       la mauvaise cause — on garde donc les droites dans la séance, pour que la
       mesure reste celle de la vraie séance, et l'on exige le zoom CONSTANT. */
    const glisse = await page.evaluate(async (suite) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
        /* la sonde se calcule sa propre fenêtre */
        const vue = () => {
            const c = a.canvas.parentElement.getBoundingClientRect();
            const z = a.view.zoom || 1;
            const gx = Math.max(0, -c.left), gy = Math.max(0, -c.top);
            const dx = Math.min(c.width, window.innerWidth - c.left);
            const dy = Math.min(c.height, window.innerHeight - c.top);
            return { x1: (gx - a.view.x) / z, y1: (gy - a.view.y) / z,
                     x2: (dx - a.view.x) / z, y2: (dy - a.view.y) / z };
        };
        const out = [];
        for (const ph of suite) {
            const av = a.entities.length;
            a.consigneDictee(ph);
            await new Promise(x => setTimeout(x, 800));
            const B = a.cslBoite(a.entities.slice(av).filter(e => e.visible !== false));
            if (!B) { out.push({ ph, zoom: a.view.zoom, vide: true }); continue; }
            const V = vue();
            out.push({ ph, zoom: +a.view.zoom.toFixed(3),
                       hors: B.x1 < V.x1 || B.y1 < V.y1 || B.x2 > V.x2 || B.y2 > V.y2 });
        }
        return out;
    }, ['trace un rectangle', 'trace une rosace', 'Trace la droite (AB)',
        'Trace la droite (BC)', 'trace une rosace', 'trace une rosace', 'trace un hexagone']);
    const rapetisse = glisse.filter(v => v.zoom !== 1);
    ck('le zoom ne bouge pas de toute la séance', rapetisse.length === 0,
        rapetisse.length ? rapetisse.map(v => '« ' + v.ph + ' » → ' + v.zoom).join(' · ')
            : glisse.length + ' consignes, zoom 1 du début à la fin');
    const perdues = glisse.filter(v => v.hors);
    ck('  et chaque figure reste visible', perdues.length === 0,
        perdues.length ? perdues.map(v => '« ' + v.ph + ' »').join(' · ') : '');

    console.log('\n=== la vue voyage avec la figure ===');
    /* « Et quand on recharge, la rosace n'est plus à la place d'avant. » Elle y
       était : ses coordonnées sur la feuille sont enregistrées au pixel près. La
       FENÊTRE, elle, ne l'était pas — le fichier portait titre, figure, énoncé,
       chapitres et fond, et aucun des trois nombres de la vue. On rouvrait donc
       au cadrage d'usine, et une feuille de 3000 × 2000 vue par un hublot de
       1332 × 849 n'a aucune raison de montrer le même coin. */
    const tour = await page.evaluate(async () => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
        for (const ph of ['trace un rectangle', 'trace une rosace',
                          'Trace la droite (AB)', 'trace une rosace']) {
            a.consigneDictee(ph);
            await new Promise(x => setTimeout(x, 700));
        }
        const avant = { x: a.view.x, y: a.view.y, z: a.view.zoom };
        const sommets = (l) => l.filter(e => e.constructor.name === 'Point' && e.label)
            .map(e => e.label + ':' + Math.round(e.x) + ',' + Math.round(e.y)).join(' ');
        const sAvant = sommets(a.entities);
        /* LE TOUR DU DISQUE PASSE PAR LA VRAIE PORTE. Première version : la
           sonde fabriquait le paquet elle-même, et le sabotage qui retire la
           vue de saveFile restait vert — elle mesurait sa propre idée du
           fichier, pas le fichier. On appelle donc saveFile, on attrape le
           Blob au vol, et c'est son texte qu'on relit. */
        let attrape = null;
        const vraiURL = URL.createObjectURL, vraiClic = HTMLAnchorElement.prototype.click;
        URL.createObjectURL = (bl) => { attrape = bl; return 'blob:sonde'; };
        HTMLAnchorElement.prototype.click = function () { };
        try { a.saveFile(); } finally {
            URL.createObjectURL = vraiURL;
            HTMLAnchorElement.prototype.click = vraiClic;
        }
        const paquet = attrape ? JSON.parse(await attrape.text()) : null;
        if (!paquet) return { rate: 'saveFile n\'a produit aucun fichier' };
        /* et la sauvegarde automatique, qui est l'autre porte */
        localStorage.removeItem('geoMaster_backup');
        try { a.saveToLocalStorage(); } catch (e) { void e; }
        let auto = null;
        try { auto = JSON.parse(localStorage.getItem('geoMaster_backup') || 'null'); } catch (e) { void e; }
        a.entities = []; a.view.x = 0; a.view.y = 0; a.view.zoom = 1; a.render();
        a.entities = a.deserialize(paquet.data);
        const repris = a.restaurerVue(paquet.view);
        a.render();
        const apres = { x: a.view.x, y: a.view.y, z: a.view.zoom };
        /* et un fichier d'avant, qui n'en porte pas, ne doit rien subir */
        a.view.x = 42; a.view.y = 43; a.view.zoom = 0.44;
        const vieux = a.restaurerVue(undefined);
        const abime = a.restaurerVue({ x: 'non', y: null, zoom: 0 });
        const intact = (a.view.x === 42 && a.view.y === 43 && Math.abs(a.view.zoom - 0.44) < 1e-9);
        return { avant, apres, repris, sAvant, sApres: sommets(a.entities),
                 vieux, abime, intact,
                 aVue: !!(paquet.view && typeof paquet.view.zoom === 'number'),
                 aVueAuto: !!(auto && auto.view && typeof auto.view.zoom === 'number') };
    });
    if (tour.rate) ck('le tour du disque a pu se faire', false, tour.rate);
    ck('le fichier écrit par saveFile emporte la vue', !!tour.aVue);
    ck('  et la sauvegarde automatique aussi', !!tour.aVueAuto);
    ck('  et le rechargement la reprend', !!tour.repris);
    ck('  et le rechargement les retrouve',
        tour.avant.x === tour.apres.x && tour.avant.y === tour.apres.y
        && tour.avant.z === tour.apres.z,
        'x ' + Math.round(tour.avant.x) + '→' + Math.round(tour.apres.x)
        + '  y ' + Math.round(tour.avant.y) + '→' + Math.round(tour.apres.y)
        + '  zoom ' + tour.avant.z.toFixed(2) + '→' + tour.apres.z.toFixed(2));
    ck('  les sommets, eux, n\'avaient pas bougé', tour.sAvant === tour.sApres,
        tour.sAvant === tour.sApres ? tour.sAvant.split(' ').length + ' sommets au même pixel' : 'déplacés');
    ck('  et un fichier d\'avant, sans vue, est laissé tranquille',
        tour.vieux === false && tour.abime === false && tour.intact);

    console.log('\n=== quand rien ne tient, on pousse ce qui était là ===');
    /* « Il y avait de la place, il faut vraiment optimiser l'espace libre pour
       la figure à venir. »

       Mesuré sur la séance exacte, dans une fenêtre de 1000 x 480 — 892 x 429
       utiles. Un triangle ABC de 150 x 176, posé AU MILIEU (x 371→521). Puis la
       démonstration du triangle équilatéral, 480 x 320. À sa droite il faudrait
       aller jusqu'à 1071 pour 892 de large ; à sa gauche il reste 301 px pour
       480 ; au-dessus 28 pour 320 ; en dessous il faudrait 665 pour 429. AUCUNE
       place ne convient. La spirale prenait la première place libre venue, hors
       du champ, et le triangle disparaissait par le haut.

       Et pourtant 150 + 70 + 480 = 700 pour 892 : la place EXISTE. Ce qui
       manquait, c'était le droit de pousser ce qui était là.

       DEUX FAUSSES PISTES écartées par la mesure, et elles sont vérifiées ici :
       une droite traverse toute la toile mais sa boîte est NULLE, et les
       animations d'instruments n'en ont pas non plus. Ni l'une ni l'autre ne
       remplit l'écran aux yeux du rangement. */
    const petite = await nav.newContext({ viewport: { width: 1000, height: 480 } });
    const pp = await petite.newPage();
    const errP = [];
    pp.on('pageerror', e => errP.push(String(e).slice(0, 120)));
    await pp.goto(PAGE);
    await pp.waitForFunction(() => window.app);
    await pp.waitForTimeout(900);
    const serre = await pp.evaluate(async () => {
        const a = window.app;
        const m = document.getElementById('customModal'); if (m) m.style.display = 'none';
        const att = (x) => new Promise(r => setTimeout(r, x));
        const mesure = async (phrases) => {
            a.entities = []; a.historyPast = []; a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
            if (a.cslOublier) a.cslOublier();
            let avantUn = null;
            for (const ph of phrases) {
                a.consigneDictee(ph); await att(1700);
                if (avantUn === null) avantUn = a.cslBoite(a.entities);
            }
            const T = a.cslBoite(a.entities), V = a.cslBordsVus();
            const prem = a.cslBoite(a.entities.slice(0, 7));
            return {
                tout: T && { l: Math.round(T.x2 - T.x1), h: Math.round(T.y2 - T.y1) },
                ecran: V && { l: Math.round(V.x2 - V.x1), h: Math.round(V.y2 - V.y1) },
                dehors: (T && V) ? Math.round(Math.max(0, V.y1 - T.y1) + Math.max(0, T.y2 - V.y2)
                    + Math.max(0, V.x1 - T.x1) + Math.max(0, T.x2 - V.x2)) : null,
                depart: avantUn && { x: Math.round(avantUn.x1), y: Math.round(avantUn.y1) },
                premiere: prem && { x: Math.round(prem.x1), y: Math.round(prem.y1) },
            };
        };
        const plein = await mesure(['trace un triangle ABC',
                                    'montre comment on trace un triangle équilatéral']);
        /* ET ON NE RANGE PAS QUAND CE N'EST PAS NÉCESSAIRE : même séance, mais
           dans une fenêtre où les deux tiennent sans rien pousser. */
        const boites = await (async () => {
            a.entities = []; a.historyPast = [];
            a.consigneDictee('trace un triangle ABC'); await att(1600);
            a.consigneDictee('trace la médiatrice de [AB]'); await att(1600);
            const droite = a.entities.find(e => /Line$/.test(e.constructor.name));
            const anim = a.entities.find(e => e.constructor.name === 'ToolAnimation');
            return { droite: droite ? a.cslBoite([droite]) : 'aucune droite',
                     anim: anim ? a.cslBoite([anim]) : null };
        })();
        return { plein, boites };
    });
    const P = serre.plein;
    console.log('  écran ' + P.ecran.l + 'x' + P.ecran.h + '   tout ' + P.tout.l + 'x' + P.tout.h);
    ck('tout reste visible dans une petite fenêtre', P.dehors === 0, P.dehors + ' px dehors');
    /* 150 + 70 + 480 = 700 : les deux figures sont CÔTE À CÔTE, pas empilées.
       Empilées, le total ferait 480 de large et 573 de haut. */
    ck('  les deux figures sont côte à côte, pas empilées',
       P.tout.l >= 650 && P.tout.h <= 400, P.tout.l + ' x ' + P.tout.h);
    ck('  et la première a bien été poussée dans un coin',
       P.premiere && P.premiere.x < 120 && P.premiere.y < 120,
       JSON.stringify(P.premiere));
    /* ET QUAND ON POUSSE UNE FIGURE, SES INSTRUMENTS LA SUIVENT.
       C'est le défaut du 24 décembre, retourné : « les figures sont sorties du
       canevas visible alors que les outils de géométrie étaient au centre ». Le
       rangement savait emmener les animations de la figure NEUVE ; il emmène
       maintenant aussi celles de l'ancienne, puisqu'il a le droit de la
       déplacer. On mesure le décalage des points et celui des états d'outil :
       ce doit être le MÊME, au pixel. */
    const suivis = await pp.evaluate(async () => {
        const a = window.app;
        const att = (x) => new Promise(r => setTimeout(r, x));
        a.entities = []; a.historyPast = []; a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
        if (a.cslOublier) a.cslOublier();
        /* La figure POUSSÉE doit porter des instruments : c'est la
           démonstration qui en fabrique. On la trace d'abord, et la petite
           figure qui suit force le rangement. */
        a.consigneDictee('montre comment on trace un triangle équilatéral'); await att(1800);
        const vieux = a.entities.slice();
        const releve = (liste) => {
            const pts = [], ets = [];
            liste.forEach(o => {
                if (o && o.constructor.name === 'Point' && typeof o.x === 'number') pts.push([o, o.x, o.y]);
                if (o && o.startState) [o.startState, o.endState].forEach(e => {
                    if (e && typeof e.x === 'number' && !ets.some(z => z[0] === e)) ets.push([e, e.x, e.y]);
                });
            });
            return { pts, ets };
        };
        const avant = releve(vieux);
        a.consigneDictee('trace un carré'); await att(1800);
        const ecarts = (liste) => {
            const v = liste.map(([o, x, y]) => Math.round(o.x - x) + ',' + Math.round(o.y - y));
            return [...new Set(v)];
        };
        return { pts: avant.pts.length, ets: avant.ets.length,
                 dPts: ecarts(avant.pts), dEts: ecarts(avant.ets) };
    });
    console.log('  ' + suivis.pts + ' points et ' + suivis.ets + ' états d\'outil dans la figure poussée');
    /* ET LE DÉCALAGE DOIT ÊTRE RÉEL. Première écriture : la figure ne bougeait
       pas, les deux décalages valaient « 0,0 », et la mesure passait au vert
       sans rien mesurer. Un rangement qui ne range rien ne prouve rien. */
    ck('la figure ancienne a bien été poussée', suivis.dPts[0] !== '0,0',
       'décalage ' + suivis.dPts.join(' | '));
    ck('  ses points se décalent d\'un seul bloc',
       suivis.dPts.length === 1, suivis.dPts.join(' | '));
    ck('  et ses instruments du même décalage, au pixel',
       suivis.ets > 0 && suivis.dEts.length === 1
       && suivis.dEts[0] === suivis.dPts[0],
       'points ' + suivis.dPts.join('|') + '   outils ' + suivis.dEts.join('|'));

    ck('une droite ne remplit pas l\'écran aux yeux du rangement',
       serre.boites.droite === 'aucune droite' || serre.boites.droite === null,
       JSON.stringify(serre.boites.droite));
    ck('  ni les animations d\'instruments', serre.boites.anim === null,
       JSON.stringify(serre.boites.anim));
    ck('  et la petite fenêtre n\'a rien cassé', errP.length === 0, errP.slice(0, 2).join(' | '));
    await petite.close();

    console.log('\n=== quand la feuille est pleine, on tourne la page ===');
    /* « J'ai demandé les deux triangles puis après la rosace, ça a déplacé le
       canvas ; je pense qu'il ne faut pas déplacer le canvas. »

       Mesuré sur cette séance exacte, avant tout changement : à 1440 × 900 et à
       1920 × 1080 rien ne bouge ; à 1200 × 700 la vue glisse de (−322 ; −252) ;
       à 1000 × 540 elle glisse de (166 ; 51) ET dézoome de 1 à 0,43. Les
       figures, elles, n'avaient pas bougé d'un pixel : c'était bien le regard
       qu'on promenait, et seulement quand la figure neuve n'avait trouvé aucune
       place. Une séance a des pages — on tourne la page au lieu de promener le
       regard. */
    const pleine = await nav.newContext({ viewport: { width: 1200, height: 700 } });
    const pq = await pleine.newPage();
    const errQ = [];
    pq.on('pageerror', e => errQ.push(String(e).slice(0, 120)));
    await pq.goto(PAGE);
    await pq.waitForFunction(() => window.app);
    await pq.waitForTimeout(900);
    const tournee = await pq.evaluate(async () => {
        const a = window.app;
        const m = document.getElementById('customModal'); if (m) m.style.display = 'none';
        const att = (x) => new Promise(r => setTimeout(r, x));
        const seance = async (phrases) => {
            a.entities = []; a.historyPast = []; a.pages = null; a.pageActive = 0;
            a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
            if (a.cslOublier) a.cslOublier();
            let vue = null;
            for (let i = 0; i < phrases.length; i++) {
                if (i === phrases.length - 1) vue = { x: a.view.x, y: a.view.y, z: a.view.zoom };
                a.consigneDictee(phrases[i]); await att(1800);
            }
            const B = a.cslBoite(a.entities), V = a.cslBordsVus();
            const W = a.canvas.width, H = a.canvas.height;
            return {
                page: (a.pageActive || 0) + 1, pages: a.pagesDocument().length,
                dx: Math.round(a.view.x - vue.x), dy: Math.round(a.view.y - vue.y),
                dz: +(a.view.zoom - vue.z).toFixed(3),
                objets: a.entities.length,
                visible: !!(B && V) && B.x1 >= V.x1 && B.y1 >= V.y1 && B.x2 <= V.x2 && B.y2 <= V.y2,
                surFeuille: !!B && B.x1 >= 0 && B.y1 >= 0 && B.x2 <= W && B.y2 <= H
            };
        };
        const trois = await seance(['trace un triangle rectangle EFG', 'trace un triangle ABC',
                                    'trace une rosace']);
        /* ET L'ON NE TOURNE PAS LA PAGE POUR UNE FEUILLE VIDE : une rosace
           seule sur une page blanche y reste, quoi qu'il arrive. */
        const seule = await seance(['trace une rosace']);
        /* LA PAGE D'AVANT GARDE SON COMPTE EXACT, ni plus ni moins. Sans
           retirer la figure neuve avant de tourner, la page d'avant
           l'emporterait aussi : on l'aurait en double, sur les deux pages. */
        a.entities = []; a.historyPast = []; a.pages = null; a.pageActive = 0;
        a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
        if (a.cslOublier) a.cslOublier();
        a.consigneDictee('trace un triangle rectangle EFG'); await att(1800);
        a.consigneDictee('trace un triangle ABC'); await att(1800);
        const avantRosace = a.entities.length;
        a.consigneDictee('trace une rosace'); await att(1800);
        const surPage2 = a.entities.length;
        a.allerPage(0); await att(320);
        const page1 = a.entities.length;
        /* UNE FEUILLE VIDE DONT ON S'EST ÉLOIGNÉ : la vue est partie au loin,
           et la figure neuve n'est pas de celles que le rangement déplace (un
           cercle ne fait que deux points neufs). Elle tombe donc hors du champ
           sur une page VIDE — et il n'y a là aucune raison de tourner : c'est
           le regard qu'il faut ramener, et c'est ce que fait l'amenée en vue. */
        a.entities = []; a.historyPast = []; a.pages = null; a.pageActive = 0;
        a.view.x = -1700; a.view.y = -1100; a.view.zoom = 1;
        if (a.cslOublier) a.cslOublier();
        a.consigneDictee('trace un cercle de centre O et de rayon 5 cm'); await att(1700);
        const loin = { pages: a.pagesDocument().length, objets: a.entities.length };
        return { trois, seule, page1, avantRosace, surPage2, loin };
    });
    const T = tournee.trois;
    console.log('  après la rosace : page ' + T.page + '/' + T.pages + ', ' + T.objets + ' objets, '
        + 'vue (' + T.dx + ',' + T.dy + ') zoom ' + (T.dz || '='));
    ck('la vue ne bouge pas d\'un pixel', T.dx === 0 && T.dy === 0 && T.dz === 0,
       '(' + T.dx + ',' + T.dy + ') zoom ' + T.dz);
    ck('  la figure neuve est partie sur une page blanche',
       T.page === 2 && T.pages === 2, 'page ' + T.page + ' sur ' + T.pages);
    ck('  elle s\'y voit tout entière', T.visible);
    ck('  et elle est bien sur la feuille', T.surFeuille);
    ck('  la page d\'avant a gardé ses deux triangles, ni plus ni moins',
       tournee.page1 === tournee.avantRosace,
       tournee.page1 + ' objets page 1 pour ' + tournee.avantRosace + ' attendus');
    ck('  et la figure neuve n\'est que sur la page neuve',
       tournee.surPage2 > 0 && tournee.surPage2 + tournee.avantRosace === tournee.page1 + tournee.surPage2,
       tournee.surPage2 + ' objets page 2');
    ck('une feuille vide ne tourne pas la page', tournee.seule.pages === 1,
       tournee.seule.pages + ' page(s) pour une figure seule');
    ck('  même quand la vue s\'est éloignée et que la figure tombe hors du champ',
       tournee.loin.pages === 1 && tournee.loin.objets > 0,
       tournee.loin.pages + ' page(s), ' + tournee.loin.objets + ' objets');
    ck('  et la petite fenêtre n\'a rien cassé', errQ.length === 0, errQ.slice(0, 2).join(' | '));
    await pleine.close();

    /* ET UNE FIGURE PLUS GRANDE QUE LA FENÊTRE NE TOURNE PAS LA PAGE : c'est
       l'échelle qu'il faut changer, pas la feuille. Mesuré à 1000 × 540, dont
       892 × 429 utiles : la rosace fait 600 × 560, elle ne tient nulle part à
       taille réelle. Tourner la page n'y changerait rien et coûterait une
       feuille ; on garde donc l'ancien remède, qui est de reculer. */
    const etroite = await nav.newContext({ viewport: { width: 1000, height: 540 } });
    const pe = await etroite.newPage();
    await pe.goto(PAGE);
    await pe.waitForFunction(() => window.app);
    await pe.waitForTimeout(900);
    const trop = await pe.evaluate(async () => {
        const a = window.app;
        const m = document.getElementById('customModal'); if (m) m.style.display = 'none';
        const att = (x) => new Promise(r => setTimeout(r, x));
        a.entities = []; a.historyPast = []; a.pages = null; a.pageActive = 0;
        a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
        if (a.cslOublier) a.cslOublier();
        a.consigneDictee('trace un triangle rectangle EFG'); await att(1800);
        a.consigneDictee('trace un triangle ABC'); await att(1800);
        /* la fenêtre AVANT la dernière consigne : après, elle a reculé */
        const V = a.cslBordsVus();
        const av = a.entities.length;
        a.consigneDictee('trace une rosace'); await att(1800);
        const ros = a.cslBoite(a.entities.slice(av));
        return { pages: a.pagesDocument().length, zoom: +a.view.zoom.toFixed(2),
                 fenetre: Math.round(V.x2 - V.x1) + ' x ' + Math.round(V.y2 - V.y1),
                 rosace: ros ? Math.round(ros.x2 - ros.x1) + ' x ' + Math.round(ros.y2 - ros.y1) : '?' };
    });
    console.log('  à 1000 x 540 : fenêtre ' + trop.fenetre + ', rosace ' + trop.rosace
    + ' — on recule à ' + trop.zoom + ' au lieu de tourner');
    ck('une figure plus grande que la fenêtre ne tourne pas la page',
       trop.pages === 1, trop.pages + ' page(s)');
    await etroite.close();

    /* MESURÉ À 1500 × 950, la fenêtre où le défaut a été trouvé : c'est là que
       l'arc tombe hors du champ, donc là que le garde travaille. Dans une
       fenêtre de 1200 × 700, l'arc reste visible et rien ne se joue — un cas
       posé là serait resté vert sous le sabotage, et l'a été. */
    const colle = await page.evaluate(async () => {
        const a = window.app;
        const att = (x) => new Promise(r => setTimeout(r, x));
        /* UNE FIGURE QUI S'APPUIE SUR CE QUI RESTE NE PART PAS SEULE : « le
               petit arc de cercle de centre M d'extrémités E et F » ne fait qu'un
               objet neuf, dont le centre et les deux bouts sont des points d'avant.
               Sur une page blanche, il arriverait sans eux. */
            a.entities = []; a.historyPast = []; a.pages = null; a.pageActive = 0;
        a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
            if (a.cslOublier) a.cslOublier();
            a.executerConsigneAvec('tracer un rectangle ABCD de centre H tel que : AB = 8 cm, BC = 10 cm', false);
            a.executerConsigneAvec('Placer E le milieu de [AH], F le milieu de [BH] et M le milieu de [DC].', false);
            await att(400);
            const avantArc = a.entities.length;
            a.executerConsigneAvec("Tracer le petit arc de cercle de centre M d'extrémités E et F.", false);
            await att(400);
            const appuye = { pages: a.pagesDocument().length,
                                     arcs: a.entities.slice(avantArc).filter(e => e.constructor.name === 'Arc').length,
                                     lettres: ['M', 'E', 'F'].filter(L =>
                                         a.entities.some(e => e.label === L)).length };
        /* ET LE TÉMOIN QUE NUL EXAMEN DES CHAMPS N'AURAIT ATTRAPÉ : « trace le
           symétrique de A par rapport à O » ne crée qu'UN point, qui ne garde
           aucun lien vers A ni vers O. Parti seul sur une page blanche, le
           programme de construction, privé de A et de O, ne lisait plus qu'un
           « Place le point A' ». C'est pour lui que la règle est celle de
           l'écarteur et non une inspection des liens. */
        a.entities = []; a.historyPast = []; a.pages = null; a.pageActive = 0;
        a.view.x = 0; a.view.y = 0; a.view.zoom = 1;
        if (a.cslOublier) a.cslOublier();
        a.addEntity(new Point(420, 330, 'A'));
        a.addEntity(new Point(760, 520, 'B'));
        a.addEntity(new Point(600, 700, 'O'));
        a.executerConsigneAvec('Trace [AB]', false);
        a.executerConsigneAvec('Trace le symétrique de A par rapport à O', false);
        await att(400);
        const symetrique = { pages: a.pagesDocument().length,
                             lettres: ['A', 'B', 'O'].filter(L =>
                                 a.entities.some(e => e.label === L)).length,
                             programme: (a.programmeDeConstruction(false) || []).join(' ') };
        return { appuye, symetrique };
    });
    ck('une figure appuyée sur ce qui reste ne part pas seule',
       colle.appuye.pages === 1 && colle.appuye.arcs === 1 && colle.appuye.lettres === 3,
       colle.appuye.pages + ' page(s), ' + colle.appuye.arcs + ' arc, '
       + colle.appuye.lettres + '/3 points M, E, F avec lui');
    ck('  et un symétrique reste avec le point et le centre dont il vient',
       colle.symetrique.pages === 1 && colle.symetrique.lettres === 3
       && /sym[ée]trique/i.test(colle.symetrique.programme),
       colle.symetrique.pages + ' page(s), ' + colle.symetrique.lettres
       + '/3 points A, B, O — « ' + colle.symetrique.programme.slice(0, 54) + ' »');

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
