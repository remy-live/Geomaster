/* CE QU'ON DIT VRAIMENT À VOIX HAUTE DEVANT UNE CLASSE.
 *
 * « Essaie de penser à beaucoup de cas de figure de phrases qu'on dit
 *   naturellement à l'oral. »
 *
 * Cette sonde n'est pas une liste de fonctionnalités : c'est un RELEVÉ DE
 * PAROLE. Cent soixante-dix phrases comme elles sortent d'une bouche devant un
 * tableau — avec les « alors », les « bon », les « euh », les « tu peux », les
 * répétitions que la reconnaissance recopie fidèlement, les nombres dits en
 * lettres, et les dix façons de demander la même chose.
 *
 * LE PREMIER RELEVÉ A DONNÉ 96 SUR 124. Ce n'étaient pas des fonctions
 * manquantes : le moteur savait presque tout faire. C'étaient des TOURNURES
 * qu'il ne reconnaissait pas, et une phrase qu'on ne devine pas n'existe pas.
 *
 *   « le cercle de centre O QUI PASSE PAR A »   → passant par
 *   « la perpendiculaire à (AB) EN A »          → la tournure de l'école
 *   « trace LE RAYON OA »                       → un segment, dit autrement
 *   « MONTRE-MOI tout »                         → deux mots, et la vue devenait
 *                                                 un rejeu d'animation
 *   « RECADRE »                                 → le synonyme le plus court
 *   « ÉCRIS les longueurs »                     → le mot du bouton lui-même
 *   « COMBIEN MESURE l'angle ABC »              → classé en remarque
 *   « TOURNE le triangle de 90° autour de A »   → traçait le triangle, et rien
 *                                                 d'autre, sans le dire
 *   « RELIE LES POINTS A et B »                 → « A, B existent déjà »
 *   « RÉTABLIS »                                → on pouvait annuler, pas refaire
 *
 * ET TROIS BÂTISSEURS REFUSAIENT CE QUE LEURS VOISINS ACCEPTAIENT. Sur une
 * feuille vide, « Trace le segment [AB] » pose A et B ; « Place le milieu de
 * [AB] » répondait « Je ne connais pas A ». Même feuille, mêmes lettres, deux
 * réponses opposées. La règle appliquée est celle que ce fichier s'était déjà
 * donnée pour « trace les bissectrices du triangle KLM » : ON NE POSE QUE SI
 * AUCUN DES DEUX N'EXISTE — sinon l'on déplacerait la figure de quelqu'un, ou
 * l'on couvrirait une lettre mal entendue — ET ON LE DIT.
 *
 * CHAQUE PHRASE SUPPOSE SON CONTEXTE, et le premier jet de cette mesure n'en
 * tenait pas compte : on posait A, B, C d'avance, si bien que « place le point
 * A » répondait « A existe déjà » — un refus juste, compté comme un défaut. On
 * ne prépare donc que ce que la phrase désigne.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

const CORPUS = [
/* --- 1. tournures de maître, autour du même acte --- */
['place le point A', /point A/i],
['place un point A', /point A/i],
['mets le point A', /point A/i],
['mets un point A', /point A/i],
['tu mets un point A', /point A/i],
['on met un point A', /point A/i],
['place moi le point A', /point A/i],
['trace moi le segment AB', /segment/i],
['tu me traces le segment AB', /segment/i],
['je voudrais le segment AB', /segment/i],
['j aimerais un cercle de centre O et de rayon 5 cm', /cercle/i],
['il faut tracer le segment AB', /segment/i],
['on va tracer le segment AB', /segment/i],
['on trace le segment AB', /segment/i],
['alors on trace le segment AB', /segment/i],
['bon alors trace le segment AB', /segment/i],
['allez trace le segment AB', /segment/i],
['hop un cercle de centre O et de rayon 3 cm', /cercle/i],
['vas y trace un triangle ABC', /triangle/i],
['peux tu tracer le segment AB', /segment/i],
['tu peux me tracer un carré ABCD', /carr/i],
['s il te plaît trace le segment AB', /segment/i],
['dessine le segment AB', /segment/i],
['fais un cercle de centre O et de rayon 4 cm', /cercle/i],
['construis le triangle ABC', /triangle/i],
['montre un triangle ABC', /triangle/i],

/* --- 2. hésitations et scories de la reconnaissance --- */
['euh place le point A', /point A/i],
['alors euh trace le segment AB', /segment/i],
['trace trace le segment AB', /segment/i],
['place le le point A', /point A/i],
['voilà trace un triangle ABC', /triangle/i],
['donc trace un triangle ABC', /triangle/i],
['et maintenant trace le segment AB', /segment/i],
['ensuite trace le segment AB', /segment/i],
['après tu traces le segment AB', /segment/i],
['et puis un cercle de centre O et de rayon 2 cm', /cercle/i],

/* --- 3. le cercle, comme on en parle --- */
['trace un cercle de centre O et de rayon 5 cm', /cercle/i],
['trace le cercle de centre O qui passe par A', /cercle/i],
['trace un cercle qui passe par A de centre O', /cercle/i],
['trace un cercle de 5 cm de rayon de centre O', /cercle/i],
['trace un cercle dont le centre est O et le rayon 5 cm', /centre O/i],
/* LE RAYON SE DONNE AUSSI PAR UN SEGMENT — « il n'a pas compris "trace un
   cercle de centre A et de rayon [AB]" », la tournure du manuel. Le moteur
   écrit la lisait déjà ; c'est la DICTÉE qui abandonnait faute de nombre après
   « rayon », et rendait la phrase brute, en minuscules, que le moteur ne sait
   plus relire. On exige donc la phrase ÉCRITE, crochets compris : c'est elle
   qui dit que les deux lettres ont été lues comme des points. */
['trace un cercle de centre A et de rayon AB', /de rayon \[AB\]/i],
['trace un cercle de centre A et de rayon A B', /de rayon \[AB\]/i],
['trace un cercle de centre A de rayon AB', /de rayon \[AB\]/i],
['trace le cercle de centre B et de rayon BC', /de rayon \[BC\]/i],
['trace un cercle de rayon 5 cm et de centre O', /cercle/i],
['place un point A sur le cercle', /A/],
['place un point sur le cercle', /sur le cercle/i],
['mets un point B sur ce cercle', /B/],
['trace un rayon de ce cercle', /rayon/i],
['trace le rayon OA', /rayon|segment/i],
['trace une corde de ce cercle', /corde/i],
['trace un diamètre de ce cercle', /diam/i],
['trace le diamètre de ce cercle', /diam/i],
['trace un arc de ce cercle', /arc/i],
['trace la tangente au cercle en A', /tangente/i],
['trace un cercle et son diamètre', /diam/i],
['trace un cercle et son rayon', /rayon/i],

/* --- 4. droites, segments, demi-droites --- */
['trace la droite AB', /droite|\(AB\)/i],
['trace la droite qui passe par A et B', /droite|\(AB\)/i],
['trace la demi droite AB', /demi|\[AB\)/i],
['trace le segment qui va de A à B', /segment/i],
['relie A et B', /reli/i],
['relie les points A et B', /reli/i],
['joins A et B', /reli/i],
['trace un segment de 5 cm', /segment/i],
['trace un segment AB de 5 cm', /segment/i],
['trace un segment AB qui mesure 5 cm', /segment/i],
['trace AB égal 5 cm', /segment|AB/i],

/* --- 5. perpendiculaires, parallèles, remarquables --- */
['trace la perpendiculaire à AB passant par A', /perpendic/i],
['trace la perpendiculaire à la droite AB qui passe par A', /perpendic/i],
/* le motif NOMME le point : « perpendiculaire » seul passait même quand la
   tournure « en A » était sabotée — la sonde ne mesurait rien. */
['trace une perpendiculaire à AB en A', /perpendiculaire à \(AB\) passant par A/i],
['trace une parallèle à AB en C', /parall\S*\s+à\s+\(AB\)\s+passant par C/i],
['trace la parallèle à AB passant par C', /parall/i],
['trace la parallèle à AB qui passe par C', /parall/i],
['trace la médiatrice de AB', /diatrice/i],
['trace la médiatrice du segment AB', /diatrice/i],
['trace la bissectrice de l angle ABC', /bissectrice/i],
['trace les médiatrices du triangle ABC', /diatrice/i],
['trace les hauteurs du triangle ABC', /hauteur/i],
['place le milieu de AB', /milieu/i],
['place le milieu du segment AB', /milieu/i],
['place I le milieu de AB', /milieu/i],
['marque le milieu de AB', /milieu/i],

/* --- 6. figures, comme on les commande --- */
['trace un triangle ABC', /triangle/i],
['trace un triangle isocèle en A', /triangle|isoc/i],
['trace un triangle rectangle en A', /triangle|rectangle/i],
['trace un triangle équilatéral de 4 cm de côté', /triangle|quilat/i],
['trace un carré de 5 cm de côté', /carr/i],
['trace un carré ABCD de côté 5 cm', /carr/i],
['trace un rectangle de 5 cm sur 3 cm', /rectangle/i],
['trace un rectangle de 5 cm de long et 3 cm de large', /rectangle/i],
['trace un losange ABCD', /losange/i],
['trace un triangle et ses médiatrices', /diatrice/i],
['trace un carré et ses diagonales', /diagonale/i],
['trace un triangle ABC puis ses hauteurs', /hauteur/i],

/* --- 7. couleur, place, style --- */
['trace un carré bleu', /bleu/i],
['trace un triangle rouge', /rouge/i],
['trace un cercle en vert', /vert/i],
['place un point A en haut à gauche', /point A/i],
['trace un triangle au centre', /triangle/i],
['trace un carré en pointillés', /carr/i],

/* --- 8. la vue, à l oral --- */
['zoome', /zoom/i],
['zoome un peu', /zoom/i],
['dézoome', /zoom/i],
['agrandis', /zoom/i],
['montre tout', /visible/i],
['montre moi tout', /visible/i],
['recadre', /visible/i],
['taille normale', /zoom/i],
['remets à cent pour cent', /zoom/i],

/* --- 9. le lecteur, à l oral --- */
['rejoue', /rejoue/i],
['rejoue en boucle', /boucle/i],
['remontre moi', /rejoue/i],
['repasse le', /rejoue/i],
['remets le en boucle', /boucle/i],
['arrête la boucle', /boucle/i],
['une seule fois', /boucle/i],
['stop', /arrêt/i],

/* --- 10. les outils, annoncés --- */
['avec la règle trace le segment AB', /segment/i],
['les instruments de géométrie trace un triangle', /triangle/i],
['prends ton compas et trace un cercle de centre O et de rayon 3 cm', /cercle/i],
['sors tes instruments et trace le triangle ABC', /triangle/i],
['au compas trace la médiatrice de AB', /diatrice/i],
['à la règle et au compas trace un triangle ABC', /triangle/i],

/* --- 12. angles, mesures, codages --- */
['trace un angle de 40 degrés', /angle/i],
['trace un angle ABC de 40 degrés', /angle/i],
['mesure l angle ABC', /angle|mesure/i],
['combien mesure l angle ABC', /angle|mesure/i],
['affiche la longueur AB', /longueur|AB/i],
['écris les longueurs', /longueur/i],
['code l angle droit en B', /angle|droit|cod/i],
['code les longueurs égales', /cod|longueur/i],
['marque l angle droit en A', /angle|droit|cod/i],

/* --- 13. symétrie, translation, rotation --- */
['trace le symétrique de A par rapport à B', /sym/i],
['trace le symétrique du triangle ABC par rapport à la droite AB', /sym/i],
['fais la symétrie du triangle ABC par rapport à B', /sym/i],
['translate le triangle ABC', /transl/i],
['tourne le triangle ABC de 90 degrés autour de A', /rotation|tourn/i],

/* --- 14. encore du parler de classe --- */
['bon on va faire un triangle ABC', /triangle/i],
['alors maintenant le milieu de AB', /milieu/i],
['donc on trace la médiatrice de AB', /diatrice/i],
['et là tu me traces un cercle de centre O et de rayon 4 cm', /cercle/i],
['attends trace plutôt un carré ABCD', /carr/i],
['non trace un triangle ABC', /triangle/i],
['oui trace le segment AB', /segment/i],
['voilà un cercle de centre O et de rayon 3 cm', /cercle/i],
['je veux un triangle ABC', /triangle/i],
['il me faut un carré de 5 cm de côté', /carr/i],
['on aurait besoin d un cercle de centre O et de rayon 2 cm', /cercle/i],
['tu peux me mettre le milieu de AB', /milieu/i],
['mets moi la médiatrice de AB', /diatrice/i],
['fais moi voir la médiatrice de AB', /diatrice/i],

/* --- 15. la politesse et le bruit --- */
['s il vous plaît trace le segment AB', /segment/i],
['merci de tracer le segment AB', /segment/i],
['géomaster trace le segment AB', /segment/i],
['géomaster place le point A', /point A/i],
['hein trace le segment AB', /segment/i],
['pardon trace le segment AB', /segment/i],

/* --- 16. nombres dits comme on les dit --- */
['trace un cercle de centre O et de rayon cinq centimètres', /cercle/i],
['trace un segment AB de quatre centimètres', /segment/i],
['trace un carré de trois centimètres de côté', /carr/i],
['trace un segment de 4 cm 5', /segment/i],
['trace un segment AB de 4 virgule 5 cm', /segment/i],
['trace un angle de quarante degrés', /angle/i],

/* --- 17. les tournures négatives et correctives --- */
['efface le dernier', /annul|retour|effac/i],
['annule ça', /annul|retour/i],
['reviens en arrière deux fois', /annul|retour/i],
['refais le', /tabli/i],
['rétablis', /tabli/i],
['remets ce que tu viens d annuler', /tabli/i],

/* --- 11. effacer, annuler --- */
['efface tout', /effac|vide/i],
['annule', /annul|retour/i],
['reviens en arrière', /annul|retour/i],
['supprime tout', /effac|vide/i],
];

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
    });

    const r = await page.evaluate((CORPUS) => {
        const a = window.app;
        const out = [];
        CORPUS.forEach(([phrase, motif]) => {
            a.entities = []; a.historyPast = []; a.historyFuture = [];
            if (a.consignesListe) a.consignesListe().length = 0;
            if (a.cslOublier) a.cslOublier();
            if (a.isLooping) a.toggleLoop();
            const prep = (p) => { try { a.executerConsigneAvec(p, false); } catch (e) { void e; } };
            if (/\b(?:code[rz]?|codes|marque|affiche|mesure|combien|longueurs?|sym[ée]tri|sym[ée]trique|translate|tourne|[ée]cris)\b/.test(phrase)
                && !/^(?:trace|dessine|construis)\b/.test(phrase)) prep('Trace le triangle ABC');
            if (/\b(?:rejoue|relance|repasse|rembobine|boucle|stop|remets)\b/.test(phrase)) prep('Trace le triangle ABC');
            if (/\b(?:ce|du|au|le|la)\s+cercle\b/.test(phrase)) {
                prep('Trace un cercle de centre O et de rayon 5 cm');
                if (/tangente/.test(phrase)) prep('Place le point A sur le cercle');
            }
            /* « DE RAYON AB » PRÉSUPPOSE QUE AB EXISTE : c'est un segment de la
               figure qu'on reporte au compas, pas une mesure. On donne donc à la
               phrase la figure qu'elle suppose — celle de la capture, un carré. */
            if (/\brayon\s+[A-Za-z]\s?[A-Za-z]\b/.test(phrase)) prep('Trace un carre ABCD de cote 5 cm');
            if (/\b(?:annul|r[ée]tabli|refais)\b/.test(phrase)) { prep('Trace le segment [AB]'); a.undo(); }
            let res;
            try { res = a.consigneDictee(phrase); }
            catch (e) { out.push({ phrase, boum: e.message }); return; }
            try { a.stopAnimation(); } catch (e) { void e; }
            const msg = (res && res.message) || '';
            out.push({ phrase, msg,
                bon: new RegExp(motif.source, motif.flags).test(msg) });
        });
        return out;
    }, CORPUS.map(([p, m]) => [p, { source: m.source, flags: m.flags }]));

    const rates = r.filter(x => x.boum || !x.bon);
    console.log('\n  ' + (r.length - rates.length) + ' phrases comprises sur ' + r.length);
    rates.slice(0, 20).forEach(x => ck('« ' + x.phrase + ' »', false,
        x.boum ? 'BOUM ' + x.boum : (x.msg || '(rien)').slice(0, 64)));
    ck('tout le corpus oral passe', rates.length === 0,
        rates.length ? rates.length + ' phrase(s) perdue(s)' : r.length + ' sur ' + r.length);

    /* LE RAYON DONNÉ PAR UN SEGMENT SE JUGE SUR LA PHRASE ÉCRITE, pas sur la
       réponse : c'est là qu'on voit si les deux lettres ont été lues comme des
       points — et surtout si un MOT a été pris pour des points. Le ramasseur
       ordinaire lisait « de rayon DE centre O » et en tirait « [DE] ». */
    console.log('\n=== ce que la dictée écrit d\'un rayon ===');
    const RAYONS = [
        [[], 'trace un cercle de centre a et de rayon ab', /de rayon \[AB\]$/],
        [[], 'trace un cercle de centre a et de rayon a b', /de rayon \[AB\]$/],
        [[], 'trace un cercle de centre a et de rayon du segment ab', /de rayon \[AB\]$/],
        /* LA RÉGRESSION QU'IL NE FAUT PAS REPRENDRE : ici « de » n'est pas
           deux points, et la phrase doit repartir ENTIÈRE au moteur, qui sait
           lire « 5 cm de rayon ». */
        [[], 'trace un cercle de 5 cm de rayon de centre o', /5 cm de rayon de centre o$/],
        [[], 'trace un cercle de centre o et de rayon 5 cm', /de rayon 5 cm$/],
        /* « ON » EST UN MOT AVANT D'ÊTRE DEUX POINTS — sauf si la feuille les
           porte tous les deux. La même phrase, deux figures, deux lectures. */
        [['Trace un cercle de centre O et de rayon 5 cm'],
            'trace un cercle de centre a et de rayon on', /rayon on$/],
        [['Trace un triangle ONM'],
            'trace un cercle de centre m et de rayon on', /de rayon \[ON\]$/]
    ];
    const rr = await page.evaluate((RAYONS) => {
        const a = window.app;
        return RAYONS.map(([prep, phrase, _m]) => {
            a.entities = []; a.historyPast = [];
            if (a.consignesListe) a.consignesListe().length = 0;
            if (a.cslOublier) a.cslOublier();
            (prep || []).forEach(q => { try { a.executerConsigneAvec(q, false); } catch (e) { void e; } });
            const co = a.consigneLettres ? a.consigneLettres() : null;
            let d;
            try { d = GM_CONSIGNE.ecrire(phrase, co); } catch (e) { return { phrase, boum: e.message }; }
            return { phrase, ecrit: (d && d.texte) || '' };
        });
    }, RAYONS);
    rr.forEach((v, i) => {
        const motif = RAYONS[i][2];
        ck('  « ' + v.phrase.slice(0, 44) + ' »',
            !v.boum && motif.test(v.ecrit || ''),
            v.boum ? 'BOUM ' + v.boum : '→ ' + (v.ecrit || '(vide)'));
    });

    /* ET LES MÊMES TOURNURES AU CLAVIER. Le professeur parle, mais il tape
       aussi — et les deux chemins ne sont pas le même : la dictée réécrit la
       phrase AVANT le moteur, si bien qu'un sabotage de la réécriture du moteur
       (cslOral) ne faisait pas bouger une seule des 171 phrases dites. Mesuré :
       « en A » sabotée dans cslOral, zéro perte à la voix. La sonde ne regardait
       qu'une porte sur deux. */
    const CLAVIER = [
        ['Trace le cercle de centre O qui passe par A', /passant par A/i],
        ['Trace une perpendiculaire à (AB) en A', /perpendiculaire à \(AB\) passant par A/i],
        ['Trace une parallèle à (AB) en C', /parall\S*\s+à\s+\(AB\)\s+passant par C/i],
        ['Trace le rayon OA', /segment|\[OA\]/i],
        ['Combien mesure l\'angle ABC', /angle/i],
        ['Tourne le triangle ABC de 90 degrés autour de A', /rotation/i],
        ['Translate le triangle ABC de vecteur DE', /translation/i],
        ['Trace AB = 5 cm', /segment/i],
        ['Place le milieu de [AB]', /milieu/i],
    ];
    const rc = await page.evaluate((CLAVIER) => {
        const a = window.app;
        return CLAVIER.map(([phrase, motif]) => {
            a.entities = []; a.historyPast = [];
            if (a.consignesListe) a.consignesListe().length = 0;
            if (a.cslOublier) a.cslOublier();
            if (/\b(?:tourne|translate|combien|mesure)\b/i.test(phrase)) {
                try { a.executerConsigneAvec('Trace le triangle ABC', false); } catch (e) { void e; }
                try { a.executerConsigneAvec('Place le point D', false); } catch (e) { void e; }
                try { a.executerConsigneAvec('Place le point E', false); } catch (e) { void e; }
            }
            let res;
            try { res = a.executerConsigneAvec(phrase, false); }
            catch (e) { return { phrase, boum: e.message }; }
            const msg = (res && res.message) || '';
            return { phrase, msg, bon: new RegExp(motif.source, motif.flags).test(msg) };
        });
    }, CLAVIER.map(([p2, m]) => [p2, { source: m.source, flags: m.flags }]));
    const ratesC = rc.filter(x => x.boum || !x.bon);
    ratesC.forEach(x => ck('au clavier : « ' + x.phrase + ' »', false,
        x.boum ? 'BOUM ' + x.boum : (x.msg || '(rien)').slice(0, 60)));
    ck('les mêmes tournures passent au clavier', ratesC.length === 0,
        ratesC.length ? ratesC.length + ' perdue(s)' : rc.length + ' sur ' + rc.length);

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
