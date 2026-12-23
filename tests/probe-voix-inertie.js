/* « FAUT-IL UNE PETITE INERTIE AVEC UNE CONSTRUCTION SANS DIRE GÉOMASTER ? »
 *
 * Il y en avait une, et elle tombait au pire moment. Mesuré avant de toucher à
 * rien : après une consigne, la machine reste ouverte DEUX SECONDES SIX, puis
 * redemande le mot-clé. Or une construction « avec les instruments de
 * géométrie » dure de DOUZE à TRENTE SECONDES — le compas tourne encore quand
 * la fenêtre se referme. On regardait le film, on parlait à la fin, et la
 * machine n'écoutait plus depuis vingt secondes.
 *
 * DEUX CORRECTIONS, ET UN GARDE QUI N'EXISTAIT PAS.
 *
 * Le compte ne court plus pendant le film : on surveille le lecteur, parce que
 * la durée n'est pas connue d'avance et qu'on peut l'arrêter à la main. Et il
 * est plus long une fois le film fini — sept secondes — parce qu'on regarde la
 * figure avant de dire la suite.
 *
 * Allonger la fenêtre SANS GARDE aurait été le vrai danger : pendant tout ce
 * temps, n'importe quelle phrase passant devant le micro partait au moteur, et
 * le micro est allumé dans une salle de classe. Sept secondes de dictée libre
 * offertes à vingt enfants. On exige donc qu'une suite COMMENCE COMME UNE
 * CONSIGNE : un verbe, ou un mot qui recolle à la phrase d'avant suivi d'un
 * verbe ou d'un complément.
 *
 * CE QUE CETTE SONDE NE MESURE PAS : la reconnaissance elle-même. Il n'y a pas
 * de micro ici. Elle mesure l'automate — les états, les délais, le garde — en
 * lui donnant les phrases que le navigateur aurait rendues.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

/* Ce qu'on dit à la machine juste après une construction, sans redire le mot.
   Les refus sont le plus gros des deux corpus, et c'est voulu : une fenêtre
   ouverte qui laisse passer une phrase de classe est pire qu'une fenêtre qui
   se referme trop tôt. */
const SUITES = [
    ['place le point a sur le cercle', true],
    ['trace le diametre', true],
    ['marque le milieu de ab', true],
    ['efface tout', true],
    ['annule', true],
    ['zoome', true],
    ['montre tout', true],
    ['colore en bleu', true],
    ['puis place le point a sur le cercle', true],
    ['ensuite trace un carre abcd', true],
    ['maintenant trace un triangle abc', true],
    ['et de rayon 3 cm', true],
    ['et de centre o', true],
    ['apres trace la mediatrice de ab', true],
    /* LA LANGUE DE LA CLASSE, qui ne doit RIEN déclencher. */
    ['sortez vos cahiers', false],
    ['qui a fini', false],
    ['theo arrete de parler', false],
    ['je ne comprends rien madame', false],
    ['vous avez vu le cercle', false],
    ['alors on recopie la figure', false],
    ['maintenant sortez vos cahiers', false],
    ['et toi tu as compris', false],
    ['on va passer a la suite', false],
    ['ca ressemble a un rond', false],
    ['il est beau ce cercle', false],
    ['puis on rangera les affaires', false],
    ['madame il a pris ma regle', false],
    ['c est quoi un diametre', false],
    ['ensuite on fera la page douze', false],
    ['attendez je n ai pas fini', false]
];

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const ctx = await nav.newContext({ viewport: { width: 1400, height: 950 } });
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

    console.log('\n=== la fenêtre attend la fin du film ===');
    const film = await page.evaluate(async () => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        GM_VOIX.demarrer();
        GM_VOIX.entendu('geomaster', true);
        GM_VOIX.entendu('avec les instruments de geometrie trace un triangle abc '
            + 'et ses mediatrices', true);
        const dort = (ms) => new Promise(z => setTimeout(z, ms));
        const vu = { lance: a.isPlaying, debut: GM_VOIX.etat() };
        await dort(4200);
        vu.joue4 = a.isPlaying; vu.etat4 = GM_VOIX.etat();
        /* LE POINT QUI MESURE VRAIMENT LA SURVEILLANCE DU LECTEUR.
           Premier jet de cette sonde : elle regardait à quatre secondes, et
           débrancher la surveillance ne la faisait pas rougir — à quatre
           secondes ce sont les SEPT SECONDES qui tiennent, pas l'attente du
           film. Il faut donc regarder AU-DELÀ de la fenêtre, pendant que le
           film tourne encore : ce triangle et ses médiatrices durent plus de
           trente secondes. */
        await dort(5000);
        vu.joue9 = a.isPlaying; vu.etat9 = GM_VOIX.etat();
        /* une consigne dite PENDANT le film doit être prise */
        const r = GM_VOIX.entendu('place le point m au milieu de ab', true);
        vu.priseEnFilm = !r.ignore;
        try { a.stopAnimation(); GM_VOIX.arreter(); } catch (e) { void e; }
        return vu;
    });
    ck('le lecteur part bien', film.lance === true, 'isPlaying = ' + film.lance);
    /* LE CŒUR DE LA MESURE : avant, l'état était « veille » dès trois secondes. */
    ck('à +4 s le film tourne encore', film.joue4 === true, 'isPlaying = ' + film.joue4);
    ck('à +4 s la machine écoute toujours', film.etat4 === 'rendu',
        'état ' + film.etat4 + (film.etat4 === 'veille' ? ' (la fenêtre s\'est refermée pendant le film)' : ''));
    ck('à +9 s le film tourne toujours', film.joue9 === true, 'isPlaying = ' + film.joue9);
    ck('à +9 s — au-delà des sept secondes — elle écoute encore', film.etat9 === 'rendu',
        'état ' + film.etat9 + (film.etat9 === 'veille'
            ? ' (le compte a couru pendant le film)' : ''));
    ck('une consigne dite pendant le film est prise', film.priseEnFilm === true);

    console.log('\n=== la fenêtre se referme quand même, le film fini ===');
    const fin = await page.evaluate(async () => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        GM_VOIX.demarrer();
        GM_VOIX.entendu('geomaster', true);
        GM_VOIX.entendu('trace un carre abcd', true);
        try { a.stopAnimation(); } catch (e) { void e; }
        const dort = (ms) => new Promise(z => setTimeout(z, ms));
        const vu = { juste: GM_VOIX.etat() };
        await dort(3200);
        vu.apres3 = GM_VOIX.etat();
        await dort(5200);
        vu.apres8 = GM_VOIX.etat();
        try { GM_VOIX.arreter(); } catch (e) { void e; }
        return vu;
    });
    ck('juste après, la machine écoute', fin.juste === 'rendu', 'état ' + fin.juste);
    /* SEPT SECONDES, PAS DEUX SIX : à trois secondes elle doit écouter ENCORE. */
    ck('à +3 s elle écoute encore', fin.apres3 === 'rendu', 'état ' + fin.apres3);
    ck('à +8 s elle s\'est refermée', fin.apres8 === 'veille', 'état ' + fin.apres8);

    console.log('\n=== et elle se referme AUSSI après un film ===');
    /* LE CAS QUI MANQUAIT, et qu'un sabotage resté vert a désigné : si la
       surveillance du lecteur ne RELANCE pas le compte quand le film s'arrête,
       la fenêtre reste ouverte POUR TOUJOURS. C'est le pire des défauts
       possibles ici — un micro grand ouvert dans une salle de classe — et la
       section précédente ne pouvait pas le voir, parce qu'elle mesure la
       fermeture sur une construction qui n'anime rien.
       On arrête le film à la main plutôt que d'attendre ses trente secondes :
       c'est le même chemin, le lecteur s'arrête et la surveillance doit le
       voir. */
    const apresFilm = await page.evaluate(async () => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        GM_VOIX.demarrer();
        GM_VOIX.entendu('geomaster', true);
        GM_VOIX.entendu('avec les instruments de geometrie trace un triangle abc '
            + 'et ses mediatrices', true);
        const dort = (ms) => new Promise(z => setTimeout(z, ms));
        await dort(900);
        const vu = { jouait: a.isPlaying };
        try { a.stopAnimation(); } catch (e) { void e; }
        vu.arrete = !a.isPlaying;
        await dort(2500);
        vu.a2 = GM_VOIX.etat();          /* le compte vient de partir : encore ouvert */
        await dort(6000);
        vu.a8 = GM_VOIX.etat();          /* sept secondes plus tard : refermé */
        try { GM_VOIX.arreter(); } catch (e) { void e; }
        return vu;
    });
    ck('le film tournait avant qu\'on l\'arrête', apresFilm.jouait === true);
    ck('il est bien arrêté', apresFilm.arrete === true);
    ck('2 s après l\'arrêt, elle écoute encore', apresFilm.a2 === 'rendu', 'état ' + apresFilm.a2);
    ck('8 s après l\'arrêt, elle s\'est refermée', apresFilm.a8 === 'veille',
        'état ' + apresFilm.a8 + (apresFilm.a8 === 'rendu'
            ? ' (la fenêtre ne se referme JAMAIS après un film)' : ''));

    console.log('\n=== le garde : ce qui passe, et ce qui ne passe pas ===');
    const verdicts = await page.evaluate((cas) => {
        const a = window.app;
        return cas.map(([phrase]) => {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            GM_VOIX.demarrer();
            GM_VOIX.entendu('geomaster', true);
            GM_VOIX.entendu('trace un cercle de centre o et de rayon 5 cm', true);
            try { a.stopAnimation(); } catch (e) { void e; }
            const avant = a.entities.length;
            let r;
            try { r = GM_VOIX.entendu(phrase, true); } catch (e) { return { boum: e.message }; }
            try { a.stopAnimation(); GM_VOIX.arreter(); } catch (e) { void e; }
            return { pris: !r.ignore, bouge: a.entities.length !== avant };
        });
    }, SUITES);
    let bons = 0;
    SUITES.forEach(([phrase, attendu], i) => {
        const v = verdicts[i];
        if (!v.boum && v.pris === attendu) bons++;
        else {
            ck('« ' + phrase +' »', false,
                v.boum ? 'BOUM ' + v.boum : (v.pris ? 'prise alors qu\'elle ne devrait pas' : 'ignorée alors qu\'elle devrait passer'));
        }
    });
    const ouverts = SUITES.filter(c => c[1]).length;
    ck(`les ${ouverts} suites passent et les ${SUITES.length - ouverts} phrases de classe sont ignorées`,
        bons === SUITES.length, bons + ' sur ' + SUITES.length);
    /* ET AUCUNE PHRASE DE CLASSE N'A TRACÉ QUOI QUE CE SOIT. Être « ignorée »
       ne suffit pas : on vérifie que la feuille n'a pas bougé. */
    const sales = SUITES.filter((c, i) => !c[1] && verdicts[i].bouge).map(c => c[0]);
    ck('aucune phrase de classe n\'a touché à la feuille', sales.length === 0, sales.join(' · '));

    console.log('\n=== le mot de recollage ne part pas au moteur ===');
    /* Mesuré : « puis place le point A sur le cercle » rendait « Quel rayon ? ».
       La même phrase sans « puis » rendait « A sur le cercle de centre O ». */
    const recol = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        GM_VOIX.demarrer();
        GM_VOIX.entendu('geomaster', true);
        GM_VOIX.entendu('trace un cercle de centre o et de rayon 5 cm', true);
        try { a.stopAnimation(); } catch (e) { void e; }
        const r = GM_VOIX.entendu('puis place le point a sur le cercle', true);
        try { a.stopAnimation(); GM_VOIX.arreter(); } catch (e) { void e; }
        return { fait: r.fait, message: r.message || '' };
    });
    ck('« puis place le point A sur le cercle » aboutit', recol.fait === true,
        recol.message.slice(0, 60));

    console.log('\n=== et le mot-clé rouvre toujours tout ===');
    /* LE GARDE NE DOIT PAS MORDRE SUR L'APPEL. Juste après « GéoMaster », ce
       qui suit lui est adressé, quel que soit le mot par lequel ça commence. */
    const appel = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        GM_VOIX.demarrer();
        GM_VOIX.entendu('geomaster', true);
        const r = GM_VOIX.entendu('un carre abcd de cote 5 cm', true);
        try { a.stopAnimation(); GM_VOIX.arreter(); } catch (e) { void e; }
        return { pris: !r.ignore, fait: r.fait };
    });
    ck('après le mot-clé, une phrase sans verbe passe', appel.pris === true,
        'ignore = ' + !appel.pris);

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
