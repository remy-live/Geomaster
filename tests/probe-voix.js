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
        try { localStorage.removeItem('gm_usage'); } catch (e) { void e; }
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
        return { etat: GM_VOIX.etat(), classe: z.className, texte: z.textContent.trim(),
            halo: t.classList.contains('voix-ecoute') };
    });

    /* LE HALO SE MESURE EN PIXELS PEINTS, PAS EN RÈGLES CSS.
       La première version lisait l'épaisseur de la bordure du pseudo-élément.
       C'était mesurer un CHOIX D'HABILLAGE : le jour où l'anneau rouge de trois
       pixels — « c'est pas beau », dit la classe — est devenu une lueur douce,
       la sonde a rougi alors que la feuille était toujours marquée.
       On photographie donc le bord de la feuille, on compte le rouge qu'il
       gagne, et cette mesure survivra au prochain changement d'allure.
       Le navigateur décode lui-même l'image : on la lui rend en data-URL. */
    const rougeurDuBord = async () => {
        const boite = await page.locator('.canvas-container').boundingBox();
        const bande = { x: boite.x, y: boite.y, width: boite.width, height: 14 };
        const png = (await page.screenshot({ clip: bande })).toString('base64');
        return page.evaluate(async (b64) => {
            const img = new Image();
            img.src = 'data:image/png;base64,' + b64;
            await img.decode();
            const c = document.createElement('canvas');
            c.width = img.width; c.height = img.height;
            const g = c.getContext('2d');
            g.drawImage(img, 0, 0);
            const d = g.getImageData(0, 0, img.width, img.height).data;
            let somme = 0;
            for (let i = 0; i < d.length; i += 4) somme += d[i] - (d[i + 1] + d[i + 2]) / 2;
            return somme / (d.length / 4);
        }, png);
    };
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.consignesListe().length = 0; a.render();
        GM_VOIX.demarrer();
    });
    const rougeAvant = await rougeurDuBord();   /* la feuille au repos */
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
       v.halo, 'classe posée : ' + v.halo);

    /* ET IL EST PEINT POUR DE BON, pas seulement déclaré. */
    const rougePendant = await rougeurDuBord();
    ck('le bord de la feuille rougit vraiment, en pixels',
       rougePendant - rougeAvant > 1.5,
       'rougeur ' + rougeAvant.toFixed(2) + ' → ' + rougePendant.toFixed(2)
       + ' (+' + (rougePendant - rougeAvant).toFixed(2) + ')');
    await page.evaluate(() => GM_VOIX.arreter());
    await page.waitForTimeout(120);
    const rougeApres = await rougeurDuBord();
    ck('  et il s\'éteint quand on coupe le micro',
       Math.abs(rougeApres - rougeAvant) < 1, 'revenu à ' + rougeApres.toFixed(2));
    await page.evaluate(() => { GM_VOIX.demarrer(); GM_VOIX.entendu('géomaster', true); });

    /* ==============================================================
       3. LA CONSIGNE, EN DEUX TEMPS OU D'UN SEUL TRAIT
       ============================================================== */
    /* ==============================================================
       2 bis. LE MOT-CLÉ PASSE À TOUS LES COUPS

       « Il faut vraiment que le mot GéoMaster soit bien reconnu » — dit par la
       classe, et c'est la seule chose qui compte : un mot-clé qui rate une fois
       sur deux vaut moins que pas de mot-clé du tout.

       CE QUI RATAIT N'ÉTAIT PAS L'AUDITION. Le navigateur entendait très bien ;
       il ÉCRIVAIT autre chose — « géo mètre », « jéomaster », « géo masteur ».
       Changer de moteur de reconnaissance n'y aurait rien fait. Les formes
       ci-dessous sont celles qu'une reconnaissance française rend plausiblement
       pour « GéoMaster » ; c'est une liste raisonnée, pas un relevé de classe,
       et elle est écrite ici pour qu'on puisse l'allonger le jour où une forme
       nouvelle se présente.

       ET LES PIÈGES COMPTENT AUTANT. « Géométrie » commence par les mêmes
       lettres et se dit cent fois par heure dans cette salle : un mot-clé qui
       se réveille tout seul est pire qu'un mot-clé sourd. */
    console.log('\n2 bis. le mot-clé passe à tous les coups, et rien d\'autre ne passe');
    {
        const REVEILS = ['géomaster', 'geomaster', 'géo master', 'geo master', 'géo-master',
            'geo maitre', 'géo maître', 'géomaître', 'géo mètre', 'géo mettre', 'jéomaster',
            'jeo master', 'géo mastère', 'géomastère', 'géo mastaire', 'géo masteur',
            'géo masterre', 'GEOMASTER', 'géomasteur', 'géomaster,', 'géo. master',
            'géo masters', 'géot master', 'géo maste', 'geo mester', 'géo mestre',
            'géo mister', 'géau master', 'géo-maître', 'géomaitre', 'géomètre',
            'géo maistre', 'jéo maître', 'Géo Master', 'géomasteur place un point'];
        const PIEGES = ['géométrie', 'la géométrie', 'géométrique', 'géométriquement',
            'géographie', 'la géo', 'géo', 'géologie', 'théo mastique',
            'trace la médiatrice', 'mon maître', 'le maître', 'ma droite',
            'mets le point a', 'mesure le segment', 'je mets', 'trace le segment',
            'place le milieu', 'la géométrie dans l\'espace', 'bonjour tout le monde'];

        /* ON NE RALLUME PAS LE MICRO CINQUANTE-CINQ FOIS. Première version :
           chaque forme faisait un arreter()/demarrer(), et la garde anti-rafale
           du module — qui existe pour ne pas harceler le navigateur — finissait
           par couper l'oreille pour de bon. Les sections suivantes rougissaient
           alors sans rapport avec ce qu'elles mesuraient : une sonde qui épuise
           ce qu'elle observe ne mesure plus rien.
           La règle du mot-clé est donc éprouvée telle qu'elle est — c'est une
           fonction pure, exposée exprès — et seules quelques formes font le
           trajet complet, juste après, micro allumé une seule fois. */
        const passer = (liste) => page.evaluate((l) => l.map((t) => ({
            t: t, pris: GM_VOIX.mot.test(GM_CONSIGNE.nettoyer(t))
        })), liste);

        const r1 = await passer(REVEILS);
        const sourds = r1.filter((x) => !x.pris);
        ck('les ' + REVEILS.length + ' façons d\'écrire « GéoMaster » réveillent toutes',
            sourds.length === 0,
            sourds.length ? 'sourd à : ' + sourds.map((x) => '« ' + x.t + ' »').join(' · ')
                : (REVEILS.length - sourds.length) + ' sur ' + REVEILS.length);

        const r2 = await passer(PIEGES);
        const faux = r2.filter((x) => x.pris);
        ck('et les ' + PIEGES.length + ' pièges n\'en réveillent AUCUN',
            faux.length === 0,
            faux.length ? 'réveillé par : ' + faux.map((x) => '« ' + x.t + ' »').join(' · ')
                : PIEGES.length + ' phrases restent sans effet');

        /* LE TRAJET COMPLET, SUR QUELQUES FORMES — et surtout : LE MOT-CLÉ EST
           MANGÉ EN ENTIER. Mesuré, une règle qui s'arrêtait à « geomast »
           laissait « er » derrière elle, que la machine prenait aussitôt pour
           une consigne incomprise. Le mot seul doit poser l'écoute, et rien
           d'autre. */
        const bout = await page.evaluate(async () => {
            const a = window.app;
            const vus = [];
            for (const t of ['géomaster', 'géo master', 'jéomaster', 'géo mètre', 'géométrie']) {
                GM_VOIX.arreter(); GM_VOIX.demarrer();
                await new Promise((r) => setTimeout(r, 60));
                a.entities = []; a.consignesListe().length = 0;
                GM_VOIX.entendu(t, true);
                vus.push({ t: t, etat: GM_VOIX.etat(), objets: a.entities.length });
            }
            GM_VOIX.arreter();
            return vus;
        });
        const attendus = bout.slice(0, 4).filter((x) => x.etat !== 'consigne');
        ck('  et le mot seul met en écoute, sans rien exécuter derrière',
            attendus.length === 0,
            attendus.length ? attendus.map((x) => '« ' + x.t + ' » → ' + x.etat).join(' · ')
                : bout.slice(0, 4).map((x) => x.t).join(' · ') + ' → consigne');
        ck('  tandis que « géométrie » laisse la machine en veille',
            bout[4].etat === 'veille' && bout[4].objets === 0,
            bout[4].etat + ' · ' + bout[4].objets + ' objet(s)');
    }

    console.log('\n3. la consigne, en deux temps ou d\'un seul trait');
    const dire = (t, finale) => page.evaluate((o) => {
        const r = GM_VOIX.entendu(o.t, o.f);
        const z = document.getElementById('voixPastille');
        return { etat: GM_VOIX.etat(), classe: z.className, texte: z.textContent.trim(),
            objets: window.app.entities.length, retour: r };
    }, { t: t, f: finale !== false });

    /* CETTE SECTION POSE SON PROPRE ÉTAT. Elle héritait de sa voisine : le
       jour où une section a été insérée avant elle et a laissé le micro
       éteint, elle a rougi sans rien avoir à se reprocher. C'est la même leçon
       qu'en section 9, et elle se paie deux fois si on ne l'écrit pas. */
    await page.evaluate(async () => {
        window.app.entities = []; window.app.consignesListe().length = 0; window.app.render();
        GM_VOIX.arreter(); GM_VOIX.demarrer();
        await new Promise((r) => setTimeout(r, 80));
        GM_VOIX.entendu('géomaster', true);
    });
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
    /* ==============================================================
       5 bis. PARLER D'UN CERCLE N'EST PAS EN DEMANDER UN

       Trouvé en classe, à l'oral : « trace un cercle de centre O et de rayon
       5 cm » marchait, puis « place un point A sur le cercle de centre O »
       répondait « un rayon, ou un point du cercle ? ». La dictée voyait le mot
       « cercle » et croyait qu'on lui en commandait un.

       Le moteur écrit, lui, savait déjà tout faire — mesuré avant d'écrire une
       ligne : le point sur le cercle, le rayon, la corde, le diamètre. La
       dictée n'avait qu'à se taire. C'est la même règle que pour la couleur et
       la place : QUAND LE MOTEUR EN SAIT PLUS, ON NE S'EN MÊLE PAS.

       Et il n'y a pas d'ambiguïté quand il n'y a qu'un cercle : c'est le
       moteur qui le dit, en nommant le centre qu'il a choisi. */
    console.log('\n5 bis. parler d\'un cercle n\'est pas en demander un');
    {
        const seance = await page.evaluate(() => {
            const a = window.app;
            a.entities = []; a.consignesListe().length = 0;
            return ['trace un cercle de centre o et de rayon 5 cm',
                'place un point a sur le cercle de centre o',
                'place le point b sur le cercle',
                'trace un rayon de ce cercle',
                'trace une corde de ce cercle',
                'trace un diametre de ce cercle']
                .map((t) => { const r = a.consigneDictee(t) || {}; return { t: t, ok: !!r.ok, m: r.message || '' }; });
        });
        seance.forEach((x) => ck('« ' + x.t + ' »', x.ok, x.m));

        /* LES TOURNURES QUI NOMMENT LE CENTRE *ET* UNE PARTIE. Celles-ci sont
           les seules qui mettent vraiment à l'épreuve les deux garde-fous :
           « un rayon DU cercle de centre O » porte « rayon » ET « centre », et
           sans eux la dictée en ferait un cercle de rayon inconnu. Sabotés, ils
           ne rougissaient pas tant que la sonde ne disait que « de ce cercle »,
           où l'absence de centre suffisait déjà à rendre la phrase au moteur. */
        const partie = await page.evaluate(() => {
            const a = window.app;
            return [['trace un rayon du cercle de centre o', 'Rayon'],
                ['trace une corde du cercle de centre o', 'Corde'],
                ['trace un diametre du cercle de centre o', 'Diam'],
                /* CELLES-CI ATTEIGNENT VRAIMENT LES GARDE-FOUS. Les autres
                   étaient déjà rendues au moteur par l'absence de centre : les
                   saboter ne faisait rougir personne. Ici le centre EST nommé,
                   et le reste de la phrase ressemble à s'y méprendre à une
                   commande de cercle — « passant par A », « de 5 cm ». Sans les
                   garde-fous, mesuré : la corde et le diamètre deviennent un
                   cercle passant par A, et le rayon un cercle de rayon 5 cm. */
                ['trace une corde du cercle de centre o passant par a', 'Corde'],
                ['trace un diametre du cercle de centre o passant par a', 'Diam'],
                ['trace un rayon de 5 cm du cercle de centre o', 'Rayon']]
                .map(([t, attendu]) => {
                    a.entities = []; a.consignesListe().length = 0;
                    a.consigneDictee('trace un cercle de centre o et de rayon 5 cm');
                    const r = a.consigneDictee(t) || {};
                    return { t: t, attendu: attendu, m: r.message || '',
                        bon: !!r.ok && (r.message || '').indexOf(attendu) === 0 };
                });
        });
        /* ON REGARDE CE QUI EST TRACÉ, pas seulement que « ça passe » : la
           phrase détournée réussissait, elle traçait simplement autre chose. */
        partie.forEach((x) => ck('« ' + x.t + ' » donne bien un(e) ' + x.attendu, x.bon, x.m));

        /* ET LA BRANCHE QUI RESTE SERT ENCORE : elle n'existe que pour résoudre
           la lettre du centre, un « O » dicté arrivant souvent en « eau ». */
        const centre = await page.evaluate(() => {
            const a = window.app;
            a.entities = []; a.consignesListe().length = 0;
            const r = a.consigneDictee('trace un cercle de centre eau et de rayon 4 cm') || {};
            return { texte: r.texte || '', ok: !!r.ok, m: r.message || '' };
        });
        ck('« de centre eau » donne toujours le centre O',
            centre.ok && /centre O/.test(centre.texte), centre.texte + ' · ' + centre.m);
    }

    /* ==============================================================
       5 ter. LE DERNIER PETIT MOT PORTE LES LETTRES

       Trouvé en classe aussi : « place le milieu de CE » posait le milieu de
       [DE]. Au second tour de lecture, le mot « de » était épelé D puis E et
       prenait les deux places avant que « ce » ne soit seulement lu — et cela
       même sur une figure où D n'existait pas.

       Deux règles, mesurées ici l'une après l'autre : en français le nom vient
       APRÈS la préposition, donc c'est le DERNIER petit mot qui porte les
       lettres ; et à égalité, on préfère celui dont toutes les lettres sont
       déjà sur la feuille. Une feuille vide, elle, ne doit rien interdire :
       « trace le segment de » donne encore [DE]. */
    console.log('\n5 ter. « le milieu de CE » n\'est pas « le milieu de DE »');
    {
        const lettres = await page.evaluate(() => {
            const C = GM_CONSIGNE;
            return [
                ['place le milieu de ce', ['C', 'E'], 'C,E'],
                ['place le milieu de ce', ['C', 'D', 'E'], 'C,E'],
                /* LE MIROIR DU DÉFAUT, et la raison d'être de la règle des
                   lettres connues : la feuille porte D et E, on a dit « de
                   [DE] » et la machine a entendu « de ce ». Le dernier petit
                   mot donnerait [CE], que la figure ignore ; les lettres
                   connues ramènent au [DE] voulu. Sans cette ligne, saboter
                   cette règle ne faisait rougir personne. */
                ['place le milieu de ce', ['D', 'E'], 'D,E'],
                ['place le milieu de de', [], 'D,E'],
                ['place le milieu de de', ['D', 'E'], 'D,E'],
                ['trace le segment de', [], 'D,E'],
                ['place le milieu du segment ce', ['C', 'E'], 'C,E'],
                ['place le milieu de a b', ['A', 'B'], 'A,B'],
                ['trace la mediatrice de en pe', ['N', 'P'], 'N,P'],
                ['trace la droite de a a b', ['A', 'B'], 'A,B']
            ].map(([t, connues, attendu]) => {
                const mots = t.split(' ');
                const cle = mots.findIndex((w) => /^(milieu|segment|mediatrice|droite)$/.test(w));
                const got = C.collecter(mots, cle + 1, -1, 2, connues).join(',');
                return { t: t, co: connues.join(',') || 'feuille vide', got: got, attendu: attendu };
            });
        });
        lettres.forEach((x) => ck('« ' + x.t + ' »  [' + x.co + ']',
            x.got === x.attendu, '[' + x.got + ']' + (x.got === x.attendu ? '' : ' au lieu de [' + x.attendu + ']')));

        /* et le défaut d'origine, de bout en bout */
        const bout = await page.evaluate(() => {
            const a = window.app;
            a.entities = []; a.consignesListe().length = 0;
            a.addEntity(new Point(300, 300, 'C'));
            a.addEntity(new Point(600, 420, 'E'));
            a.render();
            const r = a.consigneDictee('place le milieu de ce') || {};
            return { ok: !!r.ok, m: r.message || '' };
        });
        ck('et sur une figure qui porte C et E, le milieu est bien celui de [CE]',
            bout.ok && /\[CE\]/.test(bout.m), bout.m);
    }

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
       8 quater. LES AUTRES ASSISTANTS

       Un élève qui a une enceinte à la maison dira « Alexa » devant la classe :
       c'est sûr. La machine répond elle-même, gentiment — cela dit en une
       phrase qu'on parle à GéoMaster, ce qu'aucun écriteau n'apprendra aussi
       bien.

       Ce qui se mesure ici n'est pas la plaisanterie, c'est son INNOCUITÉ :
       elle ne pose rien, n'écrit aucune consigne, ne change pas l'état, ne
       répond qu'en veille et qu'à une phrase arrêtée — jamais au milieu d'une
       consigne, où le mot serait peut-être une vraie demande. Et la veille
       reprend d'elle-même. */
    console.log('\n8 quater. « Alexa » reçoit une réponse, et rien d\'autre ne bouge');
    {
        const farce = await page.evaluate(async () => {
            const a = window.app;
            a.entities = []; a.consignesListe().length = 0;
            GM_VOIX.arreter(); GM_VOIX.demarrer();
            await new Promise((r) => setTimeout(r, 120));
            const z = () => document.getElementById('voixPastille').textContent.trim();
            const vus = [];
            for (const t of ['alexa', 'dis alexa éteins la lumière', 'ok google il est quelle heure']) {
                GM_VOIX.entendu(t, true);
                vus.push({ etat: GM_VOIX.etat(), texte: z() });
            }
            return { vus: vus, objets: a.entities.length,
                consignes: a.consignesListe().filter((c) => (c.texte || '').trim()).length,
                tours: GM_VOIX.piques };
        });
        ck('il répond quelque chose', farce.vus.every((v) => v.texte && !/dites/.test(v.texte)),
            farce.vus.map((v) => '« ' + v.texte + ' »').join(' '));
        ck('  et la réponse TOURNE, elle ne se répète pas',
            new Set(farce.vus.map((v) => v.texte)).size === Math.min(3, farce.tours),
            new Set(farce.vus.map((v) => v.texte)).size + ' réponses différentes sur ' + farce.tours);
        ck('  il reste en veille', farce.vus.every((v) => v.etat === 'veille'),
            farce.vus.map((v) => v.etat).join(' '));
        ck('  il ne pose RIEN et n\'écrit aucune consigne',
            farce.objets === 0 && farce.consignes === 0,
            farce.objets + ' objet(s), ' + farce.consignes + ' consigne(s)');

        /* EN CONSIGNE, ON NE PLAISANTE PAS : le mot pourrait être une demande. */
        const serieux = await page.evaluate(async () => {
            const a = window.app;
            a.entities = []; a.consignesListe().length = 0;
            GM_VOIX.arreter(); GM_VOIX.demarrer();
            GM_VOIX.entendu('géomaster', true);
            const avant = GM_VOIX.etat();
            GM_VOIX.entendu('alexa', true);
            await new Promise((r) => setTimeout(r, 80));
            return { avant: avant, texte: document.getElementById('voixPastille').textContent.trim() };
        });
        ck('en pleine consigne, « alexa » n\'est pas une plaisanterie mais une phrase',
            serieux.avant === 'consigne' && !/GéoMaster\.|confondez|médiatrice —/.test(serieux.texte),
            serieux.texte.slice(0, 70));

        /* et la veille se remet d'elle-même */
        const apres = await page.evaluate(async () => {
            GM_VOIX.arreter(); GM_VOIX.demarrer();
            GM_VOIX.entendu('alexa', true);
            await new Promise((r) => setTimeout(r, 3600));
            return document.getElementById('voixPastille').textContent.trim();
        });
        ck('  puis la pastille redemande le mot-clé', /dites/.test(apres), '« ' + apres + ' »');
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
    /* L'INERTIE S'EST ALLONGÉE, ET CETTE MESURE L'IGNORAIT. Elle attendait
       trois secondes et exigeait la veille : c'était l'ancien délai, deux
       secondes six. Il est passé à sept — mesuré, une construction aux
       instruments dure de douze à trente secondes, et la fenêtre se refermait
       pendant le film. Plutôt que d'allonger l'attente en silence, on mesure
       LES DEUX BORNES : à trois secondes il écoute ENCORE, à huit il s'est
       refermé. La sonde gagne un point au lieu d'en perdre un. */
    await page.waitForTimeout(3000);
    v = await lu();
    ck('trois secondes après la consigne, il écoute encore',
       v.etat === 'rendu', v.etat);
    await page.waitForTimeout(5200);
    v = await lu();
    ck('après la consigne, il se remet à attendre le mot',
       v.etat === 'veille' && !v.halo, v.etat + ' · halo ' + v.halo);
    await page.evaluate(() => GM_VOIX.arreter());
    v = await lu();
    ck('éteint, il n\'affiche plus rien et la feuille s\'éteint',
       v.etat === 'eteint' && !v.classe && !v.halo, v.etat + ' · « ' + v.classe + ' »');

    /* ======================================================================
       10. LES LETTRES DICTÉES. « Quand j'ai demandé de tracer un triangle MNP,
       il n'a pas respecté les lettres. » Mesuré : le moteur écrit respecte MNP
       en MAJUSCULES et perd mnp en minuscules — or la reconnaissance du
       navigateur ne rend que des minuscules. Le nom des sommets se met donc en
       majuscules à la seule place où l'on SAIT que les lettres qui suivent sont
       des sommets : juste après le nom de la forme.
       ====================================================================== */
    console.log('\n10. les lettres dictées après un nom de forme');
    const dictee = (t) => page.evaluate((t) => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.consignesListe) a.consignesListe().length = 0;
        let r; try { r = a.consigneDictee(t); } catch (e) { return { boum: e.message }; }
        return { msg: (r && r.message) || '', ok: !!(r && r.ok),
            lettres: a.entities.filter(e => e instanceof Point && e.label)
                .map(e => e.label).join('') };
    }, t);
    for (const [phrase, attendu] of [
        ['trace un triangle mnp', 'MNP'],
        ['trace un triangle m n p', 'MNP'],
        ['trace un rectangle mnpq', 'MNPQ'],
        ['trace un carre rstu', 'RSTU'],
        ['trace un losange wxyz', 'WXYZ'],
        ['trace un pentagone abcde', 'ABCDE']]) {
        const r = await dictee(phrase);
        ck('« ' + phrase + ' »', r.lettres === attendu, r.boum || (r.lettres + ' au lieu de ' + attendu));
    }
    /* ET LES PIÈGES, QUI COMPTENT AUTANT. « Trace un carré de côté 5 cm » :
       « côté » fait quatre lettres comme un quadrilatère en a de sommets, et
       « de » porte un D dans la table des homophones. Un petit mot ne commence
       donc jamais une liste de sommets — c'est la leçon des rivaux, déjà apprise
       sur « le milieu de CE ». */
    /* UN MOT FRANÇAIS N'EST PAS UNE LISTE DE SOMMETS. Mesuré LE LENDEMAIN de
       la première version, qui prenait toute suite de la bonne longueur : « un
       carré BLEU » perdait sa couleur, « un triangle QUI est isocèle » et « un
       triangle TEL que AB = 5 cm » perdaient leur tournure. */
    for (const [phrase, interdit] of [
        ['trace un carre bleu', 'BLEU'],
        ['trace un carre rose', 'ROSE'],
        ['trace un rectangle vert', 'VERT'],
        ['trace un triangle qui est isocele en a', 'QUI'],
        ['trace un triangle tel que ab egale 5 cm', 'TEL'],
        ['trace un carre de cote 5 cm', 'COTE'],
        ['trace un triangle de a b c', 'DAB'],
        ['trace un rectangle de 5 cm sur 3 cm', 'DCMS'],
        ['trace un triangle rectangle en a', 'RECT']]) {
        const r = await dictee(phrase);
        const ecrit = await page.evaluate((p) => String((GM_CONSIGNE.ecrire(p, []) || {}).texte || ''), phrase);
        ck('  piège : « ' + phrase + ' »',
            r.lettres !== interdit && ecrit.indexOf(interdit) < 0,
            'écrit « ' + ecrit + ' »');
    }

    /* ======================================================================
       11. LE JOURNAL DE CE QUI N'EST PAS PASSÉ. « Il faut aussi qu'il
       enregistre toutes les phrases loupées et les stocke. »

       CE QUI SE MESURE ICI N'EST PAS QU'ON GARDE, MAIS CE QU'ON NE GARDE PAS.
       Le micro reste allumé dans une salle de classe : garder tout ce qui passe
       devant lui serait tenir le journal des conversations de vingt enfants. On
       ne garde donc que les deux cas où quelqu'un A PARLÉ À LA MACHINE.
       ====================================================================== */
    console.log('\n11. le journal des phrases loupées');
    const journal = await page.evaluate(async () => {
        const dire = (t) => GM_VOIX.entendu(t, true);
        const dodo = (ms) => new Promise(r => setTimeout(r, ms));
        try { localStorage.removeItem('gm_usage'); } catch (e) { void e; }
        GM_VOIX.arreter(); await dodo(120);
        GM_VOIX.demarrer(); await dodo(320);
        /* la salle de classe, micro en veille */
        ['les enfants sortez vos cahiers', 'qui peut me rappeler la formule',
         'arretez de parler au fond', 'il est quelle heure'].forEach(dire);
        /* un mot-clé manqué, avec toute la consigne derrière lui */
        dire('geo machin place le point A sur le cercle de centre O');
        await dodo(150);
        const apresVeille = GM_VOIX.ratees();
        /* une consigne vraiment adressée, et refusée */
        dire('géomaster'); await dodo(200);
        dire('fabrique moi un chateau fort'); await dodo(350);
        const tout = GM_VOIX.ratees();
        const releve = window.app.usageTexte ? window.app.usageTexte() : '';
        GM_VOIX.arreter();
        return { apresVeille, tout, releve, texte: JSON.stringify(tout) };
    });
    const dansLeJournal = (bout) => journal.texte.indexOf(bout) >= 0;
    ck('la salle de classe n\'entre pas dans le journal',
       !dansLeJournal('cahiers') && !dansLeJournal('arretez') && !dansLeJournal('quelle heure'),
       journal.texte.slice(0, 120));
    ck('le mot-clé manqué, lui, y entre', dansLeJournal('geo machin'),
       (journal.apresVeille[0] || {}).phrase || '(rien)');
    /* ON NE GARDE QUE LE DÉBUT. Un essai de mot-clé est au commencement de ce
       qu'on a dit ; au-delà de quatre mots on ne consignerait plus un essai mais
       une phrase de classe. */
    ck('  et seulement son début, pas la consigne entière',
       !dansLeJournal('cercle de centre'),
       (journal.apresVeille[0] || {}).phrase || '(rien)');
    ck('la consigne refusée y entre telle qu\'entendue',
       dansLeJournal('chateau fort'));
    ck('le relevé de la porte dérobée les imprime',
       journal.releve.indexOf('VOIX') >= 0 && journal.releve.indexOf('chateau fort') >= 0);

    /* ======================================================================
       12. LES VINGT-SIX LETTRES. « Le nom des points est toujours pas
       reconnu. » Au lieu de chercher laquelle manquait, on les dicte TOUTES :
       quatre-vingt-trois façons d'écrire les vingt-six lettres, telles qu'une
       reconnaissance française les rend. Le premier relevé donnait 73 sur 87 ;
       quatre des quatorze manques étaient des fautes de la liste elle-même
       (« y » vaut bien Y, et « est » ne doit SURTOUT pas valoir S : le verbe
       être se dit cent fois par heure).
       ====================================================================== */
    console.log('\n12. les vingt-six lettres, dictées une par une');
    const lettres = await page.evaluate(() => {
        const T = { A: ['a', 'ah', 'ha'], B: ['be', 'bé', 'bee'], C: ['ce', 'cé', 'ces'],
            D: ['de', 'dé', 'des'], E: ['e', 'eux', 'euh'], F: ['effe', 'ef', 'f'],
            G: ['ge', 'gé'], H: ['ache', 'hache'], I: ['i', 'hi'], J: ['ji', 'gi', 'j'],
            K: ['ka', 'cas'], L: ['elle', 'el', 'ell', 'aile'],
            M: ['em', 'aime', 'eme', 'emme'], N: ['en', 'enne', 'haine', 'aine'],
            O: ['o', 'eau', 'au', 'oh'], P: ['pe', 'pé', 'pee', 'pays'],
            Q: ['qu', 'queue', 'cu', 'ku'], R: ['er', 'air', 'erre', 'aire'],
            S: ['es', 'esse', 'ess'], T: ['te', 'té', 'the', 'thé'],
            U: ['u', 'eu', 'hue'], V: ['ve', 'vé', 'vee', 'vais'],
            W: ['double ve', 'double vé', 'w'], X: ['ixe', 'ix', 'x'],
            Y: ['i grec', 'igrec', 'y'], Z: ['zed', 'zede', 'zède'] };
        const rates = []; let bon = 0, tot = 0;
        Object.keys(T).forEach(L => T[L].forEach(f => {
            tot++;
            const e = GM_CONSIGNE.ecrire('place le point ' + f, []) || {};
            const m = /Place le point ([A-Z])/.exec(String(e.texte || ''));
            if (m && m[1] === L) bon++; else rates.push(L + ' « ' + f + ' »');
        }));
        /* ET LE VERBE ÊTRE RESTE UN VERBE. Premier jet de cette ligne : on
           dictait « le point est sur la droite » et l'on regardait qu'aucun S
           n'apparaisse — sauf que « est » n'y passe jamais devant la table des
           lettres, si bien que le sabotage « est vaut S » ne rougissait pas.
           LA PHRASE QUI EXPOSE VRAIMENT LE CHOIX est celle-ci : « trace un
           cercle DONT LE CENTRE EST O », où « est » suit « centre » — la seule
           place où une lettre est attendue. Mesuré : « centre O » aujourd'hui,
           « centre S » si l'on cède. */
        const etre = GM_CONSIGNE.ecrire('trace un cercle dont le centre est O et de rayon 5 cm', []) || {};
        return { bon, tot, rates, etre: String(etre.texte || '') };
    });
    ck('les vingt-six lettres passent', lettres.bon === lettres.tot,
       lettres.bon + '/' + lettres.tot + (lettres.rates.length ? ' — manquent : ' + lettres.rates.join(', ') : ''));
    ck('  et « est » reste le verbe être', /centre O/.test(lettres.etre), lettres.etre);

    /* ======================================================================
       13. LES OUTILS S'ANNONCENT COMME ON VEUT — ET SOUVENT D'ABORD.
       « J'aimerais que le logiciel reconnaisse "trace un segment [AB] avec la
       règle", ou quand ça commence par "Les outils de géométrie, trace un
       triangle et ses médiatrices". Tu vois, on en parle d'abord. »
       Mesuré avant : CINQ formulations figées, et cinq seulement.
       ====================================================================== */
    console.log('\n13. les outils s\'annoncent comme on veut');
    const outils = (t) => page.evaluate((t) => {
        const e = GM_CONSIGNE.ecrire(t, []) || {};
        return { avec: !!e.instruments, texte: String(e.texte || e.erreur || '') };
    }, t);
    for (const t of [
        'trace un segment ab avec la regle',
        'avec la regle trace le segment ab',
        'les outils de geometrie trace un triangle',
        'les instruments de geometrie trace un triangle',
        'avec les instruments de geometrie trace le carre abcd',
        'a la regle et au compas trace le segment ab',
        'avec la regle et l equerre trace un carre',
        'prends tes instruments et trace un carre',
        'sors les outils trace un triangle',
        'utilise le rapporteur trace un angle de 40 degres']) {
        const r = await outils(t);
        /* LE PRÉAMBULE DOIT DISPARAÎTRE EN ENTIER. Première version : « de
           géométrie » n'était accroché qu'à « outils », si bien que « les
           instruments de géométrie, trace un triangle » laissait deux mots
           devant la consigne. */
        ck('« ' + t + ' »', r.avec && !/outil|instrument|regle|compas|equerre|rapporteur|geometrie/.test(r.texte),
           (r.avec ? '' : 'outils non vus — ') + '« ' + r.texte + ' »');
    }
    for (const t of [
        'trace la perpendiculaire a la droite d passant par a',
        'trace un rectangle de 5 cm sur 3 cm',
        'place le point a sur le cercle',
        'mesure la longueur ab',
        'trace la mediatrice de ab']) {
        const r = await outils(t);
        ck('  rien à annoncer : « ' + t + ' »', !r.avec, '« ' + r.texte + ' »');
    }

    /* ======================================================================
       14. REJOUER, EN BOUCLE OU NON. « Il faudrait aussi pouvoir dire à
       GéoMaster de rejouer l'animation en boucle ou non. » Le lecteur existait,
       mais ne s'atteignait qu'à la souris — et au tableau la souris est à trois
       mètres. Comme les commandes de vue, ces phrases ne construisent RIEN : ni
       objet, ni entrée dans la liste des consignes.
       ====================================================================== */
    console.log('\n14. rejouer, en boucle ou non');
    const lecteur = (t) => page.evaluate((t) => {
        const a = window.app;
        const n0 = a.entities.length;
        let r; try { r = a.executerConsigneAvec(t, false); } catch (e) { return { boum: e.message }; }
        const dehors = { vue: !!(r && r.vue), ok: !!(r && r.ok), msg: (r && r.message) || '',
            boucle: !!a.isLooping, poses: a.entities.length - n0 };
        a.stopAnimation();
        return dehors;
    }, t);
    await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.consignesListe) a.consignesListe().length = 0;
        a.executerConsigneAvec('Trace le triangle ABC', false);
        if (a.isLooping) a.toggleLoop();
    });
    for (const [phrase, boucle, mot] of [
        ['rejoue', false, /rejoue/i],
        ['rejoue en boucle', true, /boucle/i],
        ['arrête la boucle', false, /boucle/i],
        ['mets en boucle', true, /boucle/i],
        ['une seule fois', false, /boucle/i],
        ['stop', false, /arrêtée/i],
        ['rembobine', false, /rejoue/i],
        ['relance la construction', false, /rejoue/i],
        ['repasse en continu', true, /boucle/i],
        ['enlève la boucle', false, /boucle/i]]) {
        const r = await lecteur(phrase);
        ck('« ' + phrase + ' »',
           r.vue && r.ok && r.boucle === boucle && mot.test(r.msg) && r.poses === 0,
           r.boum || (r.msg + ' · boucle ' + (r.boucle ? 'ON' : 'off')
               + (r.poses ? ' · ' + r.poses + ' OBJET(S) POSÉ(S)' : '')));
    }
    /* ET CE QUI N'EST PAS UNE COMMANDE DU LECTEUR. « Recommence » et « refais »
       veulent dire « efface et retrace » au moins aussi souvent que « rejoue ». */
    for (const phrase of ['recommence le triangle', 'refais le carré',
        'trace un triangle', 'arrête de bouger']) {
        const r = await lecteur(phrase);
        ck('  rien pour le lecteur : « ' + phrase + ' »',
           !(r.vue && /rejou|boucle|arrêtée/i.test(r.msg)), r.msg.slice(0, 44));
    }
    /* SUR UNE FEUILLE VIDE, ON LE DIT. */
    const feuilleVide = await page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.consignesListe) a.consignesListe().length = 0;
        const r = a.executerConsigneAvec('rejoue', false);
        return { vue: !!(r && r.vue), ok: !!(r && r.ok), msg: (r && r.message) || '' };
    });
    ck('  feuille vide : il le dit, et ne garde pas la phrase',
       feuilleVide.vue && !feuilleVide.ok && /rien à rejouer/i.test(feuilleVide.msg), feuilleVide.msg);

    /* on rend la page comme on l'a trouvée */
    await page.evaluate(() => {
        const a = window.app;
        GM_VOIX.arreter();
        a.consignesListe().length = 0;
        a.majConsignes();
        a.entities = []; a.historyPast = [];
        a.render();
    });

    console.log('\n=== le rapport d\'écoute ne sort que sur demande ===');
    /* « Juste n'affiche le rapport d'écoute que dans un ?debug=1. »

       Il a été écrit pour une page d'essai, où l'on vient exprès pour mesurer
       ce que l'oreille comprend. Dans la classe il n'a rien à faire : un
       bouton de plus dans une barre qui déborde déjà, et un carnet qui se
       remplit tout seul de phrases qu'on ne relira pas.

       ON MESURE LES DEUX CÔTÉS, et c'est le premier qui compte : qu'il
       apparaisse avec la clé ne prouve rien si, sans elle, il écrit quand
       même. La sonde ouvre donc la page NUE, dicte une phrase, et regarde le
       carnet ; puis la même page avec la clé, et exige l'inverse. */
    const rap = {};
    for (const [nom, q] of [['nu', ''], ['debug', '?debug=1']]) {
        const pg = await nav.newPage({ viewport: { width: 1400, height: 1000 } });
        await pg.goto(PAGE + q);
        await pg.waitForFunction(() => window.app);
        await pg.waitForTimeout(1200);
        rap[nom] = await pg.evaluate(async () => {
            const a = window.app;
            const m = document.getElementById('customModal'); if (m) m.style.display = 'none';
            const att = (ms) => new Promise(r => setTimeout(r, ms));
            try { localStorage.removeItem('gm_rapport_ecoute'); } catch (e) { void e; }
            const fab = document.getElementById('gmRapFab');
            const r = fab ? fab.getBoundingClientRect() : null;
            a.entities = [];
            a.consigneDictee('trace un carré');
            await att(700);
            let carnet = null;
            try { carnet = JSON.parse(localStorage.getItem('gm_rapport_ecoute') || 'null'); }
            catch (e) { void e; }
            /* ET LA SAUVEGARDE NE DOIT PLUS ÊTRE DÉTOURNÉE. La page d'essai
               écrivait dans un tiroir à part pour ne pas écraser le travail de
               la vraie ; ici on EST la vraie, et ce détournement ferait perdre
               la figure en cours à chaque rechargement. */
            try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
            try { a.saveToLocalStorage(); } catch (e) { void e; }
            return {
                existe: !!fab,
                montre: !!fab && !fab.hidden && !!r && r.width > 0,
                lignes: carnet ? carnet.length : 0,
                objets: a.entities.length,
                vraieCle: !!localStorage.getItem('geoMaster_backup'),
                detournee: !!localStorage.getItem('geoMaster_backup_essai_voix'),
            };
        });
        await pg.close();
    }
    ck('sans la clé, aucun bouton de rapport', rap.nu.montre === false,
       rap.nu.existe ? 'présent mais caché' : 'absent du document');
    ck('  et le carnet ne s\'écrit pas tout seul', rap.nu.lignes === 0,
       rap.nu.lignes + ' ligne(s)');
    ck('avec ?debug=1, le bouton est là', rap.debug.montre === true);
    ck('  et la phrase dictée s\'y consigne', rap.debug.lignes === 1,
       rap.debug.lignes + ' ligne(s)');
    /* La dictée elle-même ne change pas d'un côté à l'autre : le rapport
       ÉCOUTE, il ne décide de rien. */
    ck('  la dictée trace pareil des deux côtés',
       rap.nu.objets > 0 && rap.nu.objets === rap.debug.objets,
       rap.nu.objets + ' contre ' + rap.debug.objets + ' objets');
    ck('la sauvegarde va dans la vraie clé, des deux côtés',
       rap.nu.vraieCle && rap.debug.vraieCle
       && !rap.nu.detournee && !rap.debug.detournee,
       JSON.stringify([rap.nu.vraieCle, rap.debug.vraieCle,
                       rap.nu.detournee, rap.debug.detournee]));

    console.log('\n=== aucune erreur JS ===');
    ck('la page n\'a rien cassé', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));

    await nav.close();
    console.log(fail === 0 ? '\n=== tout passe ===' : `\n=== ${fail} ROUGE(S) ===`);
    process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('la sonde est tombée : ' + e.message); process.exit(1); });
