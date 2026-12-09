/* CE QU'ON TAPE EST CE QU'ON OBTIENT.
 *
 * « Bug entre la saisie et la validation, et quand on tape avec le mode
 *   vidéoprojecteur ça ne donne pas la même chose ; je pense qu'en mode
 *   vidéoprojection il ne faut rien changer pour l'écriture du texte. »
 *
 * Deux écarts entre le champ de saisie et la feuille, et la sonde les mesure
 * tous les deux sur la FEUILLE, jamais sur le modèle :
 *
 * 1. LE RETOUR À LA LIGNE PERDU. Le champ a `white-space: pre` : un « \n » y
 *    coupe la ligne sous l'œil. Mais `fillText` ne coupe rien — il dessine le
 *    saut comme un blanc — et une ligne venait se recoller à la précédente
 *    avec un trou au milieu. Selon le navigateur et le geste (frappe,
 *    collage, dictée), un retour arrive tantôt en balise, tantôt en
 *    caractère : on mesure donc le cas du caractère, celui qui se perdait.
 *
 * 2. LA LOUPE DE PROJECTION. Elle grossit ce que le logiciel dimensionne tout
 *    seul — traits, noms de points, longueurs — pour qu'on lise du fond de la
 *    classe. Elle grossissait aussi le texte, dont la taille est pourtant
 *    choisie à la main dans la barre de saisie. Les deux moitiés comptent :
 *    le texte ne doit plus bouger, le reste doit grossir encore.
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
    const page = await nav.newPage({ viewport: { width: 1400, height: 900 } });
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && window.app.entities);
    await page.waitForTimeout(600);

    /* L'ENCRE DU TEXTE, ET RIEN D'AUTRE : on lit une bande du canevas et l'on
       ne compte que le noir. C'est ce que la classe voit, et non ce que le
       modèle croit avoir écrit — c'est justement là que les deux divergeaient. */
    const encre = (x0, y0, w, h) => page.evaluate(([x0, y0, w, h]) => {
        const d = window.app.canvas.getContext('2d').getImageData(x0, y0, w, h).data;
        let n = 0, gmin = 1e9, gmax = -1, hmin = 1e9, hmax = -1;
        for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] > 0 && d[i] < 120 && d[i + 1] < 120 && d[i + 2] < 120) {
                const px = (i / 4) % w, py = Math.floor((i / 4) / w);
                n += 1;
                if (px < gmin) gmin = px;
                if (px > gmax) gmax = px;
                if (py < hmin) hmin = py;
                if (py > hmax) hmax = py;
            }
        }
        return n ? { pixels: n, largeur: Math.round(gmax - gmin), hauteur: Math.round(hmax - hmin) }
            : { pixels: 0, largeur: 0, hauteur: 0 };
    }, [x0, y0, w, h]);

    const ouvrirSaisie = async () => {
        await page.evaluate(() => { window.app.entities = []; window.app.setTool('text'); });
        await page.mouse.click(400, 300);
        await page.waitForTimeout(300);
        return page.evaluate(() =>
            document.getElementById('ghostTextInput').style.display === 'block');
    };

    // ==================================================================
    console.log('\n=== 1. un retour à la ligne venu en caractère ===');
    const ouverte = await ouvrirSaisie();
    ck('la saisie s\'ouvre sur un appui', ouverte === true, ouverte ? 'ouverte' : 'rien');
    /* On pose le champ dans l'état où un collage le laisse : un nœud texte qui
       porte ses sauts de ligne, et un passage souligné devant — c'est
       l'enrichissement qui faisait garder les passages tels quels. */
    const vu1 = await page.evaluate(() => {
        const g = document.getElementById('ghostTextInput');
        if (!g) return null;
        g.innerHTML = '<u>Je sais que :</u>';
        g.appendChild(document.createTextNode(' (AB)//(DC)\n   (AB) perp (BE)\nDonc : fin'));
        const cs = getComputedStyle(g);
        const r = g.getBoundingClientRect();
        return {
            blanc: cs.whiteSpace,
            lignesVues: Math.round(r.height / parseFloat(cs.lineHeight || cs.fontSize)),
            taille: parseFloat(cs.fontSize),
        };
    });
    ck('le champ montre les trois lignes pendant la frappe',
       !!vu1 && vu1.blanc === 'pre' && vu1.lignesVues === 3,
       vu1 ? `${vu1.lignesVues} ligne(s) vue(s), white-space ${vu1.blanc}` : 'pas de champ');
    await page.evaluate(() => window.app.validerTexteFantome());
    await page.waitForTimeout(300);
    const pose1 = await page.evaluate(() => {
        const t = window.app.entities.filter((e) => e.constructor.name === 'TextLabel')[0];
        if (!t) return null;
        return {
            lignes: t.lignesRiches().map((l) => l.map((m) => m.t).join('')),
            reste: t.lignesRiches().some((l) => l.some((m) => String(m.t).indexOf('\n') >= 0)),
            haut: Math.round(t.emprise(window.app.ctx).hauteur),
            taille: t.fontSize,
        };
    });
    ck('le texte validé garde ses trois lignes',
       !!pose1 && pose1.lignes.length === 3 && pose1.reste === false,
       pose1 ? JSON.stringify(pose1.lignes) : 'aucun texte posé');
    /* LA MESURE QUI COMPTE : la feuille. Un modèle à trois lignes qui s'écrirait
       sur une seule n'aurait rien réglé — c'était exactement le défaut. */
    const e1 = await encre(250, 180, 900, 260);
    const attendu1 = pose1 ? pose1.taille * 1.2 * 2 : 0;
    ck('et la feuille porte vraiment trois lignes d\'encre',
       e1.pixels > 0 && attendu1 > 0 && e1.hauteur > attendu1,
       `${e1.hauteur} px d'encre de haut, il en faut plus de ${Math.round(attendu1)}`);

    // ==================================================================
    console.log('\n=== 2. la projection ne touche plus au texte écrit ===');
    await ouvrirSaisie();
    await page.evaluate(() => {
        const g = document.getElementById('ghostTextInput');
        g.innerHTML = '';
        g.appendChild(document.createTextNode('Je sais que : (AB)//(DC) donc (BE) perp (DC)'));
    });
    await page.evaluate(() => window.app.validerTexteFantome());
    await page.waitForTimeout(300);
    const sans = await encre(250, 180, 1100, 220);
    const modeleSans = await page.evaluate(() => {
        const t = window.app.entities.filter((e) => e.constructor.name === 'TextLabel')[0];
        return t ? Math.round(t.emprise(window.app.ctx).largeur) : 0;
    });
    const facteur = await page.evaluate(() => {
        window.app.basculerProjection();
        window.app.render();
        return window.app.facteurProjection || 1;
    });
    await page.waitForTimeout(300);
    const avec = await encre(250, 180, 1100, 220);
    const modeleAvec = await page.evaluate(() => {
        const t = window.app.entities.filter((e) => e.constructor.name === 'TextLabel')[0];
        return t ? Math.round(t.emprise(window.app.ctx).largeur) : 0;
    });
    ck('la loupe est bien allumée, et elle grossit pour de bon',
       facteur > 1.5, `facteur ${facteur}`);
    ck('le texte écrit garde sa taille sous le projecteur',
       sans.pixels > 0 && avec.pixels > 0
       && Math.abs(avec.largeur - sans.largeur) <= 2 && Math.abs(avec.hauteur - sans.hauteur) <= 2,
       `${sans.largeur}×${sans.hauteur} px sans, ${avec.largeur}×${avec.hauteur} px avec`);
    /* Le modèle et la feuille doivent dire la même chose : c'est sur l'emprise
       que s'appuient l'encadré, la zone qu'on attrape et le déplacement. */
    ck('et le modèle mesure ce que la feuille porte',
       modeleSans > 0 && modeleAvec > 0
       && Math.abs(modeleAvec - avec.largeur) <= 8 && Math.abs(modeleSans - sans.largeur) <= 8,
       `modèle ${modeleSans} / ${modeleAvec} px, encre ${sans.largeur} / ${avec.largeur} px`);

    // ==================================================================
    console.log('\n=== 3. mais le reste grossit encore ===');
    await page.evaluate(() => {
        const a = window.app;
        if ((a.facteurProjection || 1) > 1) a.basculerProjection();
        a.entities = [];
        a.setTool('segment');
        a.render();
    });
    await page.waitForTimeout(200);
    await page.mouse.move(400, 300);
    await page.mouse.down();
    await page.mouse.move(900, 450, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    const traitSans = await encre(300, 200, 900, 400);
    await page.evaluate(() => { window.app.basculerProjection(); window.app.render(); });
    await page.waitForTimeout(300);
    const traitAvec = await encre(300, 200, 900, 400);
    ck('le trait, lui, est toujours plus épais au projecteur',
       traitSans.pixels > 0 && traitAvec.pixels > traitSans.pixels * 1.5,
       `${traitSans.pixels} → ${traitAvec.pixels} pixels d'encre`);
    await page.evaluate(() => {
        if ((window.app.facteurProjection || 1) > 1) window.app.basculerProjection();
    });

    // ==================================================================
    // 3. LE NOM D'UN POINT SE TAPE A LA TAILLE QU'IL AURA.
    //
    // « Quand on met un point avec le mode videoprojecteur allume, le label
    //   du point est beaucoup plus gros. »
    //
    // Sur la feuille, mesure, il n'y a rien a reprocher : un point pose
    // pendant la projection est stocke en police 14 comme les autres, et son
    // nom rend exactement la meme encre (51 px mesures pour l'un comme pour
    // l'autre). Mais le champ ou l'on TAPE ce nom, lui, restait a 14 px dans
    // une boite de 41 x 28 pendant que la feuille ecrivait a 31 px : on
    // tapait une lettre deux fois plus petite que celle qui apparaissait.
    // Sa PLACE suivait deja le projecteur, pas sa TAILLE.
    //
    // Les deux moities comptent : sans projecteur rien ne doit bouger, avec
    // projecteur le champ doit suivre le meme facteur que la feuille.
    console.log('\n  Le nom d\'un point se tape a la taille qu\'il aura');
    const champRenommage = async (projection) => {
        await page.evaluate(() => { const a = window.app; a.entities = []; a.setTool('point'); });
        await page.evaluate((v) => window.app.basculerProjection(v), projection);
        await page.waitForTimeout(320);
        await page.mouse.click(400, 300);
        await page.waitForTimeout(380);
        // On ne devine pas ou le nom est a l'ecran : on demande a
        // l'application un point qu'elle reconnait comme etant SUR le nom.
        const vise = await page.evaluate(() => {
            const a = window.app;
            const pt = a.entities.find((e) => e.label && e.isLabelHit);
            if (!pt) return null;
            const r = a.canvas.getBoundingClientRect();
            for (let dy = -60; dy <= 20; dy += 2) {
                for (let dx = -30; dx <= 30; dx += 2) {
                    if (!pt.isLabelHit(a.ctx, pt.x + dx, pt.y + dy)) continue;
                    return {
                        x: r.left + (pt.x + dx) * a.view.zoom + a.view.x,
                        y: r.top + (pt.y + dy) * a.view.zoom + a.view.y,
                        px: pt.x, py: pt.y,
                    };
                }
            }
            return null;
        });
        if (!vise) return null;
        // L'encre du nom sur la feuille, avant d'ouvrir le champ : c'est la
        // taille de reference, celle que la classe voit.
        const sur = await encre(Math.round(vise.px) - 70, Math.round(vise.py) - 90, 160, 110);
        await page.evaluate(() => window.app.setTool('move'));
        await page.mouse.dblclick(vise.x, vise.y);
        await page.waitForTimeout(380);
        const champ = await page.evaluate(() => {
            const i = window.app.activeRenameInput;
            if (!i) return null;
            return {
                police: parseFloat(getComputedStyle(i).fontSize),
                largeur: parseFloat(i.style.width),
                hauteur: parseFloat(i.style.height),
            };
        });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(220);
        return champ ? { champ, feuille: sur, facteur: await page.evaluate(() => window.app.facteurProjection) } : null;
    };
    const sansProj = await champRenommage(false);
    const avecProj = await champRenommage(true);
    await page.evaluate(() => {
        if ((window.app.facteurProjection || 1) > 1) window.app.basculerProjection();
    });
    ck('le champ de renommage s\'ouvre dans les deux modes',
       !!sansProj && !!avecProj,
       `sans: ${sansProj ? 'oui' : 'non'}, avec: ${avecProj ? 'oui' : 'non'}`);
    if (sansProj && avecProj) {
        console.log('    sans projecteur : champ ' + JSON.stringify(sansProj.champ)
            + ' — feuille ' + JSON.stringify(sansProj.feuille));
        console.log('    avec projecteur x' + avecProj.facteur + ' : champ '
            + JSON.stringify(avecProj.champ) + ' — feuille ' + JSON.stringify(avecProj.feuille));
        ck('le nom grossit bien sur la feuille au projecteur',
           sansProj.feuille.hauteur > 0
           && avecProj.feuille.hauteur > sansProj.feuille.hauteur * 1.5,
           `${sansProj.feuille.hauteur} → ${avecProj.feuille.hauteur} px d'encre`);
        ck('sans projecteur, le champ ne change pas',
           Math.abs(sansProj.champ.police - 14) < 0.6 && Math.abs(sansProj.champ.largeur - 41) < 1.5,
           `${sansProj.champ.police} px sur ${sansProj.champ.largeur} px`);
        ck('au projecteur, la lettre tapee a la taille de celle qui apparait',
           Math.abs(avecProj.champ.police - sansProj.champ.police * avecProj.facteur) < 1.2,
           `${avecProj.champ.police} px attendu ${(sansProj.champ.police * avecProj.facteur).toFixed(1)} px`);
        ck('et la boite grandit avec elle',
           avecProj.champ.largeur > sansProj.champ.largeur * 1.3
           && avecProj.champ.hauteur > sansProj.champ.hauteur * 1.3,
           `${sansProj.champ.largeur}x${sansProj.champ.hauteur} → `
           + `${avecProj.champ.largeur}x${avecProj.champ.hauteur}`);
    }

    ck('aucune erreur de page', erreurs.length === 0, erreurs.slice(0, 3).join(' | ') || 'rien');
    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
