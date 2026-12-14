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
    const page = await nav.newPage({ viewport: { width: 1280, height: 820 } });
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

    ck('aucune erreur de page', erreurs.length === 0, erreurs.slice(0, 2).join(' | ') || 'rien');
    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
