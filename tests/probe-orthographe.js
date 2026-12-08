/* LE MOT MAL TAPÉ, ET LA SECONDE LECTURE.
 *
 * CE QUI A DÉCLENCHÉ CETTE SONDE N'EST PAS UNE IDÉE, C'EST UN RELEVÉ. Sur
 * 448 ouvertures réelles : 104 consignes comprises, 17 refusées — et les
 * dix-sept sont connues, une par une. SEPT d'entre elles sont la même phrase,
 * recopiée d'une feuille d'exercice :
 *
 *     « Tracer le traingle ABC tel que : AB = 7 cm ; BC = 8 cm et AC = 6 cm »
 *
 * Mesuré en ne changeant qu'une chose à la fois — c'est la seule façon de savoir
 * lequel des écarts casse la lecture : l'infinitif « Tracer », les deux-points
 * après « tel que », les points-virgules entre les longueurs et le « 7cm » collé
 * passaient DÉJÀ. Le seul obstacle était « traingle ». Avec « paralléle » (une
 * fois), HUIT des dix-sept refus réels tiennent à un mot mal tapé.
 *
 * TROIS CHOSES SONT VÉRIFIÉES ICI, ET LA DEUXIÈME EST LA PLUS IMPORTANTE.
 *
 * 1. LES MOTS MAL TAPÉS PASSENT, ET LE LOGICIEL DIT CE QU'IL A LU. Corriger en
 *    silence serait lui faire dire qu'il a compris une phrase qu'il n'a pas lue.
 *    « traingle » échange deux lettres voisines : au sens de Levenshtein c'est
 *    une distance DEUX, et une correction qui ne compterait que les lettres
 *    changées, ajoutées ou retirées ne l'attraperait pas — or c'est la faute de
 *    frappe la plus banale qui soit. La sonde tient les quatre sortes de faute.
 *
 * 2. UNE PHRASE QUI MARCHE N'EST JAMAIS RÉÉCRITE. La correction n'a lieu
 *    QU'APRÈS un refus : c'est ce qui rend la chose sûre, et cela ne dépend
 *    d'aucune liste. La sonde passe les 218 phrases du catalogue à la seconde
 *    lecture et exige ZÉRO réécriture — non pas parce qu'on l'espère, mais parce
 *    que le vocabulaire en est TIRÉ. Elle vérifie aussi que ce qui doit être
 *    refusé le reste : la correction ne doit pas servir à comprendre n'importe
 *    quoi.
 *
 * 3. LE VOCABULAIRE EST ENGENDRÉ, PAS ÉCRIT À LA MAIN. Il sort des 218 phrases
 *    de window.GM_CATALOGUE, c'est-à-dire de ce que le logiciel sait faire. Une
 *    liste recopiée à côté se périmerait au premier ajout, et personne ne s'en
 *    apercevrait. La sonde vérifie que le vocabulaire vient bien de là — qu'il
 *    contient des mots du catalogue et rien qui n'y soit.
 *
 * LES DEUX LIMITES ÉCRITES ICI TIENNENT TOUJOURS — MAIS L'UNE N'EST PLUS MUETTE.
 *
 * Elle disait : « Une phrase qui réussit n'est pas relue, même si elle réussit de
 * travers : “Place le mileu I de [AB]” pose un POINT I et l'annonce ainsi, sans
 * mentir, mais sans faire le milieu. La sonde fixe ce comportement pour qu'on
 * sache ce qu'on change le jour où on le changera. » Une campagne a mesuré
 * l'ampleur : une faute de frappe dans le mot-clé faisait répondre « oui » EN
 * TRAÇANT AUTRE CHOSE 61 fois sur 205 phrases du catalogue — voir
 * probe-fautes-orthographe.js, qui tient la mesure.
 *
 * ON A ESSAYÉ DE RÉÉCRIRE LA PHRASE AVANT DE LA LIRE, ET ON A RENONCÉ. Les 61
 * tombaient bien à zéro, mais la suite rougissait quatre fois : « Trace les
 * triangles GHI et JHK » ne traçait plus qu'UN triangle, « de diagonale AC =
 * 6 cm » se lisait comme la commande des diagonales, « Montre moi comment » ne
 * sortait plus les instruments, « Hachure le triangle ABC » ne hachurait plus.
 * Quatre mots que le LOGICIEL connaît et que le CATALOGUE n'emploie pas — car le
 * vocabulaire fait 189 mots, et c'est une liste du catalogue, pas un
 * dictionnaire. Deviner sur une telle base PUIS AGIR sur la devinette casse des
 * phrases qui marchaient.
 *
 * DONC LA LECTURE N'A PAS CHANGÉ, ET « mileu » POSE TOUJOURS UN POINT. Ce qui a
 * changé est que le logiciel le DIT : « je n'ai pas reconnu “mileu” —
 * vouliez-vous dire “milieu” ? ». La figure peut rester fausse ; elle n'est plus
 * silencieuse. C'est cette sonde-ci qui tient le comportement, et celle des
 * fautes qui tient l'annonce.
 *
 * L'AUTRE LIMITE DISAIT : « Sur 68 mots courants hors catalogue, quatre sont
 * réécrits, dont un à tort : “partie” → “partir”. Conséquence BORNÉE : la
 * correction n'a lieu qu'après un refus… aucun mot inventé n'apparaît. » Le
 * confinement est intact. Il est maintenant doublé par window.GM_MOTS_ORDINAIRES,
 * dressée en mesurant : sur cent mots du français ordinaire, quatre étaient
 * réécrits — « partie » → « partir », « crayon » → « rayon », « monter » →
 * « montrer », « petit » → « petits » —, et zéro après la liste. Et un ACCORD
 * n'est plus jamais pris pour une faute de frappe : quand l'un des deux mots est
 * le commencement de l'autre, ce qui les sépare est une terminaison.
 *
 * ENFIN LE SEUIL DU VOCABULAIRE EST PASSÉ DE SIX LETTRES À CINQ, sciemment. À
 * six, ni « unité » ni « carré » n'y étaient, donc ni l'un ni l'autre ne pouvait
 * être ANNONCÉ : « Trace un carre de 4 cm » répondait « Carre DEFG » sans un
 * mot. Ce qui protège n'est plus la longueur du mot, c'est la liste des mots
 * qu'on ne réécrit pas, et elle se mesure.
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
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
        window.app.showModal = () => {};
    });

    const jouer = (phrase, prep) => page.evaluate(([phrase, prep]) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        (prep || []).forEach(p => { try { a.executerConsigneAvec(p, false); } catch (e) { void e; } });
        const n0 = a.entities.length;
        let r;
        try { r = a.executerConsigneAvec(phrase, false); }
        catch (e) { return { boum: e.message }; }
        return { ok: !!(r && r.ok), msg: (r && r.message) || '',
                 astuce: (r && r.astuce) || '', neufs: a.entities.length - n0 };
    }, [phrase, prep || null]);

    /* ============================================================
       1. LES PHRASES RÉELLEMENT REFUSÉES, TELLES QU'ELLES ONT ÉTÉ TAPÉES
       ============================================================ */
    console.log('\n=== les phrases réelles, au caractère près ===');
    const REELLES = [
        ['×4 sur la feuille d\'exercice',
         'Tracer le traingle ABC tel que : AB = 7 cm ; BC = 8 cm et AC = 6 cm', /triangle/i],
        ['×1 la même, « 7cm » collé',
         'Tracer le traingle ABC tel que AB = 7cm ; BC = 8cm et AC = 6cm', /triangle/i],
        ['×1 l\'accent à l\'envers', 'trace une paralléle à (d) passant par A', /parallèle/i],
    ];
    for (const [quoi, phrase, attendu] of REELLES) {
        const prep = /paral/.test(phrase) ? ['Trace une droite (d)', 'Place un point A'] : [];
        const r = await jouer(phrase, prep);
        ck(`${quoi} : comprise`, !r.boum && r.ok, r.boum ? 'BOUM ' + r.boum : r.msg);
        ck('  et le logiciel DIT ce qu\'il a lu',
           attendu.test(r.astuce || '') && /orthographe/i.test(r.astuce || ''),
           r.astuce || 'AUCUNE ASTUCE');
    }

    /* ============================================================
       2. LES QUATRE SORTES DE FAUTE DE FRAPPE
       On les joue POUR DE BON : ce qui compte est la figure obtenue et ce que
       le logiciel dit avoir lu, pas la valeur que rend une fonction. Une sonde
       qui interroge une méthode ajoutée par le correctif PLANTE sur la version
       d'avant au lieu de rougir, et « n'est pas une fonction » ne dit rien du
       défaut. C'est arrivé deux fois dans ce projet : plus jamais.
       ============================================================ */
    console.log('\n=== les quatre sortes de faute ===');
    const FAUTES = [
        ['deux lettres échangées', 'Trace un traingle ABC', 'traingle', 'triangle'],
        ['une lettre oubliée', 'Trace un hexagne ABCDEF de 3 cm de côté', 'hexagne', 'hexagone'],
        ['une lettre en trop', 'Trace un triiangle ABC', 'triiangle', 'triangle'],
        ['une lettre pour une autre', 'Trace un triamgle ABC', 'triamgle', 'triangle'],
    ];
    for (const [quoi, phrase, mauvais, bon] of FAUTES) {
        const prep = /\(AB\)|\[AB\]/.test(phrase) ? ['Place les points A, B et C'] : [];
        const r = await jouer(phrase, prep);
        ck(`${quoi} — « ${mauvais} » → « ${bon} »`,
           !r.boum && r.ok && r.astuce.includes(`« ${mauvais} » → « ${bon} »`),
           r.boum ? 'BOUM ' + r.boum : (r.ok ? (r.astuce || 'COMPRISE SANS RIEN DIRE') : r.msg.slice(0, 60)));
    }

    /* L'ACCENT, LUI, N'ÉTAIT PRESQUE JAMAIS UN OBSTACLE — et il fallait le
       mesurer avant de croire le contraire. Quinze phrases écrites sans accents
       passaient DÉJÀ : trapeze, regulier, equilateral, isocele,
       parallelogramme, mediatrice, arete, tetraedre, carree… La seule qui
       achoppait est « une paralléle à (d) », vérifiée plus haut. Cette section
       n'est donc pas un témoin de défaut : c'est le garde-fou qui empêche la
       seconde lecture de casser une tolérance qui existait avant elle. */
    console.log('\n=== les accents oubliés passaient déjà, et passent toujours ===');
    const SANS_ACCENT = [
        [[], 'Trace un trapeze ABCD'],
        [[], 'Trace un polygone regulier à 7 côtés'],
        [[], 'Trace un triangle equilateral ABC de 4 cm de côté'],
        [[], 'Trace un parallelogramme ABCD'],
        [[], 'Trace un tetraedre'],
        [['Place les points A, B'], 'Trace la mediatrice de [AB]'],
        [['Place les points A, B, C'], 'Trace la paralléle à (AB) passant par C'],
    ];
    const ratés = [];
    for (const [prep, p] of SANS_ACCENT) {
        const r = await jouer(p, prep);
        if (!r.ok) ratés.push(p);
    }
    ck(`les ${SANS_ACCENT.length} phrases sans accents sont comprises`, ratés.length === 0,
       ratés.length ? ratés.join(' | ') : SANS_ACCENT.length + ' / ' + SANS_ACCENT.length);

    /* ============================================================
       3. CE QUI MARCHE N'EST JAMAIS RÉÉCRIT — LE POINT QUI PROTÈGE
       Mesuré sur la conséquence observable : aucune des 218 phrases ne doit
       repartir avec une note d'orthographe. Cette section passe donc AUSSI sur
       la version d'avant, et c'est voulu : ce n'est pas un témoin de défaut,
       c'est le garde-fou qui empêche le correctif de déborder.
       ============================================================ */
    console.log('\n=== les 218 phrases du catalogue passent intactes ===');
    const cat = await page.evaluate(() => {
        const a = window.app;
        const dur = [];
        const liste = window.GM_CATALOGUE || [];
        a.bancIsoler(() => {
            liste.forEach(l => {
                a.entities = []; a.historyPast = [];
                if (a.cslOublier) a.cslOublier();
                let r;
                try { r = a.executerConsigneAvec(l[1], false); } catch (e) { void e; return; }
                if (r && /orthographe/i.test(r.astuce || '')) dur.push(l[1] + ' → ' + r.astuce);
            });
        });
        return { n: liste.length, dur };
    });
    ck('le catalogue est bien là', cat.n > 200, cat.n + ' phrases');
    ck('  aucune ne repart corrigée', cat.dur.length === 0,
       cat.dur.length ? cat.dur.slice(0, 3).join(' | ') : cat.n + ' / ' + cat.n + ' intactes');

    console.log('\n=== et ce qui doit être refusé le reste ===');
    for (const p of ['coucou', 'bonjour', 'azertyuiop',
                     'trace un dodécaèdre étoilé de Poinsot', 'blabla blabla blabla']) {
        const r = await jouer(p);
        ck(`« ${p} » est refusée`, !r.boum && !r.ok, r.boum ? 'BOUM' : r.msg.slice(0, 60));
    }

    /* LE GARDE-FOU QUI PROTÈGE VRAIMENT : quand la phrase corrigée échoue à son
       tour, c'est le refus D'ORIGINE qui est rendu. Sans cela, le logiciel
       parlerait d'un mot que personne n'a écrit. */
    console.log('\n=== une correction qui ne mène à rien ne se montre pas ===');
    const perdu = await jouer('Trace la partie hachurée');
    ck('la phrase reste refusée', !perdu.ok, perdu.msg.slice(0, 70));
    ck('  et aucun mot inventé n\'apparaît dans la réponse',
       !/orthographe/i.test(perdu.astuce || '') && !/partir/i.test(perdu.msg + perdu.astuce),
       perdu.astuce || 'aucune astuce');

    /* ============================================================
       4. LE VOCABULAIRE VIENT DU CATALOGUE
       ============================================================ */
    console.log('\n=== le vocabulaire est engendré, pas écrit à la main ===');
    /* ICI SEULEMENT on regarde dedans — c'est la SOURCE du vocabulaire qu'on
       vérifie, et elle n'a pas de conséquence observable autre qu'elle-même.
       L'absence de la méthode est donc un ÉCHEC énoncé, pas une exception. */
    const voc = await page.evaluate(() => {
        const a = window.app;
        if (typeof a.cslVocabulaire !== 'function') return { absent: true };
        const v = a.cslVocabulaire();
        const texte = (window.GM_CATALOGUE || []).map(l => l[1]).join(' ').toLowerCase();
        return { n: v.length,
                 dehors: v.filter(x => texte.indexOf(x.mot) < 0).map(x => x.mot),
                 court: v.filter(x => x.mot.length < 5).map(x => x.mot),
                 cinq: v.filter(x => x.mot.length === 5).map(x => x.mot),
                 a: ['triangle', 'parallèle', 'médiatrice', 'hexagone']
                        .filter(m => !v.some(x => x.mot === m)) };
    });
    if (voc.absent) {
        ck('le vocabulaire est tiré du catalogue', false, 'cslVocabulaire n\'existe pas');
        voc.n = 0; voc.dehors = []; voc.court = []; voc.cinq = []; voc.a = ['(pas de vocabulaire)'];
    }
    ck('il y a du vocabulaire', voc.n > 100, voc.n + ' mots');
    ck('  chacun vient du catalogue', voc.dehors.length === 0, voc.dehors.slice(0, 5).join(' '));
    /* LE SEUIL, TOUJOURS TENU — mais à cinq et non à six, pour que « carré » et
       « unité » y soient. En dessous de cinq, un mot est trop court pour qu'une
       lettre de différence veuille encore dire quelque chose. */
    ck('  aucun mot de moins de cinq lettres dans le vocabulaire',
       voc.court.length === 0, voc.court.join(' '));
    ck('  et « carré » et « unité » y sont, eux qui manquaient à six',
       voc.cinq.indexOf('carré') >= 0 && voc.cinq.indexOf('unité') >= 0,
       voc.cinq.slice(0, 12).join(' '));
    ck('  et les mots qui comptent y sont', voc.a.length === 0,
       voc.a.length ? 'MANQUE ' + voc.a.join(' ') : 'triangle · parallèle · médiatrice · hexagone');

    /* ============================================================
       5. LA LIMITE TIENT, MAIS ELLE N'EST PLUS MUETTE
       « Place le mileu I de [AB] » pose toujours un POINT I : la lecture n'a pas
       changé, et c'est voulu — réécrire la phrase avant de la lire cassait quatre
       phrases justes. Ce qui a changé est que le logiciel DIT le mot qu'il n'a pas
       reconnu, et propose celui qu'il connaît. La sonde tient les deux moitiés :
       le comportement ET l'annonce.
       ============================================================ */
    console.log('\n=== la limite tient, mais elle parle ===');
    const mileu = await jouer('Place le mileu I de [AB]', ['Trace le segment [AB]']);
    ck('« mileu » pose toujours un POINT, pas le milieu',
       mileu.ok && /point/i.test(mileu.msg) && !/milieu/i.test(mileu.msg), mileu.msg);
    ck('  MAIS le logiciel le dit, et propose « milieu »',
       /mileu/.test(mileu.astuce) && /milieu/.test(mileu.astuce), mileu.astuce || '(rien)');

    /* ============================================================
       6. UNE SEULE DÉCLARATION DE cslSansAccent
       Elle l'a été DEUX fois, lignes 39568 et 42914, avec deux comportements :
       l'une retirait les accents, l'autre mettait aussi en bas de casse et
       dépliait « œ » et « æ ». JavaScript garde la dernière sans un mot, donc
       le premier corps était mort — et trois appels avaient été écrits pour
       lui. Rien n'en souffrait : mesuré avant et après la suppression, les deux
       chemins qui s'en servent rendent exactement la même chose. C'est
       justement pourquoi cela pouvait dormir là des mois.

       CE QUI SE MESURE ICI EST DONC LE FICHIER LUI-MÊME, et c'est légitime :
       l'invariant « une seule déclaration » n'a aucune autre conséquence
       observable que lui-même. Les deux sections suivantes, elles, tiennent les
       conséquences — la casse rendue et la ligature qui arrive au compas — pour
       qu'une suppression trop large rougisse ici plutôt qu'en classe.
       ============================================================ */
    console.log('\n=== cslSansAccent est déclarée une seule fois ===');
    const fs = require('fs');
    const source = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
    const combien = (source.match(/cslSansAccent\s*\(s\)\s*\{/g) || []).length;
    ck('une déclaration, et une seule', combien === 1, combien + ' déclaration(s)');

    /* LA MISE EN BAS DE CASSE N'EST PAS DÉCORATIVE, et c'est ce qui se mesure
       ici. Le vocabulaire est tiré du catalogue en bas de casse ; un mot mal
       tapé qui porte une MAJUSCULE — début de phrase recopiée d'un énoncé — ne
       se retrouve donc que si l'aplatissement abaisse aussi la casse. C'est
       exactement ce que l'ancien corps mort ne faisait pas : le jour où une
       suppression garderait le mauvais des deux, cette ligne rougirait. */
    const maj = await jouer('Traingle ABC');
    ck('un mot mal tapé avec une majuscule est quand même retrouvé',
       !maj.boum && maj.ok && /triangle/i.test(maj.astuce || ''),
       maj.boum ? 'BOUM ' + maj.boum : (maj.astuce || maj.msg || 'rien').slice(0, 70));

    /* La ligature doit traverser jusqu'au dessin : « cœur » et « coeur » sont
       la même phrase pour le logiciel, et doivent donner la même figure. */
    const lig = await page.evaluate(() => {
        const a = window.app;
        const essai = (p) => {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            let r;
            try { r = a.executerConsigneAvec(p, false); } catch (e) { return { boum: e.message }; }
            const t = {};
            a.entities.forEach(e => { const n = e.constructor.name; t[n] = (t[n] || 0) + 1; });
            return { ok: !!(r && r.ok), msg: (r && r.message) || '', objets: t };
        };
        return { lie: essai('Trace un cœur de 4 cm'), nu: essai('Trace un coeur de 4 cm') };
    });
    ck('« cœur » trace quelque chose', !lig.lie.boum && lig.lie.ok
       && Object.keys(lig.lie.objets).length > 0,
       lig.lie.boum ? 'BOUM ' + lig.lie.boum : lig.lie.msg + ' ' + JSON.stringify(lig.lie.objets));
    ck('  et « coeur » donne exactement la même figure',
       !lig.nu.boum && JSON.stringify(lig.nu.objets) === JSON.stringify(lig.lie.objets)
       && lig.nu.msg === lig.lie.msg,
       lig.nu.boum ? 'BOUM ' + lig.nu.boum : JSON.stringify(lig.nu.objets));

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
