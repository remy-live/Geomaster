/* UNE FAUTE DE FRAPPE NE DOIT JAMAIS PASSER EN SILENCE.
 *
 * « Il faut juste corriger l'élève et marquer l'accent en soulignant son mot
 *   erroné, ne pas être bloquant. »
 *
 * UNE CAMPAGNE, PAS UNE IDÉE. On a glissé UNE faute de frappe — deux lettres
 * voisines échangées — dans le mot le plus long de chacune des 232 phrases du
 * catalogue, puis comparé la réponse fautive à la réponse correcte, mesurée
 * juste avant sur la même feuille. Sur 205 phrases mutables :
 *
 *     85 comprises et la faute annoncée
 *     55 comprises EN SILENCE
 *     61 répondant « oui » EN TRAÇANT AUTRE CHOSE, sans un mot   ← le sujet
 *      8 refusées proprement
 *
 *     « Trace la tangnete au cercle en A »           → Cercle de centre E
 *     « Trace le cerlce de centre A de rayon [AC] »  → Segment [AC]
 *     « Trace une spiarle du carré »                 → Carré ABCD
 *     « Trace la bissectricce de l'angle BAC »       → Angle BAC marqué
 *
 * AUCUNE SONDE NE POUVAIT LES VOIR : le catalogue ne contient que des phrases
 * JUSTES. 232 phrases rejouées fidèlement, et pas une faute de frappe. C'est son
 * angle mort, et un enfant de onze ans tape vite. Le catalogue vérifie que les
 * bonnes phrases donnent les bonnes réponses ; il lui manquait de vérifier que
 * les mauvaises ne donnent pas de fausses bonnes réponses.
 *
 * ON A ESSAYÉ DE RÉÉCRIRE LA PHRASE, ET ON A RENONCÉ — C'EST LA PARTIE QUI
 * COMPTE. La correction d'orthographe existe et elle est bonne : elle lit
 * « cerlce » → « cercle » du premier coup. La porter AVANT la lecture ramenait
 * les 61 dérives à zéro. Mais la suite a rougi quatre fois, et chaque rouge
 * disait la même chose :
 *
 *     « Trace les triangles GHI et JHK »   → un seul triangle   (probe-batman)
 *     « de diagonale AC = 6 cm »           → la commande des diagonales
 *     « Montre moi comment on trace… »     → plus d'instruments (probe-patrons)
 *     « Hachure le triangle ABC »          → plus de hachures   (probe-enonce-long)
 *
 * Quatre mots que le LOGICIEL connaît et que le CATALOGUE n'emploie pas. Car le
 * vocabulaire fait 189 mots : c'est la liste des mots du catalogue, et s'en
 * servir comme d'un dictionnaire du français est une erreur de nature. Deviner
 * sur une telle base, PUIS AGIR sur la devinette, casse des phrases qui
 * marchaient — et un élève à qui l'on casse une phrase juste est plus mal servi
 * qu'un élève à qui l'on trace une figure fausse en le prévenant.
 *
 * D'OÙ LE CRITÈRE DE CETTE SONDE : NON PAS « AUCUNE DÉRIVE », MAIS « AUCUNE
 * DÉRIVE MUETTE ». La lecture n'a pas changé d'un iota — repêchage d'orthographe
 * compris, le seul endroit où réécrire est sans danger puisque la phrase vient
 * d'échouer. Ce qui est ajouté est l'annonce : la phrase lue, on nomme les mots
 * qu'on n'a pas reconnus et les accents qui manquent.
 *
 *     dérives muettes        61 → 0
 *     annonces               85 → 196
 *     tolérances muettes     55 → 5
 *
 * CE QUE CELA NE FAIT PAS, ET LA SONDE L'ÉCRIT AU LIEU DE LE CACHER. « Trace une
 * rosace à 8 pétlaes » trace toujours SIX pétales, et « Trace un carre de 4 cm »
 * répond toujours « Carre DEFG ». On prévient, on ne répare pas. Réparer
 * demanderait de CONNAÎTRE le mot au lieu de le deviner : un vocabulaire qui ne
 * vienne plus du seul catalogue. C'est le travail d'après.
 *
 * CE QUE LA SONDE EXIGE.
 *
 * 1. ZÉRO DÉRIVE MUETTE sur les 205. Mesure principale, et chère — deux lectures
 *    par phrase : c'est le prix d'une question qu'on ne peut pas poser autrement.
 * 2. L'ACCENT EST DIT, avec l'orthographe juste : « carre » s'écrit « carré ».
 * 3. LE MOT PROCHE EST PROPOSÉ, EN QUESTION ET NON EN RÉPONSE : « tangnete » →
 *    « vouliez-vous dire tangente ? ». On ne refait pas la figure sur une
 *    devinette, on la soumet à l'élève.
 * 4. LE MOT INCONNU DE TOUT EST NOMMÉ ET NE BLOQUE RIEN : « zoubida ».
 * 5. AUCUN REPROCHE À QUI N'A PAS FAUTÉ. Les 232 phrases justes passent sans un
 *    mot, et douze phrases d'élève avec adverbes aussi. Sans garde, « Trace
 *    ensuite la médiatrice » s'entendrait dire « je n'ai pas reconnu ensuite ».
 * 6. UN ACCORD N'EST JAMAIS PRIS POUR UNE FAUTE : ni « triangles », ni
 *    « diagonale », ni « Montre », ni « Hachure » ne sont signalés comme fautifs,
 *    et leurs phrases font exactement ce qu'elles faisaient. C'est la garde qui
 *    empêche le remède de déborder, et elle passe des deux côtés.
 * 7. LE MOT FAUTIF EST SOULIGNÉ, LA CORRECTION NON. Souligner le bon mot
 *    désignerait la bonne orthographe comme l'erreur. Vérifié dans les DEUX
 *    affichages — réponse éclair et bulle d'une consigne faite —, parce qu'ils
 *    sont écrits à deux endroits.
 * 8. ET UNE ASTUCE QUI N'EST PAS D'ORTHOGRAPHE NE SOULIGNE RIEN. « Place le
 *    point a » répond « un point se note par une MAJUSCULE — « Place le point
 *    A » » : cette citation est JUSTE, la souligner ferait d'un modèle une faute.
 *
 * A/B contre la version d'avant : 12 rouges, sans planter.
 */
const { chromium } = require('playwright');
const path = require('path');
const { GROUPES, FEUILLE } = require('./catalogue.js');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

/* La faute : deux lettres voisines échangées au milieu du mot le plus long.
   C'est la faute de frappe la plus fréquente, et celle que le logiciel sait
   déjà lire — donc celle qui ne laisse aucune excuse. */
const fautif = (phrase) => {
    const mots = (phrase.match(/[A-Za-zÀ-ÿ'-]{6,}/g) || []).sort((a, b) => b.length - a.length);
    if (!mots.length) return null;
    const m = mots[0], i = Math.floor(m.length / 2);
    if (m[i] === m[i + 1]) return null;      /* échanger deux lettres égales ne change rien */
    const faux = m.slice(0, i) + m[i + 1] + m[i] + m.slice(i + 2);
    return { phrase: phrase.replace(m, faux), mot: m, faux };
};

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const page = await nav.newPage({ viewport: { width: 1400, height: 950 } });
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app);
    await page.evaluate((f) => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
        window.app.showModal = () => {};
        window.__FEUILLE = f;
    }, FEUILLE);

    /* La même préparation que le catalogue : sans elle on comparerait des
       réponses obtenues sur une autre figure. */
    const jouer = (phrase, pts, prep) => page.evaluate(([x, p, q]) => {
        const a = window.app;
        a.entities = []; a.historyPast = []; a._consignes = []; a._cslSujet = null;
        if (a.cslOublier) a.cslOublier();
        (p || window.__FEUILLE).forEach(z => a.addEntity(new Point(z[0], z[1], z[2])));
        for (const r of (q || [])) { try { a.executerConsigneAvec(r, false); } catch (e) { void e; } }
        const n0 = a.entities.length;
        try {
            const r = a.executerConsigneAvec(x, false);
            return { ok: !!(r && r.ok), message: (r && r.message) || '',
                     astuce: (r && r.astuce) || '', cree: a.entities.length - n0 };
        } catch (e) { return { ok: false, message: 'EXCEPTION ' + e.message, astuce: '', cree: 0 }; }
    }, [phrase, pts, prep]);

    /* ================================================================
       1. ZÉRO DÉRIVE SILENCIEUSE SUR TOUT LE CATALOGUE
       ================================================================ */
    console.log('\n=== une faute de frappe dans chacune des phrases du catalogue ===');
    const muettes = [], annoncees = [];
    let testees = 0, reproches = 0;
    for (const [, phrases] of GROUPES) {
        for (const e of phrases) {
            const ph = Array.isArray(e) ? e[0] : e;
            const opt = (Array.isArray(e) ? e[1] : null) || {};
            /* 6. le reproche à qui n'a pas fauté se mesure sur la phrase JUSTE */
            const juste = await jouer(ph, opt.pts, opt.prep);
            if (/je n'ai pas reconnu/.test(juste.astuce)) {
                reproches++;
                if (reproches <= 3) console.log(`    reproche injuste : « ${ph} » → ${juste.astuce}`);
            }
            const f = fautif(ph);
            if (!f) continue;
            testees++;
            const mal = await jouer(f.phrase, opt.pts, opt.prep);
            if (!mal.ok) continue;                       /* un refus propre ne trompe personne */
            /* Le mot nommé dans l'astuce n'a pas son article élidé : « d'uinté »
               se dit « uinté ». On compare donc sur le mot nu, sans quoi la
               sonde croirait muettes trois annonces qui existent. */
            const nu = f.faux.replace(/^[a-zà-ÿ]'/i, '');
            const dit = new RegExp('«\\s*' + nu.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*»')
                          .test(mal.astuce || '');
            if (mal.message === juste.message) continue;   /* même réponse : rien n'a dérivé */
            (dit ? annoncees : muettes).push(`${f.faux} : « ${juste.message} » → « ${mal.message} »`);
        }
    }
    ck(`aucune dérive MUETTE : tout « oui » sur autre chose nomme le mot (${testees} phrases)`,
       muettes.length === 0, muettes.slice(0, 4).join(' | '));
    ck(`  et il y en a bien à annoncer — la sonde ne mesure pas du vide`,
       annoncees.length > 40, `${annoncees.length} dérives annoncées`);
    ck(`  et aucune reproche n'est fait à qui n'a pas fauté (0 sur 232)`,
       reproches === 0, String(reproches));

    /* ================================================================
       2 à 5. LES QUATRE CAS NOMMÉS
       ================================================================ */
    console.log('\n=== ce que l\'élève lit, mot pour mot ===');
    const carre = await jouer('Trace un carre de 4 cm', null, null);
    ck('l\'accent manquant est dit, avec l\'orthographe juste',
       carre.ok && /« carre » s'écrit « Carré »|« carre » s'écrit « carré »/.test(carre.astuce),
       carre.astuce);
    /* ET LA RÉPONSE, ELLE, RECOPIE ENCORE LA FAUTE : « Carre DEFG ». La sonde
       l'écrit au lieu de le cacher. Y toucher demanderait que les règles nomment
       les figures avec l'orthographe du catalogue et non avec celle de la
       phrase ; c'est un autre chantier, et il n'est pas commencé. */
    ck('  (connu : la réponse porte encore la faute — on prévient, on ne répare pas)',
       /Carre/.test(carre.message), carre.message);

    const med = await jouer('Trace la mediatrice de [AB]', null, null);
    ck('l\'accent de « médiatrice » est dit, il ne passe plus en silence',
       med.ok && /médiatrice/.test(med.astuce) && /mediatrice/.test(med.astuce), med.astuce);

    const rosace = await jouer('Trace une rosace à 8 pétlaes', null, null);
    ck('le mot proche est PROPOSÉ, en question : « vouliez-vous dire pétales ? »',
       rosace.ok && /vouliez-vous dire « pétales »/.test(rosace.astuce), rosace.astuce);
    ck('  (connu : la figure garde six pétales — la devinette ne refait pas la figure)',
       /6 pétales/.test(rosace.message), rosace.message);

    const tang = await jouer('Trace la tangnete au cercle en A',
                             null, ['Trace le cercle de centre A passant par B']);
    ck('« tangnete » est nommé et « tangente » proposé',
       /tangnete/.test(tang.astuce) && /tangente/.test(tang.astuce), tang.astuce);

    const zou = await jouer('Trace la zoubida de [AB]', null, null);
    ck('le mot inconnu de tout est NOMMÉ', /zoubida/.test(zou.astuce), zou.astuce);
    ck('  et il ne bloque rien : la figure lisible est tracée quand même',
       zou.ok && zou.cree > 0, `ok=${zou.ok} cree=${zou.cree}`);

    const deux = await jouer('Trace la mediatrisse de [AB]', null, null);
    ck('deux fautes dans un mot : on ne devine pas, on le dit',
       /mediatrisse/.test(deux.astuce), deux.astuce);

    /* 6. les phrases d'élève avec des mots de tous les jours */
    console.log('\n=== le français ordinaire ne vaut aucun reproche ===');
    const ORDINAIRES = [
        'Trace maintenant le cercle de centre A passant par B',
        'Trace ensuite la médiatrice de [AB]',
        'Trace simplement la hauteur issue de A',
        'Trace rapidement un triangle ABC',
        'Trace également la bissectrice de BAC',
        'Trace finalement un carré de 4 cm',
        'Trace soigneusement un losange de 5 cm',
        'Trace précisément le milieu de [AB]',
        'Trace directement la perpendiculaire à (AB) passant par C',
        'Je voudrais tracer un triangle ABC',
        'Peux-tu tracer le milieu de [AB]',
        'Trace exactement un cercle de rayon 3 cm',
    ];
    const grincheux = [];
    for (const ph of ORDINAIRES) {
        const r = await jouer(ph, null, null);
        if (/je n'ai pas reconnu/.test(r.astuce)) grincheux.push(`${ph} → ${r.astuce}`);
    }
    ck(`douze phrases d'élève avec adverbes passent sans un reproche`,
       grincheux.length === 0, grincheux.slice(0, 3).join(' | '));

    /* ================================================================
       6. UN ACCORD N'EST JAMAIS PRIS POUR UNE FAUTE
       Les quatre régressions de la version qui réécrivait la phrase. Elles
       passent des deux côtés : elles ne témoignent d'aucun défaut, elles
       empêchent le remède de déborder.
       ================================================================ */
    console.log('\n=== un accord n\'est pas une faute de frappe ===');
    const ACCORDS = [
        ['Trace les triangles GHI et JHK', /JHK/, 'les DEUX triangles'],
        ['Trace un losange ABCD de côté 4 cm et de diagonale AC = 6 cm', /[Ll]osange/, 'le losange'],
        ['Hachure le triangle ABC', /[Hh]achure/, 'les hachures'],
    ];
    for (const [ph, attendu, quoi] of ACCORDS) {
        const r = await jouer(ph, null, ph.indexOf('Hachure') === 0
            ? ['Trace un triangle ABC tel que AB = 5 cm, AC = 4 cm et BC = 3 cm'] : null);
        ck(`« ${ph.slice(0, 38)}… » fait toujours ${quoi}`,
           r.ok && attendu.test(r.message), r.message);
        ck(`  et aucun de ses mots n'est signalé comme fautif`,
           !/Orthographe/.test(r.astuce), r.astuce || '(aucune astuce)');
    }
    const montre = await jouer('Montre moi comment on trace deux droites parallèles', null, null);
    ck('« Montre moi comment » demande toujours la MÉTHODE',
       montre.ok && /MÉTHODE/.test(montre.astuce), montre.astuce.slice(0, 80));

    /* ================================================================
       7. LE SOULIGNEMENT, DANS LES DEUX AFFICHAGES
       ================================================================ */
    console.log('\n=== le mot fautif est souligné, la correction non ===');
    const lu = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a._consignes = []; a._cslSujet = null;
        if (a.cslOublier) a.cslOublier();
        [[300, 520, 'A'], [640, 520, 'B']].forEach(z => a.addEntity(new Point(z[0], z[1], z[2])));
        const r = a.executerConsigneAvec('Trace la mediatrice de [AB]', false);
        a.reponseConsigneEclair({ ok: r.ok, message: r.message, astuce: r.astuce });
        const boite = document.getElementById('ceReponse');
        const us = [...boite.querySelectorAll('u.csl-faute')].map(u => u.textContent);
        return { us, texte: boite.textContent, html: boite.innerHTML.slice(0, 400) };
    });
    ck('réponse éclair : le mot fautif est dans un <u class="csl-faute">',
       lu.us.indexOf('mediatrice') >= 0, JSON.stringify(lu.us));
    ck('  et le mot corrigé n\'est PAS souligné',
       lu.us.indexOf('médiatrice') < 0, JSON.stringify(lu.us));
    ck('  le texte lisible reste entier',
       /mediatrice/.test(lu.texte) && /médiatrice/.test(lu.texte), lu.texte.slice(0, 90));

    const bulle = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a._consignes = []; a._cslSujet = null;
        if (a.cslOublier) a.cslOublier();
        [[300, 520, 'A'], [640, 520, 'B']].forEach(z => a.addEntity(new Point(z[0], z[1], z[2])));
        const r = a.executerConsigneAvec('Trace la mediatrice de [AB]', false);
        const b = a.bulleConsigne(r.astuce);
        return { us: [...b.querySelectorAll('u.csl-faute')].map(u => u.textContent),
                 gras: [...b.querySelectorAll('b')].map(x => x.textContent),
                 texte: b.textContent };
    });
    ck('bulle d\'une consigne faite : le mot fautif y est souligné aussi',
       bulle.us.indexOf('mediatrice') >= 0, JSON.stringify(bulle.us));
    ck('  et « Orthographe » y est le mot en gras, comme les autres rubriques',
       bulle.gras.some(g => /Orthographe/.test(g)), JSON.stringify(bulle.gras));

    /* ================================================================
       8. LA GARDE : UNE CITATION JUSTE NE SE SOULIGNE PAS
       ================================================================ */
    const notation = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a._consignes = []; a._cslSujet = null;
        if (a.cslOublier) a.cslOublier();
        const r = a.executerConsigneAvec('Place le point a', false);
        const b = a.bulleConsigne(r.astuce);
        return { astuce: r.astuce || '',
                 us: [...b.querySelectorAll('u.csl-faute')].map(u => u.textContent),
                 texte: b.textContent };
    });
    ck('une astuce de NOTATION cite la bonne écriture — elle ne doit rien souligner',
       /«/.test(notation.astuce) && notation.us.length === 0,
       `astuce=${notation.astuce.slice(0, 70)} souligné=${JSON.stringify(notation.us)}`);

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
