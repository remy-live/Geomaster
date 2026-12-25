/* ======================================================================
   LA PREMIÈRE BRIQUE DE LA GRAMMAIRE, ET CE QU'ELLE EST INTERDITE DE PERDRE

   « J'aimerais bien faire la grammaire, ce serait vraiment cohérent. »

   AUJOURD'HUI, CHAQUE FORME EST RELUE PAR SON PROPRE MOTIF. Mesuré, et non
   recopié de mes notes — j'avais d'abord écrit « 113 motifs dans
   cslLirePhrase », deux fois faux : cslLirePhrase ne fait que 39 lignes et ne
   porte AUCUNE expression régulière, elle ne fait qu'aiguiller. Les motifs
   sont dans les gestionnaires qu'elle appelle :

       158 méthodes csl*, 9836 lignes, 315 « .test », 809 motifs,
       31 gestionnaires de famille atteints par l'aiguillage.

   UN SEUL de ces trente et un passe par le lecteur — cslDroiteRemarquable,
   et seulement pour deux choses : où commence la désignation, et quel est le
   point de passage. Le découpage d'origine reste derrière, la médiatrice ne
   passe pas par là du tout. C'est une famille sur trente et une, et il faut
   le dire ainsi : la grammaire est COMMENCÉE, pas faite.

   UNE CHOSE QUE J'AI ÉCRITE ICI ÉTAIT FAUSSE. J'affirmais que « Trace la
   perpendiculaire a (AB) » — le « à » sans accent — ne faisait rien, en
   silence. MESURÉ SUR LE LOGICIEL RÉEL : elle marche, et depuis toujours. Le
   motif accepte « (?:à|a|au) ». Je l'ai répétée dans cet en-tête, dans le
   README, au journal et dans un message de commit avant de l'avoir essayée
   une seule fois. Dix-sept variantes passées au logiciel : QUATORZE
   fonctionnent.

   CE QUI ÉCHOUE VRAIMENT, LUI, EST MESURÉ :
     · « Trace la parallèle passant par C à (AB) » trace LA DROITE (AB). On
       demande une parallèle, on obtient la droite elle-même, et aucun refus.
       C'est le seul vrai silence de la famille, et il était introuvable sans
       exécuter la phrase.
     · « Trace la perpendiculaire passant par C à (AB) » — la MÊME inversion —
       rend un refus propre. Deux comportements pour une seule faute.
     · « ... passant par le point C » rend un refus : « le point C » n'est pas
       lu comme « C ».

   CE QUE LE LECTEUR EST. Il lit un GROUPE NOMINAL : une tête, son nom, ses
   qualificatifs, et ses compléments, chacun introduit par une préposition et
   valant soit des lettres, soit une mesure, soit une couleur, soit une AUTRE
   désignation. Il ne décide de rien, ne trace rien, ne corrige rien.

   CE QU'IL N'EST PAS : branché. La section 5 l'exige — il n'est appelé de
   nulle part dans index.html. Tant qu'il ne l'est pas, il ne peut rien
   casser, et c'est la seule façon honnête de poser une brique sous 232
   réponses qui marchent déjà.

   CE QU'IL EST INTERDIT DE PERDRE : LE SILENCE. Un bout de phrase ignoré
   sans qu'on le sache. Deux invariants durs, exigés exactement :

     · AUCUN TROU dans le groupe. Les intervalles consommés doivent le PAVER.
     · AUCUN SILENCE à la fin. Ce que le lecteur n'a pas compris revient dans
       « reste », à sa position, et texte + reste doit redonner la tranche
       d'origine CARACTÈRE POUR CARACTÈRE. Un lecteur qui lirait « la
       perpendiculaire » et laisserait tomber « à (AB) » ne laisserait aucun
       trou — le trou serait APRÈS lui. C'est « reste » qui l'attrape.

   LES COMPTES SONT DES PLANCHERS, PAS DES ÉGALITÉS : le catalogue grandit,
   et une sonde qui exige 154 exactement deviendrait rouge le jour où l'on
   ajoute une phrase. Elle exige donc « au moins », et IMPRIME le compte
   réel, pour qu'une baisse se voie dans le journal de la suite.

   SABOTAGE — quatre artefacts cassés, et les comptes sont ceux que j'ai
   MESURÉS, non ceux que j'avais annoncés : j'avais écrit 2 / 1 / 1 / 1, et
   trois des quatre étaient faux.
     · « reste » mis à null au lieu de porter la fin : 3 rouges, sections 3.
     · la règle du « et » au-dessus de la profondeur 0 retirée : 2 rouges,
       section 4 — la structure mentait sans qu'un seul caractère manque.
     · la garde « une majuscule suivie de minuscules est un mot » retirée :
       3 rouges, section 4. C'EST CELUI-LÀ QUI M'A FAIT CORRIGER LA SONDE :
       il ne donnait d'abord qu'UN rouge, et pas celui que j'attendais. Mon
       assertion demandait que le NOM ne soit pas « E » — or le « E » d'Euler
       tombait dans un COMPLÉMENT, pas dans le nom. L'assertion ne pouvait
       pas attraper la faute pour laquelle je l'avais écrite ; seul « reste »
       la voyait. Elle ramasse maintenant toutes les lettres lues, nom et
       compléments ensemble.
     · un appel au lecteur ajouté dans l'application : 2 rouges, section 5.

   ET QUATRE AUTRES POUR LE BRANCHEMENT DE LA PREMIÈRE FAMILLE :
     · l'asymétrie remise — « parallèle » exigeant d'être suivie de « à » :
       2 rouges, section 7, et l'inversion retrace la droite (AB).
     · la porte retirée du découpage de tête : 5 rouges, sections 5 et 7.
     · la porte retirée du chemin du point : 4 rouges, sections 5 et 7.
     · la porte rendue capable de poser un objet : 1 rouge, section 5.

   UN SABOTAGE N'A RIEN DONNÉ, ET C'EST LUI QUI A SERVI. J'avais élargi le
   motif de « passant par » avec un « (?:le\s+point\s+)? ». Retiré : la sonde
   est restée VERTE, parce que le lecteur faisait déjà tout le travail en
   dessous. Une ligne qu'on supprime sans qu'une sonde bronche n'est pas une
   correction, c'est du poids mort posé à côté de la vraie. Elle est partie.

   Sur l'artefact réparé : tout passe.
   ====================================================================== */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const RACINE = path.resolve(__dirname, '..');
const PAGE = 'file://' + path.resolve(RACINE, 'index.html');
const { GROUPES } = require('./catalogue.js');
let fail = 0;
const ck = (nom, ok, detail) => {
    if (!ok) fail++;
    console.log((ok ? '  ok   ' : '  RATÉ ') + nom + (detail ? ' — ' + detail : ''));
};

const PHRASES = [];
for (const [, entrees] of GROUPES)
    for (const e of entrees) PHRASES.push(typeof e === 'string' ? e : e[0]);

(async () => {
    const navigateur = await chromium.launch({ executablePath: process.env.GM_CHROME || undefined, args: ['--no-sandbox'] });
    const p = await navigateur.newPage({ viewport: { width: 1400, height: 1000 } });
    p.on('pageerror', e => { console.log('  ERREUR DE PAGE : ' + String(e).slice(0, 160)); fail++; });
    await p.goto(PAGE);
    await p.waitForTimeout(2400);

    /* 1. LE LECTEUR EXISTE, ET IL LIT LA PHRASE CANONIQUE. */
    console.log('\n1. le lecteur est là et lit un groupe imbriqué');
    const existe = await p.evaluate(() => typeof window.GM_DESIGNATION === 'object' && !!window.GM_DESIGNATION);
    ck('window.GM_DESIGNATION existe', existe);
    if (!existe) { console.log('\n' + fail + ' RATÉ(S)'); await navigateur.close(); process.exit(1); }

    /* Balayer : la phrase commence par un verbe, le groupe vient après. */
    await p.evaluate(() => {
        window.__lireGN = (ph) => {
            for (let i = 0; i < ph.length; i++) {
                const d = window.GM_DESIGNATION.lire(ph, i);
                if (d && d.fin > d.debut) return d;
            }
            return null;
        };
    });
    const canon = await p.evaluate(() => {
        const d = window.__lireGN('Trace le cercle de centre A et de rayon 3 cm');
        if (!d) return null;
        return { sorte: d.sorte, compl: d.complements.map(c => c.prep + '=' + c.valeur.texte), reste: d.reste };
    });
    ck('la tête est « cercle »', canon && canon.sorte === 'cercle', canon && canon.sorte);
    ck('deux compléments, centre et rayon',
        canon && canon.compl.length === 2 && canon.compl[0] === 'centre=A' && canon.compl[1] === 'rayon=3 cm',
        canon && JSON.stringify(canon.compl));
    ck('rien ne reste', canon && canon.reste === null, canon && JSON.stringify(canon.reste));

    /* 2. AUCUN TROU DANS LE GROUPE, SUR LES 232 PHRASES DU CATALOGUE. */
    console.log('\n2. aucun trou dans le groupe, sur tout le catalogue');
    const bilan = await p.evaluate((phrases) => {
        const L = window.GM_DESIGNATION;
        let lus = 0, imbriques = 0;
        const trous = [], silences = [];
        for (const ph of phrases) {
            const d = window.__lireGN(ph);
            if (!d) continue;
            lus++;
            if (d.complements.some(c => (c.valeurs || [c.valeur]).some(v => v && v.complements))) imbriques++;
            const t = L.trous(ph, d);
            if (t.length) trous.push(ph + '  |  trou: ' + t.map(x => x.texte).join(' / '));
            /* LE SILENCE : texte + reste doit redonner la tranche d'origine. */
            const refait = d.texte + (d.reste ? d.reste.texte : '');
            const attendu = ph.slice(d.debut, d.reste ? ph.length : d.fin);
            if (refait !== attendu) silences.push(ph + '  |  refait: ' + JSON.stringify(refait) + '  attendu: ' + JSON.stringify(attendu));
        }
        return { lus, imbriques, trous, silences, total: phrases.length };
    }, PHRASES);
    console.log('       phrases: ' + bilan.total + ' · groupes lus: ' + bilan.lus + ' · imbriqués: ' + bilan.imbriques);
    ck('les 232 phrases du catalogue sont là', bilan.total >= 232, String(bilan.total));
    ck('au moins 150 groupes sont lus', bilan.lus >= 150, String(bilan.lus));
    ck('au moins 30 imbriquent une autre désignation', bilan.imbriques >= 30, String(bilan.imbriques));
    ck('AUCUN TROU', bilan.trous.length === 0, bilan.trous.slice(0, 3).join(' ;; '));

    /* 3. AUCUN SILENCE : CE QUI N'EST PAS LU EST RENDU. */
    console.log('\n3. ce que le lecteur ne comprend pas, il le rend');
    ck('AUCUN SILENCE sur le catalogue', bilan.silences.length === 0, bilan.silences.slice(0, 3).join(' ;; '));
    const rendu = await p.evaluate(() => {
        const ph = 'Trace un triangle ABC tel que AB = 5 cm';
        const d = window.__lireGN(ph);
        if (!d) return null;
        return { reste: d.reste && d.reste.texte, pos: d.reste && d.reste.debut, lu: d.texte };
    });
    ck('« tel que AB = 5 cm » revient en clair',
        rendu && /tel que AB = 5 cm/.test(String(rendu.reste)), rendu && JSON.stringify(rendu.reste));
    ck('et à sa position dans la phrase',
        rendu && rendu.pos === rendu.lu.length + 'Trace '.length, rendu && String(rendu.pos));

    /* 4. LES TROIS FAUTES QUE CETTE BRIQUE EXISTE POUR TUER. */
    console.log('\n4. l\'accent, la structure, et le mot pris pour un point');
    const accent = await p.evaluate(() => {
        const sans = window.__lireGN('Trace la perpendiculaire a (AB) passant par C');
        const avec = window.__lireGN('Trace la perpendiculaire à (AB) passant par C');
        const nu = d => d && JSON.stringify({ s: d.sorte, c: d.complements.map(x => x.prep + '=' + x.valeur.texte) });
        return { sans: nu(sans), avec: nu(avec) };
    });
    ck('« a (AB) » sans accent est lu', accent.sans && /a=\(AB\)/.test(accent.sans), accent.sans);
    ck('et donne EXACTEMENT la même lecture que « à (AB) »', accent.sans === accent.avec,
        accent.sans + ' vs ' + accent.avec);

    const inter = await p.evaluate(() => {
        const d = window.__lireGN('Place le point C, intersection du cercle de centre A et du cercle de centre B');
        if (!d) return null;
        const c = d.complements.find(x => x.prep === 'intersection');
        if (!c) return { prep: d.complements.map(x => x.prep) };
        return { n: (c.valeurs || [c.valeur]).length, sortes: (c.valeurs || [c.valeur]).map(v => v.sorte) };
    });
    ck('l\'intersection porte DEUX valeurs, pas une',
        inter && inter.n === 2, inter && JSON.stringify(inter));
    ck('et ce sont deux cercles',
        inter && String(inter.sortes) === 'cercle,cercle', inter && String(inter.sortes));

    const euler = await p.evaluate(() => {
        const d = window.__lireGN('Trace la droite d\'Euler du triangle ABC');
        if (!d) return null;
        /* On ramasse TOUTES les lettres que le lecteur a cru lire, le nom et
           les valeurs de compléments ensemble : ma première version ne
           regardait que le nom, et le « E » d'Euler tombait dans un
           complément. Le sabotage l'a montré — l'assertion ne pouvait pas
           attraper la faute pour laquelle je l'avais écrite. */
        const lettres = [];
        if (d.nom) lettres.push(d.nom.texte);
        for (const c of d.complements)
            for (const v of (c.valeurs || [c.valeur])) if (v && v.texte) lettres.push(v.texte);
        return { texte: d.texte, lettres, reste: d.reste && d.reste.texte };
    });
    ck('le lecteur s\'arrête à « la droite »', euler && euler.texte.trim() === 'la droite',
        euler && JSON.stringify(euler.texte));
    ck('aucune lettre n\'est tirée du mot « Euler »',
        euler && euler.lettres.length === 0, euler && JSON.stringify(euler.lettres));
    ck('et « d\'Euler du triangle ABC » revient entier dans le reste',
        euler && /d'Euler du triangle ABC/.test(String(euler.reste)), euler && JSON.stringify(euler.reste));

    /* 5. BRANCHÉ PAR DES PORTES NOMMÉES, ET ON LES ÉPINGLE.
       La brique a d'abord été posée branchée NULLE PART — c'était la seule
       façon honnête de la glisser sous 232 réponses qui marchent. Elle sert
       maintenant deux choses : la famille perpendiculaire/parallèle, par
       « cslLireObliqueAuLecteur », et le complément de PLACE, par
       « cslOterLesPlaces ».

       LA RÈGLE N'A PAS CHANGÉ DE FOND, SEULEMENT DE FORME. Elle disait
       « une seule porte » ; elle dit maintenant « une liste de portes
       nommées, épinglée ici », et surtout : AUCUNE lecture du lecteur hors
       de ces portes et de leurs gardes. Une famille de plus devra ouvrir SA
       porte, nommée, l'ajouter à cette liste, et ce compte-ci deviendra rouge
       en attendant — c'est voulu : on ne branche pas une grammaire par
       inadvertance. La première fois a servi : ajouter la porte de la place a
       bien fait rougir cette section, et c'est ce rouge qui a amené à écrire
       ces lignes. La deuxième fois a servi mieux encore : à l'ajout de la
       porte du pluriel, la règle nouvelle n'a pas dit « 5 au lieu de 4 »,
       elle a dit OÙ la lecture traînait. C'est la différence entre compter
       et vérifier. */
    console.log('\n5. branché par des portes nommées');
    const html = fs.readFileSync(path.resolve(RACINE, 'index.html'), 'utf8');
    const PORTES = ['cslLireObliqueAuLecteur', 'cslOterLesPlaces',
        'cslLireCerclesAuPluriel', 'cslLireCroisesAuLecteur'];
    const mentions = (html.match(/GM_DESIGNATION|LecteurDeDesignation/g) || []);
    console.log('       mentions de GM_DESIGNATION : ' + mentions.length);
    /* Le corps du lecteur est mis de côté : on ne juge que ce qui l'appelle. */
    const sansLeLecteur = html.replace(
        /class LecteurDeDesignation[\s\S]*?window\.GM_DESIGNATION = new LecteurDeDesignation\(\);/, '');
    const lectures = (sansLeLecteur.match(/GM_DESIGNATION/g) || []).length;
    console.log('       lectures hors du lecteur : ' + lectures);

    /* Chaque porte : déclarée une fois, appelée au moins une fois. */
    let portesMalFaites = [];
    const corps = {};
    for (const nom of PORTES) {
        const decl = (sansLeLecteur.match(new RegExp('\\n *' + nom + '\\(', 'g')) || []).length;
        const appels = (sansLeLecteur.match(new RegExp('this\\.' + nom + '\\s*\\(', 'g')) || []).length;
        console.log('       ' + nom + ' : ' + decl + ' déclaration(s), ' + appels + ' appel(s)');
        if (decl !== 1 || appels < 1) portesMalFaites.push(nom + ' (' + decl + '/' + appels + ')');
        const m = sansLeLecteur.match(new RegExp(nom + '\\(brut\\)\\s*\\{[\\s\\S]*?\\n            \\}'));
        corps[nom] = m ? m[0] : '';
    }
    ck('chaque porte est déclarée une fois et appelée au moins une fois',
        portesMalFaites.length === 0, portesMalFaites.join(' | ') || '');

    /* AUCUNE LECTURE SAUVAGE. On ôte le corps des portes, et ce qui reste ne
       doit être que des gardes de la forme « && window.GM_DESIGNATION) » :
       une lecture ailleurs voudrait dire que la grammaire a commencé à
       essaimer, et c'est précisément ce qu'on refuse. */
    let reste = sansLeLecteur;
    for (const nom of PORTES) if (corps[nom]) reste = reste.split(corps[nom]).join('');
    const sauvages = (reste.match(/.{0,34}GM_DESIGNATION/g) || [])
        .filter((x) => !/&&\s*window\.GM_DESIGNATION$/.test(x));
    console.log('       lectures hors des portes : ' + (reste.match(/GM_DESIGNATION/g) || []).length
        + ' dont sauvages : ' + sauvages.length);
    ck('aucune lecture du lecteur hors des portes et de leurs gardes',
        sauvages.length === 0, sauvages.join(' | ').slice(0, 110));

    /* LES PORTES NE RENDENT QUE DU TEXTE. Si l'une rendait des objets, la
       grammaire se mettrait à décider, et une brique qui décide ne se retire
       plus. */
    const posent = PORTES.filter((nom) => !corps[nom]
        || /addEntity|new (?:Point|Line|Segment|Parallel|Perpendicular)/.test(corps[nom]));
    ck('les portes existent et ne posent aucun objet', posent.length === 0,
        posent.join(' | ') || '');
    ck('et la médiatrice ne passe pas par la porte des obliques',
        /if \(!med && window\.GM_DESIGNATION\)/.test(sansLeLecteur));

    /* 6. L'APPLICATION N'A PAS BOUGÉ. Une phrase passe comme avant. */
    console.log('\n6. l\'application trace comme avant');
    /* UNE SONDE DOIT ÉCHOUER, PAS PLANTER. Ma première version lisait
       « app.objects », qui n'existe pas — la collection s'appelle
       « entities » — et la sonde s'arrêtait sur une exception au lieu de
       rendre un rouge. On vérifie donc que la liste EXISTE avant d'en
       prendre la longueur, et tout est sous un try. */
    const trace = await p.evaluate(async () => {
        try {
            if (!window.app) return { manque: 'window.app' };
            if (!Array.isArray(app.entities)) return { manque: 'app.entities' };
            if (typeof app.cslLirePhrase !== 'function') return { manque: 'app.cslLirePhrase' };
            const avant = app.entities.length;
            app.cslLirePhrase('Trace le cercle de centre A et de rayon 3 cm');
            await new Promise(r => setTimeout(r, 700));
            return { avant, apres: app.entities.length };
        } catch (e) { return { erreur: String(e).slice(0, 120) }; }
    });
    ck('l\'application est joignable', !trace.manque && !trace.erreur, trace.manque || trace.erreur);
    ck('la phrase canonique crée toujours des objets',
        typeof trace.apres === 'number' && trace.apres > trace.avant,
        trace.avant + ' -> ' + trace.apres);

    /* 7. LA FAMILLE PERPENDICULAIRE / PARALLÈLE, DIX-SEPT FAÇONS DE LA DIRE.
       C'est la première famille branchée sur le lecteur, et la sonde l'exige
       dans les DEUX sens : les quatorze tournures qui marchaient déjà doivent
       continuer, et les trois qui échouaient doivent passer. Sans la première
       moitié, « ça marche maintenant » ne voudrait rien dire. */
    console.log('\n7. perpendiculaire et parallèle, dix-sept façons de le dire');
    const VARIANTES = [
        ['Trace la perpendiculaire à (AB) passant par C', 'Perpendicular'],
        ['Trace la perpendiculaire a (AB) passant par C', 'Perpendicular'],
        ['Trace la perpendiculaire au segment [AB] passant par C', 'Perpendicular'],
        ['Trace la perpendiculaire à (AB) en C', 'Perpendicular'],
        ['Trace la perpendiculaire à (AB) passant par le point C', 'Perpendicular'],
        ['Trace la droite perpendiculaire à (AB) passant par C', 'Perpendicular'],
        ['Trace une perpendiculaire à (AB) passant par C', 'Perpendicular'],
        ['Trace la perpendiculaire passant par C à (AB)', 'Perpendicular'],
        ['Trace la perpendiculaire à [AB] passant par C', 'Perpendicular'],
        ['Trace la parallèle à (AB) passant par C', 'Parallel'],
        ['Trace la parallele a (AB) passant par C', 'Parallel'],
        ['Trace la parallèle au segment [AB] passant par C', 'Parallel'],
        ['Trace la parallèle à (AB) en C', 'Parallel'],
        ['Trace la parallèle à (AB) passant par le point C', 'Parallel'],
        ['Trace la droite parallèle à (AB) passant par C', 'Parallel'],
        ['Trace une parallèle à (AB) passant par C', 'Parallel'],
        ['Trace la parallèle passant par C à (AB)', 'Parallel'],
    ];
    const resultats = await p.evaluate(async (liste) => {
        const out = [];
        for (const [ph, attendu] of liste) {
            try {
                app.entities = []; app.historyPast = []; app._consignes = []; app._cslSujet = null;
                /* ET LA VUE AVEC. Un banc doit repartir du même état à chaque
                   essai : depuis que la feuille glisse pour ramener une figure
                   sous les yeux, le placement dépend de la fenêtre, et deux
                   essais de suite ne bâtissaient plus la même figure — Q se
                   retrouvait 2,79 cm plus bas au second, sans que rien du code
                   ait changé. */
                app.view.x = 0; app.view.y = 0; app.view.zoom = 1;
                if (app.cslOublier) app.cslOublier();
                for (const c of ['Place les points A et B tels que AB = 6 cm', 'Place un point C'])
                    app.executerConsigneAvec(c, undefined);
                const avant = app.entities.length;
                app.executerConsigneAvec(ph, undefined);
                await new Promise(r => setTimeout(r, 200));
                const nes = app.entities.slice(avant).map(e => e.constructor.name);
                out.push({ ph, attendu, nes, ok: nes.some(n => n.indexOf(attendu) === 0) });
            } catch (e) { out.push({ ph, attendu, erreur: String(e).slice(0, 90), ok: false }); }
        }
        return out;
    }, VARIANTES);
    for (const r of resultats)
        ck(r.ph, r.ok, r.ok ? '' : (r.erreur || JSON.stringify(r.nes)));
    /* LE FAUX OBJET EST PIRE QUE LE REFUS, ET C'EST CELUI-LÀ QU'ON NOMME.
       MESURÉ AVANT : « Trace la parallèle passant par C à (AB) » traçait LA
       DROITE (AB) — on demandait une parallèle, on obtenait la droite
       elle-même, sans refus. La même inversion sur « perpendiculaire » rendait
       un refus propre : deux comportements pour une seule faute. La cause
       était une asymétrie d'une seule ligne — la condition d'entrée acceptait
       « perpendiculaire » seule mais exigeait « parallèle À ». */
    const inverse = resultats.find(r => r.ph === 'Trace la parallèle passant par C à (AB)');
    ck('l\'inversion ne trace plus la droite (AB) à la place',
        inverse && !(inverse.nes || []).includes('Line'), inverse && JSON.stringify(inverse.nes));

    /* 8. UNE PLACE N'EST PAS UN OBJET — ET LES DEUX MOITIÉS COMPTENT.
       « Tracer au milieu de la page un point Q » ne traçait rien : le seul mot
       « milieu », à l'aiguillage, envoyait la phrase à la famille qui cherche
       le milieu d'un segment, et la page n'est pas un segment. Mesuré avant la
       réparation : « au CENTRE de la FEUILLE » marchait, « au MILIEU de la
       PAGE » ne marchait pas — ce n'était donc pas la place qui gênait, c'était
       le mot.

       LA MOITIÉ QUI COMPTE EST LA SECONDE. Un lecteur qui prendrait « au
       milieu de » pour une place partout mangerait « le milieu de [AB] », et
       la réparation coûterait plus cher que la panne. Il faut donc LES DEUX :
       la tournure ET le support — page, feuille, cahier. On mesure les deux
       listes, et une sonde qui n'exigerait que la première resterait verte en
       cassant les milieux. */
    console.log('\n8. la place, et ce qui n\'en est pas une');
    const PLACES_OUI = [
        'Tracer au milieu de la page un point Q',
        'Placer au centre de la feuille un point A',
        'Tracer en haut de la page un point B',
        'Trace en bas à droite de la feuille un point C',
        'Place un point M dans la page',
        'Trace un point N sur la feuille',
        'Tracer au milieu de ta feuille un point Q'
    ];
    const PLACES_NON = [
        'Tracer le milieu de [AB]',
        'Place le milieu M du segment [AB]',
        'Trace le cercle de centre A et de rayon 3 cm',
        'Place un point M sur le cercle',
        'Trace la perpendiculaire à (AB) passant par C',
        'Place un point dans le triangle ABC',
        'Marque le milieu de chaque côté',
        'Trace la droite des milieux',
        'Place un point au centre du cercle',
        'Nommer A et B les points d\'intersection de C1 et C2'
    ];
    const vu = await p.evaluate((paires) => {
        const rep = { oui: [], non: [], erreur: null };
        try {
            const L = window.GM_DESIGNATION;
            if (!L || !L.places) return { erreur: 'le lecteur ne sait pas lire de place' };
            for (const ph of paires.oui) rep.oui.push([ph, L.places(ph).map((x) => x.texte)]);
            for (const ph of paires.non) rep.non.push([ph, L.places(ph).map((x) => x.texte)]);
        } catch (e) { rep.erreur = String(e).slice(0, 90); }
        return rep;
    }, { oui: PLACES_OUI, non: PLACES_NON });
    ck('le lecteur sait lire un complément de place', !vu.erreur, vu.erreur || '');
    if (!vu.erreur) {
        const manquees = (vu.oui || []).filter((x) => x[1].length !== 1).map((x) => x[0]);
        ck('les sept tournures de place sont lues, une par phrase',
            manquees.length === 0, manquees.join(' | ').slice(0, 110));
        const happees = (vu.non || []).filter((x) => x[1].length > 0)
            .map((x) => x[0] + ' → ' + x[1].join(','));
        ck('et les dix phrases sans place n\'en portent aucune',
            happees.length === 0, happees.join(' | ').slice(0, 130));
    }
    /* LA PORTE ÔTE LA PLACE, ET LA PHRASE DE L'ÉLÈVE RESTE ENTIÈRE. On vérifie
       sur le logiciel, pas sur le lecteur : la ligne 1 du panda doit tracer. */
    const place = await p.evaluate(async () => {
        try {
            app.entities = [];
            app.view.x = 0; app.view.y = 0; app.view.zoom = 1;
            if (app.cslOublier) app.cslOublier();
            app.executerConsigneAvec('Tracer au milieu de la page un point Q', undefined);
            await new Promise((r) => setTimeout(r, 170));
            const pts = (app.entities || []).filter((x) => x.constructor.name === 'Point')
                .map((x) => x.label);
            const garde = app.stepInstructions
                ? Object.values(app.stepInstructions).join(' ') : '';
            return { pts, garde };
        } catch (e) { return { erreur: String(e).slice(0, 90) }; }
    });
    ck('« Tracer au milieu de la page un point Q » trace enfin Q',
        !place.erreur && (place.pts || []).indexOf('Q') >= 0,
        place.erreur || JSON.stringify(place.pts));
    ck('et la consigne gardée dans le cahier porte encore la place',
        /milieu de la page/.test(place.garde || ''), (place.garde || '').slice(0, 70));

    /* 8 bis. LA PLACE NUE — CELLE QUI N'A PAS DE SUPPORT.
       Les deux listes ci-dessus exigent LES DEUX moitiés, la tournure et le
       support : « au milieu de la page ». C'est la bonne règle pour le LECTEUR
       de désignation. Mais le logiciel a un second lecteur de place, cslOu, et
       celui-là accepte la tournure NUE — « en bas à droite », « au milieu » —,
       parce que c'est ainsi qu'on parle. Les deux ne s'accordaient pas : la
       place nue était comprise comme une place, PUIS son mot restait dans la
       phrase et nommait un objet.

       MESURÉ AVANT LA RÉPARATION, et c'est une réponse fausse qui a l'air
       juste — la pire espèce, celle que ce dépôt pourchasse :

         « Place le point A en bas à droite »  → UNE DROITE, au bon endroit,
                                                 et aucun point A
         « Place le point A à droite »         → UNE DROITE
         « Trace le segment [AB] à droite »    → la droite (AB), alors que les
                                                 crochets disaient le contraire
         « Place le point A au milieu »        → « De quoi ? »

       La gauche marchait, la droite non : le mot « gauche » ne désigne aucun
       objet de géométrie, « droite » si. C'est ce déséquilibre qu'on mesure.

       ET IL FAUT MESURER LES DEUX CÔTÉS. Une sonde qui ne vérifierait que la
       disparition de la fausse droite resterait verte si l'on ôtait la place
       de la phrase AVANT de l'avoir lue — le point serait alors posé au centre,
       sans rien dire. On relit donc aussi OÙ le point est tombé. */
    console.log('\n8 bis. la place nue n\'est pas un objet');
    {
        const nue = await p.evaluate(async () => {
            const a = window.app;
            const essai = async (phrase) => {
                a.entities = [];
                if (a.cslOublier) a.cslOublier();
                if (a.consignesListe) a.consignesListe().length = 0;
                let msg = '', astuce = '';
                try {
                    const r = a.executerConsigneAvec(phrase, false) || {};
                    msg = r.message || ''; astuce = r.astuce || '';
                } catch (e) { return { phrase, erreur: String(e).slice(0, 80) }; }
                await new Promise((r) => setTimeout(r, 60));
                const pts = a.entities.filter((e) => e.constructor.name === 'Point');
                return {
                    phrase, msg, astuce,
                    sortes: [...new Set(a.entities.map((e) => e.constructor.name))],
                    labels: pts.map((e) => e.label).join(''),
                    x: pts.length ? Math.round(pts[0].x) : null,
                    y: pts.length ? Math.round(pts[0].y) : null
                };
            };
            const c = a.canvas.parentElement.getBoundingClientRect();
            const centre = await essai('Place le point A au centre');
            return {
                centre: centre,
                largeur: Math.round(c.width),
                bd: await essai('Place le point A en bas à droite'),
                d: await essai('Place le point A à droite'),
                hd: await essai('Place le point A en haut à droite'),
                hg: await essai('Place le point A en haut à gauche'),
                mi: await essai('Place le point A au milieu'),
                seg: await essai('Trace le segment [AB] à droite'),
                /* et les droites qui en sont vraiment, qu'on ne doit pas perdre */
                dr: await essai('Trace la droite (AB)'),
                dn: await essai('Trace la droite d'),
                dd: await essai('Trace la demi-droite [AB)'),
                deux: await essai('Trace les droites (AB) et (BC)'),
                par: await essai('Trace deux droites parallèles'),
                rel: await essai('Trace un point à droite de A')
            };
        });
        const pt = (o) => o && o.sortes && o.sortes.length === 1 && o.sortes[0] === 'Point';
        ck('« en bas à droite » pose un POINT, pas une droite',
            pt(nue.bd) && nue.bd.labels === 'A', (nue.bd.sortes || []).join(',') + ' ' + nue.bd.labels);
        ck('« à droite » seul aussi', pt(nue.d) && nue.d.labels === 'A',
            (nue.d.sortes || []).join(',') + ' ' + nue.d.labels);
        ck('« en haut à droite » aussi', pt(nue.hd) && nue.hd.labels === 'A',
            (nue.hd.sortes || []).join(','));
        ck('« au milieu » ne part plus chercher le milieu d\'un segment',
            pt(nue.mi) && nue.mi.labels === 'A', nue.mi.msg);
        ck('et « en haut à gauche », qui marchait, marche encore',
            pt(nue.hg) && nue.hg.labels === 'A', (nue.hg.sortes || []).join(','));
        /* LA PLACE EST TOUJOURS HONORÉE : c'est l'autre moitié de la mesure. */
        ck('le point va VRAIMENT à droite',
            nue.bd.x > nue.centre.x + nue.largeur * 0.1 && nue.d.x > nue.centre.x + nue.largeur * 0.1,
            'centre ' + nue.centre.x + ' · à droite ' + nue.d.x + ' · en bas à droite ' + nue.bd.x);
        ck('  et vraiment en bas, ou en haut', nue.bd.y > nue.centre.y && nue.hd.y < nue.centre.y,
            'centre y ' + nue.centre.y + ' · bas ' + nue.bd.y + ' · haut ' + nue.hd.y);
        ck('  et à gauche de l\'autre côté', nue.hg.x < nue.centre.x, nue.hg.x + ' < ' + nue.centre.x);
        ck('« le segment [AB] à droite » reste un SEGMENT',
            (nue.seg.sortes || []).indexOf('Segment') >= 0
            && (nue.seg.sortes || []).indexOf('Line') < 0, (nue.seg.sortes || []).join(','));

        /* ET LES VRAIES DROITES NE SONT PAS EMPORTÉES. Une réparation qui
           ôterait le mot « droite » partout coûterait plus cher que la panne. */
        ck('la droite (AB) est toujours une droite',
            (nue.dr.sortes || []).indexOf('Line') >= 0, (nue.dr.sortes || []).join(','));
        ck('la droite nommée (d) aussi', (nue.dn.sortes || []).indexOf('Line') >= 0,
            (nue.dn.sortes || []).join(','));
        ck('la demi-droite [AB) aussi', (nue.dd.sortes || []).indexOf('Ray') >= 0,
            (nue.dd.sortes || []).join(','));
        ck('les deux droites d\'un coup aussi', /2 droites/.test(nue.deux.msg || ''), nue.deux.msg);
        ck('et « deux droites parallèles » aussi',
            (nue.par.sortes || []).indexOf('ParallelLine') >= 0, (nue.par.sortes || []).join(','));

        /* « À DROITE DE A » N'EST PAS UNE PLACE DE LA FEUILLE : elle situe par
           rapport à un objet, et le logiciel ne sait pas encore la calculer.
           Il ne doit ni tracer une droite, ni faire comme si de rien n'était. */
        ck('« à droite de A » ne trace plus une droite',
            (nue.rel.sortes || []).indexOf('Line') < 0, (nue.rel.sortes || []).join(','));
        /* la remarque voyage dans « astuce » — la sonde la cherchait d'abord
           dans « message », et serait restée rouge sur un logiciel correct */
        ck('  et le logiciel DIT qu\'il ne l\'a pas honorée',
            /situe par rapport/.test(nue.rel.astuce || ''),
            (nue.rel.astuce || nue.rel.msg || '').slice(0, 76));
    }

    /* 9. LE PLURIEL — ET LE FAUX OBJET EST PIRE QUE LE SILENCE.
       MESURÉ AVANT : « Tracer les cercles de centres E et F et de rayon 2 cm »
       traçait UN cercle, sur un point A INVENTÉ, et répondait « Cercle de
       centre A de rayon 2 cm » — alors que E et F étaient déjà sur la feuille.
       Ce n'est donc pas un silence, comme je l'avais écrit : c'est une réponse
       fausse qui a l'air juste, et c'est bien plus difficile à voir pour un
       élève.

       LA CAUSE ÉTAIT DANS LA GRAMMAIRE : le lecteur ne voyait pas le cercle du
       tout dans cette phrase — il tombait sur le mot « rayon » pris pour une
       tête, parce que « cercles » n'était pas une tête et « de centres » pas
       une préposition. Deux entrées dans deux listes ont suffi.

       ON MESURE AUSSI LE REFUS. Quand un centre nommé n'existe pas, la bonne
       réponse n'est pas d'en inventer un : c'est de le dire. Une sonde qui ne
       vérifierait que le cas qui marche laisserait revenir le point inventé
       par la porte de service. */
    console.log('\n9. le pluriel, et le refus qui va avec');
    const plu = await p.evaluate(async () => {
        const U = 50 / (app.cmScale || 1);
        const essai = async (phrases) => {
            app.entities = [];
            app.view.x = 0; app.view.y = 0; app.view.zoom = 1;
            if (app.cslOublier) app.cslOublier();
            let rep = null;
            for (const ph of phrases) {
                try { rep = app.executerConsigneAvec(ph, undefined); } catch (e) { rep = { ok: false, message: 'LEVÉE ' + e.message }; }
                await new Promise((r) => setTimeout(r, 180));
            }
            return {
                rep: rep && typeof rep === 'object' ? { ok: !!rep.ok, message: String(rep.message || '') } : { ok: false, message: String(rep) },
                points: (app.entities || []).filter((x) => x.constructor.name === 'Point' && x.label).map((x) => x.label),
                cercles: (app.entities || []).filter((x) => x.constructor.name === 'Circle').map((x) => ({
                    centre: (x.p1 && x.p1.label) || null,
                    r: +(((x.p2 ? Math.hypot(x.p2.x - x.p1.x, x.p2.y - x.p1.y) : 0) / U).toFixed(2))
                }))
            };
        };
        try {
            return {
                deux: await essai(['Tracer le segment [EF] de 4 cm',
                                   'Tracer les cercles de centres E et F et de rayon 2 cm.']),
                mm: await essai(['Tracer le segment [GH] de 4 cm',
                                 'Tracer les cercles de centres G et H et de rayon 6 mm.']),
                absent: await essai(['Tracer les cercles de centres Y et Z et de rayon 2 cm.']),
                un: await essai(['Tracer le cercle de centre O et de rayon 6 cm.'])
            };
        } catch (e) { return { erreur: String(e).slice(0, 90) }; }
    });
    ck('le pluriel se mesure sans que la page l\'empêche', !plu.erreur, plu.erreur || '');
    if (!plu.erreur) {
        const d = plu.deux;
        ck('« les cercles de centres E et F » trace DEUX cercles',
            d.cercles.length === 2, JSON.stringify(d.cercles));
        ck('et ils sont centrés sur E et sur F, pas sur un point inventé',
            d.cercles.map((c) => c.centre).sort().join('') === 'EF'
            && d.points.sort().join('') === 'EF',
            'cercles ' + JSON.stringify(d.cercles.map((c) => c.centre)) + ' · points ' + JSON.stringify(d.points));
        ck('chacun au rayon demandé, 2 cm',
            d.cercles.every((c) => Math.abs(c.r - 2) < 0.06), JSON.stringify(d.cercles.map((c) => c.r)));
        ck('et la réponse nomme les deux centres, pas un seul',
            /E/.test(d.rep.message) && /F/.test(d.rep.message) && /[Cc]ercles/.test(d.rep.message),
            d.rep.message);
        /* LES MILLIMÈTRES COMPTENT : la feuille du panda dit « 6 mm » une
           ligne après avoir dit « 1 cm », et une lecture qui prendrait 6 pour
           des centimètres passerait inaperçue à l'œil. */
        ck('« de rayon 6 mm » vaut 0,6 cm et non 6',
            plu.mm.cercles.length === 2 && plu.mm.cercles.every((c) => Math.abs(c.r - 0.6) < 0.03),
            JSON.stringify(plu.mm.cercles.map((c) => c.r)));
        ck('un centre inconnu se DIT au lieu de s\'inventer',
            plu.absent.cercles.length === 0 && plu.absent.rep.ok === false
            && /ne connais pas/.test(plu.absent.rep.message),
            plu.absent.rep.message + ' · ' + JSON.stringify(plu.absent.cercles));
        ck('et le singulier n\'a pas bougé : un seul cercle, 6 cm',
            plu.un.cercles.length === 1 && Math.abs(plu.un.cercles[0].r - 6) < 0.06,
            JSON.stringify(plu.un.cercles));
    }

    /* 10. LE CERCLE SE DÉSIGNE AUSSI PAR SON NOM, ET DEUX NOMS POSENT DEUX
       POINTS. Mesuré avant : « Nommer A et B les points d'intersection de C1
       et C2 » refusait — « De quoi et de quoi ? » — alors que C1 et C2 étaient
       sur la feuille et leurs noms retenus. SIX tournures de la même phrase
       refusaient, et le SINGULIER aussi : ce n'était donc pas le double nom qui
       bloquait, comme je l'avais écrit, mais la désignation par nom.

       DEUX MANQUES DANS LA GRAMMAIRE, mesurés : « d'intersection de » n'était
       pas une préposition (la liste ne portait que « intersection de », sans
       l'élision), si bien que la tête « les points » était lue et toute la fin
       laissée dehors ; et un nom à chiffre était TRONQUÉ — « le cercle C1 »
       se lisait « le cercle C » en laissant « 1 » derrière.

       ET LE POINT-VIRGULE. Le découpeur de consignes connaissait la virgule et
       le point devant « il coupe », pas le point-virgule — que les énoncés de
       collège emploient plus que la virgule. Mesuré avant : la phrase perdait
       une moitié EN SILENCE, et pas toujours la même — le cercle sur l'une, le
       point sur l'autre. On vérifie les DEUX moitiés, sans quoi une sonde
       resterait verte en n'en gardant qu'une. */
    console.log('\n10. le nom du cercle, les deux noms, et le point-virgule');
    const nom = await p.evaluate(async () => {
        const U = 50 / (app.cmScale || 1);
        const essai = async (phrases) => {
            app.entities = [];
            app.view.x = 0; app.view.y = 0; app.view.zoom = 1;
            if (app.cslOublier) app.cslOublier();
            let rep = null;
            for (const ph of phrases) {
                try { rep = app.executerConsigneAvec(ph, undefined); } catch (e) { rep = { ok: false, message: 'LEVÉE ' + e.message }; }
                await new Promise((r) => setTimeout(r, 180));
            }
            const pt = {};
            (app.entities || []).forEach((x) => {
                if (x.constructor.name === 'Point' && x.label) pt[x.label] = { x: x.x / U, y: x.y / U };
            });
            return {
                rep: rep && typeof rep === 'object' ? { ok: !!rep.ok, message: String(rep.message || '') }
                                                    : { ok: false, message: String(rep) },
                pt,
                segs: (app.entities || []).filter((x) => x.constructor.name === 'Segment')
                    .map((x) => ((x.p1 || {}).label || '?') + ((x.p2 || {}).label || '?')),
                cercles: (app.entities || []).filter((x) => x.constructor.name === 'Circle').map((x) => ({
                    centre: (x.p1 && x.p1.label) || null,
                    r: +(((x.p2 ? Math.hypot(x.p2.x - x.p1.x, x.p2.y - x.p1.y) : 0) / U).toFixed(2))
                }))
            };
        };
        const socle = ['Tracer un segment [OQ] vertical de 6 cm de long.',
                       'Tracer le cercle C1 de centre O et de rayon 6 cm.',
                       'Tracer le cercle C2 de centre Q et de rayon 7 cm.'];
        try {
            return {
                nomme: await essai(socle.concat(["Nommer A et B les points d'intersection de C1 et C2."])),
                nommePluriel: await essai(socle.concat(["Nommer A et B les points d'intersection des cercles C1 et C2."])),
                unSeul: await essai(socle.concat(["Nommer A le point d'intersection de C1 et C2."])),
                inconnu: await essai(socle.concat(["Nommer A et B les points d'intersection de C7 et C8."])),
                placeI: await essai(socle.concat(["Place le point I intersection de C1 et C2"])),
                pv: await essai(['Tracer un segment [QA] de 5 cm.',
                                 'Tracer le segment [QA] ; placer dessus le point G tel que QG = 3 cm.'])
            };
        } catch (e) { return { erreur: String(e).slice(0, 90) }; }
    });
    ck('le nom du cercle se mesure sans que la page l\'empêche', !nom.erreur, nom.erreur || '');
    if (!nom.erreur) {
        const croise = (e) => !!(e.pt.A && e.pt.B);
        ck('« les points d\'intersection de C1 et C2 » pose A ET B',
            croise(nom.nomme), JSON.stringify(Object.keys(nom.nomme.pt)));
        /* LES DEUX POINTS SONT LES VRAIES CROISÉES, pas deux points quelconques
           portant les bons noms : on recalcule à part, sans rien demander au
           logiciel, et on exige qu'ils soient à 6 et 7 cm de O et de Q. */
        const bon = (e) => ['A', 'B'].every((n) => e.pt[n]
            && Math.abs(Math.hypot(e.pt[n].x - e.pt.O.x, e.pt[n].y - e.pt.O.y) - 6) < 0.12
            && Math.abs(Math.hypot(e.pt[n].x - e.pt.Q.x, e.pt[n].y - e.pt.Q.y) - 7) < 0.12);
        ck('et ils sont bien sur les deux cercles, à 6 cm de O et 7 cm de Q',
            bon(nom.nomme), JSON.stringify(nom.nomme.pt));
        ck('A et B sont deux points DISTINCTS',
            croise(nom.nomme) && Math.hypot(nom.nomme.pt.A.x - nom.nomme.pt.B.x,
                nom.nomme.pt.A.y - nom.nomme.pt.B.y) > 0.5,
            croise(nom.nomme) ? 'distance ' + Math.hypot(nom.nomme.pt.A.x - nom.nomme.pt.B.x,
                nom.nomme.pt.A.y - nom.nomme.pt.B.y).toFixed(2) : 'il en manque un');
        ck('« des cercles C1 et C2 » marche aussi', croise(nom.nommePluriel),
            JSON.stringify(Object.keys(nom.nommePluriel.pt)));
        /* UN SEUL NOM N'EN POSE QU'UN : la réparation ne doit pas se mettre à
           poser deux points partout où il y a deux solutions. */
        ck('« Nommer A le point d\'intersection » n\'en pose qu\'UN',
            !!nom.unSeul.pt.A && !nom.unSeul.pt.B, JSON.stringify(Object.keys(nom.unSeul.pt)));
        /* L'ÉPINGLE A SAUTÉ, ET C'EST ELLE QUI L'A DIT. Cette phrase posait
           aussi un point parasite nommé C — le « C » était pris dans « C1 », où
           il ne nomme pas un point mais un cercle. Le défaut était épinglé ici,
           avec sa promesse : « le jour où l'on réparera, CETTE assertion
           rougira, et il faudra la réécrire ». Elle a rougi toute seule, au
           premier lot qui suivait la réparation, en rendant ["A","O","Q"] là où
           elle exigeait A C O Q. C'est le seul rouge qu'on espère.

           MESURÉ, les deux versions côte à côte, même socle (segment [OQ] de
           6 cm, cercle C1 de centre O et 6 cm, cercle C2 de centre Q et 7 cm) :

               phrase                                      avant      après
               Nommer A le point d'intersection de C1 et C2  A C O Q   A O Q
               Place le point I intersection de C1 et C2     C I O Q   I O Q
               Nomme M le point d'intersection de C1 et C2   C M O Q   M O Q

           LES DEUX CHEMINS COMPTENT. « Nommer » et « Place » n'entrent pas par
           la même porte ; une sonde qui n'en mesurerait qu'un resterait verte
           avec la moitié du parasite en place. */
        ck('plus aucun C parasite : le nom du cercle C1 ne pose plus de point',
            Object.keys(nom.unSeul.pt).sort().join('') === 'AOQ',
            JSON.stringify(Object.keys(nom.unSeul.pt).sort()));
        ck('et pas davantage par « Place le point I » — l\'autre chemin',
            Object.keys(nom.placeI.pt).sort().join('') === 'IOQ',
            JSON.stringify(Object.keys(nom.placeI.pt).sort()));
        ck('et des cercles qui n\'existent pas se refusent au lieu de s\'inventer',
            !nom.inconnu.pt.A && !nom.inconnu.pt.B && nom.inconnu.rep.ok === false,
            nom.inconnu.rep.message.slice(0, 70) + ' · ' + JSON.stringify(Object.keys(nom.inconnu.pt)));
        /* LE POINT-VIRGULE : LES DEUX MOITIÉS. */
        ck('le point-virgule garde la première moitié — le segment [QA]',
            nom.pv.segs.filter((x) => x === 'QA' || x === 'AQ').length >= 1,
            JSON.stringify(nom.pv.segs));
        ck('et la seconde — le point G, à 3 cm de Q',
            !!nom.pv.pt.G && Math.abs(Math.hypot(nom.pv.pt.G.x - nom.pv.pt.Q.x,
                nom.pv.pt.G.y - nom.pv.pt.Q.y) - 3) < 0.15,
            nom.pv.pt.G ? 'QG = ' + Math.hypot(nom.pv.pt.G.x - nom.pv.pt.Q.x,
                nom.pv.pt.G.y - nom.pv.pt.Q.y).toFixed(2) : 'manque G');
    }

    /* 11. UN NOM CITÉ N'EST PAS UN NOM À POSER.
       Le défaut le plus grave que la feuille du panda ait fait sortir, et il
       était là bien avant elle. « il coupe le cercle C2 en deux points dont le
       plus près de Q est appelé C » : le Q que la phrase CITE était pris pour
       un nom à poser, et comme le code déplace un point dont le nom est déjà
       pris, le vrai Q partait sur une croisée. Mesuré : le cercle C3, de
       centre Q et de rayon 4 cm, se retrouvait avec un rayon de 7,87 cm, et
       toute la figure bâtie dessus suivait — sans un mot de refus.

       ET LE CHOIX ENTRE DEUX CROISÉES ÉTAIT DÉJÀ ÉCRIT. Le filtre savait lire
       « le plus près de » et « le plus loin de » ; il n'était jamais alimenté,
       la condition n'étant cherchée que dans les tournures en « tel que ».
       Les deux défauts avaient la même cause.

       ON MESURE LES DEUX SENS, et c'est la seconde moitié qui compte : non
       seulement le bon des deux points doit être pris, mais le point CITÉ ne
       doit PAS avoir bougé d'un millimètre. Une sonde qui ne vérifierait que
       le choix resterait verte alors que la figure se déforme. */
    console.log('\n11. un nom cité n\'est pas un nom à poser');
    const cite = await p.evaluate(async () => {
        const U = 50 / (app.cmScale || 1);
        const essai = async (phrases) => {
            app.entities = [];
            app.view.x = 0; app.view.y = 0; app.view.zoom = 1;
            if (app.cslOublier) app.cslOublier();
            let rep = null;
            for (const ph of phrases) {
                try { rep = app.executerConsigneAvec(ph, undefined); } catch (e) { rep = { ok: false, message: 'LEVÉE ' + e.message }; }
                await new Promise((r) => setTimeout(r, 180));
            }
            const pt = {};
            (app.entities || []).forEach((x) => {
                if (x.constructor.name === 'Point' && x.label) {
                    if (pt[x.label]) pt[x.label].combien++;
                    else pt[x.label] = { x: x.x / U, y: x.y / U, combien: 1 };
                }
            });
            const cercles = {};
            try {
                const m = app.cslMemoire().cercles || {};
                Object.keys(m).forEach((k) => {
                    const c = m[k];
                    cercles[k] = (c && c.p1 && c.p2)
                        ? +(Math.hypot(c.p2.x - c.p1.x, c.p2.y - c.p1.y) / U).toFixed(2) : null;
                });
            } catch (e) { /* la mémoire peut être vide : ce n'est pas une panne */ }
            return { rep: rep && typeof rep === 'object'
                ? { ok: !!rep.ok, message: String(rep.message || '') } : { ok: false, message: String(rep) },
                pt, cercles };
        };
        /* LA CONSTRUCTION DE LA FEUILLE, ET PAS UNE DE MON INVENTION. Mon
           premier socle mettait C2 au centre Q : les deux croisées étaient
           alors à 7 cm de Q TOUTES LES DEUX, si bien que « le plus près » et
           « le plus loin » donnaient le même point et que la sonde ne pouvait
           rien mesurer. C'est la sonde elle-même qui l'a dit, en rougissant. */
        const socle = ['Tracer un segment [OQ] vertical de 6 cm de long.',
                       'Placer le point P milieu de [OQ], puis le point R milieu de [OP].',
                       'Tracer le cercle C1 de centre O et de rayon 6 cm.',
                       'Tracer le cercle C2 de centre R et de rayon 7 cm.',
                       "Nommer A et B les points d'intersection de C1 et C2.",
                       'Tracer le cercle C3 de centre Q et de rayon 4 cm.'];
        try {
            return {
                avant: await essai(socle),
                pres: await essai(socle.concat(['Tracer le cercle de centre A et de rayon 3 cm ; il coupe le cercle C2 en deux points dont le plus près de Q est appelé C.'])),
                loin: await essai(socle.concat(['Tracer le cercle de centre A et de rayon 3 cm ; il coupe le cercle C2 en deux points dont le plus loin de Q est appelé C.']))
            };
        } catch (e) { return { erreur: String(e).slice(0, 90) }; }
    });
    ck('le nom cité se mesure sans que la page l\'empêche', !cite.erreur, cite.erreur || '');
    if (!cite.erreur) {
        const dQ = (e) => (e.pt.C && e.pt.Q)
            ? Math.hypot(e.pt.C.x - e.pt.Q.x, e.pt.C.y - e.pt.Q.y) : null;
        ck('la clause en « dont » pose bien C', !!cite.pres.pt.C,
            JSON.stringify(Object.keys(cite.pres.pt)));
        ck('et elle ne pose PAS un second Q',
            !!cite.pres.pt.Q && cite.pres.pt.Q.combien === 1,
            cite.pres.pt.Q ? 'Q compte ' + cite.pres.pt.Q.combien : 'Q a disparu');
        /* LE VRAI Q N'A PAS BOUGÉ : on le compare à sa place d'avant la phrase. */
        ck('le vrai Q n\'a pas bougé d\'un millimètre',
            !!cite.pres.pt.Q && !!cite.avant.pt.Q
            && Math.hypot(cite.pres.pt.Q.x - cite.avant.pt.Q.x,
                cite.pres.pt.Q.y - cite.avant.pt.Q.y) < 0.02,
            JSON.stringify([cite.avant.pt.Q, cite.pres.pt.Q]));
        /* ET LE CERCLE QUI S'APPUIE SUR LUI NON PLUS. C'est par là que le
           défaut se voyait : C3 passait de 4 cm à 7,87 cm. */
        ck('le cercle C3 fait toujours 4 cm, et non 7,87',
            Math.abs((cite.pres.cercles.C3 || 0) - 4) < 0.06,
            'C3 = ' + cite.pres.cercles.C3);
        /* LES DEUX SENS DU CHOIX : « le plus près » et « le plus loin » ne
           doivent pas donner le même point, sinon la condition n'est pas lue. */
        const dp = dQ(cite.pres), dl = dQ(cite.loin);
        ck('« le plus près de Q » et « le plus loin de Q » ne donnent pas le même point',
            dp !== null && dl !== null && dl - dp > 0.5,
            'près ' + (dp === null ? '?' : dp.toFixed(2)) + ' cm · loin '
            + (dl === null ? '?' : dl.toFixed(2)) + ' cm');
        ck('et c\'est bien le PLUS PRÈS qui est pris quand la phrase le dit',
            dp !== null && dl !== null && dp < dl,
            'près ' + (dp === null ? '?' : dp.toFixed(2)) + ' · loin '
            + (dl === null ? '?' : dl.toFixed(2)));
    }

    /* 12. LES TROIS MAILLONS, ET LE DESSIN COMME DERNIÈRE MESURE.
       Les deux dernières lignes de la feuille du panda n'ont demandé aucune
       famille nouvelle : trois maillons manquaient entre des pièces qui
       savaient déjà faire leur travail.

       « AVEC » JOINT COMME « ET », mais seulement pour ce qui se coupe :
       « l'intersection de la droite (OQ) AVEC le cercle C3 » est la tournure
       des énoncés, et la lecture s'arrêtait après (OQ). On vérifie AUSSI
       qu'il ne joint PAS ailleurs : « un triangle avec un angle droit » n'est
       pas une liste de deux valeurs, et une sonde qui n'exigerait que la
       première moitié laisserait passer un lecteur devenu glouton.

       LE CHOIX EN NÉGATIF ÉTAIT DÉJÀ ÉCRIT : le filtre savait trancher sur
       l'appartenance NIÉE à un segment ; la condition n'était simplement
       jamais lue après « qui », et la famille de l'intersection ne passait
       jamais par le filtre.

       « PLACER DESSUS » EST UN PRONOM. Mesuré avant : G naissait à 5 cm de Q
       — la bonne distance — mais à 4,47 cm du segment [QA]. La distance seule
       laisse le point tourner autour du cercle, et c'est le DESSIN qui l'a
       dit, pas la toise.

       ET L'AIGUILLAGE DU VERBE « COUPER » NE TESTAIT QUE LE SINGULIER, alors
       que la famille lisait déjà « coupent ». */
    console.log('\n12. avec, le choix en négatif, dessus, et le pluriel du verbe');
    const trois = await p.evaluate(async () => {
        const U = 50 / (app.cmScale || 1);
        const essai = async (phrases) => {
            app.entities = [];
            app.view.x = 0; app.view.y = 0; app.view.zoom = 1;
            if (app.cslOublier) app.cslOublier();
            let rep = null;
            for (const ph of phrases) {
                try { rep = app.executerConsigneAvec(ph, undefined); } catch (e) { rep = { ok: false, message: 'LEVÉE ' + e.message }; }
                await new Promise((r) => setTimeout(r, 185));
            }
            const pt = {};
            (app.entities || []).forEach((x) => {
                if (x.constructor.name === 'Point' && x.label) pt[x.label] = { x: x.x / U, y: x.y / U };
            });
            return { rep: rep && typeof rep === 'object'
                ? { ok: !!rep.ok, message: String(rep.message || '') } : { ok: false, message: String(rep) }, pt };
        };
        try {
            const lu = window.GM_DESIGNATION;
            const lire = (ph) => {
                for (let i = 0; i < ph.length; i++) { const d = lu.lire(ph, i); if (d) return d; }
                return null;
            };
            return {
                avec: (() => {
                    const d = lire("le point d'intersection de la droite (OQ) avec le cercle C3");
                    return d ? { valeurs: (d.complements[0] || { valeurs: [] }).valeurs.map((v) => v.texte),
                                 reste: d.reste ? d.reste.texte : null } : null;
                })(),
                pasAvec: (() => {
                    const d = lire('le triangle ABC avec un angle droit');
                    return d ? { sorte: d.sorte, complements: d.complements.length } : null;
                })(),
                negatif: await essai(['Tracer un segment [OQ] vertical de 6 cm de long.',
                                      'Tracer le cercle C3 de centre Q et de rayon 4 cm.',
                                      "Nommer S le point d'intersection de la droite (OQ) avec le cercle C3 qui n'appartient pas au segment [OQ]."]),
                dessus: await essai(['Tracer un segment [QA] de 8 cm.',
                                     'Tracer le segment [QA] ; placer dessus le point G tel que QG = 5 cm.']),
                pluriel: await essai(['Tracer un segment [QS] de 4 cm.',
                                      'Tracer les cercles de centres Q et S et de rayon 3 cm ; ils coupent [QS] en un point T.'])
            };
        } catch (e) { return { erreur: String(e).slice(0, 90) }; }
    });
    ck('les trois maillons se mesurent sans que la page l\'empêche', !trois.erreur, trois.erreur || '');
    if (!trois.erreur) {
        ck('« avec » joint les deux objets qui se coupent',
            !!trois.avec && trois.avec.valeurs.length === 2 && !trois.avec.reste,
            JSON.stringify(trois.avec));
        ck('et il ne joint PAS ailleurs — « un triangle avec un angle droit »',
            !!trois.pasAvec && trois.pasAvec.complements <= 1, JSON.stringify(trois.pasAvec));
        /* LE CHOIX EN NÉGATIF : S doit être à 4 cm de Q, sur (OQ), et DEHORS
           de [OQ] — donc de l'autre côté de Q que O. */
        const S = trois.negatif.pt.S, Q = trois.negatif.pt.Q, O = trois.negatif.pt.O;
        ck('« qui n\'appartient pas au segment [OQ] » prend bien celui du dehors',
            !!S && !!Q && !!O
            && Math.abs(Math.hypot(S.x - Q.x, S.y - Q.y) - 4) < 0.12
            && (S.y - O.y) * (S.y - Q.y) > 0,
            S ? 'QS = ' + Math.hypot(S.x - Q.x, S.y - Q.y).toFixed(2) + ' cm, du côté '
                + ((S.y - O.y) * (S.y - Q.y) > 0 ? 'dehors' : 'DEDANS') : 'manque S');
        /* « DESSUS » : la distance ET la place sur le segment. */
        const G = trois.dessus.pt.G, q2 = trois.dessus.pt.Q, A = trois.dessus.pt.A;
        const ecart = (G && q2 && A)
            ? Math.abs((G.x - q2.x) * (A.y - q2.y) - (G.y - q2.y) * (A.x - q2.x))
                / Math.hypot(A.x - q2.x, A.y - q2.y) : null;
        ck('« placer dessus » met G à 5 cm de Q — la distance était déjà juste',
            !!G && Math.abs(Math.hypot(G.x - q2.x, G.y - q2.y) - 5) < 0.12,
            G ? 'QG = ' + Math.hypot(G.x - q2.x, G.y - q2.y).toFixed(2) : 'manque G');
        ck('ET SUR LE SEGMENT [QA] — c\'est cette moitié-là qui manquait',
            ecart !== null && ecart < 0.12,
            ecart === null ? 'manque G' : 'écart au segment ' + ecart.toFixed(2) + ' cm');
        /* LE PLURIEL DU VERBE : « ils coupent » doit poser T sur [QS]. */
        const T = trois.pluriel.pt.T, q3 = trois.pluriel.pt.Q, S3 = trois.pluriel.pt.S;
        const surQS = (T && q3 && S3)
            ? Math.abs((T.x - q3.x) * (S3.y - q3.y) - (T.y - q3.y) * (S3.x - q3.x))
                / Math.hypot(S3.x - q3.x, S3.y - q3.y) : null;
        ck('« ILS coupent [QS] en un point T » pose T sur [QS]',
            surQS !== null && surQS < 0.12,
            surQS === null ? 'manque T' : 'écart au segment ' + surQS.toFixed(2) + ' cm');
    }

    /* 13. LE PLURIEL, QUATRE FOIS LA MÊME FAUTE.
       Mesuré avant, sur des phrases qu'une feuille de classe écrit sans y
       penser — et les quatre répondaient OK :

         « de centres A, B et C »        → UN cercle, de centre D INVENTÉ
         « de rayons 2 cm et 3 cm »      → deux cercles de 2 cm
         « les perpendiculaires à (AB) passant par A et B » → UNE droite
         « les parallèles à (AB)… »      → la droite (AB) ELLE-MÊME
         « Marquer les angles A et B »   → TROIS angles marqués

       Aucune ne refusait. Une consigne qui en nomme trois et en trace un,
       en disant « OK », est pire qu'un refus : l'élève corrige sa figure,
       pas sa phrase.

       LA RACINE EST UNE SEULE : le lecteur joignait les valeurs sur « et »
       et sur rien d'autre. La virgule ne se LIT même pas ici — sauterBlancs
       la jette avec les blancs — et mon premier essai, qui testait le
       caractère à l'arrivée, a donné ZERO rouge : il faut regarder ce qui a
       été sauté.

       CHAQUE MOITIÉ COMPTE DOUBLE ICI : un joignage trop large avalerait la
       phrase suivante, et un pluriel trop large détruirait le singulier. */
    console.log('\n13. le pluriel : la virgule, deux rayons, deux droites, deux angles');
    const plur = await p.evaluate(async () => {
        const U = 50 / (app.cmScale || 1);
        const essai = async (phrases) => {
            app.entities = [];
            app.view.x = 0; app.view.y = 0; app.view.zoom = 1;
            if (app.cslOublier) app.cslOublier();
            await new Promise((r) => setTimeout(r, 120));
            let rep = null;
            for (const ph of phrases) {
                try { rep = app.executerConsigneAvec(ph, undefined); }
                catch (e) { rep = { ok: false, message: 'LEVÉE ' + e.message }; }
                await new Promise((r) => setTimeout(r, 185));
            }
            const t = {};
            (app.entities || []).forEach((e) => { t[e.constructor.name] = (t[e.constructor.name] || 0) + 1; });
            return { ok: !!(rep && rep.ok), msg: String((rep && rep.message) || rep),
                types: t,
                rayons: (app.entities || []).filter((e) => e.constructor.name === 'Circle')
                    .map((e) => +((e.p2 ? Math.hypot(e.p2.x - e.p1.x, e.p2.y - e.p1.y) : 0) / U).toFixed(2)) };
        };
        try {
            const lu = window.GM_DESIGNATION;
            const vals = (ph, prep) => {
                for (let i = 0; i < ph.length; i++) {
                    const d = lu.lire(ph, i);
                    if (!d) continue;
                    const c = (d.complements || []).find((x) => x.prep === prep);
                    if (c) return (c.valeurs || []).map((v) => v.texte);
                }
                return null;
            };
            return {
                virgule: vals('les cercles de centres A, B et C et de rayon 2 cm', 'centre'),
                pasVirgule: vals('le cercle de centre A, puis tracer le segment [BC]', 'centre'),
                deuxRayons: vals('les cercles de centres A et B et de rayons 2 cm et 3 cm', 'rayon'),
                troisCentres: await essai(['Placer les points A, B et C.',
                    'Tracer les cercles de centres A, B et C et de rayon 2 cm.']),
                rayonsPaires: await essai(['Tracer le segment [AB] de 6 cm.',
                    'Tracer les cercles de centres A et B et de rayons 2 cm et 3 cm.']),
                rayonUnique: await essai(['Tracer le segment [AB] de 6 cm.',
                    'Tracer les cercles de centres A et B et de rayon 2 cm.']),
                rayonsFaux: await essai(['Tracer le segment [AB] de 6 cm.',
                    'Tracer les cercles de centres A et B et de rayons 2 cm, 3 cm et 4 cm.']),
                perpPluriel: await essai(['Placer les points A, B et C.', 'Tracer la droite (AB).',
                    'Tracer les perpendiculaires a (AB) passant par A et B.']),
                parPluriel: await essai(['Placer les points A, B, C et D.', 'Tracer la droite (AB).',
                    'Tracer les paralleles a (AB) passant par C et D.']),
                perpSingulier: await essai(['Placer les points A, B et C.', 'Tracer la droite (AB).',
                    'Tracer la perpendiculaire a (AB) passant par C.']),
                anglesNommes: await essai(['Tracer le triangle ABC tel que AB = 5 cm, BC = 6 cm et AC = 7 cm.',
                    'Marquer les angles A et B.']),
                anglesTous: await essai(['Tracer le triangle ABC tel que AB = 5 cm, BC = 6 cm et AC = 7 cm.',
                    'Marquer les angles du triangle ABC.']),
                anglesSansNom: await essai(['Tracer le carre ABCD de cote 4 cm.', 'Marquer les angles droits.'])
            };
        } catch (e) { return { erreur: String(e).slice(0, 90) }; }
    });
    ck('le pluriel se mesure sans que la page l\'empêche', !plur.erreur, plur.erreur || '');
    if (!plur.erreur) {
        ck('la virgule joint : « de centres A, B et C » donne TROIS centres',
            !!plur.virgule && plur.virgule.length === 3, JSON.stringify(plur.virgule));
        ck('et elle ne joint PAS ce qui n\'est pas une valeur',
            !!plur.pasVirgule && plur.pasVirgule.length === 1, JSON.stringify(plur.pasVirgule));
        ck('« de rayons 2 cm et 3 cm » donne DEUX rayons',
            !!plur.deuxRayons && plur.deuxRayons.length === 2, JSON.stringify(plur.deuxRayons));
        ck('trois centres font trois cercles — et aucun point inventé',
            plur.troisCentres.ok && (plur.troisCentres.types.Circle || 0) === 3
            && (plur.troisCentres.types.Point || 0) === 6,
            JSON.stringify(plur.troisCentres.types) + ' ' + plur.troisCentres.msg.slice(0, 60));
        ck('les deux rayons se rangent en face des deux centres',
            plur.rayonsPaires.ok && plur.rayonsPaires.rayons.length === 2
            && Math.abs(plur.rayonsPaires.rayons[0] - 2) < 0.06
            && Math.abs(plur.rayonsPaires.rayons[1] - 3) < 0.06,
            JSON.stringify(plur.rayonsPaires.rayons));
        ck('ET UN SEUL RAYON VAUT ENCORE POUR TOUS — la seconde moitié',
            plur.rayonUnique.ok && plur.rayonUnique.rayons.join('/') === '2/2',
            JSON.stringify(plur.rayonUnique.rayons));
        ck('trois rayons pour deux centres se REFUSENT, au lieu d\'en jeter un',
            !plur.rayonsFaux.ok && !(plur.rayonsFaux.types.Circle || 0),
            plur.rayonsFaux.msg.slice(0, 80));
        ck('« les perpendiculaires à (AB) passant par A et B » en trace DEUX',
            (plur.perpPluriel.types.PerpendicularLine || 0) === 2,
            JSON.stringify(plur.perpPluriel.types) + ' ' + plur.perpPluriel.msg.slice(0, 50));
        ck('« les parallèles » aussi — elles traçaient (AB) ELLE-MÊME',
            (plur.parPluriel.types.ParallelLine || 0) === 2,
            JSON.stringify(plur.parPluriel.types) + ' ' + plur.parPluriel.msg.slice(0, 50));
        ck('ET LE SINGULIER N\'EN TRACE QU\'UNE — la seconde moitié',
            (plur.perpSingulier.types.PerpendicularLine || 0) === 1,
            JSON.stringify(plur.perpSingulier.types));
        ck('« Marquer les angles A et B » en marque DEUX, pas trois',
            (plur.anglesNommes.types.Angle || 0) === 2,
            JSON.stringify(plur.anglesNommes.types) + ' ' + plur.anglesNommes.msg.slice(0, 50));
        ck('« les angles du triangle ABC » en marque TROIS — la seconde moitié',
            (plur.anglesTous.types.Angle || 0) === 3,
            JSON.stringify(plur.anglesTous.types) + ' ' + plur.anglesTous.msg.slice(0, 50));
        ck('et sans aucun nom, la dernière figure répond encore — quatre angles',
            (plur.anglesSansNom.types.Angle || 0) === 4,
            JSON.stringify(plur.anglesSansNom.types) + ' ' + plur.anglesSansNom.msg.slice(0, 50));
    }

    console.log('\n' + (fail ? fail + ' RATÉ(S)' : 'tout passe'));
    await navigateur.close();
    process.exit(fail ? 1 : 0);
})();
