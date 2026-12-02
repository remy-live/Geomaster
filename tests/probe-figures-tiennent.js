/* UNE FIGURE GARDE SA FORME QUAND ON TIRE UN SOMMET.
 *
 * « Le triangle équilatéral par consigne n'est équilatéral qu'une fois. »
 *
 * MESURÉ, ET SUR TOUTE LA FAMILLE. Les dix figures que les consignes savent
 * bâtir posaient des points LIBRES, sans aucune relation : un carré de 3 cm tiré
 * par un sommet devenait 1,17 / 3 / 3 / 4,66 cm avec des angles de 62°, 149°, 90°
 * et 59° ; l'équilatéral de 4 cm, 1,89 / 4 / 2,5 ; le pentagone régulier perdait
 * deux de ses cinq angles. Le logiciel annonçait « Carré ABCD » et montrait un
 * quadrilatère quelconque au premier geste de l'élève.
 *
 * LA RELATION NÉCESSAIRE EXISTAIT DÉJÀ, depuis les figures magiques : tourner
 * autour d'un centre, avec un rapport. Tout sommet au-delà des deux premiers est
 * l'image du second par une rotation d'angle fixe autour du premier, suivie d'un
 * agrandissement de rapport fixe. Les deux premiers sommets sont les poignées.
 *
 * CE QUE LA SONDE EXIGE N'EST PAS LA TAILLE, C'EST LA FORME. Tirer une poignée
 * agrandit ou tourne la figure — c'est le propre d'une poignée — donc on ne
 * compare pas les longueurs : on compare les ANGLES, qu'aucune similitude ne
 * change, et les RAPPORTS des côtés entre eux. Un carré reste un carré même plus
 * petit ; c'est ce que son nom promet, et rien de plus.
 *
 * ELLE TIENT AUSSI LES DEUX PRÉCAUTIONS DU LIEN. Un point DÉJÀ sur la feuille
 * garde sa liberté — on ne s'approprie pas ce qu'un autre a posé. Et la forme
 * survit à l'enregistrement : l'angle et le rapport de chaque sommet voyagent
 * dans le fichier et dans le lien, où ils étaient déjà écrits pour les figures
 * magiques.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

const FIGURES = [
    ['Trace un triangle équilatéral ABC de 4 cm de côté', 'triangle équilatéral'],
    ['Trace un carré ABCD de 3 cm de côté', 'carré'],
    ['Trace un losange ABCD de 4 cm de côté', 'losange'],
    ['Trace un rectangle ABCD de 5 cm sur 3 cm', 'rectangle'],
    ['Trace un triangle ABC isocèle en A de côté 5 cm et de base 3 cm', 'triangle isocèle'],
    ['Trace un triangle ABC rectangle en A tel que AB = 3 cm et AC = 4 cm', 'triangle rectangle'],
    ['Trace un pentagone ABCDE de 3 cm de côté', 'pentagone régulier'],
    ['Trace un hexagone ABCDEF de 3 cm de côté', 'hexagone régulier'],
    ['Trace un parallélogramme ABCD', 'parallélogramme'],
    ['Trace un trapèze ABCD', 'trapèze'],
];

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

    /* La forme d'une figure : ses angles, et les rapports de ses côtés au premier.
       Ni l'un ni l'autre ne change par une similitude. */
    const forme = (quel) => page.evaluate((quel) => {
        const a = window.app;
        const pts = a.entities.filter(e => e instanceof Point && e.label && e.visible !== false);
        if (pts.length < 3) return null;
        const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
        const cotes = pts.map((p, i) => d(p, pts[(i + 1) % pts.length]));
        const angles = pts.map((p, i) => {
            const u = pts[(i + pts.length - 1) % pts.length], v = pts[(i + 1) % pts.length];
            let t = Math.atan2(u.y - p.y, u.x - p.x) - Math.atan2(v.y - p.y, v.x - p.x);
            while (t < 0) t += 2 * Math.PI;
            if (t > Math.PI) t = 2 * Math.PI - t;
            return t * 180 / Math.PI;
        });
        const b = a.canvas.getBoundingClientRect(), v = a.view;
        const ecran = (p) => ({ x: b.left + v.x + p.x * v.zoom, y: b.top + v.y + p.y * v.zoom });
        return {
            noms: pts.map(p => p.label).join(''),
            relations: pts.map(p => p.subType || '·').join(','),
            angles, rapports: cotes.map(c => c / cotes[0]),
            /* La place des sommets, pour vérifier que le geste a PORTÉ : « écart
               max 0° » est aussi ce qu'on lit d'une figure qui n'a pas bougé
               d'un pixel, et une sonde qui mesure l'immobilité ne prouve rien. */
            places: pts.map(p => ({ x: p.x, y: p.y })),
            poignees: [ecran(pts[0]), ecran(pts[1])],
            quel,
        };
    }, quel);

    const tirer = async (ou, dx, dy) => {
        await page.mouse.move(ou.x, ou.y);
        await page.mouse.down();
        for (let k = 1; k <= 12; k++) {
            await page.mouse.move(ou.x + dx * k / 12, ou.y + dy * k / 12);
            await page.waitForTimeout(10);
        }
        await page.mouse.up();
        await page.waitForTimeout(150);
    };

    const memeForme = (av, ap) => {
        if (!av || !ap || av.angles.length !== ap.angles.length) return { ok: false, pireA: Infinity, pireR: Infinity, bouge: 0 };
        let pireA = 0, pireR = 0;
        for (let i = 0; i < av.angles.length; i++) {
            pireA = Math.max(pireA, Math.abs(av.angles[i] - ap.angles[i]));
            pireR = Math.max(pireR, Math.abs(av.rapports[i] - ap.rapports[i]));
        }
        /* Ce que le geste a déplacé. Sans cette mesure, un sommet qu'on n'a pas
           réussi à attraper donnerait « 0° d'écart » et la sonde passerait au vert
           en ayant mesuré une figure immobile. */
        const bouge = Math.round(Math.max(...av.places.map((q, i) =>
            ap.places[i] ? Math.hypot(ap.places[i].x - q.x, ap.places[i].y - q.y) : 0)));
        return { ok: pireA < 0.5 && pireR < 0.01 && bouge > 50,
                 pireA: Math.round(pireA * 100) / 100,
                 pireR: Math.round(pireR * 1000) / 1000, bouge };
    };

    const poser = (phrase) => page.evaluate((ph) => {
        const a = window.app;
        a.entities = []; a.historyPast = []; a.historyFuture = [];
        a.view = { x: 0, y: 0, zoom: 1 };
        a._cslSujet = null;
        if (a.cslOublier) a.cslOublier();
        /* L'OUTIL QUI DÉPLACE S'APPELLE « move ». `setTool('select')` ne lève
           aucune erreur et ne déplace rien : la branche du glissement teste
           `currentTool === 'move'`. La sonde tirait donc dans le vide, et sans le
           garde-fou du déplacement elle aurait annoncé « forme conservée » sur
           dix figures immobiles. */
        a.setTool('move');
        a.executerConsigneAvec(ph, false);
        a.render();
    }, phrase);

    console.log('\n=== les dix figures des consignes, tirées par un sommet ===');
    for (const [phrase, nom] of FIGURES) {
        await poser(phrase);
        const av = await forme(nom);
        if (!av) { ck(nom, false, 'figure absente'); continue; }
        /* on tire la PREMIÈRE poignée à la souris, comme un élève */
        await tirer(av.poignees[0], 120, -50);
        const ap = await forme(nom);
        const r = memeForme(av, ap);
        ck(`${nom} (${av.noms}) garde ses angles et ses rapports`, r.ok,
           `déplacée de ${r.bouge} px · écart max ${r.pireA}° et ${r.pireR} sur les rapports · relations [${av.relations}]`);
    }

    console.log('\n=== et en tirant la SECONDE poignée ===');
    await poser('Trace un carré ABCD de 3 cm de côté');
    let av = await forme('carré');
    await tirer(av.poignees[1], -40, 90);
    let r = memeForme(av, await forme('carré'));
    ck('le carré reste un carré', r.ok, `déplacé de ${r.bouge} px · écart max ${r.pireA}° et ${r.pireR}`);

    console.log('\n=== un point déjà posé garde sa liberté ===');
    const libre = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        a._cslSujet = null;
        if (a.cslOublier) a.cslOublier();
        /* C existe AVANT qu'on demande le carré : il n'appartient pas à la figure,
           et le logiciel n'a pas à se l'approprier. */
        const C = new Point(900, 300, 'C');
        a.entities.push(C);
        a.executerConsigneAvec('Trace un carré ABCD de 3 cm de côté', false);
        const p = a.entities.find(e => e instanceof Point && e.label === 'C');
        return { sub: p ? (p.subType || null) : 'perdu',
                 parents: p ? (p.parents || []).length : -1,
                 ou: p ? [Math.round(p.x), Math.round(p.y)] : null };
    });
    ck('C, posé avant la consigne, reste libre',
       libre.sub === null && libre.parents === 0,
       `sous-type ${JSON.stringify(libre.sub)}, ${libre.parents} parent(s), en ${JSON.stringify(libre.ou)}`);

    console.log('\n=== et la forme survit à l\'enregistrement ===');
    const voyage = async (quoi, faire) => {
        await poser('Trace un pentagone ABCDE de 3 cm de côté');
        const avant = await forme('pentagone');
        await page.evaluate(faire);
        const apres = await forme('pentagone');
        if (!apres) { ck(quoi, false, 'figure perdue'); return; }
        /* la figure doit d'abord être revenue identique… */
        /* Au retour de voyage la figure ne doit PAS avoir bougé : on ne demande
           ici que la forme, et l'immobilité est le résultat attendu. */
        const r0 = memeForme(avant, apres);
        const reluJuste = r0.pireA < 0.5 && r0.pireR < 0.01;
        /* …puis tenir quand on tire la poignée relue */
        await tirer(apres.poignees[0], 110, -60);
        const r1 = memeForme(avant, await forme('pentagone'));
        ck(quoi, reluJuste && r1.ok,
           `relu à ${r0.pireA}° près, puis tiré de ${r1.bouge} px : écart max ${r1.pireA}° et ${r1.pireR}`);
    };
    await voyage('après enregistrement et relecture du fichier', () => {
        const a = window.app;
        const json = JSON.stringify({ data: a.serialize() });
        /* `deserialize` REND la liste, il ne la pose pas : l'appeler sans prendre
           son résultat laisserait une feuille vide, où tout est vrai sans rien
           prouver. */
        a.entities = a.deserialize(JSON.parse(json).data);
        a.render();
    });
    await voyage('après un lien de partage', () => {
        const a = window.app;
        const lien = a.getCompressedString();
        a.entities = []; a.historyPast = [];
        a.loadFromCompressedString(lien);
        a.render();
    });

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
