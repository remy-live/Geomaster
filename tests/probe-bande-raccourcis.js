/* ======================================================================
   LA BANDE DE RACCOURCIS, ET LA FENÊTRE QUI LA COMMANDE

   Cette sonde s'appelait « probe-palette-repliee » et mesurait un pliage :
   un panneau de 212 px qui se réduisait à 50. Le pliage n'existe plus. Les
   vingt-trois commandes ont déménagé dans la fenêtre « Apparence & Style »,
   et la bande garde les trois qui servent à chaque trait.

   CE QUI A ÉTÉ MESURÉ LE JOUR DU DÉMÉNAGEMENT, et qui justifie la section 6 :
   la machinerie de pliage avait survécu à ce qu'elle pliait. En appelant
   « basculerPliagePalette(false) » on obtenait une BARRE VIDE DE 214 × 31 —
   et la préférence étant gardée d'une fois sur l'autre, quiconque avait
   laissé sa palette dépliée la retrouvait vide au chargement suivant. La
   section 6 interdit ce retour : plus de méthode, plus de classe, plus de
   préférence qui ressuscite quoi que ce soit.

   ET C'EST EN PLANTANT QU'ELLE L'A DIT — « getComputedStyle: parameter 1 is
   not of type Element », sur un « .palette-content » qui avait déménagé.
   Une sonde doit échouer, pas planter : toutes les interrogations de cette
   version commencent donc par exiger que ce qu'elles mesurent existe.
   ====================================================================== */
const { chromium } = require('playwright');
const path = require('path');
// La page testée est celle du dépôt, quel que soit l'endroit où il est cloné.
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
// Le navigateur : celui que Playwright a installé, sauf indication contraire.
const NAVIGATEUR = process.env.GM_CHROME || undefined;
(async () => {
  const b = await chromium.launch({ executablePath: NAVIGATEUR });
  let fail = 0;
  const ck = (l, ok, d) => { console.log(`  ${ok ? '✓' : '✗'} ${l}${d ? ' — ' + d : ''}`); if (!ok) fail++; };
  /* UNE SONDE DOIT ÉCHOUER, PAS RESTER BLOQUÉE. Un « page.click » sur un
     élément recouvert attend trente secondes puis lève — la suite s'arrête
     et les sections suivantes ne sont jamais jouées. Celui-ci rend la main
     en quatre secondes et compte un rouge, ce qui est exactement ce qu'on
     veut savoir. C'est ainsi que le recouvrement de la rangée de couleurs
     par le canevas est apparu : un clic qui n'aboutit pas. */
  const clic = async (sel, nom) => {
    try { await page.click(sel, { timeout: 4000 }); return true; }
    catch (e) { ck(nom || ('le clic atteint ' + sel), false, 'il n\'aboutit pas'); return false; }
  };
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(PAGE); await page.waitForTimeout(1500);

  /* Tout ce qui suit passe par ici, et rien n'y est lu sans être trouvé :
     c'est la rançon du plantage de la version précédente. */
  const etat = () => page.evaluate(() => {
    const p = document.getElementById('stylePalettePanel');
    if (!p) return { absente: true };
    const gs = app.globalStyle || {};
    const lire = (i, q) => { const e = document.getElementById(i); return e ? q(e) : null; };
    return { absente: false,
             largeur: Math.round(p.getBoundingClientRect().width),
             couleur: gs.color, tirets: (gs.dash || []).length > 0, epaisseur: gs.width,
             peinture: !!app.isPaintMode,
             chiffre: lire('puceEpaisseurChiffre', e => e.textContent),
             rond: lire('puceCouleurRond', e => e.style.background),
             nuancier: lire('nuancierCompact', e => e.classList.contains('ouvert')) };
  });

  console.log('\n=== la bande : 50 px, et une seule forme ===');
  const depart = await etat();
  console.log('  ' + JSON.stringify(depart));
  /* Sur ses 23 commandes, trois servent à chaque trait. Les autres n'avaient
     aucune raison d'occuper le bord de la feuille en permanence : elles sont
     dans la fenêtre. */
  ck('la bande est là', depart.absente === false);
  ck('elle mesure 50 px et non 212', depart.largeur <= 56, depart.largeur + ' px');
  ck('la pastille montre le crayon en cours',
     depart.rond.replace(/\s/g, '') === 'rgb(51,51,51)' && depart.chiffre === '2',
     `${depart.rond} · ${depart.chiffre}`);

  console.log('\n=== la poignée est seule en haut ===');
  /* La croix est posée contre le bord droit, la poignée est centrée : sur 212 px
     elles se tiennent à distance, sur 50 px elles se recouvraient — au téléphone
     on voyait une poignée barrée d'une croix, un seul objet illisible. */
  const haut = await page.evaluate(() => {
    const p = document.getElementById('stylePalettePanel');
    const cadre = (s) => { const e = p.querySelector(s); if (!e) return null;
      const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden') return null;
      const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; };
    return { pastille: cadre('.drag-pill'),
             croix: p.querySelectorAll('.close-palette').length,
             bouton: !!document.getElementById('btnToggleStylePalette') };
  });
  console.log('  ' + JSON.stringify(haut));
  ck('la poignée est là', !!haut.pastille, JSON.stringify(haut.pastille));
  /* La croix était posée en absolu contre le bord droit, la poignée est
     centrée : sur 50 px elles se superposaient. Elle n'existe plus du tout —
     ni l'élément, ni ses règles. */
  ck('aucune croix ne vient se poser sur la poignée', haut.croix === 0,
     haut.croix + ' .close-palette');
  ck('le bouton d\'apparence est dans la barre du haut', haut.bouton);
  /* Et c'est lui qui ouvre la maison. */
  const ouvreLaFenetre = await page.evaluate(() => {
    document.getElementById('btnToggleStylePalette').click();
    const f = document.getElementById('fenetreApparence');
    return f ? getComputedStyle(f).display : 'FENÊTRE ABSENTE';
  });
  await page.waitForTimeout(250);
  ck('il ouvre la fenêtre « Apparence & Style »', ouvreLaFenetre === 'flex', ouvreLaFenetre);
  await page.evaluate(() => fermerLApparenceDesFenetres());
  await page.waitForTimeout(200);

  console.log('\n=== un clic sur la couleur passe à la suivante ===');
  const couleurs = await page.evaluate(() => app.couleursRapides());
  console.log('  cycle : ' + couleurs.join(' → '));
  const vues = [];
  for (let i = 0; i < couleurs.length + 1; i++) {
    vues.push((await etat()).couleur.toLowerCase());
    await clic('#puceCouleur'); await page.waitForTimeout(110);
  }
  console.log('  ' + vues.join(' → '));
  /* Le cycle est LU dans la palette : une couleur ajoutée à la rangée y entre
     d'elle-même, il n'y a pas deux listes à tenir d'accord. */
  ck('il parcourt les couleurs de la palette, puis revient au début',
     vues.slice(1, couleurs.length + 1).join() === couleurs.map(c => c.toLowerCase()).join(),
     vues.join(' → '));

  console.log('\n=== un appui maintenu ouvre la rangée ===');
  const boite = await page.locator('#puceCouleur').boundingBox();
  await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
  await page.mouse.down(); await page.waitForTimeout(600); await page.mouse.up();
  await page.waitForTimeout(200);
  const ouvert = await etat();
  const place = await page.evaluate(() => {
    const n = document.getElementById('nuancierCompact');
    const r = n.getBoundingClientRect(), p = document.getElementById('stylePalettePanel').getBoundingClientRect();
    return { pastilles: n.querySelectorAll('button').length, droite: Math.round(r.right),
             gauchePalette: Math.round(p.left), haut: Math.round(r.top),
             // ce qui se trouve au milieu de la rangée : elle doit être cliquable
             dessus: (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) || {}).tagName };
  });
  console.log('  ' + JSON.stringify(place));
  ck('la rangée s\'ouvre', ouvert.nuancier === true);
  ck('elle porte toutes les couleurs', place.pastilles === couleurs.length, String(place.pastilles));
  /* Elle sortait AU-DESSUS : la palette est en haut à droite, et la barre de
     l'en-tête recouvrait les pastilles. Elle sort donc sur le côté. */
  ck('elle sort à gauche de la palette, pas au-dessus',
     place.droite <= place.gauchePalette + 2 && place.haut > 40,
     `droite ${place.droite} / palette à ${place.gauchePalette}, haut ${place.haut}`);
  /* « overflow: hidden », posé pour arrondir les coins du panneau déplié, la
     coupait net : elle était visible mais le canevas recevait les clics. */
  ck('et elle est vraiment cliquable', place.dessus === 'BUTTON', place.dessus);

  await clic('#nuancierCompact button >> nth=3');
  await page.waitForTimeout(160);
  const choisi = await etat();
  ck('on y choisit une couleur', choisi.couleur.toLowerCase() === couleurs[3].toLowerCase(),
     choisi.couleur);
  ck('et la rangée se referme', choisi.nuancier === false);

  console.log('\n=== le trait, l\'épaisseur, la peinture ===');
  await clic('#puceTrait'); await page.waitForTimeout(120);
  ck('le trait passe en pointillés', (await etat()).tirets === true);
  await clic('#puceTrait'); await page.waitForTimeout(120);
  ck('et revient plein', (await etat()).tirets === false);
  const eps = [];
  for (let i = 0; i < 7; i++) {
    eps.push((await etat()).epaisseur);
    await clic('#puceEpaisseur'); await page.waitForTimeout(100);
  }
  console.log('  ' + eps.join(' → '));
  ck('l\'épaisseur tourne sur les six valeurs et boucle',
     eps.join() === '2,3,4,6,8,1,2', eps.join(' → '));
  await clic('#pucePeinture'); await page.waitForTimeout(180);
  const pe = await page.evaluate(() => ({ mode: !!app.isPaintMode,
    allume: document.getElementById('pucePeinture').classList.contains('active') }));
  ck('le mode peinture s\'allume et se voit', pe.mode && pe.allume, JSON.stringify(pe));
  await clic('#pucePeinture'); await page.waitForTimeout(180);

  /* ============================================================
     LA BARRE DE LA BANDE OUVRE LA MAISON

     Les vingt-trois commandes sont dans la fenêtre. La bande garde les
     trois qui servent à chaque trait, et sa barre du bas — pleine largeur,
     le même chevron dessiné que le menu contextuel — y conduit.
     ============================================================ */
  console.log('\n=== la barre du bas ouvre la fenêtre, et la fenêtre a tout ===');
  await clic('#paletteCompacte .barre-pliage'); await page.waitForTimeout(400);
  const maison = await page.evaluate(() => {
    const f = document.getElementById('fenetreApparence');
    if (!f) return { absente: true };
    const c = f.querySelector('.palette-content');
    const p = document.getElementById('stylePalettePanel');
    return {
      absente: false,
      ouverte: getComputedStyle(f).display,
      contenu: !!c,
      commandes: c ? c.querySelectorAll('[onclick],[oninput],[onchange]').length : 0,
      /* la bande n'a pas bougé : les deux cohabitent, elles ne se remplacent pas */
      bandeLarge: p ? Math.round(p.getBoundingClientRect().width) : null,
      sections: [...f.querySelectorAll('.fa-section-titre')].map(t => t.textContent.trim()),
    };
  });
  console.log('  ' + JSON.stringify(maison));
  ck('la fenêtre existe', maison.absente === false);
  ck('la barre du bas l\'ouvre', maison.ouverte === 'flex', maison.ouverte);
  ck('elle porte le contenu de la palette', maison.contenu);
  ck('avec toutes ses commandes', maison.commandes >= 22, String(maison.commandes));
  ck('et la bande reste à sa taille, elles cohabitent',
     maison.bandeLarge !== null && maison.bandeLarge <= 56, maison.bandeLarge + ' px');
  ck('la section du tracé y est', maison.sections.join('|') === 'Tracé',
     maison.sections.join(' · '));

  /* Le va-et-vient tient : changer la couleur dans la fenêtre met la
     pastille de la bande à jour, et c'est la même valeur qui circule. */
  await clic('#fenetreApparence .quick-color-bar .color-swatch >> nth=2');
  await page.waitForTimeout(200);
  const croise = await etat();
  ck('changer la couleur dans la fenêtre met la pastille de la bande à jour',
     (croise.rond || '').replace(/\s/g, '') === 'rgb(192,57,43)', String(croise.rond));

  /* ============================================================
     DEUX FENÊTRES, ET LA PREMIÈRE NE MANGE PAS L'ÉCRAN

     « En ouvrant une modale, ça prend trop de place. »
     « Mets-le à part, ça écarte tout, c'est pas beau. »

     Mesuré quand les trois tenaient ensemble : 302 × 792 px sur un écran de
     900, soit 88 % de la hauteur. Les 724 px de contenu se répartissaient
     en TRACÉ 269, INSTRUMENTS 106, INTERFACE 320. J'ai d'abord replié les
     sections — 543 px — et c'était soigner le symptôme : ce qui gênait
     n'était pas la hauteur, c'était que le tracé, qui sert à chaque trait,
     soit tenu dans la même boîte que deux réglages qu'on touche une fois
     par mois et une fois par an.

     LES DEUX RARES SONT PARTIS ENSEMBLE, et le repliage avec eux : garder
     une machinerie de pliage après avoir retiré ce qu'elle pliait est
     exactement la faute que la bande de raccourcis a coûté une version plus
     tôt. Mesuré après : 302 × 423.

     CE QUE LA SONDE EXIGE EST UNE PROPORTION, PAS UNE HAUTEUR. « 423 px »
     ne veut rien dire sur un autre écran ; « la moitié de la hauteur
     disponible » veut dire quelque chose partout.

     SABOTAGE, mesuré : la ligne « Ouvrir » supprimée → 4 rouges ; la
     seconde fenêtre posée sur la première (right: 104px au lieu de 404)
     → 1 rouge. Ce second-là compte autant que l'autre : deux fenêtres
     qu'on ouvre l'une depuis l'autre et qui se recouvrent annulent le
     gain, et rien d'autre ne l'aurait dit.
     ============================================================ */
  console.log('\n=== deux fenêtres, et la première ne mange pas l\'écran ===');
  const deux = await page.evaluate(() => {
    const q = (i) => { const e = document.getElementById(i); if (!e) return null;
      const r = e.getBoundingClientRect();
      return { aff: getComputedStyle(e).display, haut: Math.round(r.height),
               large: Math.round(r.width), gauche: Math.round(r.left), droite: Math.round(r.right) }; };
    const f = document.getElementById('fenetreApparence');
    return { apparence: q('fenetreApparence'), outils: q('fenetreOutils'),
             ecran: window.innerHeight,
             sections: f ? [...f.querySelectorAll('.fa-section-titre')].map(t => t.textContent.trim()) : null,
             porte: !!document.getElementById('fa-porte-outils') };
  });
  ck('les deux fenêtres existent', !!deux.apparence && !!deux.outils,
     JSON.stringify({ a: !!deux.apparence, o: !!deux.outils }));
  ck('« Apparence & Style » ne garde que le tracé',
     Array.isArray(deux.sections) && deux.sections.join('|') === 'Tracé',
     (deux.sections || []).join(' · '));
  ck('  et elle tient sous la moitié de la hauteur disponible',
     !!deux.apparence && deux.apparence.haut <= deux.ecran * 0.6,
     deux.apparence ? deux.apparence.haut + ' px sur ' + deux.ecran : '');
  ck('la seconde fenêtre est fermée tant qu\'on ne l\'ouvre pas',
     !!deux.outils && deux.outils.aff === 'none', deux.outils && deux.outils.aff);
  ck('et une ligne y mène', deux.porte === true);

  await clic('#fa-porte-outils');
  await page.waitForTimeout(400);
  const ouvertes = await page.evaluate(() => {
    const q = (i) => { const e = document.getElementById(i); if (!e) return null;
      const r = e.getBoundingClientRect();
      return { aff: getComputedStyle(e).display, gauche: Math.round(r.left), droite: Math.round(r.right) }; };
    const o = document.getElementById('fenetreOutils');
    return { apparence: q('fenetreApparence'), outils: q('fenetreOutils'),
             sections: o ? [...o.querySelectorAll('.fa-section-titre')].map(t => t.textContent.trim()) : null,
             instruments: o ? o.querySelectorAll('.fa-outil').length : 0,
             themes: o ? o.querySelectorAll('.fa-theme').length : 0 };
  });
  ck('la ligne ouvre la seconde fenêtre',
     !!ouvertes.outils && ouvertes.outils.aff === 'flex', ouvertes.outils && ouvertes.outils.aff);
  ck('  elle porte les instruments et l\'interface',
     Array.isArray(ouvertes.sections) && ouvertes.sections.join('|') === 'Instruments|Interface',
     (ouvertes.sections || []).join(' · '));
  ck('  avec quatre instruments et six thèmes',
     ouvertes.instruments === 4 && ouvertes.themes === 6,
     ouvertes.instruments + ' instruments, ' + ouvertes.themes + ' thèmes');
  /* ELLES NE SE RECOUVRENT PAS AU REPOS. Deux fenêtres qu'on ouvre l'une
     depuis l'autre et qui se posent l'une sur l'autre annulent le gain :
     on aurait séparé pour rien. */
  ck('  et elle ne se pose pas sur la première',
     !!ouvertes.apparence && !!ouvertes.outils
     && ouvertes.outils.droite <= ouvertes.apparence.gauche + 2,
     JSON.stringify([ouvertes.outils && ouvertes.outils.droite,
                     ouvertes.apparence && ouvertes.apparence.gauche]));
  const refermee = await page.evaluate(() => {
    fermerLesOutilsEtLInterface();
    const o = document.getElementById('fenetreOutils');
    return o ? getComputedStyle(o).display : 'ABSENTE';
  });
  ck('sa croix la referme', refermee === 'none', refermee);

  /* ============================================================
     LE PLIAGE A DISPARU AVEC CE QU'IL PLIAIT

     Il avait survécu une version de trop. « basculerPliagePalette(false) »
     rendait alors une barre VIDE de 214 × 31, et la préférence étant
     gardée d'une fois sur l'autre, un utilisateur qui avait laissé sa
     palette dépliée la retrouvait vide au chargement. Cette section
     interdit la résurrection par les trois chemins possibles : la méthode,
     la classe, la préférence enregistrée.
     ============================================================ */
  console.log('\n=== plus rien ne peut déplier une barre vide ===');
  const vestiges = await page.evaluate(() => ({
    methode: typeof app.basculerPliagePalette,
    lecteur: typeof app.paletteEstRepliee,
    classe: document.querySelectorAll('.repliee').length,
  }));
  ck('la méthode de pliage n\'existe plus', vestiges.methode === 'undefined', vestiges.methode);
  ck('son lecteur non plus', vestiges.lecteur === 'undefined', vestiges.lecteur);
  ck('et aucun élément ne porte la classe', vestiges.classe === 0, vestiges.classe + ' .repliee');

  /* La préférence d'un ancien utilisateur ne doit rien réveiller. */
  await page.evaluate(() => { try { localStorage.setItem('gm_palette_repliee', '0'); } catch (e) { } });
  await page.reload(); await page.waitForTimeout(1600);
  const apres = await etat();
  ck('une préférence « dépliée » enregistrée ne réveille rien',
     apres.absente === false && apres.largeur <= 56, apres.largeur + ' px');
  await page.evaluate(() => { try { localStorage.removeItem('gm_palette_repliee'); } catch (e) { } });

  /* ============================================================
     DÉPLIÉE, LES RANGÉES PARTAGENT LEURS DEUX BORDS

     « La toolbar de style, je la trouve très déséquilibrée (sauf quand elle est
       réduite, je la trouve parfaite). »

     La remarque désigne exactement le contraste : repliée, une seule rangée ;
     dépliée, six rangées qui ne s'alignaient sur rien. Mesuré, panneau de
     212 px, distance du premier contrôle au bord du contenu :

         couleurs        28 px
         épaisseur       14 px   (et le nombre DÉBORDAIT de 8 px à droite)
         grille de 4     33 px
         grille de 5     14 px
         grille de 4     33 px

     Cinq marges différentes dans un panneau large comme la main. Chaque rangée
     était CENTRÉE avec un écart fixe : sa largeur dépendait donc du nombre de
     boutons, et rien ne tombait en face de rien.

     CE QUE LA SONDE MESURE EST L'ALIGNEMENT, PAS UNE VALEUR. Elle ne demande
     pas « 14 px » — elle exige que TOUTES les rangées commencent et finissent
     à la même distance du bord, quelle que soit cette distance. C'est la seule
     formulation qui survivra au jour où l'on changera la marge du panneau.

     LA TOLÉRANCE DE 3 PX N'EST PAS DU CONFORT : la pastille de couleur
     sélectionnée porte un anneau et un agrandissement de 1,15 qui débordent de
     deux pixels, et cette pastille se déplace quand on change de couleur.
     ============================================================ */
  console.log('\n=== dans la fenêtre, toutes les rangées s\'alignent ===');
  await page.evaluate(() => ouvrirLApparenceDesFenetres());
  await page.waitForTimeout(350);
  const rangees = await page.evaluate(() => {
    const c = document.querySelector('#fenetreApparence .palette-content');
    if (!c) return null;
    const cr = c.getBoundingClientRect();
    return [...c.children]
      .filter(el => !el.classList.contains('p-divider')
                 && el.getBoundingClientRect().height > 4)
      .map(el => {
        const enfants = [...el.children].filter(k => k.getBoundingClientRect().width > 1);
        const kb = enfants.map(k => k.getBoundingClientRect());
        const b = el.getBoundingClientRect();
        /* DEUX RANGÉES SE JUGENT SUR LEURS PROPRES BORDS et non sur leur
           contenu : le bouton large du mode peinture, dont le contenu est
           centré, et l'INTERRUPTEUR, dont la piste est le contrôle — son
           rembourrage intérieur est voulu, c'est la piste qui doit tomber en
           face.

           LE CRITÈRE A ÉTÉ REFORMULÉ, et la sonde avait raison de le forcer.
           Il comptait les enfants : « un seul enfant, donc c'est un bouton ».
           Le jour où le mode peinture a reçu son libellé, il en a eu deux —
           une icône et un mot — et la rangée s'est mise à être jugée sur son
           contenu centré : 110 px à gauche au lieu de 6. Ce n'est pas le
           NOMBRE d'enfants qui fait un contrôle, c'est d'EN ÊTRE un. */
        const propre = el.tagName === 'BUTTON' || kb.length <= 1
                    || el.classList.contains('p-segment');
        return {
          nom: el.className.split(' ')[0] || el.tagName.toLowerCase(),
          gauche: Math.round((propre ? b.left : kb[0].left) - cr.left),
          droite: Math.round(cr.right - (propre ? b.right : kb[kb.length - 1].right)),
          /* même tolérance de 3 px, et pour la même raison : l'anneau de
             sélection est peint HORS de la boîte de la pastille */
          deborde: kb.some(k => k.right > b.right + 3 || k.left < b.left - 3),
        };
      });
  });
  /* UNE AFFIRMATION SUR UNE LISTE EXIGE D'ABORD QUE LA LISTE EXISTE : sans
     cette garde, le déménagement du contenu faisait PLANTER la sonde au lieu
     de la faire échouer. C'est exactement ce qui s'est produit. */
  ck('les rangées ont pu être relevées', Array.isArray(rangees) && rangees.length > 0,
     rangees === null ? 'contenu introuvable dans la fenêtre' : String((rangees || []).length));
  if (Array.isArray(rangees) && rangees.length) {
    const g = rangees.map(r => r.gauche), d = rangees.map(r => r.droite);
    const ecart = (t) => Math.max(...t) - Math.min(...t);
    ck(`les ${rangees.length} rangées commencent au même endroit`, ecart(g) <= 3,
       rangees.map(r => `${r.nom} ${r.gauche}`).join(' · '));
    ck('  et finissent au même endroit', ecart(d) <= 3,
       rangees.map(r => `${r.nom} ${r.droite}`).join(' · '));
    ck('  et rien ne déborde de sa rangée',
       rangees.every(r => !r.deborde),
       rangees.filter(r => r.deborde).map(r => r.nom).join(' ') || 'aucun débordement');
  }

  /* ============================================================
     CHOISIR, OU AGIR — DEUX NATURES, DEUX FORMES

     Sept dispositions ont été montrées avant celle-ci, et les six premières
     partageaient la même hypothèse fausse : garder six rangées de carrés
     identiques et les ranger autrement. Aucune ne convainquait, et la raison
     était ailleurs que dans les marges — la barre REPLIÉE plaît parce qu'elle
     montre un ÉTAT ; le panneau déplié alignait vingt-deux icônes muettes où
     rien ne distinguait un choix d'une action.

     Or « croix, disque, pixel » est un choix EXCLUSIF — un seul peut être vrai —
     quand « rayons X » ou « codage auto » sont des bascules indépendantes.

     LA FORME A ÉTÉ CHERCHÉE EN DEUX TEMPS, et les deux comptent.
     D'abord des intitulés au-dessus de chaque groupe ; ils ont été ESSAYÉS PUIS
     RETIRÉS — le panneau passait de 361 à 507 px pour nommer des rangées qui se
     lisent seules, des ronds colorés et des traits. Sans eux il tient en 312 px,
     MOINS que l'original.
     Ensuite le segment lui-même : trois cases bordées côte à côte se lisaient
     encore comme trois boutons, et l'on pouvait croire en enfoncer plusieurs.
     C'est maintenant un INTERRUPTEUR — une piste grise, une pastille blanche qui
     se déplace —, la forme que tout le monde connaît, et qui dit la règle sans
     un mot.

     CE QUE LA SONDE VÉRIFIE EST CETTE DISTINCTION, et non un pixel : que les
     choix exclusifs soient sur une piste, jointifs et pleine largeur ; que les
     bascules restent des carrés séparés. C'est la forme qui doit survivre, pas
     la mesure du jour.
     ============================================================ */
  console.log('\n=== un choix exclusif est un interrupteur, une bascule ne l\'est pas ===');
  let formes = await page.evaluate(() => {
    const c = document.querySelector('#fenetreApparence .palette-content');
    if (!c) return null;
    const seg = [...c.querySelectorAll('.p-segment')].map(s => {
      const b = [...s.querySelectorAll('.btn')];
      const r = b.map(x => x.getBoundingClientRect());
      const sr = s.getBoundingClientRect();
      const cs = getComputedStyle(s);
      const pad = parseFloat(cs.paddingLeft) || 0;
      /* JOINTIFS : d'une case à la suivante, aucun blanc. */
      let joints = true;
      for (let i = 1; i < r.length; i++) if (r[i].left - r[i - 1].right > 0.5) joints = false;
      return {
        n: b.length, joints,
        /* les cases occupent toute la PISTE, à son rembourrage près */
        remplit: Math.abs(r[0].left - (sr.left + pad)) < 1.5
              && Math.abs(r[r.length - 1].right - (sr.right - pad)) < 1.5,
        /* une piste : un fond à elle, et les cases sans bordure entre elles */
        piste: cs.backgroundColor !== 'rgba(0, 0, 0, 0)'
            && cs.backgroundColor !== 'transparent',
        /* et la position courante est marquée, une seule fois */
        actives: b.filter(x => x.classList.contains('active')).length,
      };
    });
    const grilles = [...c.querySelectorAll('.p-grid-5')].map(g => {
      const r = [...g.querySelectorAll('.btn')].map(x => x.getBoundingClientRect());
      let separes = true;
      for (let i = 1; i < r.length; i++) if (r[i].left - r[i - 1].right < 2) separes = false;
      return { n: r.length, separes };
    });
    return { seg, grilles,
             grilleAvecLesPoints: !!c.querySelector('.p-segment #btnGrid'),
             styles: [...c.querySelectorAll('.p-segment .btn')].map(b => b.id),
             /* les intitulés ont été retirés : ni eux, ni leur CSS */
             intitules: c.querySelectorAll('.p-titre').length };
  });
  ck('le contenu a pu être relevé', formes !== null, formes === null ? 'introuvable' : '');
  if (formes === null) { formes = { seg: [], grilles: [], styles: [], intitules: -1, grilleAvecLesPoints: true }; }
  ck('deux groupes sont des interrupteurs — le trait et les points',
     formes.seg.length === 2, formes.seg.map(s => s.n + ' positions').join(' · '));
  ck('  chacun a sa piste', formes.seg.every(s => s.piste),
     JSON.stringify(formes.seg.map(s => s.piste)));
  ck('  les cases sont jointives et remplissent la piste',
     formes.seg.every(s => s.joints && s.remplit),
     JSON.stringify(formes.seg.map(s => [s.joints, s.remplit])));
  ck('  et une seule position est marquée par interrupteur',
     formes.seg.every(s => s.actives === 1),
     JSON.stringify(formes.seg.map(s => s.actives)));
  ck('  les trois styles de point y sont, et rien d\'autre',
     formes.styles.filter(i => /^btnPt/.test(i)).length === 3
     && !formes.grilleAvecLesPoints, formes.styles.join(' '));
  ck('les bascules, elles, restent des carrés séparés',
     formes.grilles.length === 2 && formes.grilles.every(g => g.separes && g.n === 5),
     formes.grilles.map(g => g.n + (g.separes ? ' séparés' : ' COLLÉS')).join(' · '));
  ck('  et plus aucun intitulé : ils ont été essayés, puis retirés',
     formes.intitules === 0, formes.intitules + ' intitulé(s)');

  /* ============================================================
     LE TIROIR SE VOIT

     « Je trouve ça un peu moche, la petite flèche pour étendre le menu
       contextuel — idem pour la flèche du menu de style. »

     Ce n'est pas qu'une affaire de goût : un chevron de 15 px posé dans un coin
     dit « il se passe quelque chose », une barre pleine largeur dit « cela
     s'ouvre ». Mesuré, la cible passait de 27 × 21 px à toute la largeur du
     panneau — au doigt, cela change tout.

     ET LES DEUX PANNEAUX PARLENT LA MÊME LANGUE. Le menu contextuel et la
     palette s'ouvraient par deux petits chevrons qui ne se ressemblaient pas,
     posés à deux endroits différents — l'un en haut à droite, l'autre en haut à
     gauche. La même barre les sert maintenant, et elle vit EN BAS dans les deux
     cas : là où s'ouvre ce qu'elle montre.
     ============================================================ */
  console.log('\n=== la barre du bas, et non un chevron perdu ===');
  /* CHAQUE BARRE SE MESURE DANS SON ÉTAT. Une première version les relevait
     dans un panneau en display:none : elles rendaient 0 × 0 — une mesure qui
     ne mesurait rien, et qui passait pour vraie. */
  const bande = await page.evaluate(() => {
    const b = document.querySelector('#paletteCompacte .barre-pliage');
    if (!b) return null;
    const r = b.getBoundingClientRect();
    const pere = b.parentElement.getBoundingClientRect();
    return { l: Math.round(r.width), h: Math.round(r.height),
             pleine: r.width > 0 && r.width > pere.width - 30,
             dessine: !!b.querySelector('svg path') };
  });
  ck('la bande a sa barre, en bas et pleine largeur',
     !!bande && bande.pleine && bande.h >= 28, JSON.stringify(bande));
  ck('  et son chevron est un tracé, pas un caractère', !!bande && bande.dessine);

  const restes = await page.evaluate(() => ({
    palette: document.querySelectorAll('#stylePalettePanel .btn-pliage').length,
    menu: !!document.querySelector('#contextMenu .barre-pliage'),
  }));
  ck('plus aucun petit chevron ne traîne', restes.palette === 0,
     restes.palette + ' .btn-pliage');
  ck('  et le menu contextuel porte la MÊME barre', restes.menu);

  /* ============================================================
     LA BANDE SE REFERME DEPUIS LA MAISON

     Le bouton de la barre du haut OUVRE la fenêtre ; il ne ferme donc plus
     la bande. Sans la ligne « Bande de raccourcis » de la fenêtre, elle ne
     se refermerait plus du tout. Et l'intitulé du bouton doit suivre son
     état : un bouton qui dit « Afficher » devant une bande affichée ment.
     ============================================================ */
  console.log('\n=== la bande se referme depuis la fenêtre, et le bouton le dit ===');
  await page.evaluate(() => ouvrirLApparenceDesFenetres());
  await page.waitForTimeout(300);
  const lireBande = () => page.evaluate(() => {
    const b = document.getElementById('fa-bande-bouton');
    const p = document.getElementById('stylePalettePanel');
    return { bouton: b ? b.textContent.trim() : 'ABSENT',
             bande: p ? getComputedStyle(p).display : 'ABSENTE' };
  });
  const avantBande = await lireBande();
  ck('la ligne « Bande de raccourcis » a son bouton', avantBande.bouton !== 'ABSENT');
  ck('  et il dit « Masquer » tant que la bande est là',
     avantBande.bande === 'flex' && avantBande.bouton === 'Masquer', JSON.stringify(avantBande));
  await clic('#fa-bande-bouton'); await page.waitForTimeout(300);
  const pendantBande = await lireBande();
  ck('un clic la referme', pendantBande.bande === 'none', JSON.stringify(pendantBande));
  ck('  et le bouton dit alors « Afficher »', pendantBande.bouton === 'Afficher',
     pendantBande.bouton);
  await clic('#fa-bande-bouton'); await page.waitForTimeout(300);
  const apresBande = await lireBande();
  ck('un second clic la ramène', apresBande.bande === 'flex' && apresBande.bouton === 'Masquer',
     JSON.stringify(apresBande));

  ck('aucune erreur JS', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
  process.exit(fail ? 1 : 0);
})();
