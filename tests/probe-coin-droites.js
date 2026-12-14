/* L'ANGLE DROIT DE DEUX TRAITS QUI NE SE TOUCHENT PAS, ET LA MAIN SUR LA LETTRE.
 *
 * « Là j'ai tracé une perpendiculaire, on n'a pas l'angle droit — si je veux un
 *  angle droit, je dois dessiner un angle. » Et : « quand on passe sur une
 *  lettre, on a le curseur main qui permet de bouger le label. »
 *
 * 1. LE CROISEMENT, ET POURQUOI PERSONNE NE LE VOYAIT. La droite de la capture
 *    était tracée À L'ÉQUERRE : le logiciel n'y voit aucune relation de
 *    perpendicularité, juste deux droites qui se croisent à 90°. Une
 *    perpendiculaire CONSTRUITE peint son carré toute seule ; celle-ci n'a
 *    personne pour le faire, et le balayage des angles droits ne regardait que
 *    les segments qui PARTAGENT UN SOMMET. Mesuré avant : deux droites à 90°,
 *    « marquer tous les angles droits » posait ZÉRO angle.
 *
 *    TROIS POINTS TIENNENT UN ANGLE, et il n'y en a aucun au croisement. Les
 *    bras sont pris sur les traits eux-mêmes ; le sommet est un point
 *    d'intersection posé mais CACHÉ. Pourquoi pas des coordonnées nues : un
 *    angle s'enregistre par les identifiants de ses points — un carré posé sur
 *    des nombres disparaîtrait au rechargement et ne suivrait pas les droites
 *    qu'on déplace. Un carré qui ment est pire qu'un carré absent, et c'est
 *    exactement ce que mesure la section « on déplace une droite ».
 *
 *    LES DEUX MOITIÉS. Un balayage qui marquerait tous les croisements
 *    fabriquerait des figures fausses : on exige donc qu'un croisement à 88°
 *    reste nu. Et qu'un croisement de traits qui se touchent par un bout reste
 *    au balayage des sommets, qui travaille avec les VRAIS points de la figure
 *    — sans quoi la même figure gagnerait un point caché pour rien.
 *
 * 2. LA MAIN NE CRÉE RIEN, ELLE DIT. Mesuré avant : avec l'outil droite,
 *    segment ou point, un glissement sur la lettre la déplace DÉJÀ — labelAngle
 *    passe de -1,571 à -0,785 et aucun objet n'est créé — mais le curseur
 *    restait la croix du tracé. Une capacité que rien n'annonce n'existe pas
 *    pour celui qui l'ignore. La sonde mesure donc LES DEUX : que la main
 *    apparaisse, et que ce qu'elle promet arrive vraiment. Sous le stylo, le
 *    croquis et le croquis magique, le nom ne se prend pas — le curseur n'a pas
 *    le droit de le promettre, et c'est la moitié qui coûte : une main partout
 *    mentirait là. Mesuré au sabotage : couper la main en rougit TROIS, pas
 *    quatre — sous la flèche elle existait déjà, c'est ailleurs qu'elle manquait.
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
    const nav = await chromium.launch();
    const page = await nav.newPage({ viewport: { width: 1400, height: 950 } });
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(String(e).slice(0, 100)));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && Array.isArray(window.app.entities),
        null, { timeout: 30000 });
    /* L'APPLICATION DEMANDE À 500 ms SI UNE SAUVEGARDE AUTOMATIQUE L'ATTEND.
       Une personne ne pose pas une figure en un demi-seconde ; la sonde, elle,
       en pose une en 80 ms — et sa première sauvegarde arrivait AVANT cette
       question, qui trouvait alors de quoi la poser : « Une sauvegarde
       automatique a été trouvée. Voulez-vous la restaurer ? » s'ouvrait en
       plein milieu de la sonde, et son voile avalait tous les clics suivants.
       Sept rouges, pas un qui parlait du code. On laisse donc la question
       passer sur une mémoire vide avant de commencer à travailler. */
    await page.waitForTimeout(800);
    await page.evaluate(() => { try { localStorage.removeItem('geoMaster_backup'); } catch (e) { } });
    const voile = await page.evaluate(() =>
        getComputedStyle(document.getElementById('customModal')).display);
    if (voile !== 'none') { console.log('  \x1b[31m✗\x1b[0m une modale couvre déjà le canevas — ' + voile); fail++; }

    /* La figure de la capture : (d) quelconque, (d') tracée à l'équerre — deux
       droites, aucun segment, aucun point au croisement. L'angle de la seconde
       est calculé ici, à part, pour que la sonde ne demande pas au logiciel de
       se juger lui-même. */
    const planter = (degres) => page.evaluate((deg) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        const P = (x, y, n) => { const p = new Point(x, y, n); a.addEntity(p); return p; };
        const A = P(300, 300, 'A'), B = P(700, 500, 'B'), C = P(500, 200, 'C');
        const base = Math.atan2(B.y - A.y, B.x - A.x);
        const t = base + deg * Math.PI / 180;
        const D = P(C.x + Math.cos(t) * 260, C.y + Math.sin(t) * 260, 'D');
        a.addEntity(new Line(A, B));
        a.addEntity(new Line(C, D));
        return a.entities.length;
    }, degres);

    const etat = () => page.evaluate(() => {
        const a = window.app;
        const ang = a.entities.filter((e) => e instanceof Angle);
        const caches = a.entities.filter((e) => e instanceof Point && e.gmCoinCache);
        return {
            angles: ang.length,
            droits: ang.filter((x) => x.isRightAngle).length,
            valeurs: ang.map((x) => +x.getAngleValue().toFixed(2)),
            caches: caches.length,
            cachesVisibles: caches.filter((c) => c.visible !== false).length,
            pointsVus: a.entities.filter((e) => e instanceof Point && e.visible !== false).length,
            total: a.entities.length
        };
    });

    console.log('\n1. deux droites à 90°, sans un seul point au croisement');
    await planter(90);
    const avant = await etat();
    await page.evaluate(() => window.app.marquerAnglesDroits());
    const apres = await etat();
    ck('avant, aucun angle n\'est marqué', avant.angles === 0, String(avant.angles));
    ck('après, le carré est posé', apres.droits === 1,
        apres.droits + ' carré(s), valeurs ' + JSON.stringify(apres.valeurs));
    ck('et il mesure 90,00°', apres.valeurs[0] === 90, String(apres.valeurs[0]));
    ck('un sommet est posé pour le tenir', apres.caches === 1, String(apres.caches));
    ck('ET IL EST INVISIBLE : pas une croix de plus sur la figure',
        apres.cachesVisibles === 0 && apres.pointsVus === avant.pointsVus,
        apres.cachesVisibles + ' visible(s), ' + avant.pointsVus + ' → ' + apres.pointsVus + ' points vus');

    console.log('\n2. deux fois la commande ne pose pas deux carrés');
    await page.evaluate(() => window.app.marquerAnglesDroits());
    const deux = await etat();
    ck('toujours un seul carré', deux.droits === 1, String(deux.droits));
    ck('et un seul sommet caché', deux.caches === 1, String(deux.caches));

    console.log('\n3. on déplace une droite : le carré suit, ou il ment');
    const suivi = await page.evaluate(() => {
        const a = window.app;
        const A = a.entities.find((e) => e instanceof Point && e.label === 'A');
        const B = a.entities.find((e) => e instanceof Point && e.label === 'B');
        const ux = B.x - A.x, uy = B.y - A.y, L = Math.hypot(ux, uy);
        /* PERPENDICULAIREMENT à (AB) : la glisser le long d'elle-même ne la
           déplace pas, et la sonde mesurerait un mouvement qui n'existe pas —
           c'est l'erreur que mon premier essai a faite. */
        const dx = -uy / L * 70, dy = ux / L * 70;
        A.x += dx; A.y += dy; B.x += dx; B.y += dy;
        a.entities.forEach((e) => e.update && e.update());
        const V = a.entities.find((e) => e instanceof Point && e.gmCoinCache);
        const L1 = a.entities.filter((e) => e instanceof Line);
        const I = MathUtils.getIntersections(L1[0], L1[1]);
        const ang = a.entities.filter((e) => e instanceof Angle)[0];
        return {
            ecart: (V && I.length) ? +Math.hypot(V.x - I[0].x, V.y - I[0].y).toFixed(2) : null,
            visible: V ? V.visible : null,
            valeur: ang ? +ang.getAngleValue().toFixed(2) : null
        };
    });
    ck('le sommet est resté SUR le croisement', suivi.ecart === 0, suivi.ecart + ' px d\'écart');
    ck('toujours invisible', suivi.visible === false, String(suivi.visible));
    ck('et le carré vaut toujours 90,00°', suivi.valeur === 90, String(suivi.valeur));

    console.log('\n4. ce qui ne doit PAS être marqué');
    await planter(88);
    await page.evaluate(() => window.app.marquerAnglesDroits());
    const faux = await etat();
    ck('un croisement à 88° reste nu', faux.droits === 0 && faux.caches === 0,
        faux.droits + ' carré(s), ' + faux.caches + ' sommet(s)');
    /* DEUX TRAITS QUI SE TOUCHENT PAR UN BOUT ONT DÉJÀ LEUR SOMMET. Mon premier
       garde les SAUTAIT, et le sabotage ne rougissait pas : addEntity refusait
       déjà le doublon, donc la sonde mesurait la déduplication et non le garde.
       En le mesurant j'ai trouvé un trou : le balayage des sommets ne regarde
       que les SEGMENTS — un segment et une droite qui se touchent par un bout à
       90° n'étaient marqués par personne. Le vrai point sert donc de sommet, et
       rien de caché n'est posé. */
    const coin = (sorte) => page.evaluate((k) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        const P = (x, y, n) => { const p = new Point(x, y, n); a.addEntity(p); return p; };
        const S = P(400, 400, 'S'), U = P(600, 400, 'U'), V = P(400, 150, 'V');
        a.addEntity(new Segment(S, U));
        a.addEntity(k === 'droite' ? new Line(S, V) : new Segment(S, V));
        a.marquerAnglesDroits();
        const ang = a.entities.filter((e) => e instanceof Angle && e.isRightAngle);
        return {
            droits: ang.length,
            caches: a.entities.filter((e) => e instanceof Point && e.gmCoinCache).length,
            surLeVrai: ang.length === 1 && [ang[0].p2, ang[0].vertex].some((v) => v === S)
        };
    }, sorte);
    const cSeg = await coin('segment'), cDte = await coin('droite');
    ck('un coin de deux segments reste marqué une seule fois',
        cSeg.droits === 1 && cSeg.caches === 0, cSeg.droits + ' carré(s), ' + cSeg.caches + ' caché(s)');
    ck('UN SEGMENT ET UNE DROITE au même bout : marqué aussi — personne ne le faisait',
        cDte.droits === 1, String(cDte.droits));
    ck('et son sommet EST le vrai point, pas un sosie caché',
        cDte.caches === 0 && cDte.surLeVrai, cDte.caches + ' caché(s), sur le vrai : ' + cDte.surLeVrai);

    console.log('\n5. « Tout décoder » emporte le carré ET son sommet caché');
    await planter(90);
    await page.evaluate(() => window.app.marquerAnglesDroits());
    const plein = await etat();
    await page.evaluate(() => window.app.toutDecoder());
    const vide = await etat();
    ck('le carré était là', plein.droits === 1 && plein.caches === 1,
        plein.droits + '/' + plein.caches);
    ck('le carré est parti', vide.angles === 0, String(vide.angles));
    ck('ET LE SOMMET CACHÉ AUSSI — un point invisible orphelin ne se supprime pas à la main',
        vide.caches === 0, String(vide.caches));

    console.log('\n6. la main sur la lettre dit ce qui est déjà possible');
    for (const outil of ['move', 'line', 'segment', 'point', 'stylo']) {
        const d = await page.evaluate((o) => {
            const a = window.app;
            a.entities = []; a.historyPast = [];
            const A = new Point(400, 400, 'A'); a.addEntity(A);
            a.setTool(o);
            const r = a.canvas.getBoundingClientRect();
            const ang = (A.labelAngle !== undefined) ? A.labelAngle : -Math.PI / 2;
            const lx = A.x + Math.cos(ang) * 16, ly = A.y + Math.sin(ang) * 16;
            return { ang: +ang.toFixed(3), n: a.entities.length,
                x: r.left + lx * a.view.zoom + a.view.x, y: r.top + ly * a.view.zoom + a.view.y,
                px: r.left + A.x * a.view.zoom + a.view.x, py: r.top + A.y * a.view.zoom + a.view.y };
        }, outil);
        await page.mouse.move(d.x, d.y);
        await page.waitForTimeout(90);
        const curseur = await page.evaluate(() =>
            document.getElementById('geoCanvas').style.cursor || '(vide)');
        await page.mouse.down();
        await page.mouse.move(d.px + 40, d.py - 40, { steps: 8 });
        await page.mouse.up();
        await page.waitForTimeout(140);
        const apres2 = await page.evaluate(() => {
            const a = window.app;
            const A = a.entities.find((e) => e instanceof Point && e.label === 'A');
            return { ang: A ? +(A.labelAngle === undefined ? -Math.PI / 2 : A.labelAngle).toFixed(3) : null,
                n: a.entities.length };
        });
        const bouge = apres2.ang !== d.ang;
        if (outil === 'stylo') {
            ck('  sous le stylo, pas de main : le nom ne se prend pas',
                curseur !== 'grab' && !bouge, curseur + ', labelAngle ' + d.ang + ' → ' + apres2.ang);
            ck('  et l\'encre, elle, est bien posée', apres2.n > d.n, d.n + ' → ' + apres2.n);
        } else {
            ck(`  outil « ${outil} » : la main`, curseur === 'grab', curseur);
            ck('  et elle ne ment pas — le nom bouge vraiment, sans rien créer',
                bouge && apres2.n === d.n,
                'labelAngle ' + d.ang + ' → ' + apres2.ang + ', objets ' + d.n + ' → ' + apres2.n);
        }
    }

    console.log('\n7. LE GESTE DE LA CAPTURE, et le bouton qui porte le nom');
    /* « Si je trace une perpendiculaire avec l'équerre, je n'ai toujours pas le
       tracé automatique de l'angle droit. » Le bouton s'appelle « Codage Auto »
       et son clic ne codait que les ÉGALITÉS : mesuré sur ce geste-ci, il
       répondait « Rien de nouveau à coder » devant un 90,0000° pile. L'option
       sous l'appui long savait le faire ; le bouton, non. On ne simule donc
       rien : on trace à la main, on colle l'équerre, on longe son bord, et on
       CLIQUE le bouton. */
    const equerre = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        a.view = { zoom: 1, x: 0, y: 0 };
        ['ruler', 'setsquare', 'protractor', 'compass'].forEach((t) => {
            if (a.activeWidgets[t]) a.toggleWidget(t);
        });
        a.currentTool = 'line';
        const r = a.canvas.getBoundingClientRect();
        return { left: r.left, top: r.top };
    });
    const surCanevas = (x, y) => ({ x: equerre.left + x, y: equerre.top + y });
    let g = surCanevas(300, 620);
    await page.mouse.move(g.x, g.y); await page.mouse.down();
    g = surCanevas(800, 480);
    await page.mouse.move(g.x, g.y, { steps: 10 }); await page.mouse.up();
    await page.waitForTimeout(150);
    const pose = await page.evaluate(() => {
        const a = window.app;
        if (!a.activeWidgets.setsquare) a.toggleWidget('setsquare');
        const w = a.setSquareWidget;
        const t = a.entities.find((e) => e instanceof Line || e instanceof Segment);
        if (!t) return null;
        const co = MathUtils.getLineCoords(t);
        /* l'équerre collée sur le trait, comme le fait son bouton d'aimantation */
        w.angle = Math.atan2(co.p2.y - co.p1.y, co.p2.x - co.p1.x);
        w.width = 400; w.height = 250;
        w.x = (co.p1.x + co.p2.x) / 2; w.y = (co.p1.y + co.p2.y) / 2;
        return { A: w.toGlobal(-3, 40), B: w.toGlobal(-3, 200) };
    });
    ck('le trait de départ est tracé et l\'équerre posée dessus', !!pose,
        pose ? 'posée' : 'PAS DE TRAIT');
    if (pose) {
        g = surCanevas(pose.A.x, pose.A.y);
        await page.mouse.move(g.x, g.y); await page.mouse.down();
        g = surCanevas(pose.B.x, pose.B.y);
        await page.mouse.move(g.x, g.y, { steps: 12 }); await page.mouse.up();
        await page.waitForTimeout(200);
        const ecart = await page.evaluate(() => {
            const a = window.app;
            const t = a.entities.filter((e) => e instanceof Line || e instanceof Segment);
            if (t.length < 2) return null;
            const d = (x) => { const c = MathUtils.getLineCoords(x);
                return Math.atan2(c.p2.y - c.p1.y, c.p2.x - c.p1.x) * 180 / Math.PI; };
            return { n: t.length, angle: +(Math.abs(d(t[1]) - d(t[0])) % 180).toFixed(4),
                avant: a.entities.filter((e) => e instanceof Angle).length };
        });
        ck('  le bord longé donne 90,0000° pile', !!ecart && ecart.angle === 90,
            ecart ? ecart.angle + '° sur ' + ecart.n + ' traits' : 'MOINS DE DEUX TRAITS');
        ck('  et aucun carré pour l\'instant', !!ecart && ecart.avant === 0,
            ecart ? String(ecart.avant) : '—');
        /* LE VRAI BOUTON, pas la méthode : un câblage oublié se verrait. On le
           vise par ses coordonnées et l'on MESURE son absence au lieu de planter
           dessus — page.click attend qu'il devienne visible, et attendre n'est
           pas mesurer. */
        const bouton = await page.evaluate(() => {
            /* LA BAGUETTE VIT DANS LA PALETTE DE STYLE, qui peut être repliée :
               mesuré, son bouton rendait alors un rectangle de 0 px. */
            const a = window.app;
            const pan = document.getElementById('stylePalettePanel');
            if (pan && getComputedStyle(pan).display === 'none' && a.toggleStylePalette) a.toggleStylePalette();
            if (a.basculerPliagePalette) a.basculerPliagePalette(false);
            const el = document.getElementById('btnCodageAuto');
            if (!el) return null;
            const r = el.getBoundingClientRect();
            if (r.width < 4 || r.height < 4) return null;
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        ck('  le bouton « Codage Auto » est là, et cliquable', !!bouton,
            bouton ? Math.round(bouton.x) + ', ' + Math.round(bouton.y) : 'BOUTON ABSENT OU DE 0 PX');
        if (bouton) { await page.mouse.click(bouton.x, bouton.y); await page.waitForTimeout(250); }
        const apresClic = await page.evaluate(() => {
            const a = window.app;
            const ang = a.entities.filter((e) => e instanceof Angle);
            return { droits: ang.filter((x) => Math.abs(x.getAngleValue() - 90) < 0.5).length,
                valeurs: ang.map((x) => +x.getAngleValue().toFixed(2)) };
        });
        ck('  LE CLIC DE LA BAGUETTE pose le carré', apresClic.droits === 1,
            apresClic.droits + ' carré(s), valeurs ' + JSON.stringify(apresClic.valeurs));
    }

    console.log('\n8. la couleur d\'un codage est celle de la figure');
    /* « Pourquoi les codages sont en vert ? » Un Angle sans couleur retombait sur
       le littéral « green » : mesuré, « Trace un rectangle ABCD » posait quatre
       carrés verts au milieu d'une figure noire, pendant que la perpendiculaire
       et la hauteur sortaient en noir. La couleur se fige à la NAISSANCE de
       l'angle — la lire au dessin ferait changer de couleur un codage déjà posé
       dès qu'on choisit une autre encre pour la suite, et c'est la moitié que
       mesure le dernier essai. */
    const couleurs = await page.evaluate(() => {
        const a = window.app;
        const lire = () => a.entities.filter((e) => e instanceof Angle)
            .map((x) => x.couleurTrait());
        a.entities = []; a.historyPast = [];
        a.globalStyle.color = '#000000';
        a.executerConsigneAvec('Trace un rectangle ABCD', true);
        const rect = lire();
        a.entities = []; a.historyPast = [];
        a.globalStyle.color = '#e74c3c';
        const P = (x, y, n) => { const p = new Point(x, y, n); a.addEntity(p); return p; };
        const S = P(400, 400, 'S'), U = P(600, 400, 'U'), V = P(400, 150, 'V');
        a.addEntity(new Segment(S, U)); a.addEntity(new Segment(S, V));
        a.marquerAnglesDroits();
        const rouge = lire();
        /* on change d'encre APRÈS : le carré déjà posé ne doit pas suivre */
        a.globalStyle.color = '#2980b9';
        return { rect, rouge, apresChangement: lire() };
    });
    ck('le rectangle n\'a plus un seul carré vert', couleurs.rect.length === 4
        && couleurs.rect.every((c) => c === '#000000'), couleurs.rect.join(' · '));
    ck('un carré posé à l\'encre rouge est rouge',
        couleurs.rouge.length === 1 && couleurs.rouge[0] === '#e74c3c', couleurs.rouge.join(' · '));
    ck('  et il ne change pas de couleur quand on change d\'encre ensuite',
        couleurs.apresChangement.join() === couleurs.rouge.join(),
        couleurs.apresChangement.join(' · '));

    console.log('\n9. les deux gardes que mes sabotages n\'atteignaient pas');
    /* DEUX SABOTAGES SONT RESTÉS VERTS, et un sabotage vert accuse la sonde.
       Le premier : la baguette ne code les angles droits qu'au CLIC. Elle est
       aussi appelée en sourdine après chaque consigne — là, elle poserait des
       carrés sur toute la figure, y compris sur ce qu'on avait tracé avant, sans
       que personne les ait demandés. Mes figures d'essai ne le montraient pas.
       Le second : le repli de couleur. Tout angle né aujourd'hui reçoit l'encre
       du moment, donc le repli n'est plus jamais atteint — sauf par les angles
       qui viennent d'un FICHIER DÉJÀ ENREGISTRÉ, où la couleur est absente.
       C'est exactement le cas des figures de l'utilisateur. */
    const gardes = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        const P = (x, y, n) => { const p = new Point(x, y, n); a.addEntity(p); return p; };
        const S = P(300, 600, 'S'), U = P(550, 600, 'U'), V = P(300, 350, 'V');
        a.addEntity(new Segment(S, U));
        a.addEntity(new Segment(S, V));
        const avant = a.entities.filter((e) => e instanceof Angle).length;
        a.executerConsigneAvec('Place le point Z', true);
        const apres = a.entities.filter((e) => e instanceof Angle).length;

        a.entities = []; a.historyPast = [];
        const A = P(200, 200, 'A'), B = P(400, 200, 'B'), C = P(400, 400, 'C');
        const ang = new Angle(A, B, C);
        ang.color = null;                       // comme un angle venu d'un ancien fichier
        a.addEntity(ang);
        a.entities = a.deserialize(a.serialize());
        const relu = a.entities.filter((e) => e instanceof Angle)
            .map((x) => ({ color: x.color, peinte: x.couleurTrait() }));
        return { avant, apres, relu };
    });
    ck('une consigne ne code pas la figure derrière vous',
        gardes.avant === 0 && gardes.apres === 0,
        gardes.avant + ' → ' + gardes.apres + ' angle(s) après « Place le point Z »');
    ck('un angle venu d\'un fichier déjà enregistré n\'est plus vert',
        gardes.relu.length === 1 && gardes.relu[0].peinte === 'black',
        gardes.relu.map((x) => x.color + ' → ' + x.peinte).join(' · ') || 'AUCUN ANGLE RELU');

    console.log('\n10. LE MODE : on trace, et le carré se pose — sans rien presser');
    /* « Mais du coup, il ne code toujours pas automatiquement avec l'équerre. »
       Les rangées du panneau sont des ACTIONS : il faut les presser. Ce qui était
       demandé est un MODE — « en codage auto et appui long ». On l'allume donc par
       la VRAIE case du panneau, ouvert par un VRAI appui long, puis on refait le
       geste de la capture sans toucher à rien d'autre. Le mode est retenu d'une
       séance à l'autre : il doit donc SE VOIR sur le bouton, sans quoi on rouvre
       le logiciel et l'on code sa figure sans l'avoir voulu — c'est la leçon de
       la pointe du vecteur sur le bouton segment. */
    const ouvrirPanneau = async () => {
        const b = await page.evaluate(() => {
            const a = window.app;
            const pan = document.getElementById('stylePalettePanel');
            if (pan && getComputedStyle(pan).display === 'none' && a.toggleStylePalette) a.toggleStylePalette();
            if (a.basculerPliagePalette) a.basculerPliagePalette(false);
            const el = document.getElementById('btnCodageAuto');
            if (!el) return null;
            const r = el.getBoundingClientRect();
            if (r.width < 4 || r.height < 4) return null;
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        if (!b) return false;
        await page.mouse.move(b.x, b.y);
        await page.mouse.down();
        await page.waitForTimeout(700);
        await page.mouse.up();
        await page.waitForTimeout(150);
        return await page.evaluate(() => {
            const pan = document.getElementById('codageOptions');
            return !!pan && pan.style.display === 'block';
        });
    };
    const basculerCase = async (valeur) => {
        const ok = await ouvrirPanneau();
        if (!ok) return false;
        const b = await page.evaluate(() => {
            const el = document.getElementById('optCodageEnTracant');
            if (!el) return null;
            const r = el.getBoundingClientRect();
            if (r.width < 4) return null;
            return { x: r.left + r.width / 2, y: r.top + r.height / 2,
                coche: el.checked };
        });
        if (!b || b.coche === valeur) {
            await page.evaluate(() => { const a = window.app; a.fermerOptionsCodage(); });
            return !!b && b.coche === valeur;
        }
        await page.mouse.click(b.x, b.y);
        await page.waitForTimeout(200);
        return true;
    };

    /* ON POSE D'ABORD UN COIN DROIT, puis on allume : allumer un mode ne doit
       pas faire attendre la figure qui est déjà là. */
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        a.view = { zoom: 1, x: 0, y: 0 };
        ['ruler', 'setsquare', 'protractor', 'compass'].forEach((t) => {
            if (a.activeWidgets[t]) a.toggleWidget(t);
        });
        a.currentTool = 'line';
        const P = (x, y, n) => { const p = new Point(x, y, n); a.addEntity(p); return p; };
        const S = P(300, 600, 'S'), U = P(550, 600, 'U'), V = P(300, 350, 'V');
        a.addEntity(new Segment(S, U));
        a.addEntity(new Segment(S, V));
        a.render();
    });
    const dejaLa = await page.evaluate(() =>
        window.app.entities.filter((e) => e instanceof Angle).length);
    const vuEteint = await page.evaluate(() => {
        const a = window.app;
        a.codageEnTracant = false;
        const pan = document.getElementById('stylePalettePanel');
        if (pan && getComputedStyle(pan).display === 'none' && a.toggleStylePalette) a.toggleStylePalette();
        if (a.basculerPliagePalette) a.basculerPliagePalette(false);
        const b = document.getElementById('btnCodageAuto');
        const cs = b ? getComputedStyle(b) : null;
        return { actif: !!b && b.classList.contains('active'),
            fond: cs ? cs.backgroundColor : '', bulle: b ? b.getAttribute('data-tooltip') : '' };
    });
    ck('mode éteint, la baguette est une baguette comme une autre',
        vuEteint.actif === false, vuEteint.fond + ' — ' + vuEteint.bulle);
    const allume = await basculerCase(true);
    const auReveil = await page.evaluate(() =>
        window.app.entities.filter((e) => e instanceof Angle).length);
    ck('allumer le mode code la figure DÉJÀ tracée, sans attendre un geste de plus',
        dejaLa === 0 && auReveil === 1, dejaLa + ' → ' + auReveil + ' angle(s)');
    await page.evaluate(() => { const a = window.app; a.entities = []; a.historyPast = []; });
    const vuMode = await page.evaluate(() => {
        const b = document.getElementById('btnCodageAuto');
        const cs = b ? getComputedStyle(b) : null;
        return { mode: window.app.codageEnTracant,
            marque: !!b && b.classList.contains('gm-code-en-tracant'),
            actif: !!b && b.classList.contains('active'),
            fond: cs ? cs.backgroundColor : '', encre: cs ? cs.color : '',
            bulle: b ? b.getAttribute('data-tooltip') : '' };
    });
    ck('la case « Coder en traçant » se coche dans le panneau', allume && vuMode.mode === true,
        allume ? 'cochée, mode ' + vuMode.mode : 'PANNEAU OU CASE ABSENTS');
    /* « Mais on ne sait pas si c'est activé ou non. » Mon premier signal était de
       mon invention — l'étoile qui se remplit — et trop discret. La palette a
       son vocabulaire : la classe « active », fond bleu clair, que portent déjà
       la grille, le mode peinture et le trait pointillé. On mesure donc la
       COULEUR RÉELLEMENT PEINTE, et pas seulement le nom d'une classe. */
    ck('  et le bouton le dit comme les AUTRES interrupteurs de la palette',
        vuMode.actif && vuMode.fond !== vuEteint.fond, vuMode.fond + ' sur ' + vuMode.encre);
    ck('  avec l\'infobulle qui le nomme', String(vuMode.bulle).includes('en traçant'),
        vuMode.bulle);

    /* LE GESTE, à la main, sans rien presser ensuite. */
    const base = await page.evaluate(() => {
        const r = window.app.canvas.getBoundingClientRect();
        return { left: r.left, top: r.top };
    });
    const pt = (x, y) => ({ x: base.left + x, y: base.top + y });
    let h = pt(300, 620);
    await page.mouse.move(h.x, h.y); await page.mouse.down();
    h = pt(800, 480);
    await page.mouse.move(h.x, h.y, { steps: 10 }); await page.mouse.up();
    await page.waitForTimeout(200);
    const seul = await page.evaluate(() =>
        window.app.entities.filter((e) => e instanceof Angle).length);
    ck('un seul trait ne fabrique aucun angle', seul === 0, String(seul));
    const pose2 = await page.evaluate(() => {
        const a = window.app;
        if (!a.activeWidgets.setsquare) a.toggleWidget('setsquare');
        const w = a.setSquareWidget;
        const t = a.entities.find((e) => e instanceof Line || e instanceof Segment);
        if (!t) return null;
        const co = MathUtils.getLineCoords(t);
        w.angle = Math.atan2(co.p2.y - co.p1.y, co.p2.x - co.p1.x);
        w.width = 400; w.height = 250;
        w.x = (co.p1.x + co.p2.x) / 2; w.y = (co.p1.y + co.p2.y) / 2;
        return { A: w.toGlobal(-3, 40), B: w.toGlobal(-3, 200) };
    });
    if (!pose2) { ck('l\'équerre se pose sur le trait', false, 'PAS DE TRAIT'); }
    else {
        h = pt(pose2.A.x, pose2.A.y);
        await page.mouse.move(h.x, h.y); await page.mouse.down();
        h = pt(pose2.B.x, pose2.B.y);
        await page.mouse.move(h.x, h.y, { steps: 12 }); await page.mouse.up();
        await page.waitForTimeout(300);
        const seul2 = await page.evaluate(() => {
            const a = window.app;
            const ang = a.entities.filter((e) => e instanceof Angle);
            return { carres: ang.filter((x) => Math.abs(x.getAngleValue() - 90) < 0.5).length,
                valeurs: ang.map((x) => +x.getAngleValue().toFixed(3)),
                pointsVus: a.entities.filter((e) => e instanceof Point && e.visible !== false).length };
        });
        ck('LE CARRÉ SE POSE AU RELÂCHEMENT, sans qu\'on presse quoi que ce soit',
            seul2.carres === 1, seul2.carres + ' carré(s), ' + JSON.stringify(seul2.valeurs));
        ck('  et toujours sans une croix de plus', seul2.pointsVus === 4,
            seul2.pointsVus + ' point(s) visible(s)');
    }

    /* DÉCODER AVEC LE MODE ALLUMÉ serait impossible si le mode restait : les
       carrés reviendraient à l'enregistrement suivant, dans la même seconde. */
    const decodage = await page.evaluate(() => {
        const a = window.app;
        const avant = a.entities.filter((e) => e instanceof Angle).length;
        const dits = [];
        const vrai = a.showToast.bind(a);
        a.showToast = (m) => { dits.push(String(m)); return vrai(m); };
        a.toutDecoder();
        const apres = a.entities.filter((e) => e instanceof Angle).length;
        a.saveState();
        const plusTard = a.entities.filter((e) => e instanceof Angle).length;
        a.showToast = vrai;
        return { avant, apres, plusTard, mode: a.codageEnTracant, dits };
    });
    ck('« Tout décoder » enlève le carré ET ÉTEINT LE MODE', decodage.apres === 0
        && decodage.mode === false, decodage.avant + ' → ' + decodage.apres
        + ', mode ' + decodage.mode);
    ck('  sans quoi il reviendrait à l\'enregistrement suivant', decodage.plusTard === 0,
        String(decodage.plusTard));
    ck('  et le message le dit', decodage.dits.join(' ').includes('désactivé'),
        decodage.dits.join(' | '));

    /* LE MODE ÉTEINT, LE LOGICIEL EST CELUI D'AVANT : c'est la moitié qui coûte. */
    const muet = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        const P = (x, y, n) => { const p = new Point(x, y, n); a.addEntity(p); return p; };
        const S = P(300, 600, 'S'), U = P(550, 600, 'U'), V = P(300, 350, 'V');
        a.addEntity(new Segment(S, U));
        a.addEntity(new Segment(S, V));
        a.saveState();
        return a.entities.filter((e) => e instanceof Angle).length;
    });
    ck('mode éteint, un coin droit reste nu', muet === 0, String(muet));

    /* RETENU D'UNE SÉANCE À L'AUTRE : on recharge vraiment la page. */
    await basculerCase(true);
    await page.evaluate(() => { try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; } });
    await page.reload();
    await page.waitForFunction(() => window.app && Array.isArray(window.app.entities),
        null, { timeout: 30000 });
    await page.waitForTimeout(800);
    const apresRechargement = await page.evaluate(() => {
        const b = document.getElementById('btnCodageAuto');
        return { mode: window.app.codageEnTracant,
            marque: !!b && b.classList.contains('gm-code-en-tracant') };
    });
    ck('le mode survit au rechargement', apresRechargement.mode === true,
        String(apresRechargement.mode));
    ck('  et le bouton le montre encore', apresRechargement.marque,
        String(apresRechargement.marque));
    await page.evaluate(() => { window.app.codageEnTracant = false; });

    ck('aucune erreur de page', erreurs.length === 0, erreurs.slice(0, 2).join(' | ') || 'rien');
    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
