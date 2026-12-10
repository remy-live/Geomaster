// Gras, italique, souligné et encadré : à l'écran, à la relecture, dans le lien.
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
  const page = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(PAGE); await page.waitForTimeout(1500);
  const box = await page.evaluate(() => { const r = window.app.canvas.getBoundingClientRect(); return { x: r.left, y: r.top }; });

  const ecrire = async (texte, styles, taille) => {
    await page.evaluate(() => { window.app.entities = []; window.app.historyPast = []; window.app.setTool('text'); });
    await page.mouse.click(box.x + 300, box.y + 300); await page.waitForTimeout(220);
    if (taille) await page.fill('#ghostTextSize', String(taille));
    for (const s of styles) { await page.click('#btn' + s); await page.waitForTimeout(60); }
    await page.click('#ghostTextInput');
    await page.keyboard.type(texte);
    await page.waitForTimeout(120);
  };

  console.log('\n=== ce qu\'on voit en tapant est ce qu\'on obtient ===');
  await ecrire('Propriete', ['TexteGras', 'TexteSoul'], 24);
  const pendant = await page.evaluate(() => {
    const g = document.getElementById('ghostTextInput');
    return { html: g.innerHTML,
             actifs: ['btnTexteGras','btnTexteItal','btnTexteSoul','btnTexteCadre']
               .filter(i => document.getElementById(i).classList.contains('actif')) };
  });
  console.log('  ' + JSON.stringify(pendant));
  ck('le champ porte le gras', /<b>/.test(pendant.html), pendant.html);
  ck('le champ porte le souligné', /<u>/.test(pendant.html), pendant.html);
  ck('les deux boutons sont allumés, les autres non',
     JSON.stringify(pendant.actifs) === '["btnTexteGras","btnTexteSoul"]', JSON.stringify(pendant.actifs));
  await page.evaluate(() => window.app.validerTexteFantome()); await page.waitForTimeout(150);
  const cree = await page.evaluate(() => {
    const t = window.app.entities.find(e => e.constructor.name === 'TextLabel');
    const m = t.lignesRiches()[0][0];
    return { text: t.text, cadre: t.cadre, m, police: t.policeMorceau(m) };
  });
  console.log('  ' + JSON.stringify(cree));
  ck('le passage créé porte le même style',
     cree.m.g === true && cree.m.s === true && cree.m.i === false && cree.cadre === false,
     JSON.stringify(cree.m));
  ck('sa police est préfixée « bold »', /^bold /.test(cree.police), cree.police);

  console.log('\n=== le gras se voit vraiment à l\'écran ===');
  const encre = await page.evaluate(() => {
    const a = window.app;
    const t = a.entities.find(e => e.constructor.name === 'TextLabel');
    const compter = () => { a.render();
      const d = a.ctx.getImageData(250, 250, 500, 200).data;
      let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n; };
    const avecGras = compter();
    const garde = t.morceaux;
    t.morceaux = null; t.gras = false; t.souligne = false;   // le même texte, tout nu
    const sansRien = compter();
    t.morceaux = garde;
    const em = t.emprise(a.ctx);
    t.cadre = true;
    const avecCadre = compter();
    const emCadre = t.emprise(a.ctx);
    return { avecGras, sansRien, avecCadre, larg: Math.round(em.largeur), largCadre: Math.round(emCadre.largeur),
             marge: Math.round(t.margeCadre()) };
  });
  console.log('  ' + JSON.stringify(encre));
  ck('le gras et le souligné ajoutent de l\'encre', encre.avecGras > encre.sansRien + 100,
     `${encre.sansRien} → ${encre.avecGras}`);
  ck('l\'encadré en ajoute encore', encre.avecCadre > encre.avecGras + 300, `${encre.avecCadre}`);
  ck('l\'emprise du texte ne change pas avec l\'encadré', encre.larg === encre.largCadre,
     `${encre.larg} vs ${encre.largCadre}`);
  ck('la marge de l\'encadré suit la taille', encre.marge === Math.round(24 * 0.45), encre.marge + 'px');

  console.log('\n=== la zone sensible englobe la bordure ===');
  const touche = await page.evaluate(() => {
    const t = window.app.entities.find(e => e.constructor.name === 'TextLabel');
    t.cadre = true; const mg = t.margeCadre();
    const surBord = t.isNear(t.x - mg + 1, t.y - mg + 1);
    t.cadre = false; const sansCadre = t.isNear(t.x - mg + 1, t.y - mg + 1);
    t.cadre = true;
    return { surBord, sansCadre };
  });
  ck('on attrape le texte par sa bordure', touche.surBord === true);

  console.log('\n=== aller-retour par le lien ===');
  const url = await page.evaluate(() => {
    const a = window.app;
    const u = a.getCompressedString();
    const brut = LZString.decompressFromEncodedURIComponent(u);
    a.clearCanvas(); a.loadFromCompressedString(u);
    const t = a.entities.find(e => e.constructor.name === 'TextLabel');
    return { ligne: brut.split('¦').find(l => l.indexOf('9;') === 0),
             relu: t ? { text: t.text, m: t.lignesRiches()[0][0],
                         cadre: t.cadre, fond: t.fond, taille: t.fontSize } : null };
  });
  console.log('  ' + JSON.stringify(url));
  ck('le style survit au lien', url.relu && url.relu.m && url.relu.m.g && url.relu.m.s
     && !url.relu.m.i && url.relu.cadre, JSON.stringify(url.relu));
  ck('la taille et le texte aussi', url.relu && url.relu.taille === 24 && url.relu.text === 'Propriete');

  console.log('\n=== un texte ordinaire ne paie rien dans le lien ===');
  const nu = await page.evaluate(() => {
    const a = window.app;
    a.clearCanvas();
    const t = new TextLabel(100, 100, 'Simple');
    a.addEntity(t);
    const brut = LZString.decompressFromEncodedURIComponent(a.getCompressedString());
    return brut.split('¦').find(l => l.indexOf('9;') === 0);
  });
  console.log('  ' + JSON.stringify(nu));
  ck('aucun champ de style ajouté', nu.split(';').length <= 4, nu);

  console.log('\n=== réédition : le style revient ===');
  await page.evaluate(() => {
    const a = window.app; a.clearCanvas();
    const t = new TextLabel(300, 300, 'Encadre');
    t.fontSize = 22; t.italique = true; t.cadre = true; t.fond = '#c8e6c9';
    a.addEntity(t); a.setTool('move'); a.render();
  });
  await page.mouse.dblclick(box.x + 310, box.y + 310); await page.waitForTimeout(300);
  const re = await page.evaluate(() => ({
    actifs: ['btnTexteGras','btnTexteItal','btnTexteSoul','btnTexteCadre']
      .filter(i => document.getElementById(i).classList.contains('actif')),
    fondVisible: getComputedStyle(document.getElementById('ghostTextFond')).display,
    fondValeur: document.getElementById('ghostTextFond').value,
    // le style vit maintenant DANS le contenu, plus sur le conteneur : un texte
    // enregistré à l'ancienne (drapeau d'ensemble) se rouvre balisé
    html: document.getElementById('ghostTextInput').innerHTML,
    dedans: (() => { const e = document.querySelector('#ghostTextInput i');
      return e ? getComputedStyle(e).fontStyle : 'aucun'; })(),
  }));
  console.log('  ' + JSON.stringify(re));
  ck('italique et encadré sont rallumés',
     JSON.stringify(re.actifs) === '["btnTexteItal","btnTexteCadre"]', JSON.stringify(re.actifs));
  ck('le sélecteur de fond apparaît, à la bonne couleur',
     re.fondVisible !== 'none' && re.fondValeur === '#c8e6c9', re.fondValeur);
  ck('le contenu du champ est en italique', re.dedans === 'italic', re.html);

  console.log('\n=== export SVG ===');
  const svg = await page.evaluate(() => {
    const a = window.app;
    a.clearCanvas();
    const t = new TextLabel(200, 200, 'Titre');
    t.gras = true; t.souligne = true; t.cadre = true; t.fond = '#ffe0b2'; t.fontSize = 20;
    a.addEntity(t);
    return a.generateSVGString(false, 'text');
  });
  if (svg) {
    ck('le gras part en font-weight', /font-weight="bold"/.test(svg));
    ck('l\'encadré part en rect', /<rect[^>]*fill="#ffe0b2"/.test(svg));
    ck('le souligné est un filet', (svg.match(/<rect/g) || []).length >= 2);
    const bloc = svg.match(/<rect[^>]*fill="#ffe0b2"[^>]*>/);
    console.log('  ' + (bloc ? bloc[0] : '(pas de cadre)'));
    console.log('  ' + (svg.match(/<text[^>]*>Titre<\/text>/) || ['(pas de texte)'])[0]);
  } else console.log('  (pas de générateur SVG accessible depuis le test)');

  // ------------------------------------------------------------------
  // LE CURSEUR DE LA SOURIS. « Quand on utilise l'outil texte, le curseur
  // de la souris n'a pas la taille de la police. Il reste toujours
  // identique. » Mesure d'abord : le canevas portait « cursor: text » a 14
  // comme a 100. Le I est maintenant dessine a la hauteur demandee, et
  // c'est cette hauteur-la qu'on relit dans l'image elle-meme.
  // Attention a la geometrie : le canevas fait 3000x2000 px CSS dans une
  // fenetre de 1280x900. Un point calcule en fraction de sa largeur tombe
  // HORS DE L'ECRAN, aucun evenement n'y arrive, et la mesure ne mesure
  // alors que son propre angle mort. Tous les points ci-dessous sont donc
  // pris a quelques centaines de pixels du coin visible.
  console.log('\n=== le curseur a la hauteur de la police ===');
  // Les sections precedentes laissent la saisie OUVERTE : un clic sur la
  // feuille la validerait au lieu d'en ouvrir une autre, et la mesure
  // suivante mesurerait ce malentendu. On referme donc d'abord.
  const fermerSaisie = async () => {
    await page.evaluate(() => {
      const g = document.getElementById('ghostTextInput');
      if (g && g.style.display !== 'none') { g.innerText = ''; window.app.validerTexteFantome(); }
    });
    await page.waitForTimeout(220);
  };
  await fermerSaisie();
  const hauteurI = () => page.evaluate(() => {
    const s = window.app.canvas.style.cursor || '(vide)';
    const m = s.match(/height%3D%22(\d+)%22/);
    return m ? +m[1] : s;
  });
  await page.evaluate(() => { const a = window.app; a.entities = []; a.setTool('text'); });
  const hauteurs = {};
  for (const t of [14, 40, 100]) {
    // La taille de l'OUTIL TEXTE, pas celle des noms de points : ce sont deux
    // reglages distincts depuis qu'ecrire un texte en 28 faisait naitre les
    // points suivants en 28. Le I de la frappe suit celui du texte.
    await page.evaluate(v => { window.app.defaultTailleTexte = v; }, t);
    await page.mouse.move(box.x + 300 + t, box.y + 200);
    await page.waitForTimeout(120);
    hauteurs[t] = await hauteurI();
  }
  console.log('  ' + JSON.stringify(hauteurs));
  ck('le I fait 14, 40 puis 100 px de haut', hauteurs[14] === 14
     && hauteurs[40] === 40 && hauteurs[100] === 100, JSON.stringify(hauteurs));

  // Sur un texte deja pose, le clic ne l'ecrit pas : il le prend. La main
  // doit donc reprendre le dessus sur le I — c'etait vrai avant, ca doit
  // le rester.
  await fermerSaisie();
  await page.evaluate(() => { const a = window.app; a.entities = []; a.defaultTailleTexte = 40; a.setTool('text'); });
  await page.mouse.click(box.x + 400, box.y + 250); await page.waitForTimeout(300);
  await page.click('#ghostTextInput');
  await page.keyboard.type('Zebre'); await page.waitForTimeout(120);
  await page.evaluate(() => window.app.validerTexteFantome()); await page.waitForTimeout(350);
  const poseLa = await page.evaluate(() => window.app.entities.filter(e => e.text !== undefined).length);
  ck('le texte temoin est bien pose', poseLa === 1, String(poseLa));
  await page.evaluate(() => window.app.setTool('text'));
  await page.mouse.move(box.x + 405, box.y + 245); await page.waitForTimeout(140);
  const surLui = await hauteurI();
  await page.mouse.move(box.x + 150, box.y + 150); await page.waitForTimeout(140);
  const aCote = await hauteurI();
  ck('sur le texte, la main l\'emporte sur le I', surLui === 'grab', String(surLui));
  ck('a cote, le I revient a sa hauteur', aCote === 40, String(aCote));

  // La hauteur suit le nombre qu'on vient de taper dans la barre, SANS
  // attendre le prochain mouvement de souris : la souris ne bouge pas
  // entre ces deux mesures.
  await page.mouse.click(box.x + 200, box.y + 500); await page.waitForTimeout(300);
  const avantFrappe = await hauteurI();
  await page.evaluate(() => {
    const c = document.getElementById('ghostTextSize');
    c.value = '72'; c.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const apresFrappe = await hauteurI();
  ck('la taille tapee change le I sans bouger la souris',
     avantFrappe === 40 && apresFrappe === 72, avantFrappe + ' -> ' + apresFrappe);
  await page.keyboard.press('Escape'); await page.waitForTimeout(250);

  // Les autres outils gardent le curseur qui etait le leur.
  const autres = {};
  for (const o of ['move', 'pan', 'point']) {
    await page.evaluate(v => window.app.setTool(v), o);
    await page.mouse.move(box.x + 160, box.y + 160); await page.waitForTimeout(110);
    autres[o] = await hauteurI();
  }
  console.log('  ' + JSON.stringify(autres));
  ck('les autres outils gardent le leur', autres.move === 'default'
     && autres.pan === 'grab' && autres.point === 'crosshair', JSON.stringify(autres));

  // ------------------------------------------------------------------
  // ROUVRIR UN TEXTE NE LE FAIT PAS DESCENDRE. « Quand on edite un texte
  // deja en place, ca se decale un peu en bas. » La saisie et la feuille
  // n'ont pas la meme ligne de base ; l'ecart etait ajoute a la
  // validation, mais jamais retire a l'ouverture, si bien que chaque
  // reouverture l'ajoutait une fois de plus.
  console.log('\n=== rouvrir un texte ne le fait pas descendre ===');
  await fermerSaisie();
  await page.evaluate(() => { const a = window.app; a.entities = []; a.historyPast = []; a.setTool('text'); });
  await page.mouse.click(box.x + 300, box.y + 300); await page.waitForTimeout(300);
  await page.fill('#ghostTextSize', '28');
  await page.click('#ghostTextInput');
  await page.keyboard.type('Agneau'); await page.waitForTimeout(140);
  await page.evaluate(() => window.app.validerTexteFantome()); await page.waitForTimeout(380);
  const depart = await page.evaluate(() => {
    const t = window.app.entities.find(e => e.text !== undefined);
    return t ? t.y : null;
  });
  ck('le texte a rouvrir existe', depart !== null, String(depart));
  // On ne DEVINE pas ou le texte est a l'ecran : sa ligne de base a ete
  // remontee d'une ascendante a la validation, et un double-clic au point
  // du clic d'origine tombe a cote. On demande donc a l'application
  // elle-meme un point qu'elle reconnait comme etant sur ce texte, puis on
  // le ramene en coordonnees de fenetre.
  const pointSurLeTexte = () => page.evaluate(() => {
    const a = window.app;
    const t = a.entities.find(e => e.text !== undefined);
    if (!t) return null;
    const r = a.canvas.getBoundingClientRect();
    for (let dy = -40; dy <= 40; dy += 2) {
      for (let dx = 0; dx <= 60; dx += 2) {
        if (!t.isNear(t.x + dx, t.y + dy)) continue;
        const sx = r.left + (t.x + dx) * a.view.zoom + a.view.x;
        const sy = r.top + (t.y + dy) * a.view.zoom + a.view.y;
        if (sx > 4 && sy > 4 && sx < window.innerWidth - 4 && sy < window.innerHeight - 4) {
          return { x: sx, y: sy };
        }
      }
    }
    return null;
  });
  const visee = await pointSurLeTexte();
  ck('un point de la fenetre tombe sur le texte', visee !== null, JSON.stringify(visee));
  const suite = [];
  let rouvert = 0;
  for (let k = 0; k < 4 && visee; k++) {
    await page.evaluate(() => window.app.setTool('move'));
    await page.mouse.dblclick(visee.x, visee.y); await page.waitForTimeout(450);
    // Sans cette verification, quatre doubles-clics dans le vide donneraient
    // un ecart nul et le defaut passerait pour repare.
    if (await page.evaluate(() => /Agneau/.test(document.getElementById('ghostTextInput').innerText || ''))) rouvert++;
    await page.evaluate(() => window.app.validerTexteFantome()); await page.waitForTimeout(380);
    suite.push(await page.evaluate(() => {
      const t = window.app.entities.find(e => e.text !== undefined);
      return t ? +t.y.toFixed(2) : null;
    }));
  }
  console.log('  depart ' + depart + ' puis ' + JSON.stringify(suite) + ' (' + rouvert + '/4 reouvertures)');
  ck('les quatre reouvertures ont bien eu lieu', rouvert === 4, rouvert + '/4');
  ck('la ligne de base ne bouge pas d\'une reouverture a l\'autre',
     depart !== null && suite.every(y => y !== null && Math.abs(y - depart) < 0.6),
     JSON.stringify(suite));

  // ------------------------------------------------------------------
  // LES FAVORIS DE SYMBOLES. « J'aimerais bien pouvoir mettre en favori
  // des caracteres speciaux, et que ca se retienne d'une session sur
  // l'autre. » Les deux moities comptent : epingler, et retrouver.
  console.log('\n=== les favoris de symboles ===');
  await page.evaluate(() => { try { localStorage.removeItem('gm_symboles_favoris'); } catch (e) {} });
  const ouvrirSymboles = async () => {
    await fermerSaisie();
    await page.evaluate(() => { const a = window.app; a.entities = []; a.setTool('text'); });
    await page.mouse.click(box.x + 300, box.y + 420); await page.waitForTimeout(300);
    await page.evaluate(() => window.app.ouvrirSymboles()); await page.waitForTimeout(350);
    return page.evaluate(() => document.querySelectorAll('.vk-btn').length);
  };
  const touches = await ouvrirSymboles();
  ck('la page des symboles est ouverte', touches > 20, String(touches));
  const favDepart = await page.evaluate(() => document.querySelectorAll('.vk-btn.fav').length);
  ck('aucune rangee de favoris tant qu\'il n\'y en a pas', favDepart === 0, String(favDepart));

  // Le minuteur de l'appui long est de 600 ms. A 750 ms de pression la
  // marge etait de 150 ms : mesure, elle ne tenait pas sur une page
  // chargee, ou le minuteur part en retard et le relachement l'annule
  // avant qu'il ait sonne. On presse donc franchement plus longtemps.
  const presser = async (car, duree) => {
    const t = page.locator('.vk-btn', { hasText: car }).first();
    const bb = await t.boundingBox();
    if (!bb) return false;
    const classe = await t.getAttribute('class');
    console.log(`  appui de ${duree} ms sur « ${car} » (${classe}) `
      + `en ${Math.round(bb.x)},${Math.round(bb.y)} sur ${Math.round(bb.width)} px`);
    // CE QU'ON PRESSE DOIT ETRE LA TOUCHE. Mesure : apres un rechargement,
    // la boite « une sauvegarde automatique a ete trouvee » recouvre le
    // clavier, et l'appui allait dans le vide — la touche ne recevait rien,
    // et l'absence de favori passait pour un defaut des favoris.
    const dessus = await page.evaluate(([x, y]) => {
      const e = document.elementFromPoint(x, y);
      return e ? (e.tagName + '#' + (e.id || '-') + '.' + (e.className || '-')).slice(0, 60) : 'rien';
    }, [bb.x + bb.width / 2, bb.y + bb.height / 2]);
    if (!/\.vk-btn/.test(dessus)) { console.log('    ✗ point couvert par ' + dessus); return false; }
    await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await page.mouse.down(); await page.waitForTimeout(duree);
    // Ce qu'on lit AVANT le relachement dit si le minuteur a sonne.
    const pendant = await page.evaluate(() => {
      try { return localStorage.getItem('gm_symboles_favoris'); } catch (e) { return '(refuse)'; }
    });
    await page.mouse.up();
    await page.waitForTimeout(260);
    console.log('    pendant l\'appui : ' + pendant);
    return true;
  };
  const trouve = await presser('≤', 1100);
  ck('la touche ≤ est atteignable a la souris', trouve === true);
  const apresLong = await page.evaluate(() => ({
    fav: [...document.querySelectorAll('.vk-btn.fav')].map(b => b.innerText),
    stock: localStorage.getItem('gm_symboles_favoris'),
    champ: document.getElementById('ghostTextInput').innerText || '',
  }));
  console.log('  ' + JSON.stringify(apresLong));
  ck('l\'appui long epingle le symbole', apresLong.fav.includes('≤'), JSON.stringify(apresLong.fav));
  ck('et il le reprend dans le champ au lieu de l\'y laisser',
     !/≤/.test(apresLong.champ), JSON.stringify(apresLong.champ));
  ck('le favori est ecrit sur le disque', /≤/.test(apresLong.stock || ''), String(apresLong.stock));

  // L'appui bref doit ecrire, exactement comme avant : c'est la frappe de
  // toutes les autres touches, et un probe entier en depend.
  await page.evaluate(() => { document.getElementById('ghostTextInput').innerText = ''; });
  await presser('≤', 80);
  const apresBref = await page.evaluate(() => document.getElementById('ghostTextInput').innerText || '');
  ck('l\'appui bref ecrit toujours le caractere', /≤/.test(apresBref), JSON.stringify(apresBref));

  // La seconde moitie : d'une session sur l'autre. On recharge la page.
  await page.reload(); await page.waitForTimeout(1700);
  const boite = await page.evaluate(() => {
    const m = document.getElementById('customModal');
    if (!m || getComputedStyle(m).display === 'none') return 'aucune';
    const b = [...m.querySelectorAll('button')].find(x => /Annuler/i.test(x.innerText));
    if (b) { b.click(); return 'ecartee'; }
    return 'sans bouton';
  });
  await page.waitForTimeout(400);
  console.log('  boite de restauration : ' + boite);
  const touches2 = await ouvrirSymboles();
  const apresRechargement = await page.evaluate(() => ({
    nb: document.querySelectorAll('.vk-btn').length,
    fav: [...document.querySelectorAll('.vk-btn.fav')].map(b => b.innerText),
  }));
  ck('la page des symboles se rouvre apres rechargement', touches2 > 20 && apresRechargement.nb > 20,
     String(apresRechargement.nb));
  ck('le favori a survecu a la fermeture de la page',
     apresRechargement.fav.includes('≤'), JSON.stringify(apresRechargement.fav));
  const retire = await presser('≤', 1100);
  const apresRetrait = await page.evaluate(() => ({
    fav: [...document.querySelectorAll('.vk-btn.fav')].map(b => b.innerText),
    stock: localStorage.getItem('gm_symboles_favoris'),
  }));
  ck('un second appui long le retire', retire === true
     && !apresRetrait.fav.includes('≤') && !/≤/.test(apresRetrait.stock || ''),
     JSON.stringify(apresRetrait));

  // ------------------------------------------------------------------
  // LA PORTE DES INDICES ET DES EXPOSANTS. « Tu as raison pour les indices
  // et exposants, mais si on ne connait pas, on ne peut pas le faire. »
  // Tout etait deja la, derriere un point d'interrogation qui ne promet
  // rien de precis.
  console.log('\n=== le bouton qui mene aux indices se lit ===');
  const porte = await page.evaluate(() => {
    const b = document.getElementById('btnAideFormule');
    if (!b) return null;
    window.app.basculerAideFormule();
    const g = document.getElementById('aideFormuleGrille');
    return {
      face: (b.innerText || '').trim(),
      bulle: b.getAttribute('data-tooltip') || '',
      grille: g ? (g.innerText || '') : null,
    };
  });
  ck('le bouton d\'aide existe', porte !== null);
  if (porte) {
    console.log('  face ' + JSON.stringify(porte.face) + ' — bulle ' + JSON.stringify(porte.bulle));
    ck('sa face montre un exposant, pas un point d\'interrogation',
       porte.face === 'x²', JSON.stringify(porte.face));
    ck('sa bulle nomme les indices et les exposants',
       /indice/i.test(porte.bulle) && /exposant/i.test(porte.bulle), porte.bulle);
    ck('la grille d\'aide n\'est pas vide', !!porte.grille && porte.grille.length > 10,
       porte.grille === null ? '(pas de grille)' : String((porte.grille || '').length));
    ck('elle offre Indice et Puissance',
       /Indice/.test(porte.grille || '') && /Puissance/.test(porte.grille || ''),
       JSON.stringify((porte.grille || '').slice(0, 60)));
  }

  // ------------------------------------------------------------------
  // LES FAVORIS DANS LA BARRE, SANS OUVRIR LE CLAVIER.
  // « Ah oui mais je voulais les favoris dans la barre du texte sans ouvrir
  //   le clavier. » Un symbole qu'on epingle est un symbole qu'on remet
  //   souvent : le rechercher dans la page des symboles a chaque fois, c'est
  //   deux gestes de trop. La sonde exige donc que le clavier reste FERME
  //   tout du long — sans cela elle mesurerait l'ancien chemin.
  console.log('\n=== les favoris dans la barre du texte ===');
  await fermerSaisie();
  await page.evaluate(() => { try { localStorage.removeItem('gm_symboles_favoris'); } catch (e) {} });
  const clavierFerme = () => page.evaluate(() => {
    const k = document.getElementById('virtualKeyboard');
    return !k || getComputedStyle(k).display === 'none';
  });
  const zoneFavoris = () => page.evaluate(() => {
    const z = document.getElementById('favorisTexte');
    if (!z) return null;
    return {
      affichee: getComputedStyle(z).display !== 'none',
      touches: [...z.querySelectorAll('[data-favori]')].map((b) => b.innerText),
    };
  });
  const ouvrirTexteSeul = async (x, y) => {
    await fermerSaisie();
    await page.evaluate(() => { const a = window.app; a.entities = []; a.setTool('text'); });
    await page.mouse.click(box.x + x, box.y + y);
    await page.waitForTimeout(300);
    return page.evaluate(() =>
      document.getElementById('textFormatToolbar').style.display === 'flex');
  };

  const barreOuverte = await ouvrirTexteSeul(260, 260);
  ck('la barre du texte est ouverte', barreOuverte === true, String(barreOuverte));
  const videDepart = await zoneFavoris();
  ck('la zone des favoris existe dans la barre', videDepart !== null, JSON.stringify(videDepart));
  ck('sans favori, la barre est exactement celle d\'avant',
     !!videDepart && videDepart.affichee === false && videDepart.touches.length === 0,
     JSON.stringify(videDepart));

  // On epingle par le meme chemin que l'appui long mesure plus haut.
  await page.evaluate(() => window.app.basculerFavori('≤'));
  await page.evaluate(() => window.app.basculerFavori('π'));
  await page.waitForTimeout(200);
  const apresEpinglage = await zoneFavoris();
  console.log('  ' + JSON.stringify(apresEpinglage));
  ck('les favoris apparaissent dans la barre',
     !!apresEpinglage && apresEpinglage.affichee
     && apresEpinglage.touches.join('') === 'π≤',
     JSON.stringify(apresEpinglage));
  ck('et le clavier n\'a pas eu besoin de s\'ouvrir', await clavierFerme() === true);

  // Un appui bref ecrit le caractere LA OU EST LE CURSEUR.
  await page.click('#ghostTextInput');
  await page.keyboard.type('x');
  const avantClic = await clavierFerme();
  await page.locator('#favorisTexte [data-favori]').first().click();
  await page.waitForTimeout(200);
  const ecrit = await page.evaluate(() =>
    document.getElementById('ghostTextInput').innerText || '');
  console.log('  champ apres appui : ' + JSON.stringify(ecrit));
  ck('un appui sur un favori l\'ecrit dans le texte', /xπ/.test(ecrit), JSON.stringify(ecrit));
  ck('le clavier est reste ferme pendant tout l\'appui',
     avantClic === true && await clavierFerme() === true);

  // L'appui long enleve, ici aussi : on fait le menage sans le clavier.
  const cible = page.locator('#favorisTexte [data-favori]').first();
  const bbf = await cible.boundingBox();
  ck('la touche favorite de la barre est atteignable', !!bbf, JSON.stringify(bbf));
  if (bbf) {
    await page.mouse.move(bbf.x + bbf.width / 2, bbf.y + bbf.height / 2);
    await page.mouse.down(); await page.waitForTimeout(1100); await page.mouse.up();
    await page.waitForTimeout(300);
    const apresRetrait = await zoneFavoris();
    const stockFinal = await page.evaluate(() => localStorage.getItem('gm_symboles_favoris'));
    console.log('  ' + JSON.stringify(apresRetrait) + ' — disque ' + stockFinal);
    ck('l\'appui long l\'enleve depuis la barre',
       !!apresRetrait && apresRetrait.touches.join('') === '≤'
       && !/π/.test(stockFinal || ''),
       JSON.stringify(apresRetrait));
    ck('et le clavier ne s\'est toujours pas ouvert', await clavierFerme() === true);
  }

  // LA BARRE SE REMPLIT AUSSI QUAND ELLE S'OUVRE, et c'est LE cas reel :
  // on epingle un jour, on revient ecrire le lendemain.
  //
  // Mesure, deux fois : couper le remplissage a l'ouverture laissait tout ce
  // qui precede VERT. Les epinglages ci-dessus se font barre deja ouverte, et
  // c'est alors basculerFavori qui la refait ; rouvrir la barre ensuite ne
  // prouve rien non plus, puisque la zone garde le contenu qu'on vient d'y
  // mettre. Il faut une page NEUVE, dont les favoris viennent du disque et de
  // nulle part ailleurs : c'est la seule situation ou le remplissage a
  // l'ouverture est le seul chemin possible.
  const barreDeNouveau = await ouvrirTexteSeul(180, 520);
  ck('un nouveau texte rouvre la barre', barreDeNouveau === true, String(barreDeNouveau));
  await page.reload(); await page.waitForTimeout(1700);
  await page.evaluate(() => {
    const m = document.getElementById('customModal');
    if (!m || getComputedStyle(m).display === 'none') return;
    const b = [...m.querySelectorAll('button')].find((x) => /Annuler/i.test(x.innerText));
    if (b) b.click();
  });
  await page.waitForTimeout(400);
  const stockAuReveil = await page.evaluate(() => {
    try { return localStorage.getItem('gm_symboles_favoris'); } catch (e) { return null; }
  });
  ck('le favori garde est bien sur le disque de la page neuve',
     /\u2264/.test(stockAuReveil || ''), String(stockAuReveil));
  const barreNeuve = await ouvrirTexteSeul(180, 520);
  ck('la barre s\'ouvre sur la page neuve', barreNeuve === true, String(barreNeuve));
  const auReveil = await zoneFavoris();
  console.log('  page neuve, a l\'ouverture : ' + JSON.stringify(auReveil));
  ck('le favori est deja la, sans avoir rien epingle dans cette page',
     !!auReveil && auReveil.affichee && auReveil.touches.join('') === '\u2264',
     JSON.stringify(auReveil));
  ck('et toujours sans clavier', await clavierFerme() === true);

  await page.evaluate(() => { try { localStorage.removeItem('gm_symboles_favoris'); } catch (e) {} });

  // ------------------------------------------------------------------
  // LA TAILLE DU TEXTE N'EST PAS CELLE DES NOMS DE POINTS.
  //
  // « J'ai mis le mode projection, j'ai trace des droites, mais quand j'ai
  //   place un point, le label etait super gros. »
  //
  // Le projecteur ne creait pas l'ecart, il le rendait enorme : un seul
  // nombre servait a deux choses sans rapport. Ecrire un texte en 28 posait
  // defaultFontSize a 28, et le point pose ENSUITE prenait 28 pendant que les
  // points nes du trace des droites restaient a 14. La fuite allait dans les
  // deux sens : agrandir le nom d'un point mettait aussi la barre du texte a
  // sa taille. On mesure donc les DEUX sens.
  console.log('\n=== la taille du texte ne deborde pas sur les noms de points ===');
  await fermerSaisie();
  await page.evaluate(() => {
    const a = window.app;
    a.entities = []; a.historyPast = [];
    a.defaultFontSize = 14; a.defaultTailleTexte = 14;
    a.setTool('point');
  });
  await page.mouse.click(box.x + 200, box.y + 200); await page.waitForTimeout(350);
  const nomAvant = await page.evaluate(() => {
    const p = window.app.entities.find((e) => e.label);
    return p ? p.fontSize : null;
  });
  ck('le premier point a le nom de taille 14', nomAvant === 14, String(nomAvant));

  // On ecrit un texte en 28, par la barre, comme on le ferait a la main.
  await page.evaluate(() => window.app.setTool('text'));
  await page.mouse.click(box.x + 200, box.y + 420); await page.waitForTimeout(320);
  await page.fill('#ghostTextSize', '28');
  await page.evaluate(() => document.getElementById('ghostTextSize')
    .dispatchEvent(new Event('input', { bubbles: true })));
  await page.click('#ghostTextInput');
  await page.keyboard.type('Bonjour'); await page.waitForTimeout(120);
  await page.evaluate(() => window.app.validerTexteFantome()); await page.waitForTimeout(350);
  const tailleTexte = await page.evaluate(() => {
    const t = window.app.entities.find((e) => e.text !== undefined);
    return t ? t.fontSize : null;
  });
  ck('le texte ecrit fait bien 28', tailleTexte === 28, String(tailleTexte));

  // ET LE POINT SUIVANT GARDE LA SIENNE. C'est le defaut signale.
  await page.evaluate(() => window.app.setTool('point'));
  await page.mouse.click(box.x + 420, box.y + 200); await page.waitForTimeout(400);
  const deuxNoms = await page.evaluate(() => window.app.entities
    .filter((e) => e.label).map((e) => e.label + ':' + e.fontSize));
  console.log('  ' + JSON.stringify(deuxNoms));
  ck('le point pose APRES le texte garde la taille des autres',
     deuxNoms.length === 2 && deuxNoms.every((x) => /:14$/.test(x)),
     JSON.stringify(deuxNoms));

  // ET L'AUTRE SENS : agrandir le nom d'un point ne doit pas grossir le
  // texte qu'on ecrira ensuite.
  await page.evaluate(() => {
    const a = window.app;
    a.selectedObject = a.entities.find((e) => e.label);
    a.styleObject('textSize-inc'); a.styleObject('textSize-inc');
  });
  await page.waitForTimeout(250);
  const nomAgrandi = await page.evaluate(() => {
    const p = window.app.entities.find((e) => e.label);
    return p ? p.fontSize : null;
  });
  ck('le nom du point a bien grandi', nomAgrandi === 18, String(nomAgrandi));
  await page.evaluate(() => window.app.setTool('text'));
  await page.mouse.click(box.x + 600, box.y + 420); await page.waitForTimeout(350);
  const annonce = await page.evaluate(() => document.getElementById('ghostTextSize').value);
  console.log('  la barre du texte annonce : ' + annonce);
  ck('la barre du texte garde SA taille, pas celle du nom',
     String(annonce) === '28', String(annonce));
  await page.keyboard.press('Escape'); await page.waitForTimeout(250);

  // CE QUE LA CLASSE VOIT, projecteur allume : les deux noms doivent faire
  // la meme encre. C'est la plainte, mot pour mot — « le label etait super
  // gros » — et c'est sur le mur qu'elle se verifie.
  await fermerSaisie();
  await page.evaluate(() => {
    const a = window.app;
    a.entities.filter((e) => e.label).forEach((p) => { p.fontSize = 14; });
    a.basculerProjection(true); a.render();
  });
  await page.waitForTimeout(400);
  const encreNoms = await page.evaluate(() => {
    const a = window.app, ctx = a.ctx;
    return a.entities.filter((e) => e.label).map((pt) => {
      const z = a.view.zoom, sx = Math.round(pt.x * z + a.view.x), sy = Math.round(pt.y * z + a.view.y);
      const d = ctx.getImageData(sx - 50, sy - 90, 110, 90).data;
      let haut = 1e9, bas = -1;
      for (let y = 0; y < 90; y++) {
        for (let x = 0; x < 110; x++) {
          const i = (y * 110 + x) * 4;
          if (d[i + 3] > 40 && d[i] < 160 && d[i + 1] < 160 && d[i + 2] < 160) {
            if (y < haut) haut = y;
            if (y > bas) bas = y;
          }
        }
      }
      return { n: pt.label, encre: bas < 0 ? 0 : bas - haut + 1 };
    });
  });
  await page.evaluate(() => {
    if ((window.app.facteurProjection || 1) > 1) window.app.basculerProjection(false);
  });
  console.log('  ' + JSON.stringify(encreNoms));
  ck('les deux noms sont bien dessines au projecteur',
     encreNoms.length === 2 && encreNoms.every((x) => x.encre > 10),
     JSON.stringify(encreNoms));
  ck('et ils font la meme encre, au pixel pres',
     encreNoms.length === 2 && Math.abs(encreNoms[0].encre - encreNoms[1].encre) <= 1,
     JSON.stringify(encreNoms));

  ck('aucune erreur JS', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
  process.exit(fail ? 1 : 0);
})();
