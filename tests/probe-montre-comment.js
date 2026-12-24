/* « MONTRE COMMENT ON TRACE UN CARRÉ » EST UNE DEMANDE D'INSTRUMENTS.
 *
 *   « Ce qui serait cool et classe, c'est que si je dis GéoMaster montre
 *     comment on trace un carré ou un triangle et ses médiatrices, il
 *     l'interprète comme le fait d'utiliser les outils de géométrie. »
 *     « Et donc les formulations similaires. »
 *
 * C'est juste : on ne demande pas à voir un carré, on demande à voir COMMENT on
 * le trace. La figure finie ne répond pas à la question ; la règle et le
 * compas, si. Mesuré avant de rien toucher : les douze premières formulations
 * essayées partaient telles quelles au moteur, qui n'en faisait rien.
 *
 * DEUX CORPUS, ET LE SECOND COMPTE AUTANT. « Montre » tout seul est déjà un mot
 * de commande — « montre en plein écran », « montre toutes les longueurs »,
 * « montre les angles ». Une annonce de démonstration qui se déclencherait sur
 * « montre » emporterait tout cela avec elle. Ce qui déclenche, c'est
 * « comment », « la construction de », ou « apprends-moi à ».
 *
 * CE QU'ELLE NE MESURE PAS : ce que Chrome entend vraiment. La sonde part de la
 * phrase écrite, comme si la reconnaissance avait bien fait son travail.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

/* Les trente façons de demander une démonstration. Elles ne sortent pas d'une
   grammaire : ce sont celles qu'on dit à voix haute devant une classe. */
const DEMANDES = [
    'montre comment on trace un carre',
    'montre moi comment on trace un carre',
    'montre moi comment tracer un triangle et ses mediatrices',
    'montre comment construire un hexagone',
    'explique comment on trace un carre',
    'explique moi comment on construit la mediatrice de ab',
    'comment on trace un carre',
    'comment tracer un triangle equilateral',
    'apprends moi a tracer un carre',
    'montre la construction d un carre',
    'montre moi la construction du triangle abc',
    'fais voir comment on trace un carre',
    'montre comment faire un carre',
    'comment on fait pour tracer un carre',
    'dis moi comment on trace un losange',
    'je veux voir comment on trace un carre',
    'tu peux me montrer comment on trace un carre',
    'pouvez vous me montrer comment on trace un carre',
    'est ce que tu peux me montrer comment tracer un carre',
    'montre moi la methode pour tracer un carre',
    'explique moi la facon de tracer un hexagone',
    'montre moi comment on s y prend pour tracer un triangle rectangle',
    'rappelle moi comment on trace la mediatrice de ab',
    'montre moi stp comment on trace un carre',
    'montre nous comment construire un pentagone',
    'comment faire un carre',
    'apprenez moi a construire un hexagone',
    'fais moi voir la construction d un hexagone',
    'montre moi comment on dessine un carre',
    'explique moi comment faire un losange'
];

/* Et les autres « montre », qui sont d'autres commandes. */
const AUTRES = [
    'montre en plein ecran',
    'montre toutes les longueurs',
    'montre les angles',
    'montre le quadrillage',
    'montre tout',
    'montre moi la figure',
    'trace un carre',
    'montre les codages',
    'montre moi le resultat',
    'montre la figure en grand',
    'montre les noms des points',
    'montre moi les mesures',
    'dis moi la longueur de ab',
    'montre la correction'
];

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const ctx = await nav.newContext({ viewport: { width: 1400, height: 900 } });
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

    console.log('\n=== trente façons de demander une démonstration ===');
    const lus = await page.evaluate(([oui, non]) => {
        const lire = (ph) => {
            const r = GM_CONSIGNE.ecrire(ph, []);
            return { ph, instruments: !!r.instruments, texte: r.texte || '', erreur: r.erreur || '' };
        };
        return { oui: oui.map(lire), non: non.map(lire) };
    }, [DEMANDES, AUTRES]);

    const manques = lus.oui.filter(v => !v.instruments);
    ck('toutes sont lues comme une demande d\'instruments',
        manques.length === 0,
        manques.length ? manques.map(v => '« ' + v.ph + ' »').join(' · ')
            : lus.oui.length + ' sur ' + lus.oui.length);

    /* ET L'ANNONCE EST RETIRÉE. Sans cela le moteur reçoit la question entière
       et n'en fait rien — c'est exactement ce qu'il faisait avant. */
    const restes = lus.oui.filter(v => /montre|explique|comment|apprend|rappelle|fais voir|je veux/
        .test((v.texte || '').toLowerCase()));
    ck('et l\'annonce est retirée de la consigne',
        restes.length === 0,
        restes.length ? restes.map(v => '« ' + v.texte + ' »').slice(0, 3).join(' · ')
            : 'il ne reste que la figure demandée');

    /* Et ce qui reste doit être une consigne que le moteur accepte. */
    const compris = await page.evaluate((phrases) => {
        const a = window.app;
        const rates = [];
        phrases.forEach(ph => {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            /* de quoi répondre aux phrases qui parlent de [AB] ou de ABC */
            a.consigneDictee('trace un triangle abc');
            try { a.stopAnimation(); } catch (e) { void e; }
            const r = a.consigneDictee(ph);
            try { a.stopAnimation(); } catch (e) { void e; }
            if (!r.ok) rates.push(ph + ' → ' + (r.message || '?').slice(0, 40));
        });
        return rates;
    }, DEMANDES);
    ck('et le moteur sait quoi en faire',
        compris.length === 0,
        compris.length ? compris.slice(0, 3).join(' | ') : DEMANDES.length + ' consignes exécutées');

    /* ET LE RESTE EST EXACTEMENT LA CONSIGNE, pas la consigne plus des miettes.
       Mesuré : sans le groupe « on fait pour », « comment on fait pour tracer
       un carré » laissait « fait pour tracer un carré » — le moteur s'en
       arrangeait, le sabotage restait vert, et la barre affichait une phrase
       que personne n'a dite. On nomme donc le reste attendu, mot pour mot. */
    const exacts = await page.evaluate((table) => {
        return table.map(([ph, attendu]) => {
            const r = GM_CONSIGNE.ecrire(ph, []);
            return { ph, attendu, eu: r.texte || r.erreur || '' };
        });
    }, [
        ['montre comment on trace un carre', 'trace un carre'],
        ['comment on fait pour tracer un carre', 'tracer un carre'],
        ['montre moi comment on s y prend pour tracer un triangle rectangle',
            'tracer un triangle rectangle'],
        ['montre moi la construction du triangle abc', 'triangle ABC'],
        ['apprends moi a tracer un carre', 'tracer un carre'],
        ['montre moi la methode pour tracer un carre', 'tracer un carre']
    ]);
    const ecarts = exacts.filter(v => v.eu !== v.attendu);
    ck('et le reste est exactement la consigne, sans miettes',
        ecarts.length === 0,
        ecarts.length ? ecarts.map(v => '« ' + v.eu +' » au lieu de « ' + v.attendu + ' »').join(' · ')
            : exacts.length + ' phrases rendues mot pour mot');

    console.log('\n=== et « montre » reste un mot de commande ordinaire ===');
    const faux = lus.non.filter(v => v.instruments);
    ck('aucune autre commande ne bascule en démonstration',
        faux.length === 0,
        faux.length ? faux.map(v => '« ' + v.ph + ' »').join(' · ')
            : lus.non.length + ' phrases laissées tranquilles');

    console.log('\n=== la construction se montre VRAIMENT ===');
    /* LE DRAPEAU NE PROUVE RIEN : ce qui compte est que le compas tourne. On
       compare donc trois fois la même figure — sans rien, avec l'annonce
       explicite des instruments, et avec la question. Les deux dernières
       doivent donner la MÊME chose. */
    const joue = await page.evaluate(async (phrases) => {
        const a = window.app;
        const out = [];
        for (const ph of phrases) {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.consigneDictee(ph);
            await new Promise(x => setTimeout(x, 1500));
            out.push({
                ph, joue: !!a.isPlaying, n: a.entities.length,
                arcs: a.entities.filter(e => /Arc/.test(e.constructor.name)).length
            });
            try { a.stopAnimation(); } catch (e) { void e; }
            await new Promise(x => setTimeout(x, 200));
        }
        return out;
    }, ['trace un carre', 'avec les instruments de geometrie trace un carre',
        'montre comment on trace un carre',
        'trace un triangle et ses mediatrices',
        'avec les instruments trace un triangle et ses mediatrices',
        'montre moi comment tracer un triangle et ses mediatrices']);

    const [nuC, outilC, montreC, nuT, outilT, montreT] = joue;
    ck('un carré « montré » est bâti comme un carré « aux instruments »',
        montreC.n === outilC.n && montreC.arcs === outilC.arcs && montreC.joue,
        montreC.n + ' objets / ' + montreC.arcs + ' arcs, contre '
        + outilC.n + ' / ' + outilC.arcs + ' aux instruments'
        + (montreC.joue ? '' : ' — ET L\'ANIMATION NE PART PAS'));
    ck('  et c\'est bien plus qu\'un carré posé tout fait',
        montreC.n > nuC.n && montreC.arcs > 0,
        'sans rien : ' + nuC.n + ' objets, ' + nuC.arcs + ' arcs');
    ck('un triangle et ses médiatrices « montrés » le sont au compas',
        montreT.n === outilT.n && montreT.arcs === outilT.arcs && montreT.joue,
        montreT.n + ' objets / ' + montreT.arcs + ' arcs, contre '
        + outilT.n + ' / ' + outilT.arcs + ' aux instruments'
        + (montreT.joue ? '' : ' — ET L\'ANIMATION NE PART PAS'));
    ck('  et bien plus que les médiatrices posées au calcul',
        montreT.arcs > nuT.arcs, 'sans rien : ' + nuT.arcs + ' arcs');

    console.log('\n=== les deux annonces peuvent se suivre ===');
    /* « Montre-moi comment on trace un carré avec la règle et le compas » dit
       deux fois la même chose, et c'est une phrase qu'on dit. Elle ne doit pas
       laisser « avec la règle et le compas » devant la consigne. */
    const deux = await page.evaluate(() => {
        const r = GM_CONSIGNE.ecrire(
            'montre moi comment on trace un carre avec la regle et le compas', []);
        return { instruments: !!r.instruments, texte: r.texte || r.erreur || '' };
    });
    ck('« montre comment on trace un carré avec la règle et le compas »',
        deux.instruments && !/regle|compas|montre|comment/i.test(deux.texte),
        'reste : « ' + deux.texte + ' »');

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
