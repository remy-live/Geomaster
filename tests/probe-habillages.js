/* ======================================================================
   DIX HABILLAGES QU'ON NE POUVAIT NI VOIR NI GARDER

   Les habillages d'instruments existent depuis toujours : la couleur du
   compas, de l'équerre, de la règle et du rapporteur. On en changeait
   par un bouton qui les faisait DÉFILER — un clic, un message qui passe,
   et neuf clics de plus pour revenir sur celui qu'on venait de quitter.
   On ne choisissait pas, on tombait dessus.

   ET LE CHOIX NE SURVIVAIT PAS À LA FERMETURE. Mesuré :

       choisi   : Pop Art 🍭   localStorage geoToolStyle = popArt
       rechargé : Défaut       localStorage geoToolStyle = popArt

   « geoToolStyle » était ÉCRIT depuis toujours et jamais RELU. Dix
   habillages, aucun qui tienne jusqu'au lendemain, et rien pour le dire :
   l'application repartait sur quelque chose de parfaitement normal. C'est
   le genre de défaut qu'aucune capture d'écran ne montre, parce qu'il n'y
   a rien à voir — il faut recharger et comparer.

   CE QUE LA SONDE MESURE :

     1. Neuf habillages, trois rangées de trois, chacun avec un dessin et
        un nom. Neuf et non dix : « Gris Moderne » est parti, et ce n'est
        pas un choix de goût — mesurée sur les douze composantes de
        couleur des quatre instruments, sa distance au « Défaut » valait
        90 quand la paire suivante la plus proche valait 162. Il était
        le seul quasi-doublon de la liste.
     2. LES VIGNETTES SONT LUES, PAS RECOPIÉES : le rectangle de la règle
        doit porter exactement la couleur que ToolStyleArray donne à la
        règle de cet habillage-là. Recopiées, elles mentiraient le jour où
        un habillage change, et personne ne s'en apercevrait puisqu'elles
        ressembleraient toujours à quelque chose.
     3. Cliquer en pose un, et le marque.
     4. LE CHOIX SURVIT AU RECHARGEMENT — le défaut ci-dessus.
     5. UNE CLÉ INCONNUE RETOMBE SUR LE DÉFAUT. C'est ce qui autorisait à
        retirer un habillage : celui qui avait gardé « Gris Moderne » ne
        tombe pas sur une page blanche.

   SABOTAGE — trois artefacts cassés, mesurés :
     · la relecture de « geoToolStyle » au démarrage retirée : 2 rouges,
       section 4. Il n'en donnait qu'UN avant que la sonde ne me fasse
       corriger la fenêtre elle-même : elle lisait le stockage au lieu de
       demander au dessin, et marquait donc « Pop Art » devant un compas
       resté au Défaut — le même mensonge, à deux endroits, qui
       s'annulait. On demande maintenant à ToolStyle.
     · une couleur de vignette écrite en dur : 1 rouge, section 2.
     · deux colonnes au lieu de trois : 1 rouge, section 1.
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
        if (typeof ouvrirLesInstrumentsEtLInterface !== 'function') return false;
        ouvrirLesInstrumentsEtLInterface(); return true;
    });

    /* 1. NEUF HABILLAGES, TROIS RANGÉES DE TROIS. */
    console.log('\n1. neuf habillages, et chacun se voit');
    ck('la fenêtre s\'ouvre', await ouvrir());
    await p.waitForTimeout(450);
    const tuiles = await p.evaluate(() => {
        const bac = document.getElementById('fa-habits');
        if (!bac) return null;
        const l = [...bac.querySelectorAll('.fa-habit')];
        const hauts = [...new Set(l.map(b => Math.round(b.getBoundingClientRect().top)))];
        return {
            n: l.length,
            rangees: hauts.length,
            parRangee: hauts.map(y => l.filter(b => Math.round(b.getBoundingClientRect().top) === y).length),
            mots: l.map(b => (b.querySelector('.fa-nom') || {}).textContent || ''),
            dessins: l.every(b => !!b.querySelector('svg rect, svg path')),
            cles: l.map(b => b.dataset.habit),
        };
    });
    ck('la liste a pu être dressée', tuiles !== null, tuiles === null ? 'bac introuvable' : '');
    const t = tuiles || { n: 0, rangees: 0, parRangee: [], mots: [], dessins: false, cles: [] };
    ck('il y en a neuf', t.n === 9, String(t.n));
    ck('trois rangées de trois', t.rangees === 3 && t.parRangee.join() === '3,3,3',
        t.rangees + ' rangées : ' + t.parRangee.join('+'));
    ck('chacun porte un nom', t.mots.length === 9 && t.mots.every(m => m.trim().length > 2),
        t.mots.join(' · '));
    ck('et un dessin, pas un carré de couleur', t.dessins === true);
    /* « Gris Moderne » est parti : la mesure le désignait, et rien ne doit
       plus le nommer — ni la liste, ni une vignette orpheline. */
    ck('« Gris Moderne » ne figure plus nulle part',
        !t.cles.includes('modernGray') && !t.mots.some(m => /Moderne/.test(m)),
        t.cles.join(' '));

    /* ---------------------------------------------------------------
       2. LES VIGNETTES SONT LUES, PAS RECOPIÉES.
       On compare le remplissage du rectangle de la règle à la couleur
       que ToolStyleArray donne à la règle de CET habillage.
       --------------------------------------------------------------- */
    console.log('\n2. les couleurs sont lues dans le code du dessin');
    const lues = await p.evaluate(() => {
        const bac = document.getElementById('fa-habits');
        if (!bac) return null;
        const sortie = [];
        bac.querySelectorAll('.fa-habit').forEach(b => {
            const st = ToolStyleArray[b.dataset.habit];
            const r = b.querySelector('svg rect');
            if (!st || !r) { sortie.push({ cle: b.dataset.habit, pareil: false, dit: 'sans rect' }); return; }
            const attendu = 'rgba(' + st.ruler.background.color + ','
                + (st.ruler.background.opacity != null ? st.ruler.background.opacity : 1) + ')';
            const vu = r.getAttribute('fill');
            sortie.push({ cle: b.dataset.habit, pareil: vu === attendu, dit: vu + ' vs ' + attendu });
        });
        return sortie;
    });
    ck('la comparaison a pu être faite', Array.isArray(lues) && lues.length === 9,
        String((lues || []).length));
    ck('chaque vignette porte la couleur de SON habillage',
        Array.isArray(lues) && lues.every(x => x.pareil),
        (lues || []).filter(x => !x.pareil).map(x => x.cle + ' ' + x.dit).join(' | ') || 'les neuf');

    /* 3. CLIQUER EN POSE UN, ET LE MARQUE. */
    console.log('\n3. cliquer en pose un');
    let empeche = '';
    try { await p.click('#fa-habits .fa-habit[data-habit="popArt"]', { timeout: 4000 }); }
    catch (e) { empeche = 'le clic n\'aboutit pas'; }
    await p.waitForTimeout(400);
    const pose = await p.evaluate(() => {
        const b = document.querySelector('#fa-habits .fa-habit[data-habit="popArt"]');
        return { nom: ToolStyle && ToolStyle.name,
                 marque: b ? b.getAttribute('aria-pressed') : 'ABSENT',
                 seul: document.querySelectorAll('#fa-habits .fa-habit[aria-pressed="true"]').length };
    });
    ck('le clic aboutit', empeche === '', empeche);
    ck('l\'habillage est posé', /Pop Art/.test(String(pose.nom)), String(pose.nom));
    ck('  et il est marqué', pose.marque === 'true', String(pose.marque));
    ck('  une seule fois', pose.seul === 1, String(pose.seul));

    /* ---------------------------------------------------------------
       4. LE CHOIX SURVIT AU RECHARGEMENT.
       C'est LE défaut : « geoToolStyle » était écrit et jamais relu.
       --------------------------------------------------------------- */
    console.log('\n4. le choix survit à la fermeture');
    const garde = await p.evaluate(() => { try { return localStorage.getItem('geoToolStyle'); } catch (e) { return null; } });
    ck('le choix est enregistré', garde === 'popArt', String(garde));
    await p.reload();
    await p.waitForTimeout(2300);
    const apres = await p.evaluate(() => ToolStyle && ToolStyle.name);
    ck('et il est encore là après rechargement', /Pop Art/.test(String(apres)), String(apres));
    const encoreMarque = await p.evaluate(() => {
        ouvrirLesInstrumentsEtLInterface();
        const b = document.querySelector('#fa-habits .fa-habit[data-habit="popArt"]');
        return b ? b.getAttribute('aria-pressed') : 'ABSENT';
    });
    await p.waitForTimeout(300);
    ck('  et la fenêtre le montre marqué', encoreMarque === 'true', String(encoreMarque));

    /* 5. UNE CLÉ INCONNUE RETOMBE SUR LE DÉFAUT. */
    console.log('\n5. une clé inconnue retombe sur le défaut');
    await p.evaluate(() => { try { localStorage.setItem('geoToolStyle', 'modernGray'); } catch (e) { } });
    await p.reload();
    await p.waitForTimeout(2300);
    const retombe = await p.evaluate(() => ToolStyle && ToolStyle.name);
    ck('« Gris Moderne » enregistré ne casse rien', retombe === 'Défaut', String(retombe));
    await p.evaluate(() => { try { localStorage.removeItem('geoToolStyle'); } catch (e) { } });

    await navigateur.close();
    console.log(fail ? '\n' + fail + ' RATÉ(S)' : '\nTout passe.');
    process.exit(fail ? 1 : 0);
})();
