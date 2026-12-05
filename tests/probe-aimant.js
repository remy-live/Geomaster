// Équerre qui tourne sur la règle : se colle-t-elle ? Pointe de compas sur
// l'origine de la règle : se pose-t-elle ?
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
  await page.goto(PAGE); await page.waitForTimeout(1400);

  const deg = (r) => Math.round(r * 180 / Math.PI * 10) / 10;

  console.log('\n=== équerre qui tourne, coin posé sur la règle ===');
  const eq = await page.evaluate(() => {
    const app = window.app;
    app.isObjectMagnetActive = true;
    if (!app.activeWidgets.ruler) app.toggleWidget('ruler');
    if (!app.activeWidgets.setsquare) app.toggleWidget('setsquare');
    const rul = app.rulerWidget, sq = app.setSquareWidget;
    rul.x = 300; rul.y = 400; rul.angle = 0.30;      // règle inclinée
    const org = rul.toGlobal(120, 0);                 // coin posé SUR la graduation
    sq.x = org.x; sq.y = org.y;
    const rc = app.canvas.getBoundingClientRect();
    const cl = (sx, sy) => ({ X: sx * app.view.zoom + app.view.x + rc.left, Y: sy * app.view.zoom + app.view.y + rc.top });
    const ev = (t, X, Y, bt) => (t === 'pointerup' ? window : app.canvas).dispatchEvent(new PointerEvent(t, {
      pointerId: 5, pointerType: 'mouse', isPrimary: true, button: 0, buttons: bt,
      clientX: X, clientY: Y, bubbles: true, cancelable: true }));
    const essai = (viseDeg) => {
      sq.angle = rul.angle;                    // état de départ neutre
      // on saisit la poignée de rotation, puis on vise l'angle demandé
      const zone = 'rotate';
      app.draggedWidget = sq; app.draggedWidgetMode = zone;
      app.widgetStartState = app.getWidgetState(sq);
      app.widgetRotationOffset = 0;
      const vise = viseDeg * Math.PI / 180;
      const p = { x: sq.x + 300 * Math.cos(vise), y: sq.y + 300 * Math.sin(vise) };
      const c = cl(p.x, p.y);
      ev('pointermove', c.X, c.Y, 1);
      const a = sq.angle;
      app.draggedWidget = null; app.draggedWidgetMode = null;
      return a;
    };
    const R = rul.angle;
    const out = {
      regle: R,
      a_proche: essai((R) * 180 / Math.PI + 3),           // 3° de la règle
      a_perp: essai((R + Math.PI / 2) * 180 / Math.PI - 4), // 4° de la perpendiculaire
      a_loin: essai((R) * 180 / Math.PI + 25),            // 25° : hors magnétisme
    };
    // coin ÉLOIGNÉ de la règle : plus de magnétisme instrument-instrument
    sq.x = 900; sq.y = 100;
    out.a_hors = essai((R) * 180 / Math.PI + 3);
    return out;
  });
  const R = eq.regle;
  console.log(`  règle à ${deg(R)}° | approche 3° -> ${deg(eq.a_proche)}° | perp -4° -> ${deg(eq.a_perp)}° | 25° -> ${deg(eq.a_loin)}° | coin ailleurs -> ${deg(eq.a_hors)}°`);
  const pres = (a, c) => Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c))) < 0.001;
  ck('à 3° de la règle : collée sur la règle', pres(eq.a_proche, R));
  ck('à 4° de la perpendiculaire : collée à 90°', pres(eq.a_perp, R + Math.PI / 2));
  ck('à 25° : rien ne colle', !pres(eq.a_loin, R), `${deg(eq.a_loin)}°`);
  ck('coin loin de la règle : aucun magnétisme', !pres(eq.a_hors, R), `${deg(eq.a_hors)}°`);

  console.log('\n=== pointe du compas sur l\'origine de la règle ===');
  const co = await page.evaluate(() => {
    const app = window.app;
    if (!app.activeWidgets.compass) app.toggleWidget('compass');
    const rul = app.rulerWidget, w = app.compassWidget;
    rul.x = 300; rul.y = 400; rul.angle = 0.30;
    const org = rul.toGlobal(0, 0);
    const rc = app.canvas.getBoundingClientRect();
    const cl = (sx, sy) => ({ X: sx * app.view.zoom + app.view.x + rc.left, Y: sy * app.view.zoom + app.view.y + rc.top });
    const ev = (t, X, Y, bt) => (t === 'pointerup' ? window : app.canvas).dispatchEvent(new PointerEvent(t, {
      pointerId: 6, pointerType: 'mouse', isPrimary: true, button: 0, buttons: bt,
      clientX: X, clientY: Y, bubbles: true, cancelable: true }));
    const poser = (dx, dy) => {
      w.x = org.x + 200; w.y = org.y + 200;
      app.draggedWidget = w; app.draggedWidgetMode = 'move';
      app.widgetOffset = { x: 0, y: 0 };
      const c = cl(org.x + dx, org.y + dy);
      ev('pointermove', c.X, c.Y, 1);
      const p = { x: w.x, y: w.y };
      app.draggedWidget = null; app.draggedWidgetMode = null;
      return p;
    };
    return { org: [Math.round(org.x), Math.round(org.y)],
             proche: poser(6, 5), loin: poser(40, 40) };
  });
  console.log(`  origine ${co.org} | lâché à 8px -> [${Math.round(co.proche.x)},${Math.round(co.proche.y)}] | à 57px -> [${Math.round(co.loin.x)},${Math.round(co.loin.y)}]`);
  ck('pointe posée exactement sur l\'origine', Math.hypot(co.proche.x - co.org[0], co.proche.y - co.org[1]) < 1.5);
  ck('à 57px : pas de magnétisme forcé', Math.hypot(co.loin.x - co.org[0], co.loin.y - co.org[1]) > 20);
  /* L'équerre lâchait la règle au moindre tremblement : il suffisait de s'écarter
     de 10 px, la distance même qui sert à se coller. Deux seuils désormais — on
     approche à 10 px pour prendre, on s'écarte de 26 pour lâcher. */
  console.log('\n=== une fois collée, l\'équerre tient ===');
  const hyst = await page.evaluate(() => {
    const app = window.app, rc = app.canvas.getBoundingClientRect();
    const ev = (t, s, bt) => { const X = s.x*app.view.zoom+app.view.x+rc.left, Y = s.y*app.view.zoom+app.view.y+rc.top;
      (t==='pointerup'?window:app.canvas).dispatchEvent(new PointerEvent(t,{ pointerId:3, pointerType:'mouse',
        isPrimary:true, button:0, buttons:bt, clientX:X, clientY:Y, bubbles:true, cancelable:true })); };
    app.entities = []; app.historyPast = []; app.saveState(); app.setTool('select');
    for (const w of ['ruler', 'setsquare']) if (!app.activeWidgets[w]) app.toggleWidget(w);
    for (const w of ['compass', 'protractor']) if (app.activeWidgets[w]) app.toggleWidget(w);
    const ru = app.rulerWidget, sq = app.setSquareWidget;
    const essai = (derive) => {
      ru.x = 200; ru.y = 500; ru.angle = 0;
      sq.x = 400; sq.y = 494; sq.angle = 0.02;
      const prise = sq.toGlobal(100, 100);
      ev('pointerdown', prise, 1);
      for (let i = 1; i <= 6; i++) ev('pointermove', { x: prise.x, y: prise.y + 6 * i / 6 }, 1);
      const colle = (Math.abs(sq.y - 500) < 0.5 && Math.abs(sq.angle) < 1e-6);
      for (let i = 1; i <= 10; i++) ev('pointermove', { x: prise.x, y: prise.y + 6 - derive * i / 10 }, 1);
      const tient = Math.abs(sq.y - 500) < 0.5;
      ev('pointerup', { x: prise.x, y: prise.y }, 0);
      return { colle, tient, ecart: +Math.abs(sq.y - 500).toFixed(1) };
    };
    return { d5: essai(5), d15: essai(15), d24: essai(24), d40: essai(40) };
  });
  Object.entries(hyst).forEach(([k, v]) => console.log(`  écart de ${k.slice(1)} px : ${JSON.stringify(v)}`));
  ck('elle se colle en approchant', hyst.d5.colle && hyst.d15.colle && hyst.d24.colle && hyst.d40.colle);
  ck('elle tient quand on s\'écarte de 5 px', hyst.d5.tient);
  ck('de 15 px aussi', hyst.d15.tient, String(hyst.d15.ecart));
  ck('de 24 px encore', hyst.d24.tient, String(hyst.d24.ecart));
  ck('mais elle lâche à 40 px : ce n\'est pas de la glu', !hyst.d40.tient, String(hyst.d40.ecart));

  /* ====================================================================
     ET L'AIMANT DU TRAIT TIENT COMME CELUI DE LA RÈGLE.
     « Quand je trace un trait perpendiculaire et que je veux bouger
       l'équerre pour prolonger, elle ne semble pas glisser au trait que j'ai
       tracé. »
     Mesuré avant correction, et le chiffre était net : à 15 px de la ligne
     l'équerre y glissait exactement ; à SEIZE elle la lâchait. Un pixel
     séparait « ça tient » de « ça ne tient pas », et aucune main ne tient un
     pixel. C'est la même hystérésis que pour le rail de la règle, et la
     sonde l'exige des deux côtés : elle tient quand on tremble, elle lâche
     quand on part.
     ==================================================================== */
  console.log('\n=== collée au TRAIT qu\'elle vient de tracer, elle tient ===');
  const surTrait = await page.evaluate(() => {
    const app = window.app, rc = app.canvas.getBoundingClientRect();
    const ev = (t, s, bt) => { const X = s.x*app.view.zoom+app.view.x+rc.left, Y = s.y*app.view.zoom+app.view.y+rc.top;
      (t==='pointerup'?window:app.canvas).dispatchEvent(new PointerEvent(t,{ pointerId:4, pointerType:'mouse',
        isPrimary:true, button:0, buttons:bt, clientX:X, clientY:Y, bubbles:true, cancelable:true })); };
    app.entities = []; app.historyPast = [];
    app.setTool('move');
    for (const w of ['ruler', 'compass', 'protractor']) if (app.activeWidgets[w]) app.toggleWidget(w);
    if (!app.activeWidgets.setsquare) app.toggleWidget('setsquare');
    const sq = app.setSquareWidget;
    /* Le trait que l'équerre vient de tracer : le long de son côté vertical.
       Ses extrémités sont posées LOIN du coin, sinon c'est l'aimant des
       POINTS qui prendrait — il passe avant celui des lignes, et la sonde
       mesurerait autre chose que ce qu'elle croit. */
    const A = new Point(400, 150, 'A'), B = new Point(400, 800, 'B');
    app.entities.push(A, B, new Segment(A, B));
    app.saveState();
    const dist = () => {
      const seg = app.entities.find(e => e instanceof Segment);
      const pr = MathUtils.getProjectedPoint(sq.x, sq.y, seg);
      return Math.round(Math.hypot(sq.x - pr.x, sq.y - pr.y) * 10) / 10;
    };
    const essai = (derive) => {
      sq.x = 400; sq.y = 400; sq.angle = 0;
      app.render();
      const prise = sq.toGlobal(120, 90);
      ev('pointerdown', prise, 1);
      // on glisse le long du trait…
      for (let i = 1; i <= 6; i++) ev('pointermove', { x: prise.x, y: prise.y + 10 * i }, 1);
      const colle = (dist() < 0.5);
      // … puis la main dérive de « derive » pixels
      for (let i = 1; i <= 10; i++) ev('pointermove', { x: prise.x + derive * i / 10, y: prise.y + 60 }, 1);
      const tient = (dist() < 0.5);
      const ecart = dist();
      ev('pointerup', { x: prise.x, y: prise.y + 60 }, 0);
      return { colle, tient, ecart };
    };
    return { d8: essai(8), d16: essai(16), d25: essai(25), d45: essai(45) };
  });
  Object.entries(surTrait).forEach(([k, v]) => console.log(`  dérive de ${k.slice(1)} px : ${JSON.stringify(v)}`));
  ck('elle glisse sur le trait d\u00e8s qu\'on l\'approche',
     surTrait.d8.colle && surTrait.d16.colle && surTrait.d25.colle,
     JSON.stringify(surTrait.d8));
  ck('elle tient quand la main d\u00e9rive de 8 px', surTrait.d8.tient, String(surTrait.d8.ecart));
  ck('de 16 px aussi \u2014 c\'est le pixel qui la faisait l\u00e2cher', surTrait.d16.tient,
     String(surTrait.d16.ecart));
  ck('de 25 px encore', surTrait.d25.tient, String(surTrait.d25.ecart));
  ck('mais elle l\u00e2che \u00e0 45 px : on veut pouvoir partir', !surTrait.d45.tient,
     String(surTrait.d45.ecart));

  /* ================================================================
     LA RÈGLE POSÉE SUR UN POINT SE RABAT SUR LE SUIVANT.
     « Je pose deux points A et B, je mets la règle qui s'aimante sur le A,
       et quand je la tourne elle ne s'aimante pas sur le B. »
     Mesuré avant : le bord passe à 3,5 px de B et poursuit sa route. L'aimant
     de rotation ne regardait que la distance de la SOURIS aux points — et la
     souris est à l'autre bout de la règle, sur la poignée.
     LA SONDE NE MESURE PAS UN ANGLE : elle mesure l'ÉCART DU BORD À B, en
     pixels, à chaque pas du balayage. Zéro veut dire que le bord passe par B,
     et c'est la seule chose que l'on voit quand on trace.
     ================================================================ */
  console.log('\n=== la r\u00e8gle pos\u00e9e sur A se rabat sur B ===');
  const balayage = await page.evaluate(async () => {
    const app = window.app;
    app.isObjectMagnetActive = true;
    /* ON RANGE L'ÉQUERRE D'ABORD, ET L'ON VIDE LA FEUILLE ENSUITE : ranger un
       instrument y laisse sa trace, et la sonde a mesuré pendant dix minutes
       un « B » qui était en réalité le A décalé d'un rang. */
    app.setTool('move');
    if (app.activeWidgets.setsquare) app.toggleWidget('setsquare');
    if (!app.activeWidgets.ruler) app.toggleWidget('ruler');
    app.entities = []; app.historyPast = []; app.historyFuture = [];
    app.view = { x: 0, y: 0, zoom: 1 };
    const A = new Point(500, 400, 'A'), B = new Point(900, 620, 'B');
    app.entities.push(A, B);
    const r = app.rulerWidget;
    /* LE ZÉRO DE LA RÈGLE SUR A : c'est le seul endroit où elle s'aimante sur
       un point, et c'est aussi son centre de rotation. */
    r.x = A.x; r.y = A.y; r.angle = 0;
    app.render();
    const g = r.toGlobal(r.width + 15, r.height / 2);
    const rc = app.canvas.getBoundingClientRect();
    return { poignee: { x: Math.round(rc.left + g.x), y: Math.round(rc.top + g.y),
                        zone: r.getHitZone(g.x, g.y) },
             centre: { x: Math.round(rc.left + A.x), y: Math.round(rc.top + A.y) },
             viseB: Math.atan2(B.y - A.y, B.x - A.x) * 180 / Math.PI };
  });
  /* La sonde doit ÉCHOUER, pas tomber : si la poignée n'est pas là où le
     widget la dit, on le voit dans le détail plutôt qu'en exception. */
  const pas = [];
  if (balayage.poignee.zone === 'rotate') {
    await page.mouse.move(balayage.poignee.x, balayage.poignee.y);
    await page.waitForTimeout(120);
    await page.mouse.down();
    const R = Math.hypot(balayage.poignee.x - balayage.centre.x, balayage.poignee.y - balayage.centre.y);
    const a0 = Math.atan2(balayage.poignee.y - balayage.centre.y, balayage.poignee.x - balayage.centre.x);
    for (let k = 1; k <= 40; k++) {
      const ang = (k / 40) * 45 * Math.PI / 180;
      await page.mouse.move(balayage.centre.x + R * Math.cos(a0 + ang),
                            balayage.centre.y + R * Math.sin(a0 + ang));
      pas.push(await page.evaluate(() => {
        const app = window.app, r = app.rulerWidget;
        const B = app.entities.find((e) => e instanceof Point && e.label === 'B');
        return B ? Math.round(Math.abs(r.toLocal(B.x, B.y).y) * 10) / 10 : null;
      }));
    }
    await page.mouse.up();
    await page.waitForTimeout(150);
  }
  const colle = pas.filter((d) => d < 1).length;
  const frole = pas.length ? Math.min(...pas) : null;
  ck('en tournant, le bord vient passer PAR B', colle > 0,
     `${colle} pas sur ${pas.length} o\u00f9 le bord passe par B (au plus pr\u00e8s : ${frole} px)`);
  /* ET IL S'EN DÉTACHE : un aimant qui ne lâche pas empêcherait de viser
     ailleurs. On veut les deux moitiés. */
  ck('et il s\'en d\u00e9tache quand on continue de tourner',
     pas.length > 0 && pas[pas.length - 1] > 30,
     `\u00e9cart final : ${pas[pas.length - 1]} px`);
  /* L'AIMANT PREND DE PRÈS ET TIENT DE LOIN : il doit attraper sous 15 px et
     tenir au-delà, sans quoi il ne sert à rien ou il agace. */
  const premier = pas.findIndex((d) => d < 1);
  const attrape = premier > 0 ? pas[premier - 1] : null;
  ck('il attrape de pr\u00e8s, et tient plus loin qu\'il n\'attrape',
     attrape !== null && attrape <= 30 && colle >= 2,
     `le dernier pas libre \u00e9tait \u00e0 ${attrape} px de B ; une fois pris, tenu sur `
     + `${colle} pas, soit jusqu'\u00e0 ${pas[premier + colle]} px`);

  ck('aucune erreur JS', errs.length === 0, errs.slice(0, 2).join(' | '));
  await b.close();
  console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
  process.exit(fail ? 1 : 0);
})();
