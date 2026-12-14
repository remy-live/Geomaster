/* LES 232 PHRASES, TROUVABLES À LA LOUPE.
 *
 * « Le 8, je suis d'accord. »
 *
 * Le logiciel sait tracer 232 phrases, écrites dans `GM_CATALOGUE` et vérifiées
 * à chaque lot par `node tests/catalogue.js --check`. Il ne savait pas les
 * MONTRER : l'aide en liste quatre-vingt-dix à la main, et la loupe ne cherchait
 * que des commandes.
 *
 * MESURÉ AVANT, sur les 232 :
 *   · QUINZE étaient rendues telles quelles par la loupe ;
 *   · 177 n'étaient rattrapées que par le pont « Ça ressemble à une consigne,
 *     Entrée pour la tracer », qui exige trois mots ET un verbe en tête ;
 *   · TRENTE-SIX ne rendaient RIEN du tout — « Prolonge [AB] », « Partage
 *     l'angle ABC en trois angles égaux », « Colorie le disque de centre A en
 *     rouge », « Comment construit-on un hexagone régulier ? » : aucune ne
 *     commence par un verbe de la liste.
 * Au mot seul, ce qu'un élève tape vraiment : « trapèze » rendait 0 résultat
 * quand le catalogue en a 2, « repère » 0 pour 7, « quadrilatère » 0 pour 1,
 * « angle » 21 pour 62.
 *
 * CE QUI SE MESURE ICI, et pourquoi chaque chose y est.
 *
 * 1. À CHAMP VIDE, AUCUNE PHRASE. C'est la garde anti-noyade : la loupe qui
 *    s'ouvre doit montrer ce qu'on fait tous les jours. Deux cent trente-deux
 *    modèles devant les outils, et l'on ne retrouve plus « Supprimer ».
 *
 * 2. UNE COMMANDE PASSE TOUJOURS DEVANT UNE PHRASE. Qui tape « cercle » cherche
 *    d'abord l'outil cercle. La phrase vient après — et elle vient quand même.
 *    C'est la moitié qui coûte : sans elle, brancher le catalogue AURAIT CASSÉ
 *    la loupe au lieu de l'enrichir.
 *
 * 3. AUCUN DOUBLON. Quinze phrases portent déjà le nom d'un bouton ; les voir
 *    deux fois ferait douter de laquelle est la bonne.
 *
 * 4. UNE PHRASE NE SE TRACE PAS TOUTE SEULE. On la choisit, elle s'ÉCRIT dans
 *    la barre éclair — et la feuille ne bouge pas. C'est le point le plus
 *    important de tout le lot : « Trace un trapèze ABCD » posé d'emblée
 *    mettrait des points qu'on n'a pas choisis, qu'il faudrait effacer avant de
 *    recommencer avec les bonnes lettres. La sonde compte donc les objets AVANT
 *    et APRÈS le clic, et exige qu'ils n'aient pas bougé — puis elle appuie, et
 *    exige que ça trace.
 *
 * 5. ET LES TRENTE-SIX MURS SONT TOMBÉS. On remesure les 232 d'un bloc : zéro
 *    mur, zéro phrase introuvable. Une sonde qui n'essaierait qu'une poignée de
 *    phrases bien choisies ne dirait rien du catalogue.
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
    const nav = await chromium.launch();
    const page = await nav.newPage({ viewport: { width: 1280, height: 800 } });
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(String(e).slice(0, 100)));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && Array.isArray(window.app.entities),
        null, { timeout: 30000 });

    console.log('\n1. à champ vide, aucune phrase');
    const vide = await page.evaluate(() => {
        if (!window.app.ouvrirRecherche) return { manque: 'ouvrirRecherche' };
        window.app.ouvrirRecherche();
        const res = window.app.rechercheResultats || [];
        const r = { n: res.length, phrases: res.filter((c) => c.phrase).length,
            premier: res.length ? res[0].nom : null };
        window.app.fermerRecherche();
        return r;
    });
    ck('la loupe s\'ouvre et propose quelque chose', !vide.manque && vide.n > 0,
        vide.manque || (vide.n + ' résultats'));
    ck('et pas une seule phrase du catalogue', vide.phrases === 0, String(vide.phrases));
    /* ET LA GARDE SE MESURE ISOLÉE, SINON ON NE MESURE QUE LE PLAFOND.
       Mesuré : 245 commandes pour 217 phrases, et la liste s'arrête à 40 —
       à champ vide les phrases, classées en dernier, sont de toute façon
       hors du compte. L'ôter ne changeait donc RIEN à l'écran, et mon
       premier sabotage rendait zéro rouge : il accusait la sonde. On rejoue
       donc le filtre avec TROIS commandes, là où le plafond ne protège plus
       rien — et c'est le jour où l'on relevera le plafond que ça comptera. */
    const isole = await page.evaluate(() => {
        if (!window.app.phrasesDuCatalogue) return { manque: 'phrasesDuCatalogue' };
        window.app.ouvrirRecherche();
        const garde = (window.app.commandesTrouvees || []).slice();
        window.app.commandesTrouvees = garde.filter((c) => !c.phrase).slice(0, 3)
            .concat(window.app.phrasesDuCatalogue());
        window.app.filtrerRecherche('');
        const r = {
            n: (window.app.rechercheResultats || []).length,
            phrases: (window.app.rechercheResultats || []).filter((c) => c.phrase).length
        };
        window.app.commandesTrouvees = garde;
        window.app.fermerRecherche();
        return r;
    });
    ck('avec trois commandes seulement, le champ vide n\'en montre toujours aucune',
        !isole.manque && isole.phrases === 0 && isole.n === 3,
        isole.manque || (isole.n + ' résultats dont ' + isole.phrases + ' phrases'));

    console.log('\n2. le catalogue est branché, et les commandes gardent la tête');
    const bilan = await page.evaluate(() => {
        const cat = window.GM_CATALOGUE || [];
        const plat = (t) => GeometrieAppCore.aplatir(t);
        window.app.ouvrirRecherche();
        const murs = [], absentes = [];
        for (const ligne of cat) {
            const ph = String(ligne[1] || '');
            window.app.filtrerRecherche(ph);
            const res = window.app.rechercheResultats || [];
            if (!res.length) murs.push(ph);
            else if (!res.some((c) => plat(c.nom) === plat(ph))) absentes.push(ph);
        }
        /* LES DOUBLONS, ET CE QU'ILS SONT VRAIMENT. Ma première assertion
           comptait TOUS les noms en double et rougissait sur « gras »,
           « italique », « souligne », « fermer » et « ce que je sais faire » :
           ce sont des boutons qui existent dans DEUX panneaux, dédoublonnés sur
           nom+lieu depuis toujours, et mesurés identiques sur la version d'avant
           — cinq, avant comme après. Elle mesurait un fait ancien et voulu au
           lieu de ce qu'on veut savoir : une PHRASE ne doit pas redire un
           BOUTON. */
        const toutes = window.app.commandesTrouvees || [];
        const boutons = new Set(toutes.filter((c) => !c.phrase).map((c) => plat(c.nom)));
        const doubles = toutes.filter((c) => c.phrase && boutons.has(plat(c.nom)))
            .map((c) => c.nom);
        const doublesEntreBoutons = (() => {
            const n = {};
            toutes.filter((c) => !c.phrase).forEach((c) => {
                const k = plat(c.nom); n[k] = (n[k] || 0) + 1;
            });
            return Object.keys(n).filter((k) => n[k] > 1).length;
        })();
        /* LA TÊTE DE LISTE sur les mots qui désignent AUSSI un outil. */
        const tetes = {};
        /* CES CINQ-LÀ SONT LES SEULS QUI MORDENT. Mesuré sur trente-quatre mots,
           en rejouant les deux classements côte à côte : sans la règle, « place »
           met en tête la phrase « Place un point A » au lieu de la commande
           « Place le milieu I de [AB] », « efface » met « Efface tout » au lieu
           de « Effacer style », « partage » une phrase au lieu de « Créer un
           lien partageable », et « trace » perd quatre commandes du haut de la
           liste. Les mots qu'on croirait évidents — « cercle », « milieu » —
           ne distinguent RIEN : le classement par début de mot leur donnait déjà
           la bonne tête. Une sonde qui ne les aurait essayés qu'eux serait restée
           verte en ôtant la règle. */
        for (const mot of ['cercle', 'milieu', 'place', 'efface', 'partage']) {
            window.app.filtrerRecherche(mot);
            const res = window.app.rechercheResultats || [];
            tetes[mot] = res.length ? { nom: res[0].nom, phrase: !!res[0].phrase } : null;
        }
        /* ET L'AUTRE MOITIÉ : là où AUCUNE commande ne répond, la phrase prend
           la tête — sinon la règle « les commandes d'abord » n'aurait fait que
           cacher le catalogue. */
        const sansCommande = {};
        for (const mot of ['trapèze', 'prolonge', 'colorie']) {
            window.app.filtrerRecherche(mot);
            const res = window.app.rechercheResultats || [];
            sansCommande[mot] = res.length ? !!res[0].phrase : null;
        }
        /* LE MOT SEUL : ceux qui étaient des murs. */
        const mots = {};
        for (const mot of ['trapèze', 'repère', 'quadrilatère', 'tangente']) {
            window.app.filtrerRecherche(mot);
            mots[mot] = (window.app.rechercheResultats || []).length;
        }
        window.app.fermerRecherche();
        return { total: cat.length, murs, absentes, doubles, doublesEntreBoutons, tetes, mots, sansCommande,
            phrases: (window.app.phrasesDuCatalogue ? window.app.phrasesDuCatalogue().length : -1) };
    });
    ck(`les ${bilan.total} phrases du catalogue sont récoltées`,
        bilan.phrases === bilan.total, String(bilan.phrases));
    ck('AUCUN MUR : chaque phrase rend au moins un résultat (36 murs avant)',
        bilan.murs.length === 0, bilan.murs.slice(0, 3).join(' | '));
    ck('et chacune se trouve ELLE-MÊME, pas une voisine (15 avant sur 232)',
        bilan.absentes.length === 0, bilan.absentes.slice(0, 3).join(' | '));
    ck('aucune phrase ne redit un bouton de même nom',
        bilan.doubles.length === 0, bilan.doubles.slice(0, 3).join(' | '));
    /* ET LES CINQ D'AVANT SONT TOUJOURS CINQ : un bouton présent dans deux
       panneaux reste proposé deux fois, avec son lieu pour les distinguer.
       On épingle le chiffre pour qu'un branchement futur ne le gonfle pas
       en douce. */
    ck('et les doublons entre panneaux restent ceux d\'avant (5)',
        bilan.doublesEntreBoutons === 5, String(bilan.doublesEntreBoutons));
    for (const mot of Object.keys(bilan.tetes)) {
        const t = bilan.tetes[mot];
        ck(`« ${mot} » rend d'abord une COMMANDE`, !!t && !t.phrase,
            t ? t.nom : 'rien');
    }
    for (const mot of Object.keys(bilan.sansCommande))
        ck(`et « ${mot} », qu'aucun bouton ne sait faire, rend d'abord une PHRASE`,
            bilan.sansCommande[mot] === true, String(bilan.sansCommande[mot]));

    console.log('\n3. les mots qui ne rendaient rien');
    const AVANT = { 'trapèze': 0, 'repère': 0, 'quadrilatère': 0, 'tangente': 0 };
    for (const mot of Object.keys(AVANT))
        ck(`« ${mot} » : ${AVANT[mot]} avant, ${bilan.mots[mot]} maintenant`,
            bilan.mots[mot] > 0, String(bilan.mots[mot]));

    console.log('\n4. le geste entier : on clique, ça n\'écrit RIEN sur la feuille');
    await page.evaluate(() => {
        window.app.entities = []; window.app.historyPast = [];
        if (window.app.cslOublier) window.app.cslOublier();
        window.app.ouvrirRecherche();
    });
    await page.fill('#rechercheChamp', 'trapèze');
    await page.evaluate(() => window.app.filtrerRecherche(
        document.getElementById('rechercheChamp').value));
    await page.waitForTimeout(120);
    const lignes = await page.$$('.rech-item');
    ck('« trapèze » affiche des lignes cliquables', lignes.length > 0, lignes.length + ' ligne(s)');
    const avant = await page.evaluate(() => (window.app.entities || []).length);
    if (lignes.length) await lignes[0].click();
    await page.waitForTimeout(400);
    const apres = await page.evaluate(() => ({
        eclair: document.getElementById('consigneEclair').classList.contains('ouvert'),
        champ: (document.getElementById('ceChamp') || {}).value || '',
        loupe: document.getElementById('rechercheOverlay').classList.contains('ouvert'),
        objets: (window.app.entities || []).length,
        focus: document.activeElement ? document.activeElement.id : ''
    }));
    ck('la loupe se referme', !apres.loupe);
    ck('la barre éclair s\'ouvre avec la phrase dedans',
        apres.eclair && /trap/i.test(apres.champ), apres.champ.slice(0, 40));
    ck('le curseur est dans le champ, prêt à changer les lettres',
        apres.focus === 'ceChamp', apres.focus || 'nulle part');
    ck('ET LA FEUILLE N\'A PAS BOUGÉ — rien n\'est tracé sans qu\'on le demande',
        apres.objets === avant, avant + ' → ' + apres.objets);
    const trace = await page.evaluate(async () => {
        window.app.lancerConsigneEclair();
        await new Promise((r) => setTimeout(r, 700));
        return { objets: (window.app.entities || []).length,
            sortes: [...new Set((window.app.entities || []).map((e) => e.constructor.name))].join(' ') };
    });
    ck('et quand on appuie, ça trace', trace.objets > 0, trace.objets + ' objets : ' + trace.sortes);

    console.log('\n5. la phrase de celui qui tape passe devant tous les modèles');
    /* C'EST LE CATALOGUE LUI-MÊME QUI A FAILLI COÛTER ÇA. Avant, « trace un
       triangle ABC » ne trouvait aucune commande et la loupe répondait « Ça
       ressemble à une consigne, Entrée pour la tracer ». Le catalogue branché,
       quelque chose correspond toujours : le message ne venait plus et Entrée
       lançait LE MODÈLE surligné — « Trace un triangle ABC et ses médiatrices »
       — au lieu de la phrase écrite. Mesuré par la sonde de la barre éclair, au
       premier lot : enrichir la loupe lui avait pris sa fonction la plus utile.
       ET LA PHRASE EXACTEMENT AU CATALOGUE EST LE CAS PIÈGE : « Trace un triangle
       ABC » y est mot pour mot, et un dédoublonnage trop zélé laissait le modèle
       prendre la tête, étiqueté « Triangles » — même résultat à l'appui, mais
       plus un mot pour dire à l'élève qu'il est devant SA phrase. */
    const mienne = await page.evaluate(() => {
        const out = {};
        window.app.ouvrirRecherche();
        for (const t of ['Trace un triangle ABC de 7 cm de côté', 'Trace un triangle ABC']) {
            window.app.filtrerRecherche(t);
            const res = window.app.rechercheResultats || [];
            out[t] = res.length ? { nom: res[0].nom, ou: res[0].ou, index: window.app.rechercheIndex,
                doublons: res.filter((c) => GeometrieAppCore.aplatir(c.nom)
                    === GeometrieAppCore.aplatir(t)).length } : null;
        }
        window.app.fermerRecherche();
        return out;
    });
    for (const t of Object.keys(mienne)) {
        const r = mienne[t];
        ck(`« ${t.slice(0, 34)}… » est en tête, et c'est SA phrase`,
            !!r && r.nom === t, r ? r.nom : 'rien');
        ck('  étiquetée « Votre consigne », et surlignée pour qu\'Entrée la prenne',
            !!r && r.ou === 'Votre consigne' && r.index === 0, r ? (r.ou + ' / ' + r.index) : 'rien');
        ck('  et le modèle identique ne la redit pas', !!r && r.doublons === 1,
            r ? String(r.doublons) : 'rien');
    }

    ck('aucune erreur de page', erreurs.length === 0, erreurs.slice(0, 2).join(' | ') || 'rien');
    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
