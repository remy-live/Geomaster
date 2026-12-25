/* « IL A DU MAL AVEC LE MOT-CLEF GÉOMASTER, ÇA MANQUE DE RÉACTIVITÉ. »
 * « Non, ce n'est pas la consigne — la consigne est plutôt bien comprise,
 *   c'est vraiment le mot-clef. »
 *
 * Relevé AVANT de toucher à quoi que ce soit, sur vingt-sept rendus plausibles
 * d'un moteur français à qui l'on dit « GéoMaster » : DIX-HUIT passaient. Les
 * neuf autres sont exactement ceux qu'on n'énumère jamais, parce qu'on ne les
 * imagine pas :
 *
 *     gio master · giomaster · j o master · geo m aster
 *     leo master · theo master · neo master · zeo master · geo monstre
 *
 * ON NE PEUT PAS ALLONGER LA LISTE INDÉFINIMENT, et surtout pas en élargissant
 * la première lettre : « léo mets ton cahier » réveillerait alors la machine au
 * milieu d'une classe. On compare donc LA FORME ENTIÈRE du mot, par distance
 * d'édition bornée à deux sur « geomaster ». « leomaster » est à un ;
 * « leomets » est à six.
 *
 * LES DEUX CORPUS COMPTENT AUTANT L'UN QUE L'AUTRE. Un mot-clé qui se déclenche
 * trop est pire que celui qui se déclenche mal : il écoute une classe entière
 * et exécute des bouts de conversation. La sonde mesure donc les deux — ce qui
 * doit réveiller, et ce qui ne doit SURTOUT PAS réveiller — et le second corpus
 * est le plus gros.
 *
 * CE QU'ELLE NE MESURE PAS : ce que le moteur de Chrome rend VRAIMENT quand on
 * lui parle. Il n'y a pas de micro ici. Les rendus ci-dessous sont plausibles,
 * pas relevés ; les vrais arrivent par le compteur d'usages, rayon « voix »,
 * sous « mot-clé manqué ».
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

/* Ce qui doit réveiller : « GéoMaster » tel qu'un moteur français peut le rendre. */
const DOIT = [
    'geomaster', 'geo master', 'geo-master', 'geomastere', 'geo mastere', 'geo masteur',
    'jomaster', 'jo master', 'geo maitre', 'geomaitre', 'gio master', 'giomaster',
    'jeomaster', 'geo masters', 'geo mast', 'geaumaster', 'geau master', 'j o master',
    'geo m aster', 'geomaster s', 'leo master', 'theo master', 'neo master', 'zeo master',
    'geo mister', 'geot master', 'geomastair', 'geo masta', 'geomasteur', 'jeaumaster'
];

/* Ce qui ne doit SURTOUT PAS réveiller : la classe, et la géométrie. */
const NON = [
    'geometrie', 'la geometrie', 'on fait de la geometrie', 'la geometrie c est beau',
    'geometrique', 'geometriquement', 'regarde le tableau', 'silence s il vous plait',
    'mesure ce segment', 'ouvre ton cahier', 'prenez vos cahiers', 'trace un segment',
    'leo mets ton cahier', 'leo range tes affaires', 'theo tais toi', 'theo monte au tableau',
    'neo mets le', 'le maitre a dit', 'un metre', 'les mesures', 'la mesure de l angle',
    'le mastic', 'tes masters', 'la maison', 'assieds toi', 'je vous ecoute',
    'qui a la gomme', 'gomme ton trait', 'c est la meme chose', 'on mesure le cote',
    'le demi cercle', 'geo', 'le geo', 'la geo', 'le maitre', 'ma soeur', 'au master',
    'mes mesures', 'des masters', 'ce monstre'
];

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const page = await nav.newPage({ viewport: { width: 1200, height: 800 } });
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && typeof GM_VOIX !== 'undefined');
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
    });

    const juge = await page.evaluate(({ doit, non }) => {
        const pr = (t) => GM_CONSIGNE.nettoyer(t);
        return {
            manques: doit.filter(t => !GM_VOIX.reveille(pr(t))),
            faux: non.filter(t => GM_VOIX.reveille(pr(t)))
        };
    }, { doit: DOIT, non: NON });

    console.log('\n=== « GéoMaster », tel qu\'un moteur peut le rendre ===');
    ck(`les ${DOIT.length} rendus réveillent`, juge.manques.length === 0,
        juge.manques.length ? 'manqués : ' + juge.manques.join(' · ')
            : DOIT.length + '/' + DOIT.length);

    console.log('\n=== et la classe ne le réveille pas ===');
    ck(`aucun des ${NON.length} ne réveille`, juge.faux.length === 0,
        juge.faux.length ? 'FAUX RÉVEILS : ' + juge.faux.join(' · ')
            : '0/' + NON.length);

    console.log('\n=== le mot mangé rend la consigne, pas le reste ===');
    /* Réveiller ne suffit pas : il faut que CE QUI SUIT parte au moteur, et
       lui seul. Un mot-clé mal découpé laisserait « master » dans la phrase. */
    const suite = await page.evaluate(() => {
        const essais = ['leo master trace un cercle de centre o et de rayon 5 cm',
            'gio master place le point a', 'geo m aster trace le segment ab',
            'geomaster trace un carre abcd'];
        return essais.map(t => {
            const pr = GM_CONSIGNE.nettoyer(t);
            const n = GM_VOIX.mange(pr);
            return { t, n, reste: n > 0 ? pr.split(/\s+/).slice(n).join(' ') : '(pas de réveil)' };
        });
    });
    suite.forEach(s => ck('« ' + s.t.slice(0, 34) + '… »',
        s.n > 0 && !/master|geo\b|leo|gio|aster/.test(s.reste),
        s.n + ' mot(s) mangé(s) → « ' + s.reste + ' »'));

    console.log('\n=== le réveil reste immédiat : on n\'attend pas le résultat final ===');
    const vif = await page.evaluate(async () => {
        GM_VOIX.demarrer();
        await new Promise(r => setTimeout(r, 150));
        const avant = GM_VOIX.etat();
        /* « false » : une hypothèse intermédiaire, celles que Chrome rend EN
           PARLANT. Si le réveil attendait le résultat final, l'état ne
           bougerait pas ici — et c'est une seconde de perdue à chaque appel. */
        GM_VOIX.entendu('leo master', false);
        const apres = GM_VOIX.etat();
        try { GM_VOIX.arreter(); } catch (e) { void e; }
        return { avant, apres };
    });
    ck('une hypothèse intermédiaire suffit à réveiller',
        vif.avant === 'veille' && vif.apres === 'consigne',
        vif.avant + ' → ' + vif.apres);

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
