/* LE NOMBRE SE POSE PRÈS DU TRAIT, DES DEUX CÔTÉS PAREIL.
 *
 * « Je trouve que l'affichage des longueurs sur les segments est un peu éloigné
 *   du segment. »
 *
 * MESURÉ AVANT, à l'encre et non au réglage : on compte les pixels vides entre
 * le trait et le bas du nombre. Au-dessus (le côté par défaut) : 15 px. En
 * dessous : 10 px. Les deux côtés ne disaient donc pas la même chose, et c'est
 * le côté par défaut qui était le plus loin — d'où l'impression, parfaitement
 * juste, d'un nombre qui flotte.
 *
 * CE QUE LA SONDE TIENT. Trois choses, et aucune n'est « l'écart vaut −11 » :
 * un réglage recopié dans une sonde ne mesure rien, il se contente de répéter
 * le code. Ce qui compte, c'est ce qu'on voit.
 *   1. Le nombre est PRÈS du trait : moins de 13 px de vide. Au-delà, il
 *      flotte ; c'est le reproche de départ.
 *   2. Les deux côtés sont SYMÉTRIQUES à 2 px près. Un nombre qui s'écarte
 *      davantage quand il passe au-dessus n'a aucune raison de le faire.
 *   3. Il ne touche RIEN : ni le trait lui-même, ni la marque de codage qui
 *      monte à 6 px du trait au milieu du segment — c'est-à-dire exactement là
 *      où le nombre s'écrit. Approcher sans toucher : c'est toute la question,
 *      et c'est ce qui interdit d'approcher davantage.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

let fail = 0;
const ck = (n, ok, d) => { console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${n}${d ? ' — ' + d : ''}`); if (!ok) fail++; };

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const page = await nav.newPage({ viewport: { width: 1000, height: 700 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(PAGE); await page.waitForFunction(() => window.app);
    await page.waitForTimeout(700);

    const r = await page.evaluate(() => {
        const a = window.app;
        const m = document.getElementById('customModal'); if (m) m.style.display = 'none';
        a.checkAutoSave = () => {};
        /* On relève l'encre dans une colonne posée au milieu du segment : y est
           compté depuis le trait, négatif vers le haut. Le trait lui-même tient
           les lignes −1 et 0. */
        const colonne = (regler, large) => {
            a.entities = [];
            const A = new Point(260, 400, 'A'), B = new Point(660, 400, 'B');
            const s = new Segment(A, B);
            regler(s);
            a.entities.push(A, B, s); a.render();
            const v = a.view, c = a.canvas.getContext('2d');
            const x = Math.round(v.x + 460 * v.zoom), y0 = Math.round(v.y + 400 * v.zoom);
            const L = large || 28;
            const d = c.getImageData(x - L / 2, y0 - 60, L, 120).data;
            const ys = [];
            for (let j = 0; j < 120; j++) {
                let n = 0;
                for (let i = 0; i < L; i++) {
                    const k = (j * L + i) * 4;
                    if (d[k + 3] > 40 && (d[k] + d[k + 1] + d[k + 2]) < 560) n++;
                }
                if (n) ys.push(j - 60);
            }
            return ys;
        };
        const nu = colonne(s => { s.showLength = false; });
        const haut = colonne(s => { s.showLength = true; });          /* écart par défaut */
        const bas = colonne(s => { s.showLength = true; s.measureOffset = 20; });
        const marqueSeule = colonne(s => { s.showLength = false; s.coding = 'mark-1'; }, 4);
        const marqueEtNombre = colonne(s => { s.showLength = true; s.coding = 'mark-1'; }, 4);
        const bord = (ys, sens) => {
            const cote = ys.filter(y => sens < 0 ? y < -1 : y > 1);
            if (!cote.length) return null;
            return sens < 0 ? -Math.max(...cote) - 1 : Math.min(...cote) - 1;
        };
        return {
            traitSeul: nu.join(','),
            traitIntact: nu.includes(0) && haut.includes(0) && bas.includes(0),
            videHaut: bord(haut, -1), videBas: bord(bas, 1),
            ecartDefaut: new Segment(new Point(0, 0), new Point(10, 0)).measureOffset,
            marqueSeuleHaut: Math.min(...marqueSeule),
            marqueAvecNombreHaut: Math.min(...marqueEtNombre.filter(y => y > -10)),
            nombreAuDessusDeLaMarque: Math.max(...marqueEtNombre.filter(y => y < -8)),
        };
    });

    console.log('\n=== le nombre se pose près du trait ===');
    ck('le trait n\'est jamais effacé par le cache du nombre', r.traitIntact === true,
       'colonne nue : ' + r.traitSeul);
    ck('au-dessus, le vide fait moins de 13 px', r.videHaut !== null && r.videHaut < 13,
       r.videHaut + ' px (15 px avant)');
    ck('en dessous aussi', r.videBas !== null && r.videBas < 13, r.videBas + ' px');
    ck('et les deux côtés sont pareils, à 2 px près',
       r.videHaut !== null && r.videBas !== null && Math.abs(r.videHaut - r.videBas) <= 2,
       `${r.videHaut} px au-dessus contre ${r.videBas} px en dessous`);

    console.log('\n=== mais il ne touche pas la marque de codage ===');
    ck('la marque monte toujours aussi haut avec le nombre que sans lui',
       r.marqueSeuleHaut === r.marqueAvecNombreHaut,
       `${r.marqueSeuleHaut} seule, ${r.marqueAvecNombreHaut} avec le nombre`);
    ck('et il reste de l\'air entre la marque et le nombre',
       r.nombreAuDessusDeLaMarque < r.marqueSeuleHaut - 2,
       `bas du nombre y=${r.nombreAuDessusDeLaMarque}, haut de la marque y=${r.marqueSeuleHaut}`);

    /* ================================================================
       DESSUS VEUT DIRE DESSUS, QUEL QUE SOIT LE SENS DU TRACÉ.
       « Quand je trace un segment [AB] en commençant par la droite et avec le B
         à gauche et que je demande d'afficher la mesure en haut, ça s'affiche en
         bas — et d'ailleurs c'est collé. »
       Un trait tiré vers la gauche écrirait son nombre à l'envers : on retourne
       le repère d'un demi-tour pour qu'il se lise. Mais ce demi-tour change
       DÉJÀ le côté — l'axe des y tourne avec lui — et l'écart était retourné
       une seconde fois par-dessus. Mesuré, même bouton « Dessus » : de gauche
       à droite l'encre tombait entre −21 et −12 px, de droite à gauche entre
       +2 et +10. Et comme le nombre est posé sur sa ligne de base, l'écart du
       haut (−11) renvoyé en bas ne laisse qu'UN pixel de blanc : « collé »
       est exactement le mot.
       La sonde mesure l'encre des deux côtés, la boîte que le double-clic vise
       — modifier une mesure ailleurs qu'où on la lit serait un autre défaut —
       et compare les deux dessins PIXEL À PIXEL : un nombre à l'envers ne
       donnerait pas la même image.
       ================================================================ */
    console.log('\n=== le sens du tracé ne change pas le côté du nombre ===');
    const sens = await page.evaluate(() => {
        const a = window.app;
        const relever = (versLaDroite, action) => {
            a.entities = [];
            const A = new Point(versLaDroite ? 300 : 700, 400, 'A');
            const B = new Point(versLaDroite ? 700 : 300, 400, 'B');
            A.showLabel = false; B.showLabel = false;
            const s = new Segment(A, B);
            a.entities.push(A, B, s);
            a.selectedObject = s; a.styleObject(action); a.selectedObject = null;
            a.render();
            const v = a.view, c = a.canvas.getContext('2d');
            const x = Math.round(v.x + 500 * v.zoom), y0 = Math.round(v.y + 400 * v.zoom);
            const L = 36, H = 120;
            const d = c.getImageData(x - L / 2, y0 - 60, L, H).data;
            const ys = []; const carte = [];
            for (let j = 0; j < H; j++) {
                let ligne = '';
                for (let i = 0; i < L; i++) {
                    const k = (j * L + i) * 4;
                    const encre = d[k + 3] > 40 && (d[k] + d[k + 1] + d[k + 2]) < 560;
                    ligne += encre ? '#' : '.';
                    if (encre && !ys.includes(j - 60)) ys.push(j - 60);
                }
                carte.push(ligne);
            }
            const haut = ys.filter(y => y < -1), bas = ys.filter(y => y > 1);
            const b = s.boiteMesure(a.ctx);
            /* le dessin du nombre seul, sans le trait : les lignes hors du trait */
            const dessin = carte.filter((_, j) => Math.abs(j - 60) > 1).join('|');
            return {
                cote: haut.length && !bas.length ? 'dessus'
                    : (bas.length && !haut.length ? 'dessous' : 'les deux ou rien'),
                vide: haut.length ? -Math.max(...haut) - 1
                    : (bas.length ? Math.min(...bas) - 1 : null),
                boiteDy: b ? Math.round(b.y - 400) : null,
                /* l'angle du nombre, ramené dans [-180, 180] : il doit se lire */
                boiteAngle: b ? Math.round(((b.angle * 180 / Math.PI) % 360 + 540) % 360 - 180) : null,
                dessin,
            };
        };
        const out = {
            hautGD: relever(true, 'measureUp'), hautDG: relever(false, 'measureUp'),
            basGD: relever(true, 'measureDown'), basDG: relever(false, 'measureDown'),
        };
        a.entities = []; a.render();
        return out;
    });
    ck('tiré de gauche à droite, « Dessus » écrit au-dessus',
       sens.hautGD.cote === 'dessus', sens.hautGD.cote);
    ck('tiré de droite à gauche aussi', sens.hautDG.cote === 'dessus',
       sens.hautDG.cote + ' (c\'était « dessous » avant)');
    ck('  et au même écart du trait, au pixel près',
       sens.hautGD.vide !== null && sens.hautGD.vide === sens.hautDG.vide,
       `${sens.hautGD.vide} px contre ${sens.hautDG.vide} px (1 px avant)`);
    ck('« Dessous » écrit en dessous, dans les deux sens',
       sens.basGD.cote === 'dessous' && sens.basDG.cote === 'dessous',
       `${sens.basGD.cote} / ${sens.basDG.cote}`);
    ck('  au même écart là aussi', sens.basGD.vide === sens.basDG.vide,
       `${sens.basGD.vide} px contre ${sens.basDG.vide} px`);
    /* LE DOUBLE-CLIC VISE LÀ OÙ LE NOMBRE EST ÉCRIT. */
    ck('la boîte que le double-clic vise suit le nombre',
       sens.hautGD.boiteDy === sens.hautDG.boiteDy
       && sens.basGD.boiteDy === sens.basDG.boiteDy,
       `dessus ${sens.hautGD.boiteDy}/${sens.hautDG.boiteDy}, `
       + `dessous ${sens.basGD.boiteDy}/${sens.basDG.boiteDy}`);
    /* ET LE NOMBRE SE LIT : même image des deux côtés, donc même sens. */
    ck('le nombre n\'est pas à l\'envers : même dessin dans les deux sens',
       sens.hautGD.dessin.length > 0 && sens.hautGD.dessin === sens.hautDG.dessin,
       sens.hautGD.dessin === sens.hautDG.dessin ? 'image identique au pixel'
                                                 : 'les deux images diffèrent');
    ck('  et le repère du nombre reste lisible (demi-tour unique)',
       Math.abs(sens.hautDG.boiteAngle) < 1, sens.hautDG.boiteAngle + '°');

    /* ================================================================
       L'UNITÉ CHOISIE RESTE CHOISIE.
       « Quand on met l'unité cm avec le clic droit, ce serait cool que si
         j'utilise encore le menu contextuel pour mettre la longueur sur un
         segment, la même unité d'avant s'affiche. »
       Mesuré avant : « cm » sur [AB] donne « 10 cm » ; afficher la longueur de
       [CD] juste après donne « 10.0 ». Chaque segment repartait de rien, et il
       fallait refaire le tour des unités à chaque trait.
       On ne lit pas le champ lengthUnit mais le TEXTE ÉCRIT sur la feuille :
       c'est lui qu'on voit, et c'est lui qui a menti.
       ================================================================ */
    console.log('\n=== l\'unité choisie sert au segment suivant ===');
    const unites = await page.evaluate(async () => {
        const a = window.app;
        /* ce qui est VRAIMENT écrit : on espionne la toile */
        const ecrits = () => {
            const ctx = a.ctx, vrai = ctx.fillText.bind(ctx), vus = [];
            ctx.fillText = function (t, x, y) { vus.push(String(t)); return vrai(t, x, y); };
            a.render();
            ctx.fillText = vrai;
            return vus.filter(t => /\d/.test(t) && !/^[A-Z]/.test(t));
        };
        const neuf = () => {
            a.entities = []; a.historyPast = [];
            const A = new Point(200, 300, 'A'), B = new Point(700, 300, 'B');
            const C = new Point(200, 500, 'C'), D = new Point(700, 500, 'D');
            const s1 = new Segment(A, B), s2 = new Segment(C, D);
            a.entities.push(A, B, C, D, s1, s2);
            return [s1, s2];
        };
        const out = {};
        let [s1, s2] = neuf();
        a.selectedObject = s1; a.styleObject('measureUp');
        out.premierNu = ecrits().join(' ');
        for (let k = 0; k < 6 && s1.lengthUnit !== 'cm'; k++) { a.selectedObject = s1; a.styleObject('cycleUnit'); }
        out.premierCm = ecrits().join(' ');
        a.selectedObject = s2; a.styleObject('measureUp');
        out.secondApres = ecrits().join(' ');
        /* rappuyer sur « Dessus » n'ajoute pas d'unité à un nombre qui n'en a pas.
           On repart d'une séance SANS unité choisie, sinon c'est l'héritage
           qu'on mesure — et il vient d'être vérifié deux lignes plus haut. */
        [s1, s2] = neuf();
        a._uniteChoisie = null;
        a.selectedObject = s1; a.styleObject('measureUp');
        a.selectedObject = s1; a.styleObject('measureDown');
        a.selectedObject = s1; a.styleObject('measureUp');
        out.rappuye = ecrits().join(' ');
        /* un segment qui porte déjà son unité la garde */
        [s1, s2] = neuf();
        s2.lengthUnit = 'mm';
        for (let k = 0; k < 6 && s1.lengthUnit !== 'cm'; k++) { a.selectedObject = s1; a.styleObject('cycleUnit'); }
        a.selectedObject = s2; a.styleObject('measureUp');
        out.dejaSienne = s2.lengthUnit;
        /* revenir à « aucune » est AUSSI un choix. Un tour complet des unités
           ramène à null : on en fait exactement un, depuis un segment neuf. */
        [s1, s2] = neuf();
        a._uniteChoisie = 'cm';
        for (let k = 0; k < GM_UNITES.length; k++) { a.selectedObject = s1; a.styleObject('cycleUnit'); }
        out.tourComplet = s1.lengthUnit;
        a.selectedObject = s2; a.styleObject('measureUp');
        out.apresAucune = s2.lengthUnit;
        a.entities = []; a.render();
        return out;
    });
    ck('le premier segment s\'affiche d\'abord sans unité',
       /10\.0/.test(unites.premierNu) && !/cm/.test(unites.premierNu), unites.premierNu);
    ck('on lui met « cm », il l\'écrit', /10 cm/.test(unites.premierCm), unites.premierCm);
    ck('et le segment suivant hérite de « cm »',
       (unites.secondApres.match(/10 cm/g) || []).length === 2,
       unites.secondApres + '  (« 10.0 » avant)');
    ck('mais rappuyer sur « Dessus » n\'invente pas d\'unité',
       !/cm|mm/.test(unites.rappuye), unites.rappuye);
    ck('et un segment qui porte déjà la sienne la garde',
       unites.dejaSienne === 'mm', String(unites.dejaSienne));
    ck('un tour complet des unités revient à « aucune »',
       unites.tourComplet === null, String(unites.tourComplet));
    /* CETTE LIGNE EST UNE GARDE, PAS UNE PREUVE : « aucune unité » et « rien
       n'est transmis » donnent le même null, donc elle passait déjà avant. Elle
       sert à ce que le choix « aucune » ne se mette pas un jour à hériter du
       « cm » d'avant — ce que la mémoire rend désormais possible. */
    ck('  et ce choix-là se transmet aussi', unites.apresAucune === null,
       String(unites.apresAucune) + ' (le souvenir valait « cm » juste avant)');
    /* LE SOUVENIR TRAVERSE MAINTENANT LE RECHARGEMENT. « Oui, garde l'unité de
       longueur. » Cette sonde exigeait l'inverse : le souvenir mourait avec la
       page, et c'était un choix défendable — ne pas coller à une figure partagée
       une unité que son auteur n'a pas écrite. Mais cette garantie-là ne vient
       pas de l'oubli : elle vient des deux règles qui n'ont pas changé, et que
       les lignes ci-dessus mesurent — on ne pose l'unité retenue QUE si la
       longueur vient de paraître, et JAMAIS sur un segment qui porte la sienne.
       Oublier en plus ne protégeait personne ; cela obligeait seulement à refaire
       le tour mm/cm/dm/m sur le premier segment de chaque séance.
       On choisit donc « cm » POUR DE BON avant de recharger : l'ancienne version
       de ce passage rechargeait après un tour complet des unités, qui ramène à
       « aucune » — elle aurait vu « rien » même d'un logiciel qui se souvient. */
    const choisirCm = () => page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        const A = new Point(200, 300, 'A'), B = new Point(700, 300, 'B');
        const s = new Segment(A, B);
        a.entities.push(A, B, s);
        for (let k = 0; k < 6 && s.lengthUnit !== 'cm'; k++) { a.selectedObject = s; a.styleObject('cycleUnit'); }
        let rangee = null;
        try { rangee = localStorage.getItem('gm_unite'); } catch (e) { void e; }
        return { sur: s.lengthUnit, rangee };
    });
    const premierSegmentApres = () => page.evaluate(() => {
        const a = window.app;
        const m = document.getElementById('customModal'); if (m) m.style.display = 'none';
        a.checkAutoSave = () => {};
        a.entities = []; a.historyPast = [];
        const A = new Point(200, 300, 'A'), B = new Point(700, 300, 'B');
        const s = new Segment(A, B);
        a.entities.push(A, B, s);
        a.selectedObject = s; a.styleObject('measureUp');
        return s.lengthUnit;
    });
    const choix = await choisirCm();
    ck('choisir « cm » le range dans le navigateur', choix.rangee === 'cm',
       `sur le segment : ${choix.sur} · rangé : ${JSON.stringify(choix.rangee)}`);
    await page.reload(); await page.waitForFunction(() => window.app);
    await page.waitForTimeout(700);
    const garde = await premierSegmentApres();
    ck('et le premier segment de la séance suivante l\'écrit en « cm »',
       garde === 'cm', String(garde));
    /* RIEN DE CE QUI TRAÎNE DANS LE RANGEMENT N'ENTRE SANS ÊTRE RECONNU. Le
       champ est écrit par le navigateur de l'utilisateur, pas par nous : une
       valeur qu'on ne sait pas lire doit laisser le logiciel sans préférence,
       et non poser une unité inventée sur la figure. */
    await page.evaluate(() => { try { localStorage.setItem('gm_unite', 'parsec'); } catch (e) { void e; } });
    await page.reload(); await page.waitForFunction(() => window.app);
    await page.waitForTimeout(700);
    const fantaisie = await premierSegmentApres();
    ck('une unité inconnue dans le rangement est ignorée',
       fantaisie === null || fantaisie === undefined, String(fantaisie));
    await page.evaluate(() => { try { localStorage.removeItem('gm_unite'); } catch (e) { void e; } });

    /* ================================================================
       PAS DE NOMBRE AVANT QU'IL Y AIT UN TRAIT.
       « Quand tu poses un point, le 0,0 de la règle s'affiche puis
         disparaît. »
       Mesuré : le doigt posé sans bouger, la toile portait « 0.0 » dans sa
       petite boîte blanche, juste au-dessus du point, puis plus rien au
       relâché. Ce n'était pas la règle — c'est la LONGUEUR du trait en
       cours, lue au milieu d'un segment qui n'existe pas encore, et qui
       n'existera pas : sous le seuil, le relâché pose un point.
       LA SONDE NE MESURE PAS UN SEUIL, elle mesure l'ACCORD entre ce qu'on
       lit pendant le geste et ce que le geste laisse : un nombre affiché
       sans segment au bout est un mensonge, et un segment tracé sans son
       nombre serait une perte. On compte les deux, geste par geste.
       ================================================================ */
    console.log('\n=== pas de nombre avant qu\'il y ait un trait ===');
    const gestes = [];
    for (const dx of [0, 6, 20, 300]) {
        await page.evaluate(() => {
            const a = window.app;
            const m = document.getElementById('customModal'); if (m) m.style.display = 'none';
            a.checkAutoSave = () => {};
            a.entities = []; a.historyPast = []; a.historyFuture = [];
            a.view = { x: 0, y: 0, zoom: 1 };
            a.setTool('segment');
            a.render();
            /* L'ESPION EST POSÉ À CHAQUE TOUR : on note ce que la toile ÉCRIT,
               on n'empêche rien de s'écrire. */
            const c = a.ctx;
            if (!c.__vrai) { c.__vrai = c.fillText.bind(c);
                c.fillText = function (t, x, y) { window.__t.push(String(t)); return c.__vrai(t, x, y); }; }
            window.__t = [];
        });
        await page.mouse.move(400, 380);
        await page.waitForTimeout(60);
        await page.mouse.down();
        for (let k = 1; k <= 6; k++) { await page.mouse.move(400 + dx * k / 6, 380); await page.waitForTimeout(25); }
        const pendant = await page.evaluate(() => {
            window.__t = []; window.app.render();
            /* le nombre de la mesure : un décimal. Les graduations de la règle
               d'aide sont des entiers, et ce n'est pas elles qu'on compte. */
            return window.__t.filter((t) => /^\d+\.\d$/.test(t));
        });
        await page.mouse.up();
        await page.waitForTimeout(200);
        const laisse = await page.evaluate(() =>
            window.app.entities.some((e) => e.constructor && e.constructor.name === 'Segment'));
        gestes.push({ dx, nombre: pendant[0] || null, segment: laisse });
    }
    const dit = gestes.map((g) => `${g.dx} px → ${g.nombre ? '« ' + g.nombre + ' »' : 'rien'}`
        + (g.segment ? ' / segment' : ' / point')).join(' · ');
    ck('un appui qui ne trace rien n\'\u00e9crit aucune longueur',
       gestes[0].nombre === null && gestes[0].segment === false, dit);
    ck('et un vrai trac\u00e9 \u00e9crit toujours la sienne',
       gestes[3].nombre !== null && gestes[3].segment === true, dit);
    ck('le nombre lu et le trait laiss\u00e9 vont toujours ensemble',
       gestes.every((g) => (g.nombre !== null) === g.segment), dit);

    ck('aucune erreur JS', errs.length === 0, errs[0] || '');
    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})().catch(e => { console.log('\x1b[31mBOUM\x1b[0m ' + e.message); process.exit(1); });
