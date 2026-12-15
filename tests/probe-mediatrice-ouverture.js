/* L'OUVERTURE DE LA MÉDIATRICE, ET LA VITESSE DU COMPAS.
 *
 * « Pour la construction des médiatrices, le compas prend la longueur du segment
 *   alors qu'il faut juste plus grand que la moitié (3/4 par exemple). Et le
 *   compas parfois tourne vite parfois doucement. »
 *
 * 1. L'OUVERTURE. Le code faisait l'inverse, et pour une raison qui se tenait :
 *    pointe sur A, mine sur B, c'est un écartement que la figure PORTE. Mais ce
 *    n'est pas le geste qu'on enseigne — l'ouverture doit DÉPASSER la moitié de
 *    [AB], sans quoi les arcs ne se rencontrent pas, et sa valeur exacte n'a
 *    aucune importance au-delà de cette condition. Prendre AB tout entier marche
 *    mais enseigne autre chose, et la figure y perd : les croisements tombent à
 *    0,87 × AB du milieu — les sommets des triangles équilatéraux — contre
 *    0,56 × AB aux trois quarts.
 *
 *    ET L'AUDIT DES ÉCARTEMENTS A EU RAISON DE REFUSER CE CHANGEMENT. Sa règle
 *    est qu'un écartement ne s'obtient pas sans se prendre. Il connaissait deux
 *    gestes légitimes — la prise d'un point à un autre, l'ouverture à une mesure
 *    donnée qui se déclare — et il en manquait un troisième : l'ouverture prise
 *    À VUE sur le segment, entre son milieu et son bout. Elle se déclare donc
 *    elle aussi, et l'audit la vérifie au lieu de la croire. Mesuré : le drapeau
 *    était posé (1) et valait 0 après un aller-retour d'enregistrement — une
 *    déclaration qui ne survit pas au fichier ne déclare rien.
 *
 * 2. LA VITESSE. Relevée image par image sur le rejeu d'une médiatrice, mine
 *    suivie à la pointe du compas :
 *
 *        il trace un arc        →  115 px/s
 *        il se replace          → 1437 px/s      (douze fois plus)
 *        arc de 1,45 rad        → 0,48 rad/s
 *        arc de 0,80 rad        → 0,27 rad/s     (presque moitié)
 *
 *    Rien ne reliait la durée au chemin : tout tracé durait cinq unités de temps
 *    quel que soit son arc, et tout déplacement durait son ANGLE sans égard pour
 *    le rayon — or c'est le rayon qui décide de la distance couverte. La durée
 *    se déduit maintenant du chemin que la mine va parcourir, chemin SUIVI et non
 *    estimé : additionner rotation, déplacement du pivot et ouverture surestime
 *    jusqu'à 77 % quand le pivot avance pendant que la mine tourne à contresens
 *    (1208 px annoncés pour 684 parcourus, soit 240 px/s au lieu de 450).
 *
 * CE QUE LA SONDE MESURE : la figure construite et le dessin joué, pas les
 * formules. Elle relève la pointe du compas à chaque image d'un VRAI rejeu.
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
    await page.waitForFunction(() => window.app && Array.isArray(window.app.entities),
                               null, { timeout: 25000 });
    await page.waitForTimeout(800);
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
    });

    /* ============================================================
       1. L'OUVERTURE DÉPASSE LA MOITIÉ, SANS ATTEINDRE LE TOUT
       ============================================================ */
    console.log('\n=== le compas s\'ouvre à un peu plus que la moitié ===');
    const med = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        a.view = { zoom: 1, x: 0, y: 0 };
        const A = new Point(400, 500, 'A'), B = new Point(760, 500, 'B');
        a.addEntity(A); a.addEntity(B);
        const s = new Segment(A, B); a.addEntity(s);
        a.buildMediatrice(s, null, null, null, null, null);
        const AB = Math.hypot(B.x - A.x, B.y - A.y);
        const arcs = a.entities.filter(e => e instanceof CompassArc);
        const anims = a.entities.filter(e => e instanceof ToolAnimation
            && e.widgetType === 'compass' && e.endState && e.endState.radius > 0);
        const med = a.entities.filter(e => e instanceof Line);
        /* les deux croisements des arcs : les bouts de la médiatrice */
        const mi = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
        const bouts = med.length ? [med[0].p1, med[0].p2] : [];
        return {
            AB, arcs: arcs.length,
            rapports: arcs.map(x => +(x.radius / AB).toFixed(4)),
            rapportCompas: anims.length ? +(anims[0].endState.radius / AB).toFixed(4) : null,
            hauteurs: bouts.map(p => +(Math.hypot(p.x - mi.x, p.y - mi.y) / AB).toFixed(3)),
            lignes: med.length
        };
    });
    ck('quatre arcs, comme avant', med.arcs === 4, med.arcs + ' arc(s)');
    ck('  chacun ouvert aux trois quarts de [AB] — avant : à [AB] tout entier',
       med.rapports.length === 4 && med.rapports.every(r => Math.abs(r - 0.75) < 0.001),
       med.rapports.join(' · ') + ' × AB');
    ck('  et le compas lui-même est ouvert d\'autant',
       med.rapportCompas !== null && Math.abs(med.rapportCompas - 0.75) < 0.001,
       med.rapportCompas + ' × AB');
    /* LA CONDITION MATHÉMATIQUE, et c'est elle qui compte : au-dessous de la
       moitié les deux arcs ne se rencontrent pas du tout. */
    ck('  elle dépasse la moitié — sinon les arcs ne se croisent jamais',
       med.rapports.every(r => r > 0.5), 'moitié = 0,5');
    ck('  la figure est deux fois plus basse qu\'avant',
       med.hauteurs.length === 2 && med.hauteurs.every(h => Math.abs(h - 0.559) < 0.01),
       med.hauteurs.join(' / ') + ' × AB du milieu (avant : 0,866)');

    /* ============================================================
       2. LA CONSTRUCTION RESTE JUSTE
       Une ouverture plus courte ne doit pas déplacer la médiatrice d'un pixel.
       ============================================================ */
    console.log('\n=== et la médiatrice reste la médiatrice ===');
    const juste = await page.evaluate(() => {
        const a = window.app;
        const A = a.entities.find(e => e instanceof Point && e.label === 'A');
        const B = a.entities.find(e => e instanceof Point && e.label === 'B');
        const L = a.entities.find(e => e instanceof Line);
        if (!A || !B || !L) return { n: 0 };
        const c = MathUtils.getLineCoords(L);
        const mi = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
        /* distance du milieu à la droite */
        const dx = c.p2.x - c.p1.x, dy = c.p2.y - c.p1.y, dl = Math.hypot(dx, dy) || 1;
        const ecart = Math.abs((mi.x - c.p1.x) * dy - (mi.y - c.p1.y) * dx) / dl;
        /* angle avec [AB] */
        const aAB = Math.atan2(B.y - A.y, B.x - A.x);
        const aL = Math.atan2(dy, dx);
        let ang = Math.abs((aL - aAB) * 180 / Math.PI) % 180;
        return { n: 1, ecartMilieu: +ecart.toFixed(3), angle: +ang.toFixed(3) };
    });
    ck('elle passe par le milieu de [AB]', juste.n === 1 && juste.ecartMilieu < 0.01,
       juste.n ? juste.ecartMilieu + ' px' : 'pas de droite');
    ck('  et elle lui est perpendiculaire', juste.n === 1 && Math.abs(juste.angle - 90) < 0.01,
       juste.n ? juste.angle + '°' : '');

    /* ============================================================
       3. LES TROIS MÉDIATRICES DU LOGICIEL, PAS SEULEMENT CELLE-LÀ
       ============================================================ */
    console.log('\n=== les trois constructions ouvrent pareil ===');
    const trois = await page.evaluate(() => {
        const a = window.app;
        const lire = (chord) => {
            const arcs = a.entities.filter(e => e instanceof CompassArc);
            return arcs.length ? +(arcs[0].radius / chord).toFixed(3) : null;
        };
        const out = {};
        /* le cercle circonscrit : trois médiatrices d'affilée */
        a.entities = []; a.historyPast = [];
        const A = new Point(400, 700, 'A'), B = new Point(800, 700, 'B'), C = new Point(640, 420, 'C');
        a.addEntity(A); a.addEntity(B); a.addEntity(C);
        a.buildCircumscribedCircle(A, B, C);
        out.circonscrit = lire(Math.hypot(B.x - A.x, B.y - A.y));
        out.arcsCirconscrit = a.entities.filter(e => e instanceof CompassArc).length;
        /* et les arcs suivent leurs points : le facteur est porté par l'arc */
        out.facteurs = [...new Set(a.entities.filter(e => e instanceof CompassArc && e.rayonPaire)
            .map(e => e.rayonPaire.k))];
        return out;
    });
    ck('le cercle circonscrit ouvre aux trois quarts de chaque côté',
       trois.circonscrit !== null && Math.abs(trois.circonscrit - 0.75) < 0.005,
       trois.circonscrit + ' × le côté, sur ' + trois.arcsCirconscrit + ' arcs');
    ck('  et ses arcs gardent ce facteur quand les sommets bougent',
       trois.facteurs.length === 1 && Math.abs(trois.facteurs[0] - 0.75) < 0.001,
       'facteur(s) ' + trois.facteurs.join(', '));

    /* ============================================================
       4. LE GESTE SE DÉCLARE, ET LA DÉCLARATION SURVIT AU FICHIER
       ============================================================ */
    console.log('\n=== l\'ouverture à vue est déclarée, et elle s\'enregistre ===');
    const drapeau = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        const A = new Point(480, 620, 'A'), B = new Point(720, 620, 'B');
        a.addEntity(A); a.addEntity(B);
        const s = new Segment(A, B); a.addEntity(s);
        a.buildMediatrice(s, null, null, null, null, null);
        const avant = a.entities.filter(e => e instanceof ToolAnimation && e.ecartementAVue).length;
        let apres = null;
        try {
            const copie = a.deserialize(a.serialize());
            apres = Array.isArray(copie)
                ? copie.filter(e => e instanceof ToolAnimation && e.ecartementAVue).length : null;
        } catch (e) { apres = 'exception'; }
        /* la mine tombe-t-elle SUR le segment, entre le milieu et le bout ? */
        const prise = a.entities.find(e => e instanceof ToolAnimation
            && e.widgetType === 'compass' && e.ecartementAVue);
        let surSegment = null;
        if (prise && prise.endState) {
            const f = prise.endState;
            const mine = { x: f.x + f.radius * Math.cos(f.angle),
                           y: f.y + f.radius * Math.sin(f.angle) };
            const AB = Math.hypot(B.x - A.x, B.y - A.y);
            const t = ((mine.x - A.x) * (B.x - A.x) + (mine.y - A.y) * (B.y - A.y)) / (AB * AB);
            const d = Math.abs((mine.x - A.x) * (B.y - A.y) - (mine.y - A.y) * (B.x - A.x)) / AB;
            surSegment = { t: +t.toFixed(3), ecart: +d.toFixed(2) };
        }
        return { avant, apres, surSegment };
    });
    ck('le geste est déclaré une fois', drapeau.avant === 1, drapeau.avant + ' déclaration(s)');
    ck('  et il survit à l\'aller-retour d\'enregistrement — mesuré à 0 avant',
       drapeau.apres === 1, String(drapeau.apres));
    ck('  la mine se pose SUR [AB], entre le milieu et le bout',
       drapeau.surSegment && drapeau.surSegment.ecart < 0.5
       && drapeau.surSegment.t > 0.5 && drapeau.surSegment.t <= 1.001,
       drapeau.surSegment
         ? `à ${drapeau.surSegment.t} de A, ${drapeau.surSegment.ecart} px du segment` : 'introuvable');

    /* ============================================================
       5. LA VITESSE : LA MINE AVANCE TOUJOURS DU MÊME PAS
       ============================================================ */
    console.log('\n=== le compas ne tourne plus vite ici et doucement là ===');
    const jouerEtRelever = async (vitesse, arcsVoulus) => {
    await page.evaluate((vitesse) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        a.playbackSpeed = vitesse;
        const A = new Point(400, 500, 'A'), B = new Point(760, 500, 'B');
        a.addEntity(A); a.addEntity(B);
        const s = new Segment(A, B); a.addEntity(s);
        a.buildMediatrice(s, null, null, null, null, null);
        window.__releve = [];
        /* ON REPART DU DÉBUT, SINON ON NE MESURE QUE LA FIN. playFromStart ne
           remet l'index à zéro que s'il a dépassé la borne : après un premier
           relevé arrêté en cours de figure, le second repartait de l'étape 13 et
           la coupure « à la première régression d'index » ne gardait qu'une
           queue vide — zéro arc relevé pour 683 images pourtant jouées. */
        a.replayIndex = 0;
        const boucle = () => {
            const w = a.compassWidget;
            if (w && a.activeWidgets.compass) {
                const e = a.entities[a.replayIndex];
                window.__releve.push({ t: performance.now(), i: a.replayIndex,
                    quoi: e ? (e.originalType || 'autre') : null,
                    x: w.x, y: w.y, ang: w.angle, r: w.radius });
            }
            if (a.isPlaying) requestAnimationFrame(boucle);
        };
        a.playFromStart();
        requestAnimationFrame(boucle);
    }, vitesse);
    /* on laisse jouer jusqu'au dernier arc voulu, puis on arrête : le rejeu
       boucle indéfiniment, une sonde ne doit jamais pendre. */
    await page.waitForFunction((arcsVoulus) => {
        const r = window.__releve || [];
        /* ON COMPTE LES ARCS DISTINCTS, PAS « UN DE PLUS QUE LES CHANGEMENTS ».
           Le compte partait de 1 : avec zéro arc relevé il en annonçait déjà un,
           et la sonde lisait 0,33 s après le départ — 22 images, aucun arc, et le
           rouge accusait le code au lieu de la mesure. */
        const arcs = new Set(r.filter(x => x.quoi === 'trace').map(x => x.i)).size;
        return arcs >= arcsVoulus && r.length > 20 && r[r.length - 1].quoi !== 'trace';
    }, arcsVoulus, { timeout: 60000 }).catch(() => {});
    await page.evaluate(() => {
        const a = window.app;
        a.isPlaying = false;
        try { a.pauseAnimation(); } catch (e) { void e; }
        try { a.stopAnimation && a.stopAnimation(); } catch (e) { void e; }
        a.lockInterface(false);
    });
    const vitesses = await page.evaluate(() => {
        const brut = window.__releve || [];
        /* une seule passe : on coupe dès que l'index recule */
        const r = [];
        for (const x of brut) {
            if (r.length && x.i < r[r.length - 1].i) break;
            r.push(x);
        }
        const groupes = [];
        for (const x of r) {
            const d = groupes[groupes.length - 1];
            if (!d || d.i !== x.i) groupes.push({ i: x.i, quoi: x.quoi, pts: [x] });
            else d.pts.push(x);
        }
        const mine = (x) => ({ x: x.x + (x.r || 0) * Math.cos(x.ang),
                               y: x.y + (x.r || 0) * Math.sin(x.ang) });
        return groupes.map(d => {
            const v = [];
            for (let k = 1; k < d.pts.length; k++) {
                const p1 = mine(d.pts[k - 1]), p2 = mine(d.pts[k]);
                const dd = Math.hypot(p2.x - p1.x, p2.y - p1.y);
                const dt = (d.pts[k].t - d.pts[k - 1].t) / 1000;
                if (dd > 0.5 && dt > 0) v.push(dd / dt);
            }
            v.sort((x, y) => x - y);
            return { i: d.i, quoi: d.quoi, images: v.length,
                     vitesse: v.length ? Math.round(v[Math.floor(v.length / 2)]) : 0 };
        }).filter(g => g.images > 5);
    });
    return vitesses;
    };
    const vitesses = await jouerEtRelever(500, 4);
    const traces = vitesses.filter(g => g.quoi === 'trace');
    const voyages = vitesses.filter(g => g.quoi !== 'trace');
    ck('les quatre arcs ont été joués', traces.length === 4,
       traces.length + ' tracé(s) relevé(s) sur ' + vitesses.length + ' animations');
    if (traces.length === 4) {
        const v = traces.map(g => g.vitesse);
        const min = Math.min(...v), max = Math.max(...v);
        ck('  ils se tracent TOUS à la même vitesse — avant : de 111 à 171 px/s',
           max - min <= 5, v.join(' · ') + ' px/s');
        ck('  et cette vitesse est celle de la main, 150 px/s',
           v.every(x => Math.abs(x - 150) <= 8), v.join(' · ') + ' px/s');
    }
    if (voyages.length) {
        const v = voyages.map(g => g.vitesse);
        const moy = Math.round(v.reduce((s, x) => s + x, 0) / v.length);
        /* UNE MAIN LÈVE SON COMPAS PLUS VITE QU'ELLE NE DESSINE, MAIS PAS DOUZE
           FOIS. Avant : 1437 px/s contre 115, soit douze fois ; maintenant trois,
           par construction. */
        ck('  il se replace à trois fois cette vitesse, pas à douze',
           v.every(x => x >= 330 && x <= 520), v.join(' · ') + ' px/s (moyenne ' + moy + ')');
    } else {
        ck('  il se replace à trois fois cette vitesse, pas à douze', false, 'aucun déplacement relevé');
    }

    /* ============================================================
       6. LE CURSEUR DE VITESSE RALENTIT TOUT ENSEMBLE
       Une vitesse fixe en px/s ne doit pas confisquer le réglage.
       ============================================================ */
    console.log('\n=== et le curseur de vitesse agit toujours ===');
    /* UNE VITESSE FIXE EN PX/S NE DOIT PAS CONFISQUER LE RÉGLAGE. Le curseur
       divise l'unité de temps du rejeu : à 250 au lieu de 500, tout doit aller
       exactement deux fois plus vite — y compris le compas, qui ne compte plus
       en unités de temps mais en pixels. On remesure donc le premier arc. */
    const rapide = await jouerEtRelever(250, 1);
    const t2 = rapide.filter(g => g.quoi === 'trace');
    ck('à vitesse double, l\'arc se trace deux fois plus vite',
       t2.length >= 1 && Math.abs(t2[0].vitesse - 300) <= 20,
       t2.length ? t2[0].vitesse + ' px/s (attendu 300, soit le double de 150)' : 'aucun arc joué');
    await page.evaluate(() => { window.app.playbackSpeed = 500; });

    /* on remet la page dans l'état que la suite attend */
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        a.isPlaying = false; a.isToolAnimating = false;
        a.replayIndex = 0;
        ['ruler', 'setsquare', 'protractor', 'compass'].forEach(t => {
            if (a.activeWidgets[t]) a.activeWidgets[t] = false;
        });
        a.render();
    });

    console.log('\n=== aucune erreur JS ===');
    ck('la page n\'a rien cassé', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));

    await nav.close();
    console.log(fail === 0 ? '\n=== tout passe ===' : `\n=== ${fail} ROUGE(S) ===`);
    process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('la sonde est tombée : ' + e.message); process.exit(1); });
