/* « QUAND JE DIS GÉOMASTER STOP, IL ARRÊTE CE QU'IL FAISAIT — ÇA INCLUT UNE
 * CONSTRUCTION EN COURS. »
 *
 * MESURÉ AVANT DE TOUCHER À QUOI QUE CE SOIT, et la réponse était double :
 * « géomaster stop » arrêtait DÉJÀ le film en plein milieu — c'est le
 * mot-clé qui ouvre le passage, et « stop » est une consigne comme une autre
 * derrière lui. Mais le mot SEUL, celui qu'on dit en regardant la construction
 * partir de travers, revenait « ignoré » : la fenêtre d'enchaînement n'accepte
 * que ce qui COMMENCE comme une consigne — un verbe de construction, ou un
 * recollement — et « stop » ne commence rien. Or on ne redit pas le mot-clé
 * quand on veut que ça s'arrête tout de suite.
 *
 * COMMENT ON MESURE ÇA SANS MICRO. Comme probe-voix-relance : on remplace la
 * reconnaissance du navigateur par une fausse, posée AVANT que la page
 * s'exécute, à qui l'on fait livrer des phrases. C'est l'AIGUILLAGE qu'on
 * mesure — ce que le module fait d'une phrase selon l'état où il se trouve —
 * pas l'écoute, qui n'a pas lieu ici.
 *
 * CE QU'ELLE NE MESURE PAS : si Chrome entend « stop » dans une salle de
 * classe. On mesure ce que le code fait du mot une fois rendu.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

const FAUSSE = () => {
    function Faux() { Faux.nes.push(this); }
    Faux.prototype.start = function () { Faux.departs++; Faux.actif = true; };
    Faux.prototype.stop = function () {
        if (Faux.occupe) return;
        Faux.occupe = true;
        const moi = this;
        setTimeout(function () {
            Faux.occupe = false; Faux.actif = false;
            if (moi.onend) moi.onend();
        }, 60);
    };
    Faux.prototype.abort = function () { Faux.prototype.stop.call(this); };
    Faux.departs = 0; Faux.actif = false; Faux.occupe = false; Faux.nes = [];
    Faux.dit = function (texte, finale) {
        const r = Faux.nes[Faux.nes.length - 1];
        if (!r || !r.onresult) return;
        const un = [{ transcript: texte }];
        un.isFinal = !!finale;
        const liste = [un];
        liste.isFinal = !!finale;
        r.onresult({ resultIndex: 0, results: liste });
    };
    window.webkitSpeechRecognition = Faux;
    window.SpeechRecognition = Faux;
    window.Faux = Faux;
};

(async () => {
    const nav = await chromium.launch({
        executablePath: process.env.GM_CHROME,
        args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
    });
    const ctx = await nav.newContext({ viewport: { width: 1400, height: 950 }, permissions: ['microphone'] });
    const page = await ctx.newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(String(e).slice(0, 120)));
    await page.addInitScript(FAUSSE);
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app);
    await page.waitForTimeout(700);
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
        GM_VOIX.demarrer();
    });
    await page.waitForTimeout(300);

    /* une construction lancée à la voix, coupée EN PLEIN MILIEU par un mot */
    const couper = (mot) => page.evaluate(async (mot) => {
        const a = window.app, F = window.Faux;
        const att = (x) => new Promise(z => setTimeout(z, x));
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        if (a.stopAnimation) a.stopAnimation();
        await att(200);
        F.dit('géomaster montre comment on trace un carré', true);
        await att(1300);
        const avant = { joue: !!a.isPlaying, etat: GM_VOIX.etat() };
        F.dit(mot, true);
        await att(500);
        const apres = { joue: !!a.isPlaying, etat: GM_VOIX.etat(),
            pastille: (document.getElementById('voixPastille') || {}).textContent || '' };
        await att(2400);                      /* et l'on vérifie que ça ne reprend pas */
        apres.plusTard = !!a.isPlaying;
        if (a.stopAnimation) a.stopAnimation();
        return { avant, apres };
    }, mot);

    console.log('\n=== le film tourne, et un mot l\'arrête ===');
    const seul = await couper('stop');
    ck('la construction tournait bien', seul.avant.joue === true,
        'état « ' + seul.avant.etat + ' »');
    ck('« stop », dit tout seul, l\'arrête', seul.apres.joue === false,
        seul.apres.joue ? 'elle continue' : 'arrêtée · pastille « ' + seul.apres.pastille.trim() + ' »');
    ck('  et elle ne repart pas toute seule', seul.plusTard !== true);

    const arrete = await couper('arrête');
    ck('« arrête » aussi', arrete.avant.joue === true && arrete.apres.joue === false);

    /* LE CHEMIN QUI MARCHAIT DÉJÀ : avec le mot-clé devant, « stop » est une
       consigne comme une autre et le moteur l'exécute. On le mesure pour que
       la correction d'aujourd'hui ne le casse pas. */
    const avecMot = await couper('géomaster stop');
    ck('« géomaster stop » arrête comme avant', avecMot.avant.joue === true
        && avecMot.apres.joue === false);

    console.log('\n=== mais un mot seul ne fait rien d\'autre que d\'arrêter ===');
    const rien = await page.evaluate(async () => {
        const a = window.app, F = window.Faux;
        const att = (x) => new Promise(z => setTimeout(z, x));
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        if (a.stopAnimation) a.stopAnimation();
        /* ON ATTEND LA VRAIE VEILLE. La fenêtre d'enchaînement dure sept
           secondes après une consigne ; mesurer « il ne réveille pas » pendant
           qu'on est encore en consigne ne mesurerait rien. */
        for (let i = 0; i < 60 && GM_VOIX.etat() !== 'veille'; i++) await att(200);
        const avant = { etat: GM_VOIX.etat(),
            pastille: (document.getElementById('voixPastille') || {}).textContent || '' };
        F.dit('stop', true); await att(400);
        F.dit('stoppe', true); await att(400);
        F.dit('arrêtez', true); await att(400);
        return { avant, etat: GM_VOIX.etat(), objets: a.entities.length,
            pastille: (document.getElementById('voixPastille') || {}).textContent || '' };
    });
    /* RIEN NE TOURNE : le mot ne doit pas allumer la pastille. Un « stop » dit
       à un élève, dans une classe, n'est pas adressé à la machine. */
    ck('quand rien ne tourne, il ne réveille pas la machine',
        rien.avant.etat === 'veille' && rien.etat === 'veille'
        && rien.pastille.trim() === rien.avant.pastille.trim(),
        'état « ' + rien.avant.etat + ' » → « ' + rien.etat + ' » · pastille « '
        + rien.pastille.trim() + ' »');
    ck('  et il ne trace rien', rien.objets === 0, rien.objets + ' objet(s)');

    /* LE MOT DOIT ÊTRE SEUL. « Trace un triangle » contient un verbe, pas un
       arrêt ; et une phrase qui porte le mot au milieu reste une phrase. */
    const dedans = await page.evaluate(async () => {
        const a = window.app, F = window.Faux;
        const att = (x) => new Promise(z => setTimeout(z, x));
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        F.dit('géomaster trace un triangle stop', true);
        await att(1400);
        return { objets: a.entities.filter(e => e instanceof Point).length,
            noms: a.entities.filter(e => e instanceof Point).map(e => e.label || '?').join('') };
    });
    ck('« trace un triangle stop » reste un triangle', dedans.objets === 3,
        dedans.objets + ' points : ' + dedans.noms);

    console.log('\n=== et l\'écoute reprend après l\'arrêt ===');
    const apresArret = await page.evaluate(async () => {
        const a = window.app, F = window.Faux;
        const att = (x) => new Promise(z => setTimeout(z, x));
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        F.dit('géomaster montre comment on trace un carré', true);
        await att(1200);
        F.dit('stop', true);
        await att(600);
        F.dit('géomaster trace un cercle', true);
        await att(1200);
        return { objets: a.entities.length, rond: a.entities.some(e => e instanceof Circle),
            joue: !!a.isPlaying };
    });
    ck('une consigne passe encore juste après', apresArret.rond === true,
        apresArret.objets + ' objets après « trace un cercle »');

    ck('\naucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
