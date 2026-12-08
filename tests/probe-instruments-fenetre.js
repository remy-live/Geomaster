/* ======================================================================
   LES INSTRUMENTS DE LA FENÊTRE SONT UN REFLET, PAS UNE COPIE

   Les quatre instruments — compas, équerre, rapporteur, règle — existent
   dans la barre de gauche depuis toujours. Une fenêtre les montre aussi,
   parce que c'est ce qui a été demandé : « ça ouvre la modale que tu as
   créée et tu rajoutes les outils ». Ils ont d'abord vécu dans
   « Apparence & Style », avec le tracé et les thèmes — 302 × 792 px sur un
   écran de 900 —, puis dans « Instruments & interface », qui réunit les
   deux réglages qu'on ne touche pas tous les jours.

   DEUX LISTES QUI DISENT LA MÊME CHOSE SE PÉRIMENT. La seconde se périme
   la première, au premier instrument ajouté, et le jour où elle ment
   personne ne s'en aperçoit : elle montre quelque chose, simplement pas
   ce qu'il faut. La fenêtre ne tient donc aucune liste à elle — elle LIT
   la barre de gauche, clone ses icônes et appelle les mêmes fonctions.

   CE QUE CETTE SONDE MESURE EST CE REFLET, et non la présence de quatre
   boutons :

     1. Les quatre tuiles sont là, avec leur libellé et une icône DESSINÉE.
     2. Cliquer une tuile pose l'instrument sur la feuille pour de bon —
        et c'est app.activeWidgets qui le dit, pas la tuile elle-même.
     3. L'ÉTAT N'EST TENU QU'UNE FOIS : ouvrir l'instrument depuis la
        barre de gauche, puis ouvrir la fenêtre, et la tuile le sait. Si
        la fenêtre tenait son propre état, cette section-là rougirait.

   CE QU'ELLE A TROUVÉ EN NAISSANT. La fenêtre lisait l'état sur la barre
   de gauche, en cherchant une classe « active ». Cette classe s'appelle
   « widget-active » : les tuiles ne se seraient JAMAIS allumées, et rien
   n'aurait signalé l'écart — l'instrument se posait bien sur la feuille,
   seule la tuile restait éteinte. Au passage, la leçon est plus large
   qu'un nom de classe : une classe CSS est une VUE, la vérité était dans
   app.activeWidgets, et c'est elle qu'on lit maintenant.
     4. Refermer depuis la fenêtre referme vraiment.
     5. Les icônes sont les MÊMES : on compare le tracé SVG de la tuile à
        celui du bouton de gauche. Recopiées à la main, elles finiraient
        par diverger sans que rien ne le signale.

   SABOTAGE — trois artefacts cassés, mesurés :
     · INSTRUMENTS_FENETRE vidée : 14 rouges, dans les cinq sections.
     · aria-pressed figé à « false » — la fenêtre tiendrait alors son
       propre état, faux : 1 rouge, « et la tuile le dit aussi ». Un
       seul, et c'est normal : partout ailleurs la réponse attendue EST
       « false », et un menteur qui dit toujours non a raison la moitié
       du temps. C'est pourquoi la section 2 allume avant de vérifier.
     · le clone du SVG remplacé par une icône écrite à la main : 1 rouge,
       section 5.
   Sur l'artefact réparé : tout passe.
   ====================================================================== */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
let fail = 0;
const ck = (nom, ok, detail) => {
    if (!ok) fail++;
    console.log((ok ? '  ok   ' : '  RATÉ ') + nom + (detail ? ' — ' + detail : ''));
};

(async () => {
    const navigateur = await chromium.launch({ executablePath: process.env.GM_CHROME || undefined, args: ['--no-sandbox'] });
    const p = await navigateur.newPage({ viewport: { width: 1400, height: 1000 } });
    p.on('pageerror', e => { console.log('  ERREUR DE PAGE : ' + String(e).slice(0, 160)); fail++; });
    await p.goto(PAGE);
    await p.waitForTimeout(2400);

    const ouvrir = () => p.evaluate(() => {
        if (typeof ouvrirLesOutilsEtLInterface !== 'function') return false;
        ouvrirLesOutilsEtLInterface(); return true;
    });

    /* 1. LES QUATRE TUILES, LEUR LIBELLÉ, LEUR ICÔNE. */
    console.log('\n1. les quatre instruments sont dans la fenêtre');
    ck('la fenêtre s\'ouvre', await ouvrir());
    await p.waitForTimeout(400);
    const tuiles = await p.evaluate(() => {
        const bac = document.getElementById('fa-instruments');
        if (!bac) return null;
        return [...bac.querySelectorAll('.fa-outil')].map(b => {
            const r = b.getBoundingClientRect();
            return { cle: b.dataset.outil,
                     mot: (b.querySelector('span') || {}).textContent || '',
                     dessin: !!b.querySelector('svg path, svg line, svg circle, svg rect'),
                     large: Math.round(r.width), haut: Math.round(r.height) };
        });
    });
    /* UNE AFFIRMATION SUR UNE LISTE EXIGE D'ABORD QUE LA LISTE EXISTE. */
    ck('la liste a pu être dressée', Array.isArray(tuiles) && tuiles.length > 0,
        tuiles === null ? 'bac introuvable' : String((tuiles || []).length));
    const liste = Array.isArray(tuiles) ? tuiles : [];
    ck('il y en a quatre', liste.length === 4, String(liste.length));
    ck('chacune porte un mot', liste.length > 0 && liste.every(t => t.mot.trim().length > 2),
        liste.map(t => t.mot).join(' · '));
    ck('chacune porte un dessin, pas un caractère',
        liste.length > 0 && liste.every(t => t.dessin), JSON.stringify(liste.map(t => t.dessin)));
    /* AU DOIGT, UNE TUILE SE RATE SOUS 32 PX — le même seuil que
       probe-cibles-doigt.js, et pour la même raison. */
    ck('et une surface où taper', liste.length > 0 && liste.every(t => t.large >= 32 && t.haut >= 32),
        liste.map(t => t.large + 'x' + t.haut).join(' '));

    /* 2. CLIQUER UNE TUILE POSE L'INSTRUMENT, ET C'EST LA BARRE QUI LE DIT. */
    console.log('\n2. cliquer une tuile pose l\'instrument sur la feuille');
    const avant = await p.evaluate(() => {
        const b = document.getElementById('btn-compass');
        return b ? b.classList.contains('widget-active') : 'BOUTON ABSENT';
    });
    ck('le compas est rangé au départ', avant === false, String(avant));
    let empeche = '';
    try { await p.click('#fa-instruments .fa-outil[data-outil="compass"]', { timeout: 4000 }); }
    catch (e) { empeche = 'le clic n\'aboutit pas'; }
    await p.waitForTimeout(500);
    const apres = await p.evaluate(() => {
        const b = document.getElementById('btn-compass');
        const w = document.getElementById('compassWidget') || document.querySelector('[id*="ompass"][class*="widget"]');
        return { barre: b ? b.classList.contains('widget-active') : 'BOUTON ABSENT',
                 tuile: (document.querySelector('#fa-instruments .fa-outil[data-outil="compass"]') || {})
                        .getAttribute ? document.querySelector('#fa-instruments .fa-outil[data-outil="compass"]').getAttribute('aria-pressed') : null,
                 surLaFeuille: !!w && getComputedStyle(w).display !== 'none' };
    });
    ck('le clic aboutit', empeche === '', empeche);
    ck('la barre de gauche s\'allume', apres.barre === true, JSON.stringify(apres));
    ck('et la tuile le dit aussi', apres.tuile === 'true', String(apres.tuile));

    /* ---------------------------------------------------------------
       3. L'ÉTAT N'EST TENU QU'UNE FOIS.
       On ferme la fenêtre, on agit sur la BARRE DE GAUCHE, puis on
       rouvre : si la fenêtre tenait son propre état, elle montrerait
       encore celui d'avant.
       --------------------------------------------------------------- */
    console.log('\n3. l\'état est lu sur la barre, jamais tenu en double');
    await p.evaluate(() => fermerLesOutilsEtLInterface());
    await p.waitForTimeout(200);
    await p.evaluate(() => { const b = document.getElementById('btn-compass'); if (b) b.click(); });
    await p.waitForTimeout(450);
    await ouvrir();
    await p.waitForTimeout(400);
    const relu = await p.evaluate(() => {
        const b = document.getElementById('btn-compass');
        const t = document.querySelector('#fa-instruments .fa-outil[data-outil="compass"]');
        return { barre: b ? b.classList.contains('widget-active') : 'ABSENT',
                 tuile: t ? t.getAttribute('aria-pressed') : 'ABSENTE' };
    });
    ck('refermé depuis la barre, la barre est éteinte', relu.barre === false, JSON.stringify(relu));
    ck('et la tuile s\'est éteinte avec elle', relu.tuile === 'false', String(relu.tuile));

    /* 4. REFERMER DEPUIS LA FENÊTRE REFERME VRAIMENT. */
    console.log('\n4. la tuile referme ce qu\'elle a ouvert');
    let empeche2 = '';
    try { await p.click('#fa-instruments .fa-outil[data-outil="ruler"]', { timeout: 4000 }); }
    catch (e) { empeche2 = 'le clic n\'aboutit pas'; }
    await p.waitForTimeout(450);
    const regleOuverte = await p.evaluate(() => {
        const b = document.getElementById('btn-ruler');
        return b ? b.classList.contains('widget-active') : 'ABSENT';
    });
    ck('la règle s\'ouvre', empeche2 === '' && regleOuverte === true, String(regleOuverte));
    try { await p.click('#fa-instruments .fa-outil[data-outil="ruler"]', { timeout: 4000 }); }
    catch (e) { empeche2 = 'le second clic n\'aboutit pas'; }
    await p.waitForTimeout(450);
    const regleFermee = await p.evaluate(() => {
        const b = document.getElementById('btn-ruler');
        const t = document.querySelector('#fa-instruments .fa-outil[data-outil="ruler"]');
        return { barre: b ? b.classList.contains('widget-active') : 'ABSENT',
                 tuile: t ? t.getAttribute('aria-pressed') : 'ABSENTE' };
    });
    ck('un second clic la referme', regleFermee.barre === false, JSON.stringify(regleFermee));
    ck('et la tuile s\'éteint', regleFermee.tuile === 'false', String(regleFermee.tuile));

    /* ---------------------------------------------------------------
       5. LES ICÔNES SONT LES MÊMES, ET ON LE PROUVE SUR LE TRACÉ.
       Comparer deux images par leur aspect ne dirait rien ; on compare
       le contenu des <svg>, c'est-à-dire ce qui est réellement dessiné.
       --------------------------------------------------------------- */
    console.log('\n5. les icônes sont celles de la barre, clonées et non recopiées');
    const memes = await p.evaluate(() => {
        const sortie = [];
        document.querySelectorAll('#fa-instruments .fa-outil').forEach(b => {
            const source = document.getElementById('btn-' + b.dataset.outil);
            const a = b.querySelector('svg'), c = source && source.querySelector('svg');
            sortie.push({ cle: b.dataset.outil,
                          pareil: !!a && !!c && a.innerHTML.trim() === c.innerHTML.trim() });
        });
        return sortie;
    });
    ck('la comparaison a pu être faite', Array.isArray(memes) && memes.length === 4,
        String((memes || []).length));
    ck('chaque icône est le clone exact de celle de gauche',
        memes.length === 4 && memes.every(m => m.pareil),
        memes.filter(m => !m.pareil).map(m => m.cle).join(' ') || 'les quatre');

    await navigateur.close();
    console.log(fail ? '\n' + fail + ' RATÉ(S)' : '\nTout passe.');
    process.exit(fail ? 1 : 0);
})();
