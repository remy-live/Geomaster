/* « À L'ORAL, YIN YANG N'EST PAS COMPRIS. AS-TU BIEN INTÉGRÉ TOUTES LES
 * CONSTRUCTIONS MAGIQUES DANS LA COMPRÉHENSION ÉCRITE ET ORALE ? »
 *
 * La question méritait d'être posée à la machine plutôt qu'au code : les
 * vingt et une constructions du tiroir magique ont été dictées une à une, par
 * les DEUX chemins — la barre de consignes (ce qu'on tape) et la dictée (ce
 * qu'on dit). SEIZE passaient des deux côtés. Les cinq autres se partageaient
 * en deux familles :
 *
 *   LE YIN-YANG, L'HEXAGRAMME ET L'OCTOGRAMME n'étaient atteignables que par
 *   la grille : « je n'ai pas compris », à l'écrit comme à l'oral. Leurs bâtisseurs existent depuis
 *   toujours ; il manquait la porte, pas la pièce.
 *
 *   LA TRANSLATION ET L'HOMOTHÉTIE étaient comprises à l'écrit et refusées à
 *   l'oral — les deux seules dans ce cas. La dictée défait les élisions pour
 *   entendre les mots : « l'image » devient « le image », « l'homothétie »
 *   devient « le homothetie ». C'est utile en chemin, et illisible à
 *   l'arrivée : ce texte-là est ÉCRIT dans la barre et relu par le moteur.
 *
 * CE QUE CETTE SONDE MESURE : que chacune des vingt et une se trace par une
 * phrase, tapée ou dite, et qu'elle trace bien quelque chose — le message
 * seul ne suffit pas, on compte les objets nés.
 *
 * CE QU'ELLE NE MESURE PAS : que la figure soit JUSTE. C'est l'affaire de
 * audit-magiques.js, qui les examine une par une ; ici on ne mesure que la
 * porte d'entrée.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

/* chaque construction, ce qu'il lui faut sur la feuille, et la phrase */
const CAS = [
    ['triangle équilatéral', [], "Trace un triangle équilatéral"],
    ['médiatrice', ['Place deux points A et B'], "Trace la médiatrice de [AB]"],
    ['carré', [], "Trace un carré"],
    ['hexagone', [], "Trace un hexagone"],
    ['pentagone régulier', [], "Trace un pentagone régulier"],
    ['losange', [], "Trace un losange"],
    ['hexagramme', [], "Trace un hexagramme"],
    ['rosace', [], "Trace une rosace"],
    ['graine de vie', [], "Trace une graine de vie"],
    ['yin-yang', [], "Trace un yin-yang"],
    ['octogramme', [], "Trace un octogramme"],
    ['escargot de Pythagore', [], "Trace un escargot de Pythagore"],
    ['parallélogramme', [], "Trace un parallélogramme"],
    ['rectangle', [], "Trace un rectangle"],
    ['bissectrice', ['Trace un triangle ABC'], "Trace la bissectrice de l'angle BAC"],
    ['cercle circonscrit', ['Trace un triangle ABC'], "Trace le cercle circonscrit au triangle ABC"],
    ['symétrie centrale', ['Trace un triangle ABC', 'Place un point O'],
        "Trace le symétrique du triangle ABC par rapport à O"],
    ['symétrie axiale', ['Trace un triangle ABC', 'Trace la droite (EF)'],
        "Trace le symétrique du triangle ABC par rapport à la droite (EF)"],
    ['translation', ['Trace un triangle ABC', 'Place deux points M et N'],
        "Trace l'image du triangle ABC par la translation de vecteur MN"],
    ['rotation', ['Trace un triangle ABC', 'Place un point O'],
        "Trace l'image du triangle ABC par la rotation de centre O et d'angle 40 degrés"],
    ['homothétie', ['Trace un triangle ABC', 'Place un point O'],
        "Trace l'image du triangle ABC par l'homothétie de centre O et de rapport 2"],
];

/* et les tournures de classe pour les trois figures qui n'avaient pas de porte */
const AUTREMENT = [
    ['yin-yang', "trace un yin yang"],
    ['yin-yang', "dessine un yin et un yang"],
    ['hexagramme', "trace une étoile de David"],
    ['octogramme', "trace un octogramme de rayon 4 cm"],
];

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const page = await nav.newPage({ viewport: { width: 1440, height: 900 } });
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(String(e).slice(0, 120)));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app);
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
    });

    const essai = (avant, phrase, mode) => page.evaluate(async ([avant, phrase, mode]) => {
        const a = window.app;
        const att = (x) => new Promise(z => setTimeout(z, x));
        if (a.stopAnimation) a.stopAnimation();
        a.entities = []; a.historyPast = []; a._cslSujet = null;
        if (a.cslOublier) a.cslOublier();
        if (a.consignesListe) a.consignesListe().length = 0;
        for (const q of avant) { a.executerConsigneAvec(q, false); await att(800); }
        const n0 = a.entities.length;
        let r;
        try { r = (mode === 'écrit') ? a.executerConsigneAvec(phrase, false) : a.consigneDictee(phrase); }
        catch (e) { r = { erreur: 'ERREUR ' + e.message }; }
        await att(1100);
        return { ok: !!(r && r.ok) && a.entities.length > n0,
            msg: ((r && (r.message || r.erreur)) || '?').slice(0, 44),
            neufs: a.entities.length - n0,
            texte: (r && r.texte) || '' };
    }, [avant, phrase, mode]);

    console.log('\n=== les vingt et une se tapent… ===');
    const manqueE = [], manqueO = [];
    for (const [nom, avant, phrase] of CAS) {
        const e = await essai(avant, phrase, 'écrit');
        if (!e.ok) manqueE.push(nom + ' (' + e.msg + ')');
    }
    ck('chacune se trace par une phrase tapée', manqueE.length === 0,
        manqueE.length ? manqueE.join(' · ') : CAS.length + ' sur ' + CAS.length);

    console.log('\n=== … et se disent ===');
    for (const [nom, avant, phrase] of CAS) {
        const o = await essai(avant, phrase, 'oral');
        if (!o.ok) manqueO.push(nom + ' (' + o.msg + (o.texte ? ' ← « ' + o.texte.slice(0, 40) + ' »' : '') + ')');
    }
    /* LA DICTÉE N'EST PAS LA BARRE : elle réécrit la phrase avant de l'exécuter,
       et c'est là que l'élision se défaisait. Mesurer l'écrit ne dit RIEN de
       l'oral — deux des vingt-deux séparaient les deux chemins. */
    ck('et chacune se trace par une phrase dite', manqueO.length === 0,
        manqueO.length ? manqueO.join(' · ') : CAS.length + ' sur ' + CAS.length);

    console.log('\n=== comme on les dit en classe ===');
    for (const [nom, phrase] of AUTREMENT) {
        const o = await essai([], phrase, 'oral');
        ck('« ' + phrase +' » → ' + nom, o.ok, o.msg + ' (' + o.neufs + ' objets)');
    }

    console.log('\n=== et l\'élision revient à l\'écrit ===');
    /* Ce qui est réécrit dans la barre est LU par la classe : « trace le image
       du triangle ABC par le homothetie » n'est pas une consigne, c'est une
       faute affichée au tableau. */
    const ecrit = await page.evaluate(() => {
        const a = window.app;
        const L = a.consigneLettres ? a.consigneLettres() : [];
        return ["Trace l'image du triangle ABC par l'homothétie de centre O et de rapport 2",
            "Trace l'angle BAC", "Trace l'axe de symétrie du carré"]
            .map(s => a.cslElider((GM_CONSIGNE.ecrire(s, L) || {}).texte || ''));
    });
    /* ET LE « LE » D'UN ORDRE N'EST PAS UN ARTICLE : « remets LE EN boucle »
       est devenu « remets l'en boucle » avec la première version de la règle,
       qui élidait devant toute voyelle — c'est le corpus oral de
       probe-phrases-orales qui l'a refusée, en une phrase sur cent
       soixante-quinze. La liste des noms est fermée depuis. */
    ck('aucune phrase réécrite ne dit « le image » ni « le homothetie »',
        ecrit.every(x => !/\b[ld]e\s+(?:image|homoth|angle|axe)/.test(x)),
        ecrit.map(x => '« ' + x.slice(0, 46) + ' »').join(' · '));

    ck('\naucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
