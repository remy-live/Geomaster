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
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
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
       9. ON REVIENT EN VEILLE TOUT SEUL
       ============================================================== */
    console.log('\n9. il revient en veille tout seul');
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
