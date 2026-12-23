/* « LE MICRO SE COUPE ASSEZ VITE APRÈS LA FIN DE MA PHRASE. »
 *
 * Mesuré, et c'était vrai : il suffisait que start() refuse UNE FOIS pour que
 * le micro soit mort, définitivement, sans que rien ne le relance — et la
 * pastille continuait d'afficher « dites GéoMaster ». On parlait dans le vide
 * devant un témoin qui disait le contraire.
 *
 * Ce refus n'a rien d'exceptionnel : c'est exactement ce que rend Chrome quand
 * on redémarre la reconnaissance avant qu'elle ait fini de s'arrêter — donc
 * juste après une phrase, au moment précis où l'on vient de parler. Le `catch`
 * l'avalait en silence.
 *
 * COMMENT ON MESURE ÇA SANS MICRO. On remplace la reconnaissance du navigateur
 * par une fausse, posée AVANT que la page s'exécute, qui compte ses départs et
 * qu'on peut faire refuser à volonté. C'est l'AUTOMATE qu'on mesure — la
 * discipline de relance — pas l'écoute, qui n'a pas lieu ici.
 *
 * CE QU'ELLE NE MESURE PAS : le rythme réel auquel Chrome rend la main, qui
 * dépend de la version, de la machine et du réseau. On mesure ce que le code
 * fait de ce rythme, quel qu'il soit.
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
    Faux.prototype.start = function () {
        Faux.departs++;
        /* CHROME REFUSE AUSSI start() SUR UNE SESSION DÉJÀ DÉMARRÉE, et la
           fausse reconnaissance ne le faisait pas. Sans ce refus-là, deux
           chaînes d'essais concurrentes réussissent toutes les deux et la
           course ne se voit pas : deux sabotages du jeton restaient verts, et
           ils accusaient cette ligne manquante, pas le code. */
        if (Faux.refuse > 0 || Faux.occupe || Faux.actif) {
            if (Faux.refuse > 0) Faux.refuse--;
            const e = new Error('deja demarre');
            e.name = 'InvalidStateError';
            throw e;
        }
        Faux.actif = true;
    };
    /* UN ARRÊT NE SE FAIT PAS SUR-LE-CHAMP, et c'est tout l'enjeu : Chrome
       refuse start() tant que la session précédente n'est pas libérée, puis
       envoie son onend EN RETARD. La fausse reconnaissance doit le faire aussi,
       sans quoi elle ne reproduit pas la seule course qui compte. */
    Faux.prototype.stop = function () {
        if (Faux.occupe) return;
        Faux.occupe = true;
        const moi = this;
        setTimeout(function () {
            Faux.occupe = false;
            Faux.actif = false;
            if (moi.onend) moi.onend();
        }, 300);
    };
    Faux.prototype.abort = function () { Faux.prototype.stop.call(this); };
    Faux.departs = 0; Faux.refuse = 0; Faux.actif = false; Faux.occupe = false; Faux.nes = [];
    /* LE NAVIGATEUR REND LA MAIN : la session est finie AVANT onend. */
    Faux.fini = function () {
        Faux.actif = false;
        const r = Faux.nes[Faux.nes.length - 1];
        if (r && r.onend) r.onend();
    };
    /* et il livre des mots */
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
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
    });

    console.log('\n=== le micro repart quand le navigateur rend la main ===');
    const base = await page.evaluate(async () => {
        const dort = (ms) => new Promise(z => setTimeout(z, ms));
        const F = window.Faux;
        GM_VOIX.demarrer();
        await dort(120);
        const vu = { allume: F.actif, d1: F.departs };
        F.fini();
        await dort(200);
        vu.apresFin = F.actif;
        return vu;
    });
    ck('le micro s\'allume', base.allume === true, 'départs = ' + base.d1);
    ck('il repart après une fin ordinaire', base.apresFin === true);

    console.log('\n=== et quand start() refuse, comme Chrome le fait juste après une phrase ===');
    const refus = await page.evaluate(async () => {
        const dort = (ms) => new Promise(z => setTimeout(z, ms));
        const F = window.Faux;
        const vu = {};
        /* UN SEUL REFUS : c'est le cas courant, et il tuait le micro. */
        F.refuse = 1; F.fini();
        await dort(900);
        vu.un = F.actif;
        F.refuse = 3; F.fini();
        await dort(2600);
        vu.trois = F.actif;
        return vu;
    });
    ck('un refus : il repart', refus.un === true,
        refus.un ? '' : 'le micro est mort et rien ne le relance');
    ck('trois refus de suite : il repart encore', refus.trois === true);

    console.log('\n=== et s\'il n\'y arrive vraiment pas, il le DIT ===');
    /* UN MICRO MORT QUI SE CROIT VIVANT EST PIRE QU'UN MICRO ÉTEINT. */
    const perdu = await page.evaluate(async () => {
        const dort = (ms) => new Promise(z => setTimeout(z, ms));
        const F = window.Faux;
        F.refuse = 99; F.fini();
        /* HUIT ESSAIS, ESPACÉS DE 250 ms EN 250 ms : sept secondes avant
           l'abandon. La patience a été allongée le jour où éteindre et
           rallumer aussitôt s'est mis à échouer — une reconnaissance qu'on
           vient d'arrêter met près d'une seconde à se libérer. */
        await dort(8600);
        return {
            actif: F.actif,
            etat: GM_VOIX.etat(),
            dit: document.getElementById('voixPastille').textContent.trim()
        };
    });
    ck('il s\'éteint pour de bon', perdu.actif === false && perdu.etat === 'eteint',
        'état ' + perdu.etat);
    ck('et la pastille ne ment pas', /repartir|rallumez|ne tient pas/.test(perdu.dit),
        '« ' + perdu.dit + ' »');

    console.log('\n=== éteindre et rallumer aussitôt ===');
    /* LA PREMIÈRE RÉGRESSION QU'A TROUVÉE LA SUITE, et elle n'était pas dans
       cette sonde. Éteindre puis rallumer dans la même seconde tuait le micro.
       Une course : l'extinction demande l'arrêt, le rallumage lance une chaîne
       d'essais, puis le onend TARDIF de la session éteinte voit un état qui
       n'est plus « eteint » et lance une SECONDE chaîne. Les deux s'appellent
       start() à tour de rôle, se le refusent l'une à l'autre, et la première à
       bout de patience éteint tout.
       On la mesure parce qu'on bascule vraiment le micro comme ça : on l'éteint
       d'un doigt et on le rallume du suivant. */
    const bascule = await page.evaluate(async () => {
        const dort = (ms) => new Promise(z => setTimeout(z, ms));
        const F = window.Faux;
        F.refuse = 0;
        GM_VOIX.arreter();
        await dort(500);
        GM_VOIX.demarrer();
        await dort(400);
        const vu = {};
        /* éteint et rallumé dans la foulée */
        GM_VOIX.arreter();
        GM_VOIX.demarrer();
        await dort(3600);
        vu.aussitot = { actif: F.actif, etat: GM_VOIX.etat() };
        /* et cinq fois de suite, comme un doigt nerveux */
        for (let i = 0; i < 5; i++) { GM_VOIX.arreter(); GM_VOIX.demarrer(); await dort(40); }
        await dort(3600);
        vu.cinq = { actif: F.actif, etat: GM_VOIX.etat() };
        vu.dit = document.getElementById('voixPastille').textContent.trim();
        return vu;
    });
    ck('éteint puis rallumé aussitôt : le micro vit',
        bascule.aussitot.actif === true && bascule.aussitot.etat === 'veille',
        'état ' + bascule.aussitot.etat + ', micro ' + (bascule.aussitot.actif ? 'vivant' : 'MORT'));
    ck('cinq bascules de suite : il vit encore',
        bascule.cinq.actif === true && bascule.cinq.etat === 'veille',
        'état ' + bascule.cinq.etat + ' · « ' + bascule.dit + ' »');

    console.log('\n=== une reconnaissance qui livre des mots n\'est pas abandonnée ===');
    /* Le compteur d'abandon ne comptait que les fins rapprochées, et ne se
       remettait à zéro qu'au rallumage : une session qui va bien mais que le
       navigateur recoupe vite pouvait l'épuiser. */
    const vivace = await page.evaluate(async () => {
        const dort = (ms) => new Promise(z => setTimeout(z, ms));
        const F = window.Faux;
        /* ON REPART D'UNE FAUSSE RECONNAISSANCE NEUVE. La section précédente la
           laisse avec quatre-vingt-dix refus en réserve : sans ce zéro, cette
           mesure-ci héritait d'un micro condamné d'avance et rougissait en
           accusant le code. Une sonde qui dépend de l'état laissé par sa
           voisine ne mesure pas ce qu'elle croit. */
        F.refuse = 0;
        GM_VOIX.arreter();
        await dort(500);          /* on laisse l'arrêt se faire : ce n'est pas ici qu'on mesure la course */
        GM_VOIX.demarrer();
        await dort(400);
        /* douze coupures rapprochées, mais des mots entre chacune */
        for (let i = 0; i < 12; i++) {
            F.dit('bonjour', true);
            F.fini();
            await dort(60);
        }
        await dort(400);
        return { actif: F.actif, etat: GM_VOIX.etat() };
    });
    ck('douze coupures rapprochées, des mots entre chacune : il tient',
        vivace.actif === true && vivace.etat !== 'eteint', 'état ' + vivace.etat);

    console.log('\n=== mais une reconnaissance muette qui boucle est abandonnée ===');
    /* L'AUTRE BORD : sans ce garde, une reconnaissance qui refuse de tenir
       ferait tourner la page en rond indéfiniment. */
    const boucle = await page.evaluate(async () => {
        const dort = (ms) => new Promise(z => setTimeout(z, ms));
        const F = window.Faux;
        F.refuse = 0;
        GM_VOIX.arreter();
        await dort(500);
        GM_VOIX.demarrer();
        await dort(400);
        for (let i = 0; i < 12; i++) { F.fini(); await dort(40); }
        await dort(400);
        return { etat: GM_VOIX.etat(), dit: document.getElementById('voixPastille').textContent.trim() };
    });
    ck('douze coupures rapprochées et muettes : il abandonne',
        boucle.etat === 'eteint', 'état ' + boucle.etat);
    ck('et il le dit aussi', /ne tient pas|repartir|rallumez/.test(boucle.dit), '« ' + boucle.dit + ' »');

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
