/* « J'AIMERAIS BIEN UN MICRO ALLUMÉ EN CONTINU ET QUI RÉAGIT AU MOT CLEF
 * GÉOMASTER ; ON DONNE ALORS LA CONSIGNE ET VISUELLEMENT ON VOIT QU'IL EST
 * EN CONSIGNE. »
 *
 * UNE SONDE NE SAIT PAS PARLER. C'est pourquoi l'oreille et la bouche sont
 * séparées : « GM_VOIX.entendu(texte, finale) » est le seuil où la parole
 * devient du texte, et tout ce qui suit — le mot-clé, les états, la dictée,
 * la construction — se mesure sans micro. Ce qui N'EST PAS mesuré ici est
 * dit franchement : la reconnaissance elle-même (elle appartient au
 * navigateur, elle exige le réseau et une page en https), et le son.
 *
 * CE QUE CETTE SONDE DÉFEND SURTOUT, c'est qu'il n'y ait QU'UN SEUL moteur.
 * GéoMaster sait déjà exécuter une consigne écrite, avec ses quinze formes et
 * ses instruments. La dictée n'exécute rien : elle ÉCRIT la phrase que ce
 * moteur attend, et la pose dans la même liste que celles tapées à la main.
 * Une voix qui aurait son propre chemin aurait aussi ses propres défauts.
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
    /* UN MICRO SYNTHÉTIQUE. Sans lui, le conteneur n'a aucune source sonore :
       getUserMedia échoue, l'onde ne s'ouvre jamais, et la section qui la
       mesure resterait verte en ne mesurant rien. Ces deux drapeaux donnent à
       Chromium un micro de synthèse et accordent l'autorisation — c'est le
       VRAI chemin du code qui s'exécute alors, analyseur compris. */
    const nav = await chromium.launch({
        executablePath: process.env.GM_CHROME,
        args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']
    });
    const page = await nav.newPage({ viewport: { width: 1400, height: 1000 } });
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(String(e).slice(0, 160)));
    await page.goto(PAGE);
    await page.waitForTimeout(1600);
    await page.evaluate(() => {
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        const a = window.app;
        a.checkAutoSave = () => {};
        a.entities = []; a.historyPast = [];
        a.render();
    });

    /* ==============================================================
       1. LE MICRO EST ÉTEINT, ET LE BOUTON DISPARAÎT LÀ OÙ L'OREILLE
          N'EXISTE PAS
       ============================================================== */
    console.log('\n1. éteint au départ, absent là où le navigateur ne sait pas écouter');
    const depart = await page.evaluate(() => ({
        etat: GM_VOIX.etat(),
        pastille: (document.getElementById('voixPastille') || {}).className,
        bouton: !!document.getElementById('btnVoix'),
        dispo: GM_VOIX.dispo()
    }));
    ck('le micro est éteint au chargement', depart.etat === 'eteint', depart.etat);
    ck('et rien ne s\'affiche', !depart.pastille, '« ' + depart.pastille + ' »');
    ck('le bouton existe quand le navigateur sait écouter',
       depart.bouton && depart.dispo, 'bouton ' + depart.bouton + ' · oreille ' + depart.dispo);

    const sourd = await page.evaluate(() => {
        const S = window.SpeechRecognition, W = window.webkitSpeechRecognition;
        try { delete window.SpeechRecognition; } catch (e) { window.SpeechRecognition = undefined; }
        try { delete window.webkitSpeechRecognition; } catch (e) { window.webkitSpeechRecognition = undefined; }
        GM_VOIX.poser();
        const b = document.getElementById('btnVoix');
        const out = { cache: b ? b.style.display === 'none' : null, dispo: GM_VOIX.dispo(),
            allume: GM_VOIX.basculer(), etat: GM_VOIX.etat() };
        window.SpeechRecognition = S; window.webkitSpeechRecognition = W;
        if (b) b.style.display = '';
        return out;
    });
    ck('sans oreille, le bouton se retire de la barre', sourd.cache === true && sourd.dispo === false,
       'caché : ' + sourd.cache);
    ck('et on ne peut pas l\'allumer par erreur', sourd.allume === false && sourd.etat === 'eteint', sourd.etat);

    /* ==============================================================
       2. LE MOT-CLÉ, ET L'ÉTAT QUI SE VOIT
       ============================================================== */
    console.log('\n2. le mot-clé réveille, et l\'état se voit');
    const lu = () => page.evaluate(() => {
        const z = document.getElementById('voixPastille');
        const t = document.querySelector('.canvas-container');
        const bord = getComputedStyle(t, '::after');
        return { etat: GM_VOIX.etat(), classe: z.className, texte: z.textContent.trim(),
            halo: t.classList.contains('voix-ecoute'),
            epaisseur: parseFloat(bord.borderTopWidth) || 0, couleur: bord.borderTopColor };
    });
    await page.evaluate(() => GM_VOIX.demarrer());
    let v = await lu();
    ck('allumé, il attend le mot et le dit', v.etat === 'veille' && /G.oMaster/.test(v.texte), v.texte);
    ck('et la feuille n\'est pas encore allumée', !v.halo, 'halo ' + v.halo);

    await page.evaluate(() => GM_VOIX.entendu('bonjour tout le monde ouvrez vos cahiers', true));
    v = await lu();
    ck('une phrase quelconque ne le réveille pas', v.etat === 'veille', v.etat + ' · ' + v.texte);

    await page.evaluate(() => GM_VOIX.entendu('géomaster', true));
    v = await lu();
    ck('« GéoMaster » le met en consigne', v.etat === 'consigne' && /coute/.test(v.texte), v.texte);
    ck('la pastille change d\'aspect', /consigne/.test(v.classe), v.classe);
    ck('ET LA FEUILLE S\'ENTOURE D\'UN HALO — on ne peut pas s\'y tromper',
       v.halo && v.epaisseur >= 2, v.epaisseur + ' px de ' + v.couleur);

    /* on vérifie que le halo n'est pas qu'une classe : il est peint */
    ck('le halo est bien rouge, pas une classe sans effet',
       /rgb\(\s*25[0-9]/.test(v.couleur) || /rgb\(\s*2[0-9]{2}/.test(v.couleur), v.couleur);

    /* ==============================================================
       3. LA CONSIGNE, EN DEUX TEMPS OU D'UN SEUL TRAIT
       ============================================================== */
    console.log('\n3. la consigne, en deux temps ou d\'un seul trait');
    const dire = (t, finale) => page.evaluate((o) => {
        const r = GM_VOIX.entendu(o.t, o.f);
        const z = document.getElementById('voixPastille');
        return { etat: GM_VOIX.etat(), classe: z.className, texte: z.textContent.trim(),
            objets: window.app.entities.length, retour: r };
    }, { t: t, f: finale !== false });

    await page.evaluate(() => { window.app.entities = []; window.app.render(); });
    let r = await dire('trace un triangle ABC tel que AB égale cinq centimètres '
        + 'AC égale quatre centimètres et BC égale trois centimètres');
    ck('la consigne dictée construit vraiment', /fait/.test(r.classe) && r.objets > 3,
       r.texte.slice(0, 70) + ' · ' + r.objets + ' objets');

    await page.evaluate(() => { window.app.entities = []; window.app.render(); GM_VOIX.entendu('', true); });
    await page.evaluate(() => GM_VOIX.demarrer());
    r = await dire('géomaster trace un cercle de centre A et de rayon 5 cm');
    ck('« GéoMaster, trace… » marche d\'un seul trait', /fait/.test(r.classe) && r.objets >= 2,
       r.texte.slice(0, 70));

    /* ==============================================================
       4. LA DICTÉE ÉCRIT LA PHRASE DU MOTEUR, ELLE NE CONSTRUIT RIEN
       ============================================================== */
    console.log('\n4. la dictée écrit la phrase que le moteur attend');
    const ecrit = (t, connues) => page.evaluate((o) =>
        GM_CONSIGNE.ecrire(o.t, o.c), { t: t, c: connues || ['A', 'B', 'C'] });
    const TABLE = [
        ['trace un cercle de centre A et de rayon cinq centimètres', 'Trace un cercle de centre A et de rayon 5 cm'],
        ['dessine un cercle de centre A passant par B', 'Trace un cercle de centre A passant par B'],
        ['trace le segment de A à B', 'Trace le segment [AB]'],
        ['trace la droite AB', 'Trace la droite (AB)'],
        ['place le milieu de AB', 'Place le milieu de [AB]'],
        ['trace la médiatrice de AB', 'Trace la médiatrice de [AB]'],
        ['trace la perpendiculaire à AB passant par C', 'Trace la perpendiculaire à (AB) passant par C'],
        ['trace la parallèle à la droite AB passant par C', 'Trace la parallèle à (AB) passant par C'],
        ['place le point E', 'Place le point E'],
        ['efface tout', 'Efface tout']
    ];
    for (const [dit, attendu] of TABLE) {
        const d = await ecrit(dit);
        ck('« ' + dit.slice(0, 44) + ' »', d.texte === attendu, d.texte || d.erreur);
    }
    const demi = await ecrit('trace une demi droite AB');
    ck('la demi-droite garde son crochet ouvert', demi.texte === 'Trace la demi-droite [AB)', demi.texte);
    const trois = await ecrit('trace un cercle de centre A et de rayon trois virgule cinq centimètres');
    ck('« trois virgule cinq » s\'écrit 3,5', /rayon 3,5 cm$/.test(trois.texte || ''), trois.texte);
    const demie = await ecrit('trace un cercle de centre A et de rayon cinq centimètres et demi');
    ck('« cinq centimètres et demi » aussi', /rayon 5,5 cm$/.test(demie.texte || ''), demie.texte);

    /* ==============================================================
       5. LES LETTRES SONT DES HOMOPHONES — ON PRÉFÈRE CELLES DE LA FIGURE
       ============================================================== */
    console.log('\n5. « ces », « elle », « j\'ai » : on préfère la lettre qui est sur la figure');
    const h1 = await ecrit('trace un cercle de centre ces et de rayon deux centimètres', ['A', 'B', 'C']);
    ck('« ces » devient C', /centre C /.test(h1.texte || ''), h1.texte);
    const h2 = await ecrit('trace le segment elle em', ['L', 'M']);
    ck('« elle em » devient [LM]', h2.texte === 'Trace le segment [LM]', h2.texte);
    const h3 = await ecrit('place le point j\'ai', ['G']);
    ck('« j\'ai » devient G', h3.texte === 'Place le point G', h3.texte);
    const amb1 = await ecrit('trace un cercle de centre se et de rayon deux centimètres', ['C']);
    const amb2 = await ecrit('trace un cercle de centre se et de rayon deux centimètres', ['S']);
    ck('« se » devient C ou S SELON CE QUI EST SUR LA FIGURE',
       /centre C /.test(amb1.texte || '') && /centre S /.test(amb2.texte || ''),
       'figure avec C → ' + ((amb1.texte || '').match(/centre (\S)/) || [, '?'])[1]
       + ' · figure avec S → ' + ((amb2.texte || '').match(/centre (\S)/) || [, '?'])[1]);
    const prep = await ecrit('trace la perpendiculaire à AB passant par C', ['A', 'B', 'C']);
    ck('le « à » n\'est pas pris pour le point A', /\(AB\)/.test(prep.texte || ''), prep.texte);
    const deab = await ecrit('trace le segment de A à B', ['A', 'B']);
    ck('ni le « de » pour le point D', deab.texte === 'Trace le segment [AB]', deab.texte);

    /* ==============================================================
       6. CE QU'ELLE NE CONNAÎT PAS, ELLE LE PASSE AU MOTEUR
       ============================================================== */
    console.log('\n6. ce qu\'elle ne connaît pas, elle le passe au moteur');
    const losange = await ecrit('trace un losange');
    ck('« trace un losange » passe tel quel', losange.via === 'direct' && losange.texte === 'trace un losange',
       losange.via + ' : ' + losange.texte);
    const tri = await ecrit('trace un triangle ABC tel que AB égale cinq centimètres');
    ck('« un » reste un article, il ne devient pas 1',
       /^trace un triangle/.test(tri.texte || ''), tri.texte);
    ck('mais « cinq centimètres » devient 5 cm', /= 5 cm/.test(tri.texte || ''), tri.texte);
    const instr = await ecrit('trace un carré ABCD avec les instruments');
    ck('« avec les instruments » est entendu et retiré de la phrase',
       instr.instruments === true && !/instrument/.test(instr.texte || ''), instr.texte);

    const avant = await page.evaluate(() => window.app.entities.length);
    const fait = await page.evaluate(() => {
        window.app.entities = []; window.app.render();
        const r = window.app.consigneDictee('trace un losange');
        return { ok: r.ok, n: window.app.entities.length,
            poly: window.app.entities.some(e => e.constructor.name === 'Polygon') };
    });
    ck('et le moteur le construit pour de bon', fait.ok && fait.poly,
       fait.n + ' objets, polygone ' + fait.poly);
    void avant;

    /* ==============================================================
       6 bis. CE QUE LA RECOMPOSITION FAISAIT TOMBER
       « Il comprend la couleur et la localisation des points pour des points
       qui n'existent pas encore ? » — la question a trouvé trois défauts d'un
       coup, et deux étaient ici.

       La dictée réécrit la phrase sous sa forme canonique. Tout ce qu'elle ne
       modélise pas tombait donc au passage, SANS UN MOT :

         « trace le segment ab EN ROUGE »      → « Trace le segment [AB] »
         « place le point a EN HAUT À GAUCHE » → « Place le point N »  (!)

       Le second est le plus vilain : le « a » du nom était sauté comme s'il
       était le « à » d'une tournure, puis « en » était lu comme la lettre N.
       Le moteur, lui, comprend les deux phrases entières — il pose un segment
       rouge, et un point en haut à gauche. Recomposer était une PERTE SÈCHE.

       ON MESURE LA FIGURE, PAS LA PHRASE. Une sonde qui comparerait seulement
       le texte écrit resterait verte si le moteur cessait de comprendre la
       couleur. On relit donc la couleur POSÉE sur l'objet et la position du
       point en pixels. */
    console.log('\n6 bis. la couleur et la place ne tombent plus en route');
    {
        const dit = (phrase, connues) => page.evaluate(async (o) => {
            const a = window.app;
            a.entities = [];
            if (a.cslOublier) a.cslOublier();
            a.consignesListe().length = 0;
            (o.c || []).forEach((L, i) => a.addEntity(new Point(300 + 60 * i, 300, L)));
            const n0 = a.entities.length;
            GM_VOIX.demarrer();
            GM_VOIX.entendu('géomaster ' + o.t, true);
            await new Promise((r) => setTimeout(r, 60));
            const neufs = a.entities.slice(n0);
            const pts = neufs.filter((e) => e instanceof Point);
            const autres = neufs.filter((e) => !(e instanceof Point));
            const c = a.canvas.parentElement.getBoundingClientRect();
            return {
                ecrit: (a.consignesListe()[0] || {}).texte || '',
                couleurs: autres.map((e) => e.color || '').filter(Boolean),
                sortes: autres.map((e) => e.constructor.name),
                labels: pts.map((e) => e.label).join(''),
                x: pts.length ? Math.round(pts[0].x) : null,
                y: pts.length ? Math.round(pts[0].y) : null,
                cx: Math.round(c.width / 2), cy: Math.round(c.height / 2)
            };
        }, { t: phrase, c: connues });

        const rouge = await dit('trace le segment ab en rouge', ['A', 'B']);
        ck('« le segment AB en rouge » est VRAIMENT rouge',
            rouge.sortes.indexOf('Segment') >= 0 && /^#e5/.test(rouge.couleurs[0] || ''),
            rouge.sortes.join(',') + ' ' + rouge.couleurs.join(' ') + ' · écrit : ' + rouge.ecrit);
        const bleu = await dit('trace un cercle de centre a et de rayon 3 cm en bleu', ['A']);
        ck('« le cercle … en bleu » aussi',
            bleu.sortes.indexOf('Circle') >= 0 && /^#1e/.test(bleu.couleurs[0] || ''),
            bleu.sortes.join(',') + ' ' + bleu.couleurs.join(' '));
        const vert = await dit('trace la droite ab en vert', ['A', 'B']);
        ck('et la droite en vert', /^#43/.test(vert.couleurs[0] || ''), vert.couleurs.join(' '));

        const hg = await dit('place le point a en haut à gauche', []);
        ck('« place le point A en haut à gauche » pose bien A — et non N',
            hg.labels === 'A', 'point ' + hg.labels + ' · écrit : ' + hg.ecrit);
        ck('  et il est vraiment en haut à gauche',
            hg.x < hg.cx && hg.y < hg.cy, '(' + hg.x + ',' + hg.y + ') contre (' + hg.cx + ',' + hg.cy + ')');
        /* L'HOMOPHONE APRÈS « POINT » EST RÉSOLU PAR LE MOTEUR LUI-MÊME —
           mesuré en retirant notre propre résolution : « ce », « ces » et
           « se » donnent tous C sans elle. On garde la mesure parce qu'elle
           tient toute la chaîne, de la voix à la figure ; ce qu'elle ne mesure
           pas, c'est notre code. */
        const bd = await dit('place le point ce en bas à droite', ['A', 'B']);
        ck('« place le point CE en bas à droite » pose C, pas le nom libre suivant',
            bd.labels === 'C', 'point ' + bd.labels + ' · écrit : ' + bd.ecrit);
        ck('  et il est vraiment en bas à droite',
            bd.x > bd.cx && bd.y > bd.cy, '(' + bd.x + ',' + bd.y + ')');

        /* APRÈS « CENTRE », EN REVANCHE, LE MOTEUR NE RÉSOUT PAS. Mesuré :
           « de centre CES » posait un centre NEUF nommé A à côté du C qui
           était sur la feuille — un point inventé pendant qu'on avait le bon
           sous les yeux. C'est la seule lettre que la dictée résout encore
           dans le passe-plat, et c'est ici qu'on le vérifie. */
        const ces = await dit('trace un cercle de centre ces et de rayon 3 cm en vert', ['C']);
        ck('« de centre CES » prend le C de la feuille, sans inventer de point',
            ces.labels === '' && ces.sortes.indexOf('Circle') >= 0,
            'points neufs : « ' + ces.labels + ' » · écrit : ' + ces.ecrit);

        /* ET IL FAUT UN HOMOPHONE AMBIGU POUR MESURER LA FIGURE. « Ces » n'a
           qu'une lettre possible : la sonde restait verte même quand on
           cessait de regarder ce qui est sur la feuille. « Se » peut être C ou
           S — c'est lui qui le prouve. */
        const se = await dit('trace un cercle de centre se et de rayon 3 cm en vert', ['S']);
        ck('  et « de centre SE » prend le S de la feuille, pas le C',
            se.labels === '' && se.sortes.indexOf('Circle') >= 0,
            'points neufs : « ' + se.labels + ' » · écrit : ' + se.ecrit);

        /* LA RECOMPOSITION SERT ENCORE là où rien ne se perd : c'est elle qui
           écrit les crochets et les parenthèses du cours. */
        const nu = await dit('trace le segment ab', ['A', 'B']);
        ck('sans couleur ni place, la phrase est toujours RÉÉCRITE au propre',
            nu.ecrit === 'Trace le segment [AB]', nu.ecrit);

        /* ET LES DEUX ENSEMBLE, SUR DES POINTS QUI N'EXISTENT PAS ENCORE —
           c'est la question telle qu'elle a été posée. Avec A et B déjà sur la
           feuille il n'y a plus rien à placer : la place ne peut agir que sur
           ce qui naît avec la phrase. Première version de cette mesure, qui
           donnait A et B d'avance et lisait (null, null). */
        const deux = await dit('trace le segment ab en rouge en bas à droite', []);
        ck('« en rouge EN BAS À DROITE » : les deux à la fois',
            /^#e5/.test(deux.couleurs[0] || '') && deux.x > deux.cx && deux.y > deux.cy,
            deux.couleurs.join(' ') + ' en (' + deux.x + ',' + deux.y + ')');
    }

    /* ==============================================================
       7. UNE SEULE PORTE : LA MÊME LISTE QUE LES CONSIGNES ÉCRITES
       ============================================================== */
    console.log('\n7. la consigne dictée entre dans la liste des consignes écrites');
    const liste = await page.evaluate(() => {
        const a = window.app;
        a.consignesListe().length = 0;
        a.entities = []; a.render();
        a.consigneDictee('trace le segment AB');
        const l = a.consignesListe().filter(c => (c.texte || '').trim());
        return { n: l.length, texte: l[0] ? l[0].texte : null, etat: l[0] ? l[0].etat : null };
    });
    ck('elle y laisse sa trace, écrite comme on l\'aurait tapée',
       liste.n === 1 && liste.texte === 'Trace le segment [AB]' && liste.etat === 'ok',
       liste.n + ' ligne(s) : « ' + liste.texte + ' » (' + liste.etat + ')');

    /* ==============================================================
       8. CE QU'ELLE N'A PAS COMPRIS, ELLE LE DIT — ET NE FAIT RIEN
       ============================================================== */
    console.log('\n8. ce qu\'elle n\'a pas compris, elle le dit sans rien poser');
    const rate = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.render();
        GM_VOIX.demarrer();
        GM_VOIX.entendu('géomaster', true);
        GM_VOIX.entendu('fais moi un sandwich au jambon', true);
        const z = document.getElementById('voixPastille');
        return { classe: z.className, texte: z.textContent.trim(), objets: a.entities.length };
    });
    ck('la pastille le dit', /rate/.test(rate.classe), rate.classe);
    ck('et la figure reste vide', rate.objets === 0, rate.objets + ' objet(s)');
    ck('la remarque n\'est pas rouge vif', !/rouge|red/.test(rate.classe), rate.texte.slice(0, 60));

    const vide = await page.evaluate(() => GM_CONSIGNE.ecrire('   ', ['A']));
    ck('une phrase vide ne fait pas tomber la dictée', !!vide.erreur, vide.erreur || JSON.stringify(vide));

    /* ==============================================================
       8 bis. L'ONDE PLUTÔT QUE LES MOTS

       « Tu écris le texte, mais ne serait-ce pas mieux de mettre une onde
       sonore ? Là on voit bien le n'importe quoi qui s'affiche. »

       Ce qui s'affichait n'était pas ce qu'on avait dit : c'étaient les
       hypothèses successives de la reconnaissance, qui changent à chaque
       syllabe. Une machine qui montre ses brouillons a l'air de dérailler.

       L'ONDE DOIT SUIVRE LE VRAI NIVEAU, ou ce serait un décor : des barres
       qui s'agitent toutes seules diraient « j'entends » à un micro muet, et
       ce serait le défaut que ce dépôt poursuit depuis cent soixante-dix
       entrées. Une sonde ne peut pas parler dans un micro — mais la hauteur
       des barres est une FONCTION du niveau, écrite à part exprès : on lui
       donne un niveau, on relit les hauteurs posées. Une onde tirée au hasard
       passerait pour vivante à l'œil, et se fait prendre ici. */
    console.log('\n8 bis. l\'onde suit le niveau, et ne montre aucune hypothèse');
    {
        /* ON REPART D'UN ÉTAT PROPRE : la section précédente laisse la
           pastille sur un refus, et « demarrer » ne fait rien quand le micro
           n'est pas éteint. La sonde mesurait alors une pastille qui n'était
           jamais entrée en consigne — trois rouges qui accusaient le code. */
        await page.evaluate(async () => {
            GM_VOIX.arreter();
            GM_VOIX.demarrer();
            await new Promise((r) => setTimeout(r, 500));   /* le flux s'ouvre */
            GM_VOIX.entendu('géomaster', true);
        });
        await page.waitForTimeout(200);
        const vu = await page.evaluate(() => {
            const z = document.getElementById('voixPastille');
            const onde = z.querySelector('.voix-onde');
            const rond = z.querySelector('.voix-rond');
            return { barres: z.querySelectorAll('.voix-onde i').length,
                ondeVisible: onde ? getComputedStyle(onde).display : 'absente',
                rondVisible: rond ? getComputedStyle(rond).display : 'absent',
                classe: z.className };
        });
        ck('en consigne, la pastille porte une onde', vu.barres >= 5 && vu.ondeVisible !== 'none',
            vu.barres + ' barres, display ' + vu.ondeVisible);
        ck('  et le point qui bat lui laisse la place', vu.rondVisible === 'none', vu.rondVisible);

        /* LA FONCTION : on donne un niveau, on relit les hauteurs. */
        const h = await page.evaluate(() =>
            [0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => GM_VOIX.barres(v)));
        const sommes = h.map((x) => x.reduce((a, b) => a + b, 0));
        let croit = true;
        for (let i = 1; i < sommes.length; i++) if (sommes[i] <= sommes[i - 1]) croit = false;
        ck('les barres MONTENT avec le niveau, à chaque palier',
            croit, sommes.join(' < '));
        ck('  au silence, l\'onde est plate', h[0].every((x) => x === h[0][0]), h[0].join('/'));
        ck('  et à plein niveau elle a la forme d\'une onde (le milieu plus haut)',
            h[5][3] > h[5][0] && h[5][3] > h[5][6], h[5].join('/'));

        /* « La boucle peint-elle le niveau mesuré ? » se mesure plus bas, en
           8 ter : ici le micro de synthèse peut être muet, et deux zéros qui se
           ressemblent ne prouvent rien. Il y faut un vrai son. */

        /* AUCUNE HYPOTHÈSE À L'ÉCRAN. C'est la demande même. */
        /* ON LIT LA PASTILLE APRÈS CHAQUE HYPOTHÈSE. La première version ne
           la lisait qu'à la fin : la seconde hypothèse recouvrait la première,
           et le sabotage qui remettait le texte en direct ne faisait rien
           rougir — la sonde cherchait des mots déjà effacés. */
        const brouillons = await page.evaluate(() => {
            const z = document.getElementById('voixPastille');
            const vus = [];
            GM_VOIX.entendu('jeaux maître trasse le saigneman abé', false);
            vus.push(z.textContent.trim());
            GM_VOIX.entendu('geo maitre trace le saigneman', false);
            vus.push(z.textContent.trim());
            return vus;
        });
        ck('ce que la reconnaissance hésite à comprendre ne s\'affiche PAS',
            brouillons.every((x) => !/saigneman|trasse|jeaux/.test(x)),
            brouillons.map((x) => '« ' + x + ' »').join(' puis '));
        ck('  et la pastille dit toujours qu\'elle écoute',
            brouillons.every((x) => /coute/.test(x)), brouillons.join(' | '));

        /* LA PHRASE RETENUE, ELLE, S'AFFICHE — c'est le compte rendu. */
        const retenue = await page.evaluate(async () => {
            const a = window.app;
            a.entities = []; a.consignesListe().length = 0;
            GM_VOIX.entendu('trace le segment ab', true);
            await new Promise((r) => setTimeout(r, 60));
            return document.getElementById('voixPastille').textContent.trim();
        });
        ck('une fois la consigne passée, la phrase RETENUE s\'affiche',
            /segment/.test(retenue), retenue.slice(0, 70));

        /* SANS ACCÈS AU SON, PAS D'ONDE DU TOUT — et surtout pas une fausse. */
        const sourde = await page.evaluate(async () => {
            GM_VOIX.arreter();
            const vrai = navigator.mediaDevices;
            try {
                Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true });
            } catch (e) { return { erreur: String(e).slice(0, 60) }; }
            GM_VOIX.demarrer();
            GM_VOIX.entendu('géomaster', true);
            await new Promise((r) => setTimeout(r, 200));
            const z = document.getElementById('voixPastille');
            const out = { classe: z.className, onde: GM_VOIX.onde(),
                ondeVisible: getComputedStyle(z.querySelector('.voix-onde')).display,
                rondVisible: getComputedStyle(z.querySelector('.voix-rond')).display };
            try {
                Object.defineProperty(navigator, 'mediaDevices', { value: vrai, configurable: true });
            } catch (e) { void e; }
            return out;
        });
        ck('sans accès au son, aucune onde n\'est dessinée',
            sourde.onde === false && sourde.ondeVisible === 'none',
            'onde ' + sourde.onde + ' · display ' + sourde.ondeVisible);
        ck('  et le point qui bat reprend sa place', sourde.rondVisible !== 'none', sourde.rondVisible);
    }

    /* ==============================================================
       8 ter. UN SON PLUS FORT DONNE UN NIVEAU PLUS HAUT

       La section précédente prouve que les barres sont une fonction du niveau,
       et que c'est bien le niveau mesuré qui est peint. Reste la question du
       bout de la chaîne, celle qui compte vraiment : LE NIVEAU SUIT-IL LE SON ?
       Une fonction impeccable nourrie par une constante ferait une onde morte.

       On envoie donc un VRAI son dans le micro du navigateur — un fichier joué
       à la place du microphone — et l'on compare le silence à une voix. C'est
       cette mesure qui a montré que le réglage d'origine était inutilisable :
       le navigateur applique par défaut à tout flux de micro la réduction de
       bruit et le gain automatique, réglages de visioconférence qui écrasaient
       le signal cinq fois ; un son émis à 0,03 était lu 0,006, et l'onde
       restait collée au fond quoi qu'on dise. */
    console.log('\n8 ter. le niveau suit le son (un vrai son dans le micro)');
    {
        const fs = require('fs');
        const os = require('os');
        const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'gm-onde-'));
        /* un petit son de voix : deux harmoniques et une enveloppe lente */
        const onduler = (rms, fichier) => {
            const sr = 48000, n = sr, A = rms * Math.SQRT2;
            const pcm = Buffer.alloc(n * 2);
            for (let i = 0; i < n; i++) {
                const t = i / sr;
                const env = 0.75 + 0.25 * Math.sin(2 * Math.PI * 3.5 * t);
                const v = A * env * (0.7 * Math.sin(2 * Math.PI * 170 * t)
                    + 0.3 * Math.sin(2 * Math.PI * 430 * t));
                pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), i * 2);
            }
            const t = Buffer.alloc(44);
            t.write('RIFF', 0); t.writeUInt32LE(36 + pcm.length, 4); t.write('WAVE', 8);
            t.write('fmt ', 12); t.writeUInt32LE(16, 16); t.writeUInt16LE(1, 20);
            t.writeUInt16LE(1, 22); t.writeUInt32LE(sr, 24); t.writeUInt32LE(sr * 2, 28);
            t.writeUInt16LE(2, 32); t.writeUInt16LE(16, 34);
            t.write('data', 36); t.writeUInt32LE(pcm.length, 40);
            fs.writeFileSync(fichier, Buffer.concat([t, pcm]));
            return fichier;
        };
        const son = onduler(0.09, path.join(dossier, 'voix.wav'));   /* une voix ordinaire */

        const ecouter = async (fichier) => {
            const args = ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'];
            if (fichier) args.push('--use-file-for-fake-audio-capture=' + fichier);
            const n2 = await chromium.launch({ executablePath: process.env.GM_CHROME, args });
            try {
                const p2 = await n2.newPage({ viewport: { width: 1000, height: 800 } });
                await p2.goto(PAGE);
                await p2.waitForTimeout(1500);
                await p2.evaluate(async () => {
                    const m = document.getElementById('customModal');
                    if (m) m.style.display = 'none';
                    window.app.checkAutoSave = () => {};
                    GM_VOIX.demarrer();
                    await new Promise((r) => setTimeout(r, 800));
                    GM_VOIX.entendu('géomaster', true);
                });
                await p2.waitForTimeout(500);
                return await p2.evaluate(() => ({
                    niveau: GM_VOIX.niveau(),
                    peint: GM_VOIX.peint(),
                    hauts: [...document.querySelectorAll('#voixPastille .voix-onde i')]
                        .map((e) => parseInt(e.style.height, 10) || 0)
                }));
            } finally { await n2.close(); }
        };

        const muet = await ecouter(null);          /* le micro de synthèse, sans fichier */
        const parle = await ecouter(son);
        ck('le silence se lit tout en bas', muet.niveau < 0.08, 'niveau ' + muet.niveau.toFixed(3));
        ck('une voix ordinaire se lit vers le MILIEU de l\'onde',
            parle.niveau > 0.3 && parle.niveau < 0.85, 'niveau ' + parle.niveau.toFixed(3));
        ck('  et les barres montent avec elle, pour de vrai',
            Math.max(...parle.hauts) > Math.max(...muet.hauts) + 4,
            muet.hauts.join('/') + '  contre  ' + parle.hauts.join('/'));
        /* ET C'EST BIEN CE NIVEAU-LÀ QUE LA BOUCLE PEINT. Les hauteurs
           peuvent être une belle fonction du niveau sans que personne ne la
           nourrisse : il faut relire CE QUI A ÉTÉ PEINT, et le relire là où le
           son existe — deux zéros qui se ressemblent ne prouvent rien. */
        ck('  et la boucle peint CE niveau-là, pas un autre',
            parle.peint > 0.2 && Math.abs(parle.peint - parle.niveau) < 0.3,
            'peint ' + parle.peint.toFixed(3) + ' contre niveau ' + parle.niveau.toFixed(3));
        try { fs.rmSync(dossier, { recursive: true, force: true }); } catch (e) { void e; }
    }

    /* ==============================================================
       9. ON REVIENT EN VEILLE TOUT SEUL
       ============================================================== */
    console.log('\n9. il revient en veille tout seul');
    /* SON PROPRE CYCLE, DU DÉBUT À LA FIN. Cette mesure héritait de l'état
       laissé par la section précédente — elle est restée verte tant que cet
       état se trouvait être le bon, et a rougi le jour où une section a été
       insérée avant elle. Une sonde qui dépend de l'ordre de ses voisines ne
       mesure pas ce qu'elle croit. */
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.consignesListe().length = 0;
        GM_VOIX.arreter();
        GM_VOIX.demarrer();
        GM_VOIX.entendu('géomaster', true);
        GM_VOIX.entendu('trace le segment ab', true);
    });
    await page.waitForTimeout(3000);
    v = await lu();
    ck('après la consigne, il se remet à attendre le mot',
       v.etat === 'veille' && !v.halo, v.etat + ' · halo ' + v.halo);
    await page.evaluate(() => GM_VOIX.arreter());
    v = await lu();
    ck('éteint, il n\'affiche plus rien et la feuille s\'éteint',
       v.etat === 'eteint' && !v.classe && !v.halo, v.etat + ' · « ' + v.classe + ' »');

    /* on rend la page comme on l'a trouvée */
    await page.evaluate(() => {
        const a = window.app;
        GM_VOIX.arreter();
        a.consignesListe().length = 0;
        a.majConsignes();
        a.entities = []; a.historyPast = [];
        a.render();
    });

    console.log('\n=== aucune erreur JS ===');
    ck('la page n\'a rien cassé', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));

    await nav.close();
    console.log(fail === 0 ? '\n=== tout passe ===' : `\n=== ${fail} ROUGE(S) ===`);
    process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('la sonde est tombée : ' + e.message); process.exit(1); });
