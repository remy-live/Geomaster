/* LES IMAGES D'UNE ANNONCE — fabriquées avec le logiciel lui-même.
   Même principe que cartes.js : on ne met pas une maquette, on fait tracer une
   vraie figure par GéoMaster et l'on photographie. Carré 1200 × 1200, le format
   qui ne se fait pas rogner dans un fil.

   Usage : node vitrine/facebook.js [nom...]
     GM_CHROME   le navigateur (celui de Playwright par défaut)
     GM_SORTIE   où écrire (vitrine/facebook/ par défaut) */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
const OUT = (process.env.GM_SORTIE || path.join(__dirname, 'facebook')).replace(/\/*$/, '/');

/* Ce qu'une vitrine ne montre jamais : les messages passagers, la télécommande,
   la ligne d'accueil, le décor de fond. On montre le travail, pas l'outil en
   train de parler de lui-même. */
const NETTOYER = `['#toast-notification', '#replayBar', '#gm-player-fab',
                   '#premiereLigne', '#gmDecor'].forEach(sel =>
    document.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; }));`;

const prelude = (page) => page.evaluate(() => {
    const a = window.app;
    try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
    try { localStorage.setItem('gm_decor', 'non'); } catch (e) { void e; }
    const m = document.getElementById('customModal'); if (m) m.style.display = 'none';
    a.checkAutoSave = () => {};
    a.entities = []; a.historyPast = [];
    if (a.cslOublier) a.cslOublier();
    a.view = { zoom: 1, x: 0, y: 0 };
});


/* LE CADRAGE NE SE LAISSE PAS COMMANDER PAR LES DROITES. Une médiatrice est
   une DROITE : son dessin va d'un bord à l'autre de la feuille, et cadrer sur
   l'étendue des objets faisait rétrécir la figure jusqu'à la perdre. On cadre
   donc sur ce qui a une taille — points, cercles, arcs, segments, instruments —
   et l'on vise le creux laissé par la barre d'outils et la palette. */
const cadrer = async (page, o = {}) => { const r = await page.evaluate((o) => {
    const a = window.app;
    const pts = [];
    const ajouter = (x, y) => { if (isFinite(x) && isFinite(y)) pts.push({ x, y }); };
    a.entities.forEach(e => {
        if (e.visible === false) return;
        if (e instanceof Point) ajouter(e.x, e.y);
        else if (e instanceof Circle) {
            const r = Math.hypot(e.p2.x - e.p1.x, e.p2.y - e.p1.y);
            ajouter(e.p1.x - r, e.p1.y - r); ajouter(e.p1.x + r, e.p1.y + r);
        } else if (e instanceof CompassArc) {
            const c = e.center; if (!c) return;
            for (let k = 0; k <= 8; k++) {
                const t = e.startAngle + (e.endAngle - e.startAngle) * k / 8;
                ajouter(c.x + e.radius * Math.cos(t), c.y + e.radius * Math.sin(t));
            }
        } else if (e instanceof Segment && e.p1 && e.p2) {
            ajouter(e.p1.x, e.p1.y); ajouter(e.p2.x, e.p2.y);
        }
    });
    if (o.instruments) {
        [['ruler', a.rulerWidget], ['setsquare', a.setSquareWidget]].forEach(([n, w]) => {
            if (!w || !a.activeWidgets[n]) return;
            [[0, 0], [w.width, 0], [0, w.height]].forEach(([lx, ly]) => {
                const g = w.toGlobal(lx, ly); ajouter(g.x, g.y);
            });
        });
        /* LE COMPAS AUSSI PREND DE LA PLACE. Oublié du cadrage, il sortait par
           le bas de l'image : la pointe est en (0,0), mais la tête monte de
           toute la longueur des branches et la mine est à l'écartement. */
        const c = a.compassWidget;
        if (c && a.activeWidgets.compass) {
            const jambe = Math.max(c.legLength || 320, (c.radius / 2) + 20);
            const h = Math.sqrt(Math.max(1, jambe * jambe - (c.radius / 2) ** 2));
            [[0, 0], [c.radius / 2, -h - 30], [c.radius, 4], [c.radius + 45, -35]]
                .forEach(([lx, ly]) => { const g = c.toGlobal(lx, ly); ajouter(g.x, g.y); });
        }
    }
    if (pts.length < 2) return { cadre: false, n: pts.length };
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    const y0 = Math.min(...ys), y1 = Math.max(...ys);
    /* le creux : à droite de la barre d'outils, sous la barre du haut, à
       gauche de la palette — et plus bas quand le panneau occupe le haut */
    const L = o.gauche !== undefined ? o.gauche : 180;
    const H = o.haut !== undefined ? o.haut : 100;
    const R = o.droite !== undefined ? o.droite : 1090;
    const B = o.bas !== undefined ? o.bas : 1170;
    const m = o.marge !== undefined ? o.marge : 60;
    const lp = (R - L) - 2 * m, hp = (B - H) - 2 * m;
    const z = Math.min(lp / Math.max(1, x1 - x0), hp / Math.max(1, y1 - y0),
                       o.zoomMax !== undefined ? o.zoomMax : 2.2);
    /* LA VUE SE COMPTE DEPUIS LE CANEVAS, PAS DEPUIS LA FENÊTRE. Le canevas
       commence à (107, 51) dans la fenêtre : la bande du haut et la colonne
       d'outils sont au-dessus de lui, pas dedans. Mesuré : une figure visée
       au centre du creux atterrissait 106 px trop à droite et 64 px trop bas,
       et le cercle circonscrit sortait par le bas. Les bornes L, H, R, B sont
       données en coordonnées de FENÊTRE ; on retire l'origine du canevas. */
    const rc = a.canvas.getBoundingClientRect();
    a.view.zoom = z;
    a.view.x = (L + R) / 2 - rc.left - ((x0 + x1) / 2) * z;
    a.view.y = (H + B) / 2 - rc.top - ((y0 + y1) / 2) * z;
    a.render();
    return { cadre: true, zoom: +z.toFixed(2), n: pts.length,
             boite: [Math.round(x1 - x0), Math.round(y1 - y0)] };
}, o); if (process.env.GM_CADRE) console.log('    cadre ' + JSON.stringify(r)); return r; };

const SCENES = {
    /* 1. L'ARGUMENT QUI N'A PAS D'ÉQUIVALENT : on écrit l'énoncé, il construit. */
    consigne: async (page) => {
        await page.evaluate(() => {
            window.app.lancerEnonce([
                "Trace un triangle ABC tel que AB = 7 cm, AC = 6 cm et BC = 5 cm",
                "Trace les médiatrices du triangle ABC",
                "Place le centre du cercle circonscrit O au triangle ABC",
                "Trace le cercle circonscrit au triangle ABC",
                "Code les longueurs égales"], null);
        });
        await page.waitForTimeout(2500);
        await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
            /* UNE CONSIGNE COUPÉE NE SE LIT PAS. Le panneau est large de ce
               qu'il faut pour que la plus longue tienne sur une ligne : la
               première était tronquée à « AC = 6 cm et ». */
            const b = document.getElementById('instructionBox');
            if (b) { b.style.width = '660px'; b.style.maxWidth = '660px'; }
            a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
        await cadrer(page, { haut: 620, marge: 40 });
    },

    /* 2. LES ARCS DE CONSTRUCTION. Un triangle fini ne dit rien de ce qui fait
       GéoMaster ; les arcs, eux, disent « règle et compas » d'un coup d'œil —
       et ils sont désormais ouverts aux TROIS QUARTS du segment, comme au
       cahier, au lieu du segment tout entier. */
    compas: async (page) => {
        await page.evaluate(() => {
            const a = window.app;
            ["Trace un triangle équilatéral ABC de 6 cm de côté",
             "Trace la médiatrice de [AB]",
             "Code les longueurs égales"].forEach(p => {
                try { a.executerConsigneAvec(p, true); } catch (e) { void e; }
            });
        });
        await page.waitForTimeout(1200);
        await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
            const b = document.getElementById('instructionBox'); if (b) b.style.display = 'none';
            a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
        await cadrer(page, { marge: 90 });
    },

    /* 3. LE REJEU : la figure se refait toute seule, et le crayon est SUR la
       règle. On fige l'animation à mi-course plutôt que de courir après elle. */
    rejeu: async (page) => {
        await page.evaluate(() => {
            const a = window.app;
            ["Trace un triangle ABC tel que AB = 7 cm, AC = 6 cm et BC = 5 cm",
             "Trace la hauteur issue de A"].forEach(p => {
                try { a.executerConsigneAvec(p, true); } catch (e) { void e; }
            });
        });
        await page.waitForTimeout(1200);
        await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
            const b = document.getElementById('instructionBox'); if (b) b.style.display = 'none';
            a.showPencil = true; a.showTools = true;
            /* le dernier tracé à la règle, figé à mi-course */
            let i = -1;
            a.entities.forEach((e, k) => {
                if (e.originalType === 'trace' && e.widgetType === 'ruler') i = k;
            });
            if (i >= 0) {
                a.isReplaying = true; a.isToolAnimating = true;
                a.replayIndex = i; a.currentAnimProgress = 0.55;
                a.applyInterpolation(a.entities[i], 0.55);
            }
            a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
        await cadrer(page, { marge: 70, instruments: true });
    },

    /* 4. NOUVEAU — CODER EN TRAÇANT. Les angles droits se marquent tout seuls,
       au relâchement du trait, sans qu'on presse quoi que ce soit. */
    codage: async (page) => {
        const d = await page.evaluate(() => {
            const a = window.app;
            a.codageEnTracant = true;
            if (a.majBoutonCodage) a.majBoutonCodage();
            /* L'INTERRUPTEUR DOIT SE VOIR, sinon la photo montre un rectangle
               codé sans dire par quoi. La palette porte le bouton de la
               baguette, au fond bleu clair quand le mode est allumé. */
            try {
                if (a.basculerPliagePalette) a.basculerPliagePalette(false);
                const pan = document.getElementById('stylePalettePanel');
                if (pan) { pan.style.display = 'block';
                    const c = pan.querySelector('.palette-content');
                    if (c) c.style.display = 'block'; }
            } catch (e) { void e; }
            a.currentTool = 'segment';
            /* LE SUJET, C'EST LE TRAIT QU'ON VIENT DE FAIRE. En noir fin sur
               un quadrillage gris, le rectangle disparaissait ; à l'encre
               bleue et plus épais, on voit la figure et les quatre équerres
               qui se sont posées toutes seules à ses coins. */
            a.globalStyle = a.globalStyle || {};
            a.globalStyle.color = '#1565c0'; a.globalStyle.width = 3;
            const r = a.canvas.getBoundingClientRect();
            return { left: r.left, top: r.top };
        });
        /* un rectangle tracé À LA MAIN, trait par trait */
        const coins = [[380, 300], [880, 300], [880, 620], [380, 620]];
        for (let k = 0; k < 4; k++) {
            const A = coins[k], B = coins[(k + 1) % 4];
            await page.mouse.move(d.left + A[0], d.top + A[1]);
            await page.mouse.down();
            await page.mouse.move(d.left + B[0], d.top + B[1], { steps: 10 });
            await page.mouse.up();
            await page.waitForTimeout(120);
        }
        await page.waitForTimeout(400);
        await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
            a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
        await cadrer(page, { marge: 80, droite: 940 });
    },

    /* 5. NOUVEAU — L'ÉQUERRE A TROIS BORDS. On trace le long de l'hypoténuse,
       le côté qui était jusqu'ici inaccessible. */
    equerre: async (page) => {
        const d = await page.evaluate(() => {
            const a = window.app;
            ['ruler', 'protractor', 'compass'].forEach(t => {
                if (a.activeWidgets[t]) a.toggleWidget(t);
            });
            if (!a.activeWidgets.setsquare) a.toggleWidget('setsquare');
            const w = a.setSquareWidget;
            w.width = 420; w.height = 260; w.angle = 0.33; w.x = 360; w.y = 330;
            a.currentTool = 'segment';
            /* UN TRAIT NOIR SOUS UN BORD NOIR NE SE VOIT PAS. Tracé le long de
               l'hypoténuse, le segment tombe exactement sur l'arête de
               l'équerre : la première photo ne montrait que l'instrument. On
               trace donc à l'encre bleue et plus épais — c'est le trait qu'on
               vient de faire qui est le sujet. */
            a.globalStyle = a.globalStyle || {};
            a.globalStyle.color = '#1565c0'; a.globalStyle.width = 5;
            a.showPencil = true; a.showTools = true;
            const hyp = Math.hypot(w.width, w.height);
            const n = { nx: w.height / hyp, ny: w.width / hyp };
            const sur = (t, e) => w.toGlobal(w.width * (1 - t / hyp) + n.nx * e,
                                             w.height * (t / hyp) + n.ny * e);
            const r = a.canvas.getBoundingClientRect();
            return { left: r.left, top: r.top, A: sur(40, 3), B: sur(400, 24) };
        });
        await page.mouse.move(d.left + d.A.x, d.top + d.A.y);
        await page.mouse.down();
        for (let k = 1; k <= 14; k++)
            await page.mouse.move(d.left + d.A.x + (d.B.x - d.A.x) * k / 14,
                                  d.top + d.A.y + (d.B.y - d.A.y) * k / 14);
        await page.mouse.up();
        await page.waitForTimeout(400);
        await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
            a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
        await cadrer(page, { marge: 50, instruments: true, zoomMax: 2.0 });
    },

    /* 6. LE COMPAS SEUL FAIT TOUT : l'hexagone, la rosace. */
    rosace: async (page) => {
        await page.evaluate(() => {
            const a = window.app;
            /* UNE SEULE FIGURE PAR PHOTO. L'hexagone ET la rosace sur la
               même feuille se recouvraient : deux cercles décalés, des
               pétales à moitié mangés, des lettres l'une sur l'autre. La
               rosace seule se suffit — c'est elle qu'on vient voir. */
            try { a.executerConsigne("Trace une rosace de 4 cm"); } catch (e) { void e; }
            /* UNE ROSACE N'A PAS DE LETTRES. Les points de construction, au
               centre, laissaient une croix rouge et une étiquette au milieu
               du motif : on les éteint, la figure parle seule. */
            setTimeout(() => {
                a.entities.forEach(e => { if (e instanceof Point) e.visible = false; });
                a.render();
            }, 1200);
        });
        await page.waitForTimeout(1500);
        await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
            const b = document.getElementById('instructionBox'); if (b) b.style.display = 'none';
            a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
        await cadrer(page, { marge: 80 });
    },

    /* 7. LE SOLIDE EN PERSPECTIVE, ARÊTES CACHÉES EN POINTILLÉ. */
    cube: async (page) => {
        await page.evaluate(() => {
            const a = window.app;
            try { a.executerConsigne("Trace un cube de 5 cm"); } catch (e) { void e; }
        });
        await page.waitForTimeout(1500);
        await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
            const b = document.getElementById('instructionBox'); if (b) b.style.display = 'none';
            a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
        await cadrer(page, { marge: 80 });
    },

    /* 8. ET SON PATRON, CODÉ, PRÊT À DÉCOUPER. Le cube et son patron sur la
       même feuille se chevauchaient : une image chacun. */
    patron: async (page) => {
        await page.evaluate(() => {
            const a = window.app;
            try { a.executerConsigne("Trace le patron d'un cube de 3 cm"); } catch (e) { void e; }
        });
        await page.waitForTimeout(1500);
        await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
            const b = document.getElementById('instructionBox'); if (b) b.style.display = 'none';
            a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
        await cadrer(page, { marge: 80 });
    },

    /* 9 et 10. LE MODE TABLEAU — l'écran nu, pour la classe. Ces deux-là ne
       sont pas carrées : une barre d'outils large de seize touches ne tient
       pas dans un carré sans devenir illisible. 1600 × 900, le format d'un
       vidéoprojecteur. */
    tableau: {
        vue: [1600, 900],
        jouer: async (page) => {
            await page.evaluate(() => {
                const a = window.app;
                ["Trace un triangle ABC tel que AB = 7 cm, AC = 6 cm et BC = 5 cm",
                 "Trace la médiatrice du segment [AB]"].forEach(p => {
                    try { a.executerConsigneAvec(p, true); } catch (e) { void e; }
                });
            });
            await page.waitForTimeout(1400);
            await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
                const b = document.getElementById('instructionBox');
                if (b) b.style.display = 'none';
                a.entrerTableau();
                a.showPencil = true; a.showTools = true;
                /* LE COMPAS EN TRAIN DE TRACER. Un mode tableau photographié
                   au repos ne montre qu'une feuille vide de boutons ; ce
                   qu'on vient y voir, c'est l'instrument dans la main et la
                   barre en bas, les deux sur la même image. */
                let i = -1;
                a.entities.forEach((e, k) => {
                    if (e.originalType === 'trace' && e.widgetType === 'compass') i = k;
                });
                if (i >= 0) {
                    a.isReplaying = true; a.isToolAnimating = true;
                    a.replayIndex = i; a.currentAnimProgress = 0.62;
                    a.applyInterpolation(a.entities[i], 0.62);
                }
                a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
            /* le creux du tableau : tout l'écran, moins la barre du bas */
            await cadrer(page, { gauche: 0, haut: 0, droite: 1600, bas: 800,
                                 marge: 50, instruments: true, zoomMax: 2.4 });
            await page.evaluate(() => {
                const t = document.getElementById('toast-notification');
                if (t) t.style.display = 'none';
            });
        },
    },

    lecteur: {
        vue: [1600, 900],
        jouer: async (page) => {
            await page.evaluate(() => {
                const a = window.app;
                ["Trace un triangle ABC tel que AB = 7 cm, AC = 6 cm et BC = 5 cm",
                 "Trace les médiatrices du triangle ABC",
                 "Trace le cercle circonscrit au triangle ABC"].forEach(p => {
                    try { a.executerConsigneAvec(p, true); } catch (e) { void e; }
                });
            });
            await page.waitForTimeout(1600);
            await page.evaluate(`(() => { const a = window.app; ${NETTOYER}
                const b = document.getElementById('instructionBox');
                if (b) b.style.display = 'none';
                a.entrerTableau();
                a.selectedObject = null; a.hoveredEntities = []; a.render(); })()`);
            await cadrer(page, { gauche: 0, haut: 0, droite: 1600, bas: 800,
                                 marge: 110, zoomMax: 2.4 });
            /* LE LECTEUR S'OUVRE AU-DESSUS DE SA TOUCHE, pas au milieu de
               l'écran : c'est tout l'intérêt de ce réglage-là, et une photo
               qui le montrerait centré mentirait sur le geste. */
            await page.evaluate(() => {
                const a = window.app;
                a.ouvrirModaleRejeu();
                const t = document.getElementById('toast-notification');
                if (t) t.style.display = 'none';
            });
            await page.waitForTimeout(400);
        },
    },
};

(async () => {
    if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
    const voulues = process.argv.slice(2);
    const noms = voulues.length ? voulues : Object.keys(SCENES);
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME || undefined });
    for (const nom of noms) {
        if (!SCENES[nom]) { console.log('  scène inconnue : ' + nom); continue; }
        /* UNE SCÈNE PEUT DEMANDER SON FORMAT. Le carré va aux figures ; le
           mode tableau, lui, porte une barre de seize touches qu'un carré
           écraserait — il la réclame en 16/9. */
        const scene = SCENES[nom];
        const jouer = typeof scene === 'function' ? scene : scene.jouer;
        const [LARG, HAUT] = (scene.vue || [1200, 1200]);
        const ctx = await nav.newContext({ viewport: { width: LARG, height: HAUT },
                                           deviceScaleFactor: 2 });
        const page = await ctx.newPage();
        const boum = []; page.on('pageerror', e => boum.push(e.message));
        await page.goto(PAGE);
        await page.waitForFunction(() => window.app && Array.isArray(window.app.entities),
                                   null, { timeout: 25000 });
        await page.waitForTimeout(900);
        await prelude(page);
        await jouer(page);
        await page.waitForTimeout(500);
        await page.screenshot({ path: OUT + nom + '.png' });
        const n = await page.evaluate(() => window.app.entities.length);
        console.log(`  ${nom.padEnd(10)} ${String(n).padStart(3)} objets`
            + (boum.length ? '   ERREURS JS : ' + boum.slice(0, 2).join(' | ') : ''));
        await ctx.close();
    }
    await nav.close();
})();
