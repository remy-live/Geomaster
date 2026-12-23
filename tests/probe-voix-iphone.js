/* « J'AI AUTORISÉ DANS LES RÉGLAGES DE L'IPHONE, POUR CHROME, LE MICRO
 * POURTANT. » — et la page répondait « le micro a été refusé — autorisez-le
 * dans le navigateur ».
 *
 * Le message était faux, et il faisait accuser le téléphone. Apple RÉSERVE la
 * reconnaissance vocale à Safari : sur iPhone, tous les navigateurs tournent
 * sur le même moteur, tous exposent l'objet de reconnaissance — si bien que la
 * détection d'usage répond OUI et que le bouton s'allume — puis le démarrage
 * échoue. Le micro leur est accordé ; la PAROLE ne l'est pas. Aucun
 * interrupteur des réglages n'y change rien.
 *
 * CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE PEUT PAS MESURER.
 *
 * Elle mesure la RECONNAISSANCE DU NAVIGATEUR et le MESSAGE qui en découle, sur
 * sept signatures. Elle ne mesure PAS le refus d'Apple lui-même : il n'y a pas
 * d'iPhone ici, et aucun navigateur de cette machine ne le reproduit. C'est une
 * limite, elle est écrite, et elle ne se contourne pas en faisant semblant.
 *
 * ET UN TROISIÈME POINT QU'ELLE NE COUVRE PAS, DIT ICI PLUTÔT QUE TU. Le
 * message tardif — celui que rend la reconnaissance quand elle échoue
 * vraiment — a lui aussi été réécrit, et il n'est pas mesuré : il faudrait
 * provoquer l'erreur, et l'objet de reconnaissance n'est pas accessible du
 * dehors. Il ne sert d'ailleurs plus que de filet, puisque le démarrage refuse
 * désormais AVANT : il attraperait un navigateur d'iPhone dont le sigle ne
 * serait pas encore dans la liste.
 *
 * Deux pièges de reconnaissance, tous deux mesurés :
 *   — l'iPad récent se déclare « Macintosh » ; on le distingue d'un vrai Mac
 *     par l'écran tactile, qu'un Mac n'a pas ;
 *   — Safari se reconnaît PAR ÉLIMINATION, parce que tous les navigateurs
 *     d'iPhone se disent « Safari » dans leur signature et n'y ajoutent qu'un
 *     sigle à eux (CriOS, FxiOS, EdgiOS…). Chercher « Safari » dans la
 *     signature les prendrait tous pour Safari.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

/* Signatures relevées telles quelles, sigle compris. */
const UAS = [
    ['Chrome sur iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 '
        + '(KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1', true],
    ['Firefox sur iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 '
        + '(KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15', true],
    ['Edge sur iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 '
        + '(KHTML, like Gecko) Version/18.0 EdgiOS/131.0 Mobile/15E148 Safari/604.1', true],
    ['Chrome sur iPad qui se dit Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 '
        + '(KHTML, like Gecko) CriOS/131.0 Safari/604.1', true],
    ['Safari sur iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 '
        + '(KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1', false],
    ['Chrome sur Android', 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 '
        + '(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', false],
    ['Chrome sur ordinateur', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
        + '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', false],
    ['Safari sur Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 '
        + '(KHTML, like Gecko) Version/18.2 Safari/605.1.15', false]
];

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const erreurs = [];

    /* L'iPad qui se dit Mac n'est reconnu que par l'écran tactile : le contexte
       doit donc en annoncer un, sans quoi on mesurerait autre chose. */
    const ouvrir = async (ua, tactile) => {
        const ctx = await nav.newContext({
            userAgent: ua, viewport: { width: 430, height: 860 },
            hasTouch: !!tactile, isMobile: !!tactile
        });
        const page = await ctx.newPage();
        page.on('pageerror', e => erreurs.push(e.message));
        await page.goto(PAGE);
        await page.waitForFunction(() => window.app && typeof GM_VOIX !== 'undefined');
        await page.evaluate(() => {
            try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
            const m = document.getElementById('customModal');
            if (m) m.style.display = 'none';
            window.app.checkAutoSave = () => {};
        });
        return { ctx, page };
    };

    console.log('\n=== reconnaître un iPhone qui n\'est pas dans Safari ===');
    for (const [nom, ua, attendu] of UAS) {
        const { ctx, page } = await ouvrir(ua, true);
        const vu = await page.evaluate(() => ({
            hors: GM_VOIX.iosHorsSafari(),
            /* la détection d'usage répond OUI partout : c'est tout le problème,
               et c'est pour cela qu'elle ne suffit pas. */
            dispo: GM_VOIX.dispo()
        }));
        ck(nom, vu.hors === attendu && vu.dispo === true,
            'hors-Safari = ' + vu.hors + ' (attendu ' + attendu + '), dispo = ' + vu.dispo);
        await ctx.close();
    }

    console.log('\n=== et le dire AVANT d\'allumer, pas après l\'échec ===');
    {
        const { ctx, page } = await ouvrir(UAS[0][1], true);
        const rendu0 = await page.evaluate(() => GM_VOIX.demarrer());
        await page.waitForTimeout(350);
        const r = await page.evaluate((rendu) => {
            const z = document.getElementById('voixPastille');
            const t = document.getElementById('toast-notification');
            return {
                rendu, etat: GM_VOIX.etat(),
                pastille: z ? (z.textContent || '').trim() : '',
                toast: t ? (t.textContent || '').trim() : ''
            };
        }, rendu0);
        ck('le micro ne s\'allume même pas', r.rendu === false && r.etat === 'eteint',
            'demarrer() rend ' + r.rendu + ', état ' + r.etat);
        ck('la pastille nomme Safari', /seul Safari sait écouter/.test(r.pastille),
            '« ' + r.pastille.slice(0, 60) + ' »');
        ck('et elle ne parle plus de réglage à changer',
            !/autorisez-le dans le navigateur/.test(r.pastille));
        ck('le bandeau explique que c\'est Apple, pas le téléphone',
            /Apple réserve/.test(r.toast) && /Safari/.test(r.toast),
            r.toast.slice(0, 70));
        await ctx.close();
    }

    console.log('\n=== Safari, lui, n\'est pas gêné ===');
    {
        const { ctx, page } = await ouvrir(UAS[4][1], true);
        const rendu0 = await page.evaluate(() => GM_VOIX.demarrer());
        await page.waitForTimeout(350);
        const r = await page.evaluate((rendu) => {
            const z = document.getElementById('voixPastille');
            const vu = { rendu, etat: GM_VOIX.etat(), pastille: z ? (z.textContent || '').trim() : '' };
            try { GM_VOIX.arreter(); } catch (e) { void e; }
            return vu;
        }, rendu0);
        ck('le micro s\'allume', r.rendu === true && r.etat === 'veille',
            'demarrer() rend ' + r.rendu + ', état ' + r.etat);
        ck('et c\'est le mot-clé qu\'on lui demande', /GéoMaster/.test(r.pastille),
            '« ' + r.pastille.slice(0, 50) + ' »');
        await ctx.close();
    }

    console.log('\n=== un ordinateur ne voit rien de tout cela ===');
    {
        const { ctx, page } = await ouvrir(UAS[6][1], false);
        const r = await page.evaluate(() => {
            const rendu = GM_VOIX.demarrer();
            const vu = { rendu, etat: GM_VOIX.etat() };
            try { GM_VOIX.arreter(); } catch (e) { void e; }
            return vu;
        });
        ck('le micro s\'allume comme avant', r.rendu === true && r.etat === 'veille',
            'demarrer() rend ' + r.rendu + ', état ' + r.etat);
        await ctx.close();
    }

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
