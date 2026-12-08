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

    /* 5. BRANCHÉ PAR UNE SEULE PORTE, ET ON LA COMPTE.
       La brique a d'abord été posée branchée NULLE PART — c'était la seule
       façon honnête de la glisser sous 232 réponses qui marchent. Elle sert
       maintenant UNE famille, perpendiculaire et parallèle, et la règle a
       changé de forme sans changer de fond : tout passe par une porte unique,
       « cslLireObliqueAuLecteur », et le lecteur n'est lu NULLE PART ailleurs
       dans l'application. Une famille de plus devra ouvrir SA porte, nommée,
       et ce compte-ci deviendra rouge — c'est voulu : on ne branche pas une
       grammaire par inadvertance. */
    console.log('\n5. branché par une seule porte');
    const html = fs.readFileSync(path.resolve(RACINE, 'index.html'), 'utf8');
    const mentions = (html.match(/GM_DESIGNATION|LecteurDeDesignation/g) || []);
    console.log('       mentions de GM_DESIGNATION : ' + mentions.length);
    /* Le corps du lecteur est mis de côté : on ne juge que ce qui l'appelle. */
    const sansLeLecteur = html.replace(
        /class LecteurDeDesignation[\s\S]*?window\.GM_DESIGNATION = new LecteurDeDesignation\(\);/, '');
    const lectures = (sansLeLecteur.match(/GM_DESIGNATION/g) || []).length;
    const portes = (sansLeLecteur.match(/cslLireObliqueAuLecteur\s*\(/g) || []).length;
    console.log('       lectures hors du lecteur : ' + lectures + ' · appels de la porte : ' + portes);
    ck('le lecteur n\'est lu qu\'à trois endroits — la porte et ses deux gardes',
        lectures === 3, String(lectures));
    ck('la porte est déclarée une fois et appelée deux fois', portes === 3, String(portes));
    /* LA PORTE NE REND QUE DU TEXTE. Si elle rendait des objets, la grammaire
       se mettrait à décider, et une brique qui décide ne se retire plus. */
    const corpsPorte = (sansLeLecteur.match(/cslLireObliqueAuLecteur\(brut\)\s*\{[\s\S]*?\n            \}/) || [''])[0];
    const posePas = !/addEntity|new (?:Point|Line|Segment|Parallel|Perpendicular)/.test(corpsPorte);
    ck('la porte existe et ne pose aucun objet', corpsPorte.length > 0 && posePas,
        !corpsPorte.length ? 'corps introuvable' : (posePas ? '' : 'elle pose un objet'));
    ck('et la médiatrice ne passe pas par elle',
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

    console.log('\n' + (fail ? fail + ' RATÉ(S)' : 'tout passe'));
    await navigateur.close();
    process.exit(fail ? 1 : 0);
})();
