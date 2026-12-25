/* « MONTRE COMMENT ON TRACE UN CARRÉ » EST UNE DEMANDE D'INSTRUMENTS.
 *
 *   « Ce qui serait cool et classe, c'est que si je dis GéoMaster montre
 *     comment on trace un carré ou un triangle et ses médiatrices, il
 *     l'interprète comme le fait d'utiliser les outils de géométrie. »
 *     « Et donc les formulations similaires. » « As-tu fait TOUTES les
 *     formulations ? »
 *
 * CE QUI A FAILLI ÊTRE UNE DEUXIÈME IMPLÉMENTATION. Le logiciel savait déjà
 * répondre à une demande de méthode : cslDemandeDeMethode existait, et le
 * catalogue l'annonçait. J'ai commencé par écrire une seconde reconnaissance
 * dans la couche de dictée, et elle marchait — trente formulations sur trente.
 * Puis la mesure a dit la vérité : VINGT DES TRENTE passaient déjà sans elle.
 * J'avais ajouté un mécanisme entier pour dix phrases, et deux listes de
 * tournures à tenir d'accord, dans un dépôt qui sait ce que cela coûte. Le
 * second mécanisme a été retiré ; ce qui reste est l'élargissement du premier.
 *
 * ET « TOUTES » EST UNE MESURE, PAS UNE IMPRESSION. Cent vingt-cinq façons de
 * demander une démonstration, dites à voix haute, écrites sans accents ni
 * tirets comme la dictée les rend. Au premier passage : cent. Ce qui manquait
 * ne manquait pas par exotisme — LA DICTÉE N'APPORTE NI TIRETS NI APOSTROPHES.
 * « Est-ce que » arrive en « est ce que », « d'un carré » en « d un carré »,
 * « s'y prend » en « s y prend », « j'aimerais » en « j aimerais ». S'y
 * ajoutaient le vouvoiement, la politesse (« montre-moi STP comment »), le
 * « fais voir » qu'on dit devant une classe, « apprends-moi à », le « comment »
 * rejeté à la fin (« on fait comment pour tracer un carré », « un carré ça se
 * trace comment »), et la demande mise en suffixe (« trace un carré ÉTAPE PAR
 * ÉTAPE »).
 *
 * DEUX PHRASES DU CORPUS N'Y SONT PAS, ET C'EST VOULU. « Refais la construction
 * du carré » rejoue l'animation — c'est une autre commande, et sa réponse est
 * juste. « Montre-moi la construction étape par étape » ne nomme aucune figure :
 * le refus est la bonne réponse.
 *
 * CE QU'ELLE MESURE, ET COMMENT. La reconnaissance est mesurée sur les cent
 * vingt-cinq, parce que c'est instantané. L'OUVRAGE — le compas qui tourne — est
 * mesuré sur un échantillon et sur deux figures entières, parce qu'une séance
 * complète coûte dix minutes et que la suite en dure déjà quatorze. Le critère
 * n'est pas « il y a des arcs » : DEUX PARALLÈLES SE TRACENT À L'ÉQUERRE, sans
 * compas, et ce critère-là les déclarait ratées à tort. C'est la comparaison qui
 * tranche : la même consigne, sans la question, ne pose que la figure finie.
 *
 * CE QU'ELLE NE MESURE PAS : ce que Chrome entend vraiment. Elle part de la
 * phrase écrite, comme si la reconnaissance avait bien fait son travail.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

const DEMANDES = [
/* montre / montre-moi / montre-nous */
'montre comment on trace un carre','montre moi comment on trace un carre',
'montre nous comment on trace un carre','montrez moi comment on trace un carre',
'montre moi comment tracer un carre','montre moi comment construire un carre',
'montre moi comment on construit un carre','montre moi comment on fait un carre',
'montre moi comment on dessine un carre','montre comment faire un carre',
'montre moi stp comment on trace un carre','montre moi svp comment on trace un carre',
'montre moi un peu comment on trace un carre','montre moi donc comment on trace un carre',
/* explique */
'explique comment on trace un carre','explique moi comment on trace un carre',
'explique nous comment on trace un carre','expliquez moi comment on trace un carre',
'explique moi comment faire un carre','explique moi comment tracer un carre',
'explique moi la facon de tracer un carre','explique moi la methode pour tracer un carre',
'explique moi la construction du carre','explique moi la demarche pour tracer un carre',
/* dis / rappelle / indique / decris / donne */
'dis moi comment on trace un carre','dites moi comment on trace un carre',
'rappelle moi comment on trace un carre','rappelle moi comment tracer un carre',
'rappelez moi la methode pour tracer un carre','indique moi la methode pour tracer un carre',
'decris moi la construction du carre','decris la construction du carre',
'donne moi la methode pour tracer un carre','donne moi les etapes de la construction du carre',
'donne moi le programme de construction du carre',
/* apprendre */
'apprends moi a tracer un carre','apprenez moi a tracer un carre',
'apprends nous a tracer un carre','apprends moi a construire un carre',
'apprends moi a faire un carre','tu peux m apprendre a tracer un carre',
/* faire voir */
'fais voir comment on trace un carre','fais moi voir comment on trace un carre',
'fais nous voir comment on trace un carre','faites moi voir comment on trace un carre',
'fais moi voir la construction du carre','fais voir la methode pour tracer un carre',
/* vouloir voir */
'je veux voir comment on trace un carre','je voudrais voir comment on trace un carre',
'j aimerais voir comment on trace un carre','je souhaite voir comment on trace un carre',
'on aimerait voir comment on trace un carre','on voudrait voir comment on trace un carre',
'je veux savoir comment on trace un carre','j aimerais savoir comment on trace un carre',
'je veux bien voir comment on trace un carre',
/* pouvoir */
'tu peux me montrer comment on trace un carre','tu peux m expliquer comment on trace un carre',
'vous pouvez me montrer comment on trace un carre','pouvez vous me montrer comment on trace un carre',
'peux tu me montrer comment on trace un carre','pourrais tu me montrer comment on trace un carre',
'pourriez vous me montrer comment on trace un carre',
'est ce que tu peux me montrer comment on trace un carre',
'est ce que vous pouvez me montrer comment on trace un carre',
'tu pourrais me montrer la construction du carre',
/* comment, sans verbe de demande */
'comment on trace un carre','comment tracer un carre','comment construire un carre',
'comment on construit un carre','comment construit on un carre','comment trace t on un carre',
'comment fait on un carre','comment fait on pour tracer un carre',
'comment on fait pour tracer un carre','comment faire pour tracer un carre',
'comment faire un carre','comment on dessine un carre','comment dessiner un carre',
'comment on procede pour tracer un carre','comment on s y prend pour tracer un carre',
'comment je fais pour tracer un carre','comment est ce qu on trace un carre',
'comment peut on tracer un carre','comment doit on tracer un carre',
'comment on place le milieu de ab','comment reporter une longueur au compas',
/* la methode, la facon, les etapes */
'la methode pour tracer un carre','la facon de tracer un carre',
'la maniere de tracer un carre','la demarche pour tracer un carre',
'les etapes de la construction du carre','le programme de construction du carre',
'la construction du carre','quelles sont les etapes de la construction du carre',
'quelle est la methode pour tracer un carre','c est quoi la methode pour tracer un carre',
'c est quoi la facon de tracer un carre',
/* tournures où « comment » est à la fin, ou le sujet placé autrement */
'on fait comment pour tracer un carre','on trace comment un carre',
'ca se trace comment un carre','comment ca se trace un carre',
'un carre ca se trace comment','par ou on commence pour tracer un carre',
'je sais pas comment on trace un carre','je ne sais pas comment tracer un carre',
/* le pas a pas, l etape par etape */
'montre moi le pas a pas du carre','montre moi la construction pas a pas du carre',
'trace un carre etape par etape','trace un carre en montrant la construction',

'fais la construction du carre etape par etape',
/* sur d autres figures que le carre, pour ne pas mesurer un seul batisseur */
'montre moi comment on trace un triangle et ses mediatrices',
'montre moi comment on trace la mediatrice de ab',
'explique moi comment on construit la mediatrice de ab',
'rappelle moi comment on trace la bissectrice',
'montre comment construire un hexagone','montre nous comment construire un pentagone',
'comment tracer un triangle equilateral','apprenez moi a construire un hexagone',
'fais moi voir la construction d un hexagone','dis moi comment on trace un losange',
'montre moi comment on s y prend pour tracer un triangle rectangle',
'montre moi comment on trace deux droites paralleles',
'montre moi comment on trace deux droites perpendiculaires',
'comment on place le milieu d un segment'
];

/* Et les autres « montre », qui sont d'autres commandes. Ce corpus-là compte
   autant : une annonce qui se déclencherait sur le verbe les emporterait
   toutes. */
const AUTRES = [
    'montre en plein ecran', 'montre toutes les longueurs', 'montre les angles',
    'montre le quadrillage', 'montre tout', 'montre moi la figure', 'trace un carre',
    'montre les codages', 'montre moi le resultat', 'montre la figure en grand',
    'montre les noms des points', 'montre moi les mesures', 'dis moi la longueur de ab',
    'montre la correction', 'explique pourquoi abc est isocele',
    'montre moi ce que tu sais faire', 'efface tout', 'annule',
    'mets le papier quadrille', "affiche l horloge", 'code les longueurs egales',
    'je veux voir la figure', 'montre moi tout', 'on fait quoi maintenant'
];

/* L'échantillon sur lequel on regarde VRAIMENT la construction se dérouler :
   une par famille de tournure, et pas seulement des carrés. */
const OUVRAGE = [
    'montre comment on trace un carre',
    'apprends moi a tracer un carre',
    'fais moi voir la construction d un hexagone',
    'on fait comment pour tracer un carre',
    'un carre ca se trace comment',
    'trace un carre etape par etape',
    'je ne sais pas comment tracer un carre',
    'le programme de construction du carre',
    'pouvez vous me montrer comment on trace un losange',
    'explique moi comment on construit la mediatrice de ab',
    'montre moi comment on trace deux droites paralleles',
    'comment on place le milieu d un segment'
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

    console.log('\n=== cent vingt-cinq façons de demander une démonstration ===');
    const lues = await page.evaluate((phrases) => {
        const a = window.app;
        return phrases.map(ph => ({ ph, meth: a.cslDemandeDeMethode(a.cslNettoyer(ph)) }));
    }, DEMANDES);
    const sourdes = lues.filter(v => v.meth === null);
    ck('toutes sont lues comme une demande de méthode',
        sourdes.length === 0,
        sourdes.length ? sourdes.map(v => '« ' + v.ph + ' »').slice(0, 4).join(' · ')
            : lues.length + ' formulations');

    console.log('\n=== et la consigne qu\'on en tire est propre ===');
    /* LE RESTE DOIT ÊTRE LA CONSIGNE, PAS LA CONSIGNE PLUS DES MIETTES. Mesuré :
       « comment on fait pour tracer un carré » donnait « Trace FAIT POUR tracer
       un carré », et « comment on s'y prend pour » donnait « Trace S Y PREND
       POUR tracer… ». Le dépouillement connaissait « fait-on pour » et « faire
       pour », avec le tiret et l'infinitif de l'écrit ; il ne connaissait pas la
       tournure parlée. La figure sortait juste — c'est la barre qui affichait
       une phrase que personne n'avait dite. */
    const exacts = await page.evaluate((table) => {
        const a = window.app;
        return table.map(([ph, attendu]) => ({
            ph, attendu, eu: a.cslDemandeDeMethode(a.cslNettoyer(ph))
        }));
    }, [
        ['comment on fait pour tracer un carre', 'Trace un carre'],
        ['comment faire pour tracer un carre', 'Trace un carre'],
        ['comment on procede pour tracer un hexagone', 'Trace un hexagone'],
        ['montre moi comment on s y prend pour tracer un triangle rectangle',
            'Trace un triangle rectangle'],
        ['montre la construction d un carre', 'Trace un carre'],
        ['apprends moi a tracer un carre', 'Trace un carre'],
        ['fais moi voir la construction d un hexagone', 'Trace un hexagone'],
        ['est ce que tu peux me montrer comment tracer un carre', 'Trace un carre'],
        ['on fait comment pour tracer un carre', 'Trace un carre'],
        ['un carre ca se trace comment', 'Trace un carre'],
        ['par ou on commence pour tracer un carre', 'Trace un carre'],
        ['trace un carre etape par etape', 'trace un carre'],
        ['le programme de construction du carre', 'Trace carre'],
        ['montre moi le pas a pas du carre', 'Trace carre']
    ]);
    const ecarts = exacts.filter(v => v.eu !== v.attendu);
    ck('la question est dépouillée mot pour mot',
        ecarts.length === 0,
        ecarts.length ? ecarts.map(v => '« ' + v.eu + ' » au lieu de « ' + v.attendu + ' »').slice(0, 3).join(' · ')
            : exacts.length + ' consignes rendues exactement');

    console.log('\n=== et « montre » reste un mot de commande ordinaire ===');
    const autres = await page.evaluate(async (phrases) => {
        const a = window.app;
        const out = [];
        for (const ph of phrases) {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.consigneDictee('trace un triangle abc');
            try { a.stopAnimation(); } catch (e) { void e; }
            const av = a.entities.length;
            a.consigneDictee(ph);
            await new Promise(x => setTimeout(x, 350));
            out.push({ ph, n: a.entities.length - av,
                methode: a.cslDemandeDeMethode(a.cslNettoyer(ph)) });
            try { a.stopAnimation(); } catch (e) { void e; }
        }
        return out;
    }, AUTRES);
    const fauxDepart = autres.filter(v => v.methode !== null);
    ck('aucune ne part en démonstration',
        fauxDepart.length === 0,
        fauxDepart.length ? fauxDepart.map(v => '« ' + v.ph + ' » → ' + v.methode).join(' · ')
            : autres.length + ' phrases laissées tranquilles');

    console.log('\n=== la construction se déroule VRAIMENT ===');
    /* LE TÉMOIN EST LA MÊME CONSIGNE SANS LA QUESTION. Un critère « il y a des
       arcs » se trompe sur les figures qui se tracent à l'équerre ; la
       comparaison, elle, ne se trompe pas : avec la question, il naît plus
       d'objets, parce que les traces de construction en font partie. */
    const ouvrage = await page.evaluate(async (phrases) => {
        const a = window.app;
        const out = [];
        const net = () => { a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier(); };
        for (const ph of phrases) {
            net(); a.consigneDictee('trace un segment ab');
            try { a.stopAnimation(); } catch (e) { void e; }
            const b1 = a.entities.length;
            const r = a.consigneDictee(ph);
            await new Promise(x => setTimeout(x, 900));
            const avec = a.entities.length - b1;
            const ok = !!(r && r.ok);
            try { a.stopAnimation(); } catch (e) { void e; }

            const meth = a.cslDemandeDeMethode(a.cslNettoyer(ph));
            let sans = -1;
            if (meth) {
                net(); a.consigneDictee('trace un segment ab');
                try { a.stopAnimation(); } catch (e) { void e; }
                const b2 = a.entities.length;
                a._cslDetailleForce = false;
                a.executerConsigne(meth);
                await new Promise(x => setTimeout(x, 700));
                sans = a.entities.length - b2;
                a._cslDetailleForce = null;
                try { a.stopAnimation(); } catch (e) { void e; }
            }
            out.push({ ph, ok, avec, sans });
        }
        return out;
    }, OUVRAGE);
    const plates = ouvrage.filter(v => !v.ok || v.sans < 0 || v.avec <= v.sans);
    ck('la question fait naître plus que la consigne seule',
        plates.length === 0,
        plates.length ? plates.map(v => '« ' + v.ph.slice(0, 34) + '… » ' + v.avec + ' contre ' + v.sans).slice(0, 3).join(' · ')
            : ouvrage.map(v => v.avec + '/' + v.sans).join(' '));

    console.log('\n=== la dictée ne doit pas avaler l\'annonce ===');
    /* « Explique-moi comment on construit la médiatrice de AB » ressort de la
       dictée en « Trace la médiatrice de [AB] » : la consigne est juste, mais la
       DEMANDE de méthode a disparu en route. Et « comment on place le milieu d'un
       segment » était refusée par la dictée elle-même — « le milieu de quel
       segment ? » — à qui demandait justement comment on s'y prend. */
    const avalees = await page.evaluate(async (phrases) => {
        const a = window.app;
        const out = [];
        for (const ph of phrases) {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.consigneDictee('trace un segment ab');
            try { a.stopAnimation(); } catch (e) { void e; }
            const ecrit = GM_CONSIGNE.ecrire(ph, a.consigneLettres());
            const av = a.entities.length;
            const r = a.consigneDictee(ph);
            await new Promise(x => setTimeout(x, 900));
            out.push({ ph, reecrit: ecrit.texte || ecrit.erreur || '(rien)',
                ok: !!(r && r.ok), n: a.entities.length - av,
                arcs: a.entities.filter(e => /Arc/.test(e.constructor.name)).length });
            try { a.stopAnimation(); } catch (e) { void e; }
        }
        return out;
    }, ['explique moi comment on construit la mediatrice de ab',
        'rappelle moi comment on trace la mediatrice de ab',
        'comment on place le milieu d un segment']);
    avalees.forEach(v => {
        ck('« ' + v.ph.slice(0, 38) + '… » construit quand même',
            v.ok && v.arcs > 0,
            'la dictée en fait « ' + v.reecrit + ' » — ' + v.arcs + ' arcs');
    });

    console.log('\n=== la même figure, trois fois ===');
    const joue = await page.evaluate(async (phrases) => {
        const a = window.app;
        const out = [];
        for (const ph of phrases) {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.consigneDictee(ph);
            await new Promise(x => setTimeout(x, 1500));
            out.push({ ph, joue: !!a.isPlaying, n: a.entities.length,
                arcs: a.entities.filter(e => /Arc/.test(e.constructor.name)).length });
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

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
