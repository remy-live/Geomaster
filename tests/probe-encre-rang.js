/* L'ENCRE PARAÎT AU MOMENT OÙ ON L'A POSÉE.
 *
 * « Les dessins à main levée ne sont pas enregistrés dans le bon ordre dans
 *   l'historique, ils apparaissent même au début alors qu'on les a faits à un
 *   autre moment. »
 *
 * L'ORDRE ENREGISTRÉ ÉTAIT JUSTE — mesuré, après un segment, un trait au stylo
 * et un second segment, la liste porte bien Point, Segment, Point, Annotation,
 * Point, Segment, Point. C'est le DESSIN qui exemptait l'encre de la coupure du
 * rejeu : au-delà de la limite de lecture, les annotations étaient repoussées
 * dans la liste à dessiner. Mesuré : rejeu arrêté AVANT le premier objet, le
 * trait à main levée comptait déjà 786 pixels d'encre, et ce nombre ne changeait
 * plus d'une étape à l'autre.
 *
 * ET C'ÉTAIT UNE DÉCISION, écrite dans le code : « l'encre n'est pas une étape de
 * construction, elle commente la figure finie ». Elle vaut pour une figure qu'on
 * annote à la fin ; elle est fausse pour une séance où l'on trace, on commente,
 * puis on trace encore — c'est-à-dire pour une leçon. C'est pourquoi cette sonde
 * mesure les DEUX bords de la règle : l'encre ne paraît pas avant son rang, et
 * elle est bien là après. Une correction qui ferait disparaître l'encre du rejeu
 * entier passerait la première exigence et raterait la seconde.
 *
 * LA MESURE EST EN PIXELS, par bandes de la feuille : le segment du haut, le
 * trait à main levée au milieu, le segment du bas. Compter les objets de la liste
 * ne dirait rien — la liste était déjà juste ; c'est ce qu'on VOIT qui était faux.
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

    const glisser = async (x1, y1, x2, y2) => {
        await page.mouse.move(x1, y1);
        await page.mouse.down();
        for (let k = 1; k <= 12; k++) {
            await page.mouse.move(x1 + (x2 - x1) * k / 12, y1 + (y2 - y1) * k / 12);
            await page.waitForTimeout(8);
        }
        await page.mouse.up();
        await page.waitForTimeout(180);
    };

    /* Trois gestes dans l'ordre, à trois hauteurs séparées : on saura ensuite
       lequel est à l'écran rien qu'en comptant l'encre par bandes. */
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = []; a.historyFuture = [];
        a.view = { x: 0, y: 0, zoom: 1 };
        a.render();
    });
    await page.evaluate(() => window.app.setTool('segment'));
    await glisser(300, 200, 600, 200);
    await page.evaluate(() => window.app.setTool('stylo'));
    await glisser(300, 400, 600, 450);
    await page.evaluate(() => window.app.setTool('segment'));
    await glisser(300, 650, 600, 650);

    const liste = await page.evaluate(() => window.app.entities.map(e => e.constructor.name));
    const rang = liste.indexOf('Annotation');
    ck('le trait à main levée est à son rang dans la liste',
       rang === 3 && liste.length === 7, liste.join(', '));

    const bandes = () => page.evaluate(() => {
        const a = window.app, cv = a.canvas, c = a.ctx;
        const bande = (y0, y1) => {
            const d = c.getImageData(0, y0, cv.width, y1 - y0).data;
            let n = 0;
            for (let i = 0; i < cv.width * (y1 - y0); i++) {
                const k = i * 4;
                if (d[k + 3] > 60 && (d[k] + d[k + 1] + d[k + 2]) < 450) n++;
            }
            return n;
        };
        return { haut: bande(150, 260), milieu: bande(350, 500), bas: bande(600, 700) };
    });
    const etape = (i) => page.evaluate((k) => {
        const a = window.app;
        a.isPlaying = false; a.isToolAnimating = false;
        a.replayIndex = k; a.currentAnimProgress = undefined;
        a.dessinerTout();
    }, i);

    console.log('\n=== le rejeu, étape par étape ===');
    await etape(0);
    let b = await bandes();
    ck('avant le premier objet, la feuille est vide',
       b.haut === 0 && b.milieu === 0 && b.bas === 0,
       `haut ${b.haut} · main levée ${b.milieu} · bas ${b.bas} (786 px d'encre au milieu avant la correction)`);

    await etape(3);
    b = await bandes();
    ck('le segment du haut est là, l\'encre pas encore',
       b.haut > 0 && b.milieu === 0,
       `haut ${b.haut} · main levée ${b.milieu}`);

    await etape(4);
    b = await bandes();
    ck('à son rang, l\'encre paraît', b.milieu > 300 && b.bas === 0,
       `main levée ${b.milieu} · bas ${b.bas}`);

    /* LE SECOND BORD DE LA RÈGLE : l'encre ne doit pas davantage DISPARAÎTRE. */
    await etape(7);
    b = await bandes();
    ck('et au bout du rejeu, les trois sont là',
       b.haut > 0 && b.milieu > 300 && b.bas > 0,
       `haut ${b.haut} · main levée ${b.milieu} · bas ${b.bas}`);

    /* Hors rejeu — la vue ordinaire, et c'est elle qui part à l'export. */
    await page.evaluate(() => { window.app.replayIndex = null; window.app.dessinerTout(); });
    b = await bandes();
    ck('hors rejeu, tout est dessiné comme avant',
       b.haut > 0 && b.milieu > 300 && b.bas > 0,
       `haut ${b.haut} · main levée ${b.milieu} · bas ${b.bas}`);

    /* ================================================================
       ET LE TRAIT S'ÉCRIT, IL NE PARAÎT PAS. Tout le reste de la figure se montre
       en train de se faire — la règle glisse, le compas tourne, le crayon court —
       et l'encre, seule, surgissait d'un coup. Or dans une leçon rejouée, c'est
       souvent elle qui porte l'explication.
       On mesure le DESSIN à un avancement imposé, et non en courant après
       l'animation : l'encre à un quart et aux trois quarts du trait doit valoir à
       peu près le quart et les trois quarts de l'encre finale. Les bandes sont
       larges — un trait a des bouts arrondis, l'encre n'est pas exactement
       proportionnelle à la longueur.
       ================================================================ */
    console.log('\n=== le trait à main levée s\'écrit pendant le rejeu ===');
    const aAvancement = (t) => page.evaluate((t) => {
        const a = window.app;
        const ann = a.entities.find(e => e.constructor.name === 'Annotation');
        a.isPlaying = false; a.isToolAnimating = false;
        a.replayIndex = a.entities.indexOf(ann);
        a.encreEnCours = (t < 1) ? { objet: ann, debut: performance.now(), duree: 1e9, t } : null;
        a.dessinerTout();
        const cv = a.canvas, c = a.ctx;
        const d = c.getImageData(0, 350, cv.width, 150).data;
        let n = 0;
        for (let i = 0; i < cv.width * 150; i++) {
            const k = i * 4;
            if (d[k + 3] > 60 && (d[k] + d[k + 1] + d[k + 2]) < 450) n++;
        }
        a.encreEnCours = null;
        return n;
    }, t);
    /* Le total, mesuré sur la figure finie : c'est lui qui sert d'étalon. */
    await page.evaluate(() => { window.app.replayIndex = null; window.app.encreEnCours = null; window.app.dessinerTout(); });
    const total = await bandes().then(b => b.milieu);
    const q1 = await aAvancement(0.25);
    const q3 = await aAvancement(0.75);
    ck('au quart du trait, un quart de l\'encre environ',
       q1 > total * 0.12 && q1 < total * 0.45, `${q1} px sur ${total}`);
    ck('aux trois quarts, les trois quarts environ',
       q3 > total * 0.55 && q3 < total * 0.92, `${q3} px sur ${total}`);
    ck('et les deux ne se valent pas (le trait avance vraiment)', q3 > q1 + 50,
       `${q1} puis ${q3} px`);

    /* Et le rejeu RÉEL passe bien par là : on échantillonne pendant la lecture.
       Cette mesure-ci dépend du temps, elle ne sert donc qu'à vérifier que le
       chemin est emprunté — ce qu'il dessine est mesuré au-dessus. */
    const vu = await page.evaluate(async () => {
        const a = window.app;
        /* Deux relevés seulement surprenaient le trait en cours : une sonde qui
           ne tient qu'à la vitesse de la machine finit par rougir sans raison.
           Ralentir la LECTURE était la mauvaise réponse — cela retarde surtout
           l'arrivée jusqu'au trait, et ma fenêtre d'échantillonnage expirait
           avant : mesuré, zéro relevé. On garde donc la lecture vive et l'on
           regarde deux fois plus souvent, deux fois plus longtemps. */
        a.playbackSpeed = 300;
        a.playFromStart();
        let pris = 0, max = 0;
        for (let k = 0; k < 80; k++) {
            await new Promise(r => setTimeout(r, 50));
            if (a.encreEnCours && a.encreEnCours.t > 0 && a.encreEnCours.t < 1) {
                pris++; max = Math.max(max, a.encreEnCours.t);
            }
        }
        a.stopAnimation();
        return { pris, max: Math.round(max * 100) / 100 };
    });
    ck('pendant une vraie lecture, on surprend le trait en cours d\'écriture',
       vu.pris > 0, `${vu.pris} relevé(s), avancement vu jusqu'à ${vu.max}`);
    /* Remis d'aplomb pour la section suivante. */
    await page.evaluate(() => {
        const a = window.app;
        a.encreEnCours = null; a.replayIndex = null; a.isPlaying = false;
        a.dessinerTout();
    });

    console.log('\n=== et l\'annulation défait les gestes dans l\'ordre inverse ===');
    const annuler = async (n) => {
        for (let k = 0; k < n; k++) {
            await page.keyboard.press('Control+z');
            await page.waitForTimeout(150);
        }
        await page.evaluate(() => { window.app.replayIndex = null; window.app.dessinerTout(); });
        return bandes();
    };
    b = await annuler(1);
    ck('un Ctrl+Z enlève le dernier segment, pas l\'encre',
       b.bas === 0 && b.milieu > 300, `main levée ${b.milieu} · bas ${b.bas}`);
    b = await annuler(1);
    ck('le deuxième enlève l\'encre', b.milieu === 0 && b.haut > 0,
       `haut ${b.haut} · main levée ${b.milieu}`);
    b = await annuler(1);
    ck('le troisième enlève le premier segment',
       b.haut === 0 && b.milieu === 0 && b.bas === 0,
       `haut ${b.haut} · main levée ${b.milieu} · bas ${b.bas}`);

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
