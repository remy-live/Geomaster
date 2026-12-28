// L'EXPORT TikZ. Une image dans un document LaTeX reste une image : on ne peut
// plus ni la mettre à l'échelle du texte, ni corriger un nom de point. Un dessin
// TikZ, si.
//
// Cette sonde ne se contente pas de regarder si « ça ressemble à du TikZ » :
// elle RELIT LES COORDONNÉES PRODUITES et vérifie que la figure exportée est la
// figure demandée — AB = 5 cm dans le fichier veut dire 5 cm à la règle. Le
// fichier est aussi compilé pour de vrai quand pdflatex est là.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
const NAVIGATEUR = process.env.GM_CHROME || undefined;

(async () => {
  const b = await chromium.launch({ executablePath: NAVIGATEUR });
  let fail = 0;
  const ck = (l, ok, d) => { console.log(`  ${ok ? '✓' : '✗'} ${l}${d ? ' — ' + d : ''}`); if (!ok) fail++; };
  const page = await (await b.newContext({ viewport: { width: 1400, height: 950 } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(PAGE); await page.waitForTimeout(1500);

  const produire = (phrases, apres) => page.evaluate(([ph, ap]) => {
    const app = window.app;
    app.entities = []; app.historyPast = []; app._consignes = []; app._cslSujet = null;
    if (app.cslOublier) app.cslOublier();
    for (const x of ph) { try { app.executerConsigneAvec(x, ap !== 'sans'); } catch (e) { void e; } }
    if (ap === 'vecteur') {
      const pts = app.entities.filter(e => e.constructor.name === 'Point' && e.label);
      if (pts.length >= 2) { const v = new Segment(pts[0], pts[1]); v.fleche = true; app.addEntity(v); }
    }
    return app.genererTikZ();
  }, [phrases, apres || '']);

  /* Les coordonnées écrites dans le fichier, relues comme le ferait LaTeX. */
  const lireCoords = (code) => {
    const m = {};
    for (const l of code.split('\n')) {
      const r = l.match(/\\coordinate \((\w+)\) at \(([-\d.]+),([-\d.]+)\)/);
      if (r) m[r[1]] = [parseFloat(r[2]), parseFloat(r[3])];
    }
    return m;
  };
  const dist = (a, b) => +Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(2);

  console.log('\n=== la figure exportée est la figure demandée ===');
  /* LE POINT DE TOUT L'EXPORT. Le fichier est en CENTIMÈTRES RÉELS : ce que
     l'énoncé demande doit se lire directement dans les nombres du .tex, à la
     règle près. Sans cela on aurait un joli code qui dessine autre chose. */
  let code = await produire(['Trace un triangle ABC rectangle en A tel que AB = 5 cm et AC = 3 cm',
                             'Affiche les mesures des angles']);
  let c = lireCoords(code);
  console.log('  ' + JSON.stringify(c));
  ck('les trois sommets sont là', !!(c.A && c.B && c.C), Object.keys(c).join(','));
  ck('AB mesure 5 cm dans le fichier', dist(c.A, c.B) === 5, String(dist(c.A, c.B)));
  ck('AC mesure 3 cm', dist(c.A, c.C) === 3, String(dist(c.A, c.C)));
  ck('et BC vaut √34 = 5,83 cm', Math.abs(dist(c.B, c.C) - 5.83) < 0.02, String(dist(c.B, c.C)));
  /* L'écran fait DESCENDRE les y, TikZ les fait MONTER. Sans le retournement, la
     figure sort en miroir — juste au compas, fausse à l'œil. */
  ck('les y sont retournés : C est au-dessus de A', c.C[1] > c.A[1], `${c.C[1]} > ${c.A[1]}`);
  /* Le repère part du coin de la figure : des nombres petits et positifs, qu'on
     peut relire et corriger à la main. */
  ck('les coordonnées restent petites et positives',
     Object.values(c).every(v => v[0] >= -0.01 && v[1] >= -0.01 && v[0] < 40 && v[1] < 40),
     JSON.stringify(Object.values(c)));

  console.log('\n=== le code se relit, et ne demande rien d\'autre que tikz ===');
  ck('le dessin est un tikzpicture', /\\begin\{tikzpicture\}/.test(code) && /\\end\{tikzpicture\}/.test(code));
  /* ================================================================
     ET LE FICHIER NE CONTIENT RIEN D'AUTRE QUE LUI.

     « Je l'ai testé sur plein de sites, ça ne fonctionne pas. » Les pages
     qui rendent du TikZ dans un navigateur ne compilent pas un document :
     elles prennent un tikzpicture et le posent dans un préambule FIGÉ,
     auquel on ne peut rien ajouter. L'en-tête et les \definecolor écrits
     AVANT « \begin{tikzpicture} » n'avaient aucune chance d'y arriver.

     Vérifié dans le moteur même de ces pages (TikZJax) : commentaires et
     \definecolor placés à l'intérieur du dessin fonctionnent, et la
     couleur ressort dans le SVG. pdflatex les accepte tout autant.

     UNE LIGNE VIDE DANS UN DESSIN est une fin de paragraphe, et LaTeX
     s'en étrangle : il n'y en a aucune.
     ================================================================ */
  ck('  et le fichier commence par lui, sans un mot avant',
     code.startsWith('\\begin{tikzpicture}'), JSON.stringify(code.slice(0, 44)));
  ck('  et finit par lui, sans un mot après',
     code.trimEnd().endsWith('\\end{tikzpicture}'),
     JSON.stringify(code.trimEnd().slice(-30)));
  ck('  les couleurs se déclarent dedans', !/^\\definecolor/m.test(code)
     || !/\\definecolor/.test(code), (code.match(/^\\definecolor.*/m) || [''])[0]);
  {
    const dedans = code.trimEnd().split('\n').slice(1, -1);
    ck('  et pas une ligne vide dans le dessin',
       dedans.every(l => l.trim() !== ''), dedans.filter(l => l.trim() === '').length + ' vide(s)');
  }
  ck('l\'unité est le centimètre', /x=1cm,y=1cm/.test(code));
  ck('les points sont des \\coordinate NOMMÉES, pas des nombres en vrac',
     /\\draw.*\(A\) -- \(B\)/.test(code), (code.match(/\\draw[^\n]*\(A\)[^\n]*/) || [''])[0]);
  /* « ($(A)+(30:1)$) » exige \usetikzlibrary{calc} : le fichier ne compilerait
     pas chez qui ne l'a pas chargée, et ne l'apprendrait qu'à l'erreur. Les
     coordonnées, on les a déjà — on les écrit. */
  ck('aucune syntaxe « calc » : le préambule annoncé suffit', !/\$\(/.test(code),
     (code.match(/[^\n]*\$\([^\n]*/) || [''])[0]);
  ck('le préambule nécessaire est dit en tête', /usepackage\{tikz\}/.test(code));
  /* L'angle droit se code par un CARRÉ, pas par un arc : c'est la convention du
     cahier, et TikZ ne la connaît pas tout seul. */
  const carre = code.split('\n').filter(l => /\\draw/.test(l) && (l.match(/--/g) || []).length === 2
    && !/\(A\)|\(B\)|\(C\)/.test(l));
  ck('l\'angle droit sort en carré, pas en arc', carre.length >= 1, carre[0] || '(aucun)');
  ck('les angles mesurés portent leur valeur', /\^\\circ/.test(code),
     (code.match(/[^\n]*circ[^\n]*/) || [''])[0]);
  /* Les instruments sont des objets d'écran : ils n'ont rien à faire dans un
     document — et ce qui n'est pas rendu est ÉCRIT, pas passé sous silence. */
  ck('les animations d\'instruments ne sortent pas', !/ToolAnimation/.test(code));

  console.log('\n=== chaque type d\'objet a sa traduction ===');
  /* SANS LES INSTRUMENTS. Un cercle construit au compas n'est pas un cercle :
     c'est une suite d'arcs, et c'est très bien ainsi — mais ce qu'on vérifie
     ici, c'est la traduction de CHAQUE TYPE d'objet, cercle compris. */
  code = await produire(['Trace un triangle ABC', 'Trace le cercle circonscrit au triangle ABC',
                         'Trace la droite (AB)', 'Trace la demi-droite [AC)'], 'sans');
  /* Attention au faux positif : les POINTS sont eux aussi des « circle », de
     1,2 pt. Le vrai cercle est un \draw dont le rayon se compte en centimètres. */
  const cercles = code.split('\n').filter(l => /^\s+\\draw/.test(l) && /circle \([\d.]+\)\s*;/.test(l)
    && !/circle \(1\.2pt\)/.test(l));
  ck('le cercle devient un \\draw … circle', cercles.length >= 1, cercles[0] || '(aucun)');
  /* L'arc, lui, se voit quand la construction est faite AUX INSTRUMENTS : le
     compas ne trace pas des cercles entiers. */
  const avecOutils = await produire(['Trace un triangle ABC',
                                     'Trace le cercle circonscrit au triangle ABC']);
  const arcs = avecOutils.split('\n').filter(l => /^\s+\\draw/.test(l) && /arc \(/.test(l));
  ck('l\'arc devient un \\draw … arc', arcs.length >= 1, arcs[0] || '(aucun)');
  /* Une droite ne s'arrête nulle part : ses deux bouts doivent SORTIR de la
     figure, sinon on a exporté un segment en croyant exporter une droite. */
  const bornes = Object.values(lireCoords(code));
  const maxX = Math.max(...bornes.map(v => v[0]));
  const maxY = Math.max(...bornes.map(v => v[1]));
  const longues = code.split('\n').filter(l => {
    const m = [...l.matchAll(/\(([-\d.]+),([-\d.]+)\)/g)];
    return /^\s+\\draw/.test(l) && m.some(v =>
      parseFloat(v[1]) < -0.5 || parseFloat(v[1]) > maxX + 0.5 ||
      parseFloat(v[2]) < -0.5 || parseFloat(v[2]) > maxY + 0.5);
  });
  ck('la droite et la demi-droite débordent vraiment de la figure',
     longues.length >= 2, `${longues.length} trait(s) prolongé(s)`);
  /* ================================================================
     MAIS ELLES NE DOIVENT PAS PARTIR À L'INFINI.

     Cette sonde exigeait le débordement et ne le bornait pas. Mesuré sur
     un triangle, ses médiatrices, son cercle circonscrit et une rosace :
     la figure tenait dans 12 cm sur 10, le dessin rendu mesurait 41,7 cm
     sur 39,2. Chaque droite était prolongée d'une DIAGONALE ENTIÈRE de
     part et d'autre du segment qui la définit. Le fichier compilait —
     et c'est bien pourquoi la sonde ne voyait rien : compiler n'est pas
     tenir sur une page. Le professeur recevait un dessin quatre fois
     trop large, et son triangle réduit à un timbre dans un coin.

     LA BOÎTE DU CONTENU se calcule à part : les points, et les cercles
     et arcs avec LEUR RAYON — un cercle déborde de son centre, et son
     rayon n'est pas une coordonnée. C'est à elle qu'on compare ce qui
     est tracé. Une droite peut sortir d'un pouce ; pas d'une diagonale.
     ================================================================ */
  const boiteContenu = (src) => {
    const nommees = lireCoords(src);
    const xs = [], ys = [];
    for (const v of Object.values(nommees)) { xs.push(v[0]); ys.push(v[1]); }
    const ou = (t) => {
      const n = nommees[t.trim()];
      if (n) return n;
      const m = t.match(/^\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*$/);
      return m ? [parseFloat(m[1]), parseFloat(m[2])] : null;
    };
    for (const l of src.split('\n')) {
      if (!/^\s+\\draw/.test(l)) continue;
      const m = l.match(/\(([^)]+)\)\s*(?:circle \(([\d.]+)\)|\+\+\([-\d.]+:([\d.]+)\))/);
      if (!m) continue;
      const ray = parseFloat(m[2] || m[3]);
      const c = ou(m[1]);
      if (!c || !isFinite(ray) || /pt/.test(m[0])) continue;
      xs.push(c[0] - ray, c[0] + ray); ys.push(c[1] - ray, c[1] + ray);
    }
    if (!xs.length) return null;
    return { x0: Math.min(...xs), x1: Math.max(...xs),
             y0: Math.min(...ys), y1: Math.max(...ys) };
  };
  const B = boiteContenu(code);
  const DEBORD = 1.5;   // cm : la marge du cadre, plus les codages d'angle
  const dehors = [];
  for (const l of code.split('\n')) {
    if (!/^\s+\\(draw|fill|node)/.test(l)) continue;
    for (const m of l.matchAll(/\(\s*(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)\s*\)/g)) {
      const x = parseFloat(m[1]), y = parseFloat(m[2]);
      if (x < B.x0 - DEBORD || x > B.x1 + DEBORD
          || y < B.y0 - DEBORD || y > B.y1 + DEBORD) dehors.push(`(${x},${y})`);
    }
  }
  console.log('  la boîte du contenu : '
    + (B.x1 - B.x0).toFixed(1) + ' x ' + (B.y1 - B.y0).toFixed(1) + ' cm');
  ck('  et aucun trait ne part à l\'infini', dehors.length === 0,
     dehors.length + ' coordonnée(s) au large : ' + dehors.slice(0, 3).join(' '));
  /* Le nom d'un point va OÙ IL EST À L'ÉCRAN : on le déplace à la main quand il
     gêne un trait, et tout ramener au même coin rendrait un dessin dont les noms
     sont à replacer un par un. */
  ck('les noms suivent l\'angle du point', /label=\{\[label distance=-2pt\]-?\d+:\$/.test(code),
     (code.match(/[^\n]*label distance[^\n]*/) || [''])[0]);

  /* UN DESSIN TROP GRAND, LE FICHIER LE DIT. Les droites ne débordent plus,
     mais la figure elle-même peut être large — c'est le cas dès qu'on écarte
     deux constructions pour qu'elles ne se chevauchent pas. LaTeX ne prévient
     pas : il la laisse filer dans la marge, et le reste du devoir se décale. */
  const taille = await page.evaluate(() => {
    const app = window.app;
    const essai = (ecart) => {
      app.entities = []; app.historyPast = [];
      const A = app.createPointAt(200, 200);
      const B = app.createPointAt(200 + ecart, 200 + ecart * 0.6);
      app.addEntity(new Segment(A, B));
      const c = app.genererTikZ();
      return (c.match(/% Attention[^\n]*/) || [''])[0];
    };
    return { petit: essai(600), grand: essai(2400) };
  });
  ck('une figure qui tient ne dit rien', taille.petit === '', taille.petit);
  ck('  une figure trop grande le dit, avec ses centimètres',
     /^% Attention : ce dessin mesure [\d.]+ cm sur [\d.]+ — il dépasse d'une page A4\.$/
       .test(taille.grand), taille.grand || '(rien)');

  console.log('\n=== plusieurs angles au même sommet ne se chevauchent pas ===');
  /* Trois demi-droites issues d'un même point, ce sont trois angles — et leurs
     valeurs tombaient au MÊME ENDROIT : mesuré, 0,6 cm entre des étiquettes qui
     en font 0,9. À l'écran de LaTeX, « 30° 60° 30° » se lisaient l'un par-dessus
     l'autre. Chacune s'éloigne maintenant un peu plus du sommet que la
     précédente, comme on le fait à la main. */
  const empile = await page.evaluate(() => {
    const app = window.app;
    app.entities = []; app.historyPast = [];
    const O = app.createPointAt(300, 600);
    const bras = (deg) => app.createPointAt(300 + Math.cos(-deg * Math.PI / 180) * 300,
                                            600 + Math.sin(-deg * Math.PI / 180) * 300);
    const P = [bras(0), bras(30), bras(90), bras(120)];
    P.forEach(q => app.addEntity(new Segment(O, q)));
    for (let i = 0; i < 3; i++) app.addEntity(new Angle(P[i], O, P[i + 1]));
    const code = app.genererTikZ();
    const n = code.split('\n').filter(l => /\\node/.test(l) && /circ/.test(l))
      .map(l => { const m = l.match(/at \(([-\d.]+),([-\d.]+)\)/); return m ? [+m[1], +m[2]] : null; })
      .filter(Boolean);
    let mini = 99;
    for (let i = 0; i < n.length; i++) {
      for (let j = i + 1; j < n.length; j++) {
        mini = Math.min(mini, Math.hypot(n[i][0] - n[j][0], n[i][1] - n[j][1]));
      }
    }
    return { combien: n.length, mini: +mini.toFixed(2), code };
  });
  console.log('  ' + JSON.stringify({ combien: empile.combien, mini: empile.mini }));
  ck('les trois valeurs sont écrites', empile.combien === 3, String(empile.combien));
  /* Une étiquette « 30° » en \small fait environ 0,9 cm de large : c'est le
     seuil au-dessous duquel deux voisines se touchent. */
  ck('  et aucune n\'en touche une autre', empile.mini >= 0.85, `${empile.mini} cm`);
  /* « font=\small » est une OPTION du nœud, pas du texte : c'est l'écriture
     idiomatique de TikZ, et un moteur qui ne connaîtrait pas l'option l'ignore
     au lieu de l'imprimer telle quelle au milieu de la figure. */
  ck('la taille est une option du nœud, pas du texte',
     !/\{\\small /.test(empile.code) && /font=\\small/.test(empile.code),
     (empile.code.match(/[^\n]*small[^\n]*/) || [''])[0]);

  console.log('\n=== le vecteur sort en flèche ===');
  code = await produire(['Place les points A et B'], 'vecteur');
  ck('un segment fléché devient « -> », le mot même de TikZ',
     /\\draw\[[^\]]*->\]/.test(code) || /\\draw\[->\]/.test(code),
     (code.match(/[^\n]*->[^\n]*/) || [''])[0]);
  const sansFleche = await produire(['Place les points A et B', 'Trace [AB]']);
  ck('  et un segment ordinaire, non', !/->/.test(sansFleche));

  console.log('\n=== un arc tourne du bon côté ===');
  /* « L'export TikZ pose encore problème, tout n'est pas exporté et visible,
     comme le yin-yang. »

     Le dessin sortait ENTIER — douze tracés pour douze objets — et pourtant
     faux, ce qui est pire : rendu, il montrait ses deux demi-cercles du même
     côté du diamètre, deux bols au lieu d'un yin-yang. La toile appelle
     ctx.arc(…, début, fin, antihoraire) et balaie en angle CROISSANT, en
     repassant par zéro s'il le faut : le demi-cercle du haut va de 180° à 0°,
     c'est-à-dire de 180° à 360°. En recopiant l'angle d'arrivée tel quel, TikZ
     lisait « de −180° à 0° » et prenait l'autre chemin.

     ON NE JUGE PAS AVEC L'OUTIL QU'ON JUGE. La sonde ne refait pas le calcul de
     l'export : elle prend le MILIEU du balayage écrit dans le fichier, le
     ramène en coordonnées d'écran, et demande au logiciel lui-même —
     MathUtils.isPointOnArc, qui sert aux intersections — si ce point est sur
     l'arc. Un arc pris à l'envers y répond non. */
  const tours = await page.evaluate(() => {
    const app = window.app;
    const m = document.getElementById('customModal'); if (m) m.style.display = 'none';
    const TOUR = Math.PI * 2;
    /* LES DOUZE CONSTRUCTIONS, pas la seule de la plainte. Mesuré : cinq arcs
       sont ANTIHORAIRES et cinq ont un |fin − début| de 34° pour un balayage
       réel de 326°. En ne bâtissant que le yin-yang, deux sabotages — « le sens
       est toujours horaire » et « le balayage est la différence brute » —
       restaient verts : c'était l'aveuglement de la sonde, pas du code mort. */
    const outils = ['buildEquilateralTriangle', 'buildMediatrice', 'buildSquare',
      'buildHexagon', 'buildRegularPentagon', 'buildHexagram', 'buildRosette',
      'buildSeedOfLife', 'buildYinYang', 'buildOctagram', 'buildPythagorasSnail',
      'buildRhombus'];
    const envers = [], muets = [], manquants = [];
    let arcs = 0, cercles = 0, antihoraires = 0, tournants = 0, demis = null;
    for (const o of outils) {
      app.entities = []; app.historyPast = [];
      const pA = new Point(600, 450, 'A'), pB = new Point(760, 450, 'B');
      app.addEntity(pA); app.addEntity(pB);
      try { app[o](null, 600, 450, pA, pB); } catch (e) { void e; }
      const code = app.genererTikZ() || '';
      const lignes = code.split('\n').filter(l => / arc \(/.test(l));
      const scene = app.entities.filter(e => (e instanceof CompassArc || e instanceof Arc)
        && e.visible !== false && e.center);
      if (lignes.length !== scene.length) manquants.push(o + ' ' + lignes.length + '/' + scene.length);
      const ici = [];
      lignes.forEach((l, i) => {
        const e = scene[i]; if (!e) return;
        arcs++;
        if (e.counterClockwise) antihoraires++;
        const brut = Math.abs(e.endAngle - e.startAngle);
        const mod = (((e.endAngle - e.startAngle) % TOUR) + TOUR) % TOUR;
        if (brut < TOUR - 1e-9 && Math.abs(brut - mod) > 1e-6) tournants++;
        const m2 = l.match(/arc \((-?[\d.]+):(-?[\d.]+):([\d.]+)\)/);
        if (!m2) { envers.push(o + ' #' + i + ' illisible'); return; }
        const a1 = +m2[1], a2 = +m2[2], ouvert = Math.abs(a2 - a1);
        /* UN CERCLE ENTIER DOIT GARDER SES 360°. Sans cela il s'écrit « de 0 à
           0 » : TikZ ne dessine rien du tout, et le grand cercle du yin-yang
           disparaît sans que rien ne le dise. */
        if (brut >= TOUR - 1e-9) { cercles++; if (Math.abs(ouvert - 360) > 0.01) muets.push(o + ' #' + i); return; }
        /* le milieu du balayage, ramené à l'écran : TikZ monte, l'écran descend */
        const mid = -((a1 + a2) / 2) * Math.PI / 180;
        const pt = { x: e.center.x + e.radius * Math.cos(mid),
                     y: e.center.y + e.radius * Math.sin(mid) };
        if (!MathUtils.isPointOnArc(pt, e)) envers.push(o + ' #' + i);
        ici.push({ ouvert, y: pt.y, cy: e.center.y });
      });
      if (o === 'buildYinYang') demis = ici.filter(x => Math.abs(x.ouvert - 180) < 0.5);
    }
    return { arcs, cercles, antihoraires, tournants, envers, muets, manquants, demis };
  });
  console.log('  ' + tours.arcs + ' arcs sur douze constructions — ' + tours.cercles
    + ' cercles entiers, ' + tours.antihoraires + ' antihoraires, '
    + tours.tournants + ' qui repassent par zéro');
  ck('chaque arc de chaque figure est écrit', tours.manquants.length === 0,
     tours.manquants.join(' · '));
  ck('  le milieu de chacun tombe sur l\'arc, pas de l\'autre côté',
     tours.envers.length === 0, tours.envers.length + ' à l\'envers : ' + tours.envers.slice(0, 4).join(' '));
  ck('  et un cercle entier garde ses 360 degrés', tours.muets.length === 0,
     tours.muets.length + ' muet(s) : ' + tours.muets.slice(0, 4).join(' '));
  ck('  les deux demi-cercles du yin-yang sont de part et d\'autre du diamètre',
     tours.demis && tours.demis.length === 2
     && ((tours.demis[0].y - tours.demis[0].cy) * (tours.demis[1].y - tours.demis[1].cy) < 0),
     (tours.demis || []).length + ' demi-cercle(s), milieux en y = '
     + (tours.demis || []).map(a => Math.round(a.y) + ' (centre ' + Math.round(a.cy) + ')').join(' et '));
  /* Et l'on exige que la mesure ait VU ces cas : une sonde qui ne rencontre ni
     arc antihoraire ni arc repassant par zéro laisse passer deux sabotages. */
  ck('  et la mesure a bien rencontré les cas difficiles',
     tours.antihoraires >= 5 && tours.tournants >= 5 && tours.cercles >= 13,
     tours.antihoraires + ' antihoraires, ' + tours.tournants + ' tournants, ' + tours.cercles + ' cercles');

  /* ET LES QUATRE CAS DE FIGURE, PAS SEULEMENT CEUX QU'ON RENCONTRE.
     Un sabotage remplaçant le balayage modulo un tour par la différence brute
     |fin − début| restait vert : mesuré, aucune des douze constructions n'a
     d'arc qui repasse par zéro UNE FOIS LE SENS PRIS EN COMPTE — les cinq que
     je croyais tels sont les cinq antihoraires, pour qui les deux calculs
     donnent le même nombre. La sonde fabrique donc elle-même les quatre cas
     que la classe du logiciel permet : horaire et antihoraire, passant ou non
     par zéro. Ce ne sont pas des arcs inventés — c'est le même CompassArc, avec
     des angles que rien n'interdit. */
  const quatre = await page.evaluate(() => {
    const app = window.app;
    const P = Math.PI;
    const cas = [
      { nom: 'horaire sans passer par zéro', d: 0.2, f: 1.4, ccw: false },
      { nom: 'horaire en passant par zéro', d: 3 * P / 2, f: 0, ccw: false },
      { nom: 'antihoraire sans passer par zéro', d: 1.4, f: 0.2, ccw: true },
      { nom: 'antihoraire en passant par zéro', d: 0.2, f: 3 * P / 2, ccw: true },
    ];
    const dits = [];
    for (const c of cas) {
      app.entities = []; app.historyPast = [];
      const O = new Point(600, 450, 'O'); app.addEntity(O);
      const arc = new CompassArc(O, 160, c.d, c.f, c.ccw);
      app.addEntity(arc);
      const code = app.genererTikZ() || '';
      const l = (code.split('\n').find(x => / arc \(/.test(x)) || '');
      const m2 = l.match(/arc \((-?[\d.]+):(-?[\d.]+):([\d.]+)\)/);
      if (!m2) { dits.push({ nom: c.nom, ok: false, quoi: 'rien d\'écrit' }); continue; }
      const a1 = +m2[1], a2 = +m2[2];
      const mid = -((a1 + a2) / 2) * Math.PI / 180;
      const pt = { x: O.x + 160 * Math.cos(mid), y: O.y + 160 * Math.sin(mid) };
      dits.push({ nom: c.nom, ok: MathUtils.isPointOnArc(pt, arc),
                  quoi: a1.toFixed(0) + '° → ' + a2.toFixed(0) + '°' });
    }
    return dits;
  });
  quatre.forEach(d => ck('  un arc ' + d.nom, d.ok, d.quoi));

  console.log('\n=== et le bouton d\'arrêt ne casse pas l\'export ===');
  /* Le bouton ■ relit la figure depuis l'historique. Un trait y est enregistré
     par l'IDENTIFIANT de ses deux bouts : ceux des deux médiatrices du
     yin-yang n'étaient dans la liste d'aucun objet, donc introuvables à la
     relecture. Après l'arrêt, elles avaient des extrémités « undefined » et
     l'export tombait sur « Cannot read properties of undefined ». Mesuré sur
     les douze constructions magiques : le yin-yang était le seul. */
  const arret = await page.evaluate(() => {
    const app = window.app;
    app.entities = []; app.historyPast = [];
    const pA = new Point(600, 450, 'A'), pB = new Point(760, 450, 'B');
    app.addEntity(pA); app.addEntity(pB);
    app.buildYinYang(null, 600, 450, pA, pB);
    const horsListe = (() => {
      const dans = new Set(app.entities); let n = 0;
      app.entities.forEach(e => {
        if (!(e instanceof Segment || e instanceof Ray || e instanceof Line)) return;
        [e.p1, e.p2].forEach(q => { if (q && !dans.has(q)) n++; });
      });
      return n;
    })();
    app.stopAnimation();
    const traits = app.entities.filter(e => e instanceof Segment);
    const abimes = traits.filter(e => !e.p1 || !e.p2 || typeof e.p1.x !== 'number').length;
    let code = null, jet = null;
    try { code = app.genererTikZ(); } catch (e) { jet = e.message.slice(0, 70); }
    return { horsListe, traits: traits.length, abimes, jet,
             traces: code ? (code.match(/\\draw/g) || []).length : 0 };
  });
  ck('aucune extrémité de trait hors de la liste des objets',
     arret.horsListe === 0, arret.horsListe + ' extrémité(s) orpheline(s)');
  ck('  après l\'arrêt, les traits ont encore leurs deux bouts',
     arret.abimes === 0, arret.abimes + ' sur ' + arret.traits + ' abîmé(s)');
  ck('  et l\'export passe encore', arret.jet === null && arret.traces >= 12,
     arret.jet || (arret.traces + ' tracés'));

  console.log('\n=== une feuille vide n\'exporte rien ===');
  const vide = await page.evaluate(() => {
    const app = window.app; app.entities = []; return app.genererTikZ();
  });
  ck('rien à exporter, rien de produit', vide === null, JSON.stringify(vide));

  /* ================================================================
     ET SURTOUT : LE FICHIER COMPILE. Tout le reste ne vaut rien si
     pdflatex le refuse. Quand LaTeX n'est pas installé sur la machine, on
     le dit au lieu de faire semblant d'avoir vérifié.
     ================================================================ */
  console.log('\n=== pdflatex l\'accepte ===');
  let pdflatex = true;
  try { execFileSync('pdflatex', ['--version'], { stdio: 'ignore' }); } catch (e) { pdflatex = false; }
  if (!pdflatex) {
    console.log('  · pdflatex absent de cette machine : compilation NON vérifiée ici');
  } else {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gmtikz-'));
    const cas = {
      'triangle': ['Trace un triangle ABC rectangle en A tel que AB = 5 cm et AC = 3 cm',
                   'Affiche les mesures des angles'],
      'cercles': ['Trace un triangle ABC', 'Trace le cercle circonscrit au triangle ABC',
                  'Trace les médiatrices du triangle ABC'],
      'rotation': ["Trace un triangle ABC puis place O et construis A'B'C' image de ABC "
                   + "par la rotation de centre O et d'angle 60°"],
      'translation': ["Trace un triangle ABC puis place D et E et construis A'B'C' image "
                      + 'de ABC par la translation de vecteur DE'],
    };
    for (const [nom, phrases] of Object.entries(cas)) {
      const tikz = await produire(phrases, 'vecteur');
      const f = path.join(dir, nom + '.tex');
      /* ON RANGE LE DESSIN DANS UNE BOÎTE ET ON DEMANDE SES DIMENSIONS À TeX.
         C'est TeX qui répond, pas mon calcul : la taille d'un dessin, seul
         celui qui le compose la connaît. */
      fs.writeFileSync(f, '\\documentclass{article}\n\\usepackage[utf8]{inputenc}\n\\usepackage{tikz}\n'
        + '\\newsavebox\\gmboite\n'
        + '\\begin{document}\n\\sbox\\gmboite{' + tikz + '}\n'
        + '\\typeout{GMLARGE \\the\\wd\\gmboite}\n'
        + '\\typeout{GMHAUT \\the\\ht\\gmboite}\n'
        + '\\typeout{GMCREUX \\the\\dp\\gmboite}\n'
        + '\\noindent\\usebox\\gmboite\n\\end{document}\n');
      let ok = false, erreur = '', mesure = null;
      try {
        execFileSync('pdflatex', ['-interaction=nonstopmode', '-halt-on-error', nom + '.tex'],
          { cwd: dir, stdio: 'ignore', timeout: 60000 });
        ok = fs.existsSync(path.join(dir, nom + '.pdf'));
      } catch (e) {
        try {
          erreur = (fs.readFileSync(path.join(dir, nom + '.log'), 'utf8')
            .split('\n').filter(l => l.startsWith('!'))[0] || '').slice(0, 120);
        } catch (e2) { erreur = String(e).slice(0, 120); }
      }
      try {
        const journal = fs.readFileSync(path.join(dir, nom + '.log'), 'utf8');
        const lire = (cle) => {
          const m = journal.match(new RegExp(cle + ' ([-\\d.]+)pt'));
          return m ? parseFloat(m[1]) / 28.4527 : null;   // points TeX par centimètre
        };
        const l = lire('GMLARGE'), h = lire('GMHAUT'), c = lire('GMCREUX');
        if (l !== null && h !== null) mesure = { l, h: h + (c || 0) };
      } catch (e) { void e; }
      ck(`« ${nom} » compile`, ok, erreur);
      /* ET IL TIENT SUR UNE PAGE. Le bloc de texte d'une A4 ordinaire fait
         19 cm sur 25,7. Un dessin plus grand sort de la page ou s'écrase. */
      if (mesure) {
        ck(`  et tient sur une page`, mesure.l <= 19 && mesure.h <= 25.7,
           `${mesure.l.toFixed(1)} x ${mesure.h.toFixed(1)} cm`);
      } else {
        ck(`  et tient sur une page`, false, 'TeX n\'a pas rendu la taille de la boîte');
      }
    }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { void e; }
  }

  ck('aucune erreur JS', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
  process.exit(fail ? 1 : 0);
})();
