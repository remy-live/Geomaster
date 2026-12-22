// LE PONT AVEC AU TABLEAU : GéoMaster ouvert dans un cadre d'Au Tableau.
//
// Au Tableau ouvre GéoMaster tel qu'il est, dans un cadre, avec
// « #integre=autableau ». On construit, on appuie « Poser sur la page » : Au
// Tableau demande la figure, GéoMaster la rend en SVG avec son code. Un
// double-clic sur la figure posée rouvre le cadre avec « &fig=CODE ».
//
// Ce que cette sonde garde, c'est le CONTRAT — voir « LE PONT AVEC AU
// TABLEAU » en tête d'index.html. GéoMaster peut changer tout le reste ;
// si ceci rougit, c'est qu'Au Tableau ne sait plus lui parler.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
const NAVIGATEUR = process.env.GM_CHROME || undefined;

/* Une page « hôte » qui joue Au Tableau : un cadre, et l'oreille tendue. Elle
   est écrite dans un dossier temporaire et non dans le dépôt : le cadre doit
   être chargé depuis un fichier, comme Au Tableau ouvert hors ligne. */
const HOTE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gm-pont-')), 'hote.html');
fs.writeFileSync(HOTE, `<!DOCTYPE html><meta charset="utf-8"><body style="margin:0">
<script>
  window.recus = [];
  window.addEventListener('message', (e) => {
    const c = document.getElementById('c');
    if (c && e.source === c.contentWindow) window.recus.push(e.data);
  });
  /* UN CADRE NEUF À CHAQUE OUVERTURE. Changer seulement le dièse d'un cadre
     déjà ouvert ne le recharge pas : la figure du code n'arriverait jamais. */
  window.ouvrir = (dieses) => {
    window.recus = [];
    const vieux = document.getElementById('c'); if (vieux) vieux.remove();
    const c = document.createElement('iframe'); c.id = 'c';
    c.style.cssText = 'width:1100px;height:640px;border:0';
    c.src = ${JSON.stringify(PAGE)} + dieses; document.body.append(c);
  };
  window.demander = (id) => document.getElementById('c').contentWindow.postMessage({ type: 'gm-demande-figure', id }, '*');
</script>`);

(async () => {
  const b = await chromium.launch({ executablePath: NAVIGATEUR });
  let fail = 0;
  const ck = (l, ok, d) => { console.log(`  ${ok ? '✓' : '✗'} ${l}${d ? ' — ' + d : ''}`); if (!ok) fail++; };
  const ctx = await b.newContext({ viewport: { width: 1200, height: 700 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + HOTE);

  const attendre = async (type, n = 1) => {
    for (let i = 0; i < 60; i++) {
      const r = await page.evaluate((t) => window.recus.filter(m => m && m.type === t), type);
      if (r.length >= n) return r[n - 1];
      await page.waitForTimeout(100);
    }
    return null;
  };
  const cadre = () => page.frames().find(f => f.url().startsWith(PAGE));

  /* La sauvegarde automatique du professeur, celle de GéoMaster ouvert pour
     lui-même. Le cadre partage son stockage : il ne doit pas l'écraser. */
  const SIENNE = JSON.stringify({ title: 'Ma figure à moi', data: '[{"x":1}]', timestamp: 1 });
  await page.evaluate((s) => localStorage.setItem('geoMaster_backup', s), SIENNE);

  console.log('\n=== une feuille neuve dans le cadre ===');
  await page.evaluate(() => window.ouvrir('#integre=autableau'));
  const pret = await attendre('gm-pret');
  ck('GéoMaster dit qu\'il est prêt', !!pret, JSON.stringify(pret));
  ck('avec le numéro du contrat (1)', pret && pret.gm === 1);
  ck('et sa version', pret && typeof pret.version === 'string' && pret.version.length > 0);
  ck('feuille neuve : aucun objet', pret && pret.objets === 0);
  const f = cadre();
  /* La question tombe une demi-seconde après le démarrage : on lui laisse le
     temps de tomber avant de dire qu'elle n'est pas venue. */
  const questionPosee = (fr) => fr.evaluate(() => {
    const m = document.getElementById('customModal'), t = document.getElementById('modalMessage');
    return !!(m && t && getComputedStyle(m).display !== 'none'
      && getComputedStyle(m).visibility !== 'hidden' && m.getClientRects().length > 0
      && /sauvegarde automatique a été trouvée/.test(t.textContent || ''));
  });
  await page.waitForTimeout(1200);
  const question = await questionPosee(f);
  ck('pas de « Une sauvegarde automatique a été trouvée » par-dessus', !question);

  const rep = await f.evaluate(() => {
    const r = window.app.executerConsigneAvec(
      'Trace un triangle ABC tel que AB = 7 cm, BC = 6 cm et AC = 5 cm et ses médiatrices', false);
    return { ok: r.ok, n: window.app.entities.length };
  });
  ck('la consigne construit la figure', rep.ok && rep.n > 3, JSON.stringify(rep));

  console.log('\n=== « Poser sur la page » : Au Tableau demande la figure ===');
  await page.evaluate(() => window.demander('poser-1'));
  const fig = await attendre('gm-figure');
  ck('la figure revient', !!fig && !fig.erreur, fig && (fig.erreur || ''));
  ck('avec l\'identifiant de la demande', fig && fig.id === 'poser-1');
  ck('contrat 1', fig && fig.gm === 1);
  ck('un vrai SVG', fig && /^<svg\b/.test(fig.svg) && /<\/svg>\s*$/.test(fig.svg), fig && fig.svg.slice(0, 40));
  ck('SANS fond blanc (il cacherait les carreaux et le PDF)', fig && !/background:\s*white/.test(fig.svg));
  ck('un code de figure', fig && typeof fig.code === 'string' && fig.code.length > 50, fig && String(fig.code.length));
  ck('l\'échelle : 50 px pour 1 cm, comme Au Tableau', fig && fig.pxParCm === 50, fig && String(fig.pxParCm));
  ck('le nombre d\'objets', fig && fig.objets === rep.n, fig && `${fig.objets} / ${rep.n}`);
  /* AB = 7 cm, donc 350 px entre A et B dans le SVG : c'est ce qui permet de
     poser la figure à sa vraie taille. */
  const ab = await f.evaluate(() => {
    const p = window.app.entities.filter(e => e.constructor.name === 'Point');
    const A = p.find(q => q.label === 'A'), B = p.find(q => q.label === 'B');
    return A && B ? Math.hypot(A.x - B.x, A.y - B.y) : null;
  });
  ck('AB = 7 cm = 7 × pxParCm', ab && Math.abs(ab - 7 * fig.pxParCm) < 0.5, String(ab));

  /* Sur fond cahier, le carreau Seyès fait 8 mm : un centimètre vaut alors
     62,5 px. Une échelle écrite en dur poserait la figure 25 % trop grande. */
  await f.evaluate(() => { while ((window.app.gridMode | 0) !== 4) window.app.cyclerFond(); });
  await page.evaluate(() => window.demander('cahier'));
  const cahier = await attendre('gm-figure', 2);
  ck('sur fond cahier, 62,5 px pour 1 cm', cahier && cahier.id === 'cahier' && cahier.pxParCm === 62.5,
     cahier && String(cahier.pxParCm));
  await f.evaluate(() => { while ((window.app.gridMode | 0) !== 0) window.app.cyclerFond(); });

  const apres = await page.evaluate(() => localStorage.getItem('geoMaster_backup'));
  ck('la sauvegarde automatique du professeur est intacte', apres === SIENNE, (apres || '').slice(0, 60));

  console.log('\n=== double-clic dans Au Tableau : la figure se rouvre depuis son code ===');
  await page.evaluate((c) => window.ouvrir('#integre=autableau&fig=' + encodeURIComponent(c)), fig.code);
  const pret2 = await attendre('gm-pret');
  ck('prête, avec tous ses objets', pret2 && pret2.objets === rep.n, JSON.stringify(pret2));
  const f2 = cadre();
  await page.waitForTimeout(1200);
  const question2 = await questionPosee(f2);
  ck('toujours pas de question de sauvegarde', !question2);
  /* Le remplissage bleu pâle que la consigne donne au triangle revenait
     NOIR : le code ne savait pas écrire une couleur « rgba(…) ». */
  const teinte = await f2.evaluate(() => {
    const pol = window.app.entities.find(e => e.constructor.name === 'Polygon');
    return pol ? String(pol.color).toLowerCase() : null;
  });
  ck('le triangle garde sa couleur et sa pâleur (et pas noir)', teinte === '#0096ff33', teinte);
  const plus = await f2.evaluate(() => window.app.executerConsigneAvec('Trace le cercle circonscrit au triangle ABC', false).ok);
  ck('on la complète', plus);
  await page.evaluate(() => window.demander('remplacer-2'));
  const fig2 = await attendre('gm-figure');
  ck('la figure modifiée revient, avec son cercle', fig2 && fig2.id === 'remplacer-2' && /<circle\b/.test(fig2.svg));
  ck('avec ce qu\'on vient d\'ajouter', fig2 && fig2.objets > rep.n, fig2 && `${fig2.objets} > ${rep.n}`);

  console.log('\n=== seul le cadre parent a le droit de demander ===');
  await page.evaluate(() => { window.recus = []; });
  await f2.evaluate(() => window.postMessage({ type: 'gm-demande-figure', id: 'intrus' }, '*'));
  await page.waitForTimeout(400);
  const intrus = await page.evaluate(() => window.recus.length);
  ck('une demande venue d\'ailleurs reste sans réponse', intrus === 0, String(intrus));

  console.log('\n=== hors d\'Au Tableau, rien ne change ===');
  await page.evaluate(() => window.ouvrir(''));
  await page.waitForTimeout(2500);
  const muet = await page.evaluate(() => window.recus.filter(m => m && m.type === 'gm-pret').length);
  ck('sans « integre », GéoMaster ne parle pas au cadre', muet === 0, String(muet));
  const f3 = cadre();
  await f3.evaluate(() => { window.app.executerConsigneAvec('Trace un carré ABCD de 3 cm de côté', false); window.app.saveState(); });
  const ecrite = await page.evaluate(() => localStorage.getItem('geoMaster_backup'));
  ck('et sa sauvegarde automatique marche comme avant', ecrite && ecrite !== SIENNE && /"data"/.test(ecrite));

  ck('aucune erreur JavaScript', errs.length === 0, errs.slice(0, 2).join(' | '));
  await b.close();
  try { fs.rmSync(path.dirname(HOTE), { recursive: true, force: true }); } catch (e) { void e; }
  console.log(fail ? `\n${fail} ÉCHEC(S)` : '\nTOUT PASSE');
  process.exit(fail ? 1 : 0);
})();
