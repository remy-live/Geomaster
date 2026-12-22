/* « C'EST PLUS JOLI MAIS ÇA FAIT VIEILLOT. »
 *
 * La remarque portait sur une maquette à touches en relief, liseré, biseau, et
 * seconde fonction imprimée en ambre au-dessus de chaque touche. C'est exact :
 * c'est le dessin d'une machine de 1995. Ce qui le fait n'est pas la couleur,
 * c'est la SÉRIGRAPHIE — quarante petits libellés qu'on ne lit jamais.
 *
 * Le panneau mesuré ici n'imprime rien au-dessus des touches : la seconde
 * fonction remplace la première SUR la touche quand on appuie sur 2nde, et le
 * reste vit dans le tiroir « fx », cherchable. Trois onglets : Calcul, Figure,
 * Outils.
 *
 * ET LES COULEURS NE SONT PAS LES SIENNES : ce sont celles du thème de fenêtre
 * choisi dans GéoMaster, par les jetons --f-*. Le panneau n'a donc pas de mode
 * clair ni de mode sombre à lui. La sonde le vérifie sur trois habillages —
 * papier, nuit, craie — en comparant les couleurs POSÉES par le navigateur,
 * pas les règles écrites.
 *
 * DEUX DÉFAUTS MESURÉS PENDANT LA CONSTRUCTION, et gardés ici :
 *   — la vue « Calcul » était bornée à 300 px comme les listes : le clavier en
 *     fait 312 à lui seul, et la rangée des pastilles de la figure tombait HORS
 *     du panneau, invisible et incliquable ;
 *   — la barre de titre restait bleu nuit sur les neuf habillages, parce que
 *     « .panel-header » ne sert qu'à la calculatrice et avait sa couleur en
 *     dur : une barre bleu marine coiffait le panneau vert de « craie ».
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
    page.on('pageerror', e => erreurs.push(e.message));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && Array.isArray(window.app.entities), null, { timeout: 25000 });
    await page.waitForTimeout(800);

    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        const a = window.app;
        a.checkAutoSave = () => {};
        a.entities = []; a.historyPast = [];
        const A = new Point(400, 400, 'A'), B = new Point(600, 400, 'B'), C = new Point(600, 600, 'C');
        a.addEntity(A); a.addEntity(B); a.addEntity(C);
        [[A, B], [B, C], [A, C]].forEach(([x, y]) => a.addEntity(new Segment(x, y, { color: '#000000', width: 2 })));
        if (!a.isCalculatorOpen) a.toggleCalculator();
        a.render();
    });
    await page.waitForTimeout(500);

    const lis = (sel, prop) => page.evaluate(([s, p]) => {
        const e = document.querySelector(s);
        return e ? (p ? getComputedStyle(e)[p] : e.textContent.trim()) : null;
    }, [sel, prop]);
    const ecran = () => page.evaluate(() => ({
        rendu: document.getElementById('calcRendu').innerHTML,
        res: document.getElementById('calcResult').textContent.trim(),
        sous: document.getElementById('calcApprox').textContent.trim(),
        saisie: document.getElementById('calcInput').value
    }));

    /* ==============================================================
       1. LES TROIS ONGLETS
       ============================================================== */
    console.log('\n1. les trois onglets');
    const vues = () => page.evaluate(() => {
        const o = {};
        document.querySelectorAll('#calcPanel .gmc-vue').forEach(v => {
            o[v.dataset.vue] = getComputedStyle(v).display !== 'none';
        });
        return o;
    });
    const v0 = await vues();
    ck('les trois vues existent', !!v0 && Object.keys(v0).length === 3, JSON.stringify(v0));
    ck('« Calcul » est celle qu'+"'"+'on voit à l\'ouverture', v0.calcul === true && v0.figure === false);
    await page.click('#calcPanel .gmc-onglet[data-vue="figure"]');
    await page.waitForTimeout(200);
    const v1 = await vues();
    ck('cliquer « Figure » montre la figure et cache le clavier', v1.figure === true && v1.calcul === false, JSON.stringify(v1));
    const fig = await page.evaluate(() => document.getElementById('calcFigure').textContent.replace(/\s+/g, ' ').trim());
    for (const attendu of ['[AB]', '[BC]', '[AC]', '∠', 'périmètre', 'aire']) {
        ck(`la figure annonce « ${attendu} »`, fig.indexOf(attendu) >= 0, fig.slice(0, 90));
    }
    ck('et les longueurs mesurées y sont justes (4,00 cm)', /\[AB\]4,00 cm/.test(fig), fig.slice(0, 90));
    await page.click('#calcPanel .gmc-onglet[data-vue="outils"]');
    await page.waitForTimeout(200);
    ck('« Outils » porte le ruban et les réglages',
       (await vues()).outils === true && !!(await page.$('#calcPrecision')) && !!(await page.$('#btnDegRad')));
    await page.click('#calcPanel .gmc-onglet[data-vue="calcul"]');
    await page.waitForTimeout(200);

    /* ==============================================================
       2. LE CLAVIER
       ============================================================== */
    console.log('\n2. le clavier');
    const touches = await page.$$('#calcClavier .gmc-t');
    /* trente-neuf touches pour quarante cases : « = » en occupe deux */
    ck('le clavier a ses trente-neuf touches', touches.length === 39, touches.length + ' touches');
    const clic = async (lib) => {
        const ok = await page.evaluate((l) => {
            const b = [...document.querySelectorAll('#calcClavier .gmc-t')]
                .find(x => x.textContent.trim() === l);
            if (!b) return false;
            b.click(); return true;
        }, lib);
        await page.waitForTimeout(90);
        return ok;
    };
    await clic('AC');
    for (const t of ['7', '+', '3']) await clic(t);
    await clic('=');
    let e2 = await ecran();
    ck('7 + 3 = 10', e2.res === '10,00' || e2.res === '10', JSON.stringify(e2.res));
    /* l'ancien clavier insérait « Math.PI », que le moteur ne sait pas lire */
    await clic('AC'); await clic('π'); await clic('=');
    e2 = await ecran();
    /* l'écran répond « π » — c'est la forme exacte — et « ≈ 3,14 » dessous.
       L'ancienne touche insérait « Math.PI », que le moteur ne sait pas lire. */
    ck('la touche π insère quelque chose de calculable',
       e2.res === 'π' && /≈ 3,14/.test(e2.sous), e2.saisie + ' → ' + e2.res + ' ' + e2.sous);
    await clic('AC'); await clic('√'); await clic('9'); await clic(')'); await clic('=');
    e2 = await ecran();
    ck('la touche √ aussi', e2.res === '3,00' || e2.res === '3', e2.saisie + ' → ' + e2.res);
    await clic('AC');

    /* ==============================================================
       3. LA SECONDE FONCTION N'EST IMPRIMÉE NULLE PART
       ============================================================== */
    console.log('\n3. la seconde fonction');
    const libelles = () => page.evaluate(() =>
        [...document.querySelectorAll('#calcClavier .gmc-t')].map(b => b.textContent.trim()));
    const base = await libelles();
    const sous = await page.evaluate(() =>
        [...document.querySelectorAll('#calcClavier .gmc-t')].filter(b => b.querySelector('.gmc-sec, sup, small')).length);
    ck('aucune touche ne porte de seconde fonction imprimée', sous === 0, sous + ' touches sérigraphiées');
    await clic('2nde');
    const seconde = await libelles();
    const changees = base.filter((l, k) => l !== seconde[k]).length;
    ck('2nde change le visage d\'au moins vingt touches', changees >= 20, changees + ' touches changées');
    ck('et sin devient sin⁻¹', seconde.indexOf('sin⁻¹') >= 0, seconde.slice(10, 15).join(' '));
    await clic('sin⁻¹');
    const apres = await libelles();
    ck('la seconde fonction ne vaut que pour une frappe',
       apres.join('|') === base.join('|'), apres.slice(10, 13).join(' '));
    const saisie = (await ecran()).saisie;
    ck('et elle a bien inséré arcsin(', /arcsin\(/.test(saisie), saisie);
    await clic('AC');

    /* ==============================================================
       4. LE TIROIR « fx »
       ============================================================== */
    console.log('\n4. le tiroir fx');
    await clic('fx');
    ck('le tiroir s\'ouvre et le clavier s\'efface',
       (await lis('#calcFx', 'display')) !== 'none' && (await lis('#calcClavier', 'display')) === 'none');
    const pastilles = () => page.evaluate(() =>
        [...document.querySelectorAll('#calcFxListe .gmc-past')].map(b => b.textContent.trim()));
    const toutes = await pastilles();
    ck('il porte au moins trente fonctions', toutes.length >= 30, toutes.length + ' fonctions');
    await page.fill('#calcChercher', 'pgcd');
    await page.waitForTimeout(150);
    const filtrees = await pastilles();
    ck('la recherche « pgcd » n\'en laisse qu\'une', filtrees.length === 1 && /PGCD/i.test(filtrees[0]),
       filtrees.join(' · '));
    await page.fill('#calcChercher', 'racine');
    await page.waitForTimeout(150);
    const rac = await pastilles();
    ck('« racine » en laisse trois', rac.length === 3, rac.join(' · '));
    await page.fill('#calcChercher', 'zzz');
    await page.waitForTimeout(150);
    ck('un mot inconnu le dit', /aucune fonction/.test(await lis('#calcFxListe')), await lis('#calcFxListe'));
    await page.fill('#calcChercher', 'pgcd');
    await page.waitForTimeout(150);
    await page.click('#calcFxListe .gmc-past');
    await page.waitForTimeout(150);
    ck('cliquer une fonction l\'insère', /pgcd\(/.test((await ecran()).saisie), (await ecran()).saisie);
    await clic('fx');
    ck('et le tiroir se referme sur le clavier',
       (await lis('#calcClavier', 'display')) !== 'none' && (await lis('#calcFx', 'display')) === 'none');
    await clic('AC');

    /* ==============================================================
       5. L'ÉCRITURE NATURELLE
       ============================================================== */
    console.log('\n5. l\'écriture naturelle');
    const tape = async (t) => {
        await page.evaluate((txt) => {
            const i = document.getElementById('calcInput');
            i.value = txt; i.focus(); i.setSelectionRange(txt.length, txt.length);
            window.app.calculate();
        }, t);
        await page.waitForTimeout(120);
        return ecran();
    };
    let r = await tape('3/4+1/6');
    ck('une fraction s\'empile', (r.rendu.match(/gmc-fr/g) || []).length === 2, r.rendu.slice(0, 80));
    ck('et le résultat exact aussi', /gmc-fr/.test(await page.evaluate(() => document.getElementById('calcResult').innerHTML)));
    r = await tape('√(AB²+BC²)');
    ck('une racine porte sa barre', /gmc-rc/.test(r.rendu) && /<svg/.test(r.rendu), r.rendu.slice(0, 60));
    ck('et son exposant monte', /gmc-pw/.test(r.rendu));
    ck('le résultat exact est 4√2 cm', /gmc-rc/.test(await page.evaluate(() => document.getElementById('calcResult').innerHTML))
       && /≈ 5,66 cm/.test(r.sous), r.sous);
    r = await tape('2^10');
    ck('la puissance monte', /gmc-pw/.test(r.rendu) && r.res === '1024,00', r.res);
    r = await tape('(2+3');
    ck('une parenthèse qu\'on n\'a pas tapée ne s\'affiche pas',
       (r.rendu.match(/gmc-par/g) || []).length === 1, r.rendu.slice(0, 80));
    ck('et la ligne du dessous dit ce qui manque', /parenthèse fermante/.test(r.sous), r.sous);
    r = await tape('AB+BC');
    ck('le curseur est posé dans l\'image', /gmc-cur/.test(r.rendu), r.rendu.slice(0, 60));
    const place = await page.evaluate(() => {
        const i = document.getElementById('calcInput');
        i.focus(); i.setSelectionRange(2, 2); window.app.calcRendre();
        const h = document.getElementById('calcRendu').innerHTML;
        return h.indexOf('gmc-cur') / h.length;
    });
    ck('et il suit la position dans le texte', place > 0.05 && place < 0.75, 'à ' + Math.round(place * 100) + ' % du rendu');
    await tape('');

    /* ==============================================================
       6. LES COULEURS SONT CELLES DU THÈME
       ============================================================== */
    console.log('\n6. les couleurs sont celles du thème de GéoMaster');
    const lum = (c) => {
        const m = String(c).match(/\d+(\.\d+)?/g);
        if (!m) return null;
        const v = m.slice(0, 3).map(x => {
            const n = +x / 255;
            return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    const contraste = (a, b) => {
        const x = lum(a), y = lum(b);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };
    for (const theme of ['papier', 'nuit', 'craie']) {
        const m = await page.evaluate((t) => {
            document.body.setAttribute('data-theme-fenetre', t);
            const s = getComputedStyle(document.body);
            const jeton = (n) => s.getPropertyValue(n).trim();
            const el = (q) => getComputedStyle(document.querySelector(q));
            const rgb = (c) => { const d = document.createElement('div'); d.style.color = c;
                document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; };
            return {
                fond: el('#calcPanel').backgroundColor, fondAttendu: rgb(jeton('--f-fond')),
                tete: el('#calcHeader').backgroundColor, teteAttendue: rgb(jeton('--f-tete')),
                toucheFond: el('#calcClavier .gmc-t').backgroundColor,
                toucheEncre: el('#calcClavier .gmc-t').color,
                egalFond: el('#calcClavier .gmc-t.eq').backgroundColor,
                egalEncre: el('#calcClavier .gmc-t.eq').color
            };
        }, theme);
        await page.waitForTimeout(120);
        ck(`« ${theme} » : le panneau prend le fond du thème`, m.fond === m.fondAttendu, m.fond + ' vs ' + m.fondAttendu);
        ck(`« ${theme} » : la barre de titre aussi`, m.tete === m.teteAttendue, m.tete + ' vs ' + m.teteAttendue);
        const c1 = contraste(m.toucheEncre, m.toucheFond);
        ck(`« ${theme} » : une touche se lit (≥ 4,5:1)`, c1 >= 4.5, c1.toFixed(2) + ':1');
        const c2 = contraste(m.egalEncre, m.egalFond);
        ck(`« ${theme} » : la touche « = » se lit (≥ 4,5:1)`, c2 >= 4.5, c2.toFixed(2) + ':1');
    }
    await page.evaluate(() => document.body.removeAttribute('data-theme-fenetre'));
    await page.waitForTimeout(150);

    /* ==============================================================
       7. RIEN NE DÉPASSE DU PANNEAU
       ============================================================== */
    console.log('\n7. rien ne dépasse du panneau');
    const debord = await page.evaluate(() => {
        const p = document.getElementById('calcPanel');
        const r = p.getBoundingClientRect();
        const dehors = [];
        p.querySelectorAll('button, select, input').forEach(b => {
            const s = getComputedStyle(b);
            if (s.display === 'none' || s.visibility === 'hidden') return;
            const q = b.getBoundingClientRect();
            if (!q.width || !q.height) return;
            if (q.bottom > r.bottom + 1 || q.top < r.top - 1 || q.right > r.right + 1 || q.left < r.left - 1) {
                dehors.push((b.textContent || b.id || b.tagName).trim().slice(0, 12));
            }
        });
        return { dehors, h: Math.round(r.height) };
    });
    ck('aucune commande ne tombe hors du panneau', debord.dehors.length === 0,
       debord.dehors.join(' · ') || ('hauteur ' + debord.h + ' px'));
    const pastillesVues = await page.evaluate(() => {
        const z = document.getElementById('calcFigurines');
        const p = document.getElementById('calcPanel').getBoundingClientRect();
        return [...z.querySelectorAll('.gmc-past')].map(b => {
            const r = b.getBoundingClientRect();
            return { t: b.textContent.trim(), dedans: r.bottom <= p.bottom + 1 && r.width > 0 };
        });
    });
    ck('les pastilles de la figure existent', pastillesVues.length >= 4, pastillesVues.length + ' pastilles');
    ck('et elles sont toutes dans le panneau', pastillesVues.every(p => p.dedans),
       pastillesVues.filter(p => !p.dedans).map(p => p.t).join(' · '));
    ck('elles nomment les côtés de la figure',
       pastillesVues.some(p => p.t === 'AB') && pastillesVues.some(p => /∠/.test(p.t)),
       pastillesVues.map(p => p.t).join(' · '));

    /* ==============================================================
       8. LE PANNEAU SUIT LA FIGURE
       ============================================================== */
    console.log('\n8. le panneau suit la figure');
    await page.click('#calcPanel .gmc-onglet[data-vue="figure"]');
    await page.waitForTimeout(200);
    const avant = await page.evaluate(() => document.getElementById('calcFigure').textContent.replace(/\s+/g, ' '));
    await page.evaluate(() => {
        const B = window.app.entities.find(e => e instanceof Point && e.label === 'B');
        B.x = 700; window.app.render();
    });
    await page.waitForTimeout(250);
    const apresB = await page.evaluate(() => document.getElementById('calcFigure').textContent.replace(/\s+/g, ' '));
    ck('déplacer B change les longueurs annoncées', avant !== apresB && /6 cm/.test(apresB), apresB.slice(0, 70));
    await page.evaluate(() => {
        const a = window.app;
        a.entities = a.entities.filter(e => !(e instanceof Segment));
        a.render();
    });
    await page.waitForTimeout(250);
    const sansSegments = await page.evaluate(() => document.getElementById('calcFigure').textContent.replace(/\s+/g, ' '));
    ck('retirer les segments vide la liste et le dit',
       /aucun segment/i.test(sansSegments), sansSegments.slice(0, 70));

    /* ==============================================================
       9. LE RELIEF DES TOUCHES SE CHOISIT, ET SE RETIENT
       ============================================================== */
    console.log('\n9. le relief des touches');
    await page.click('#calcPanel .gmc-onglet[data-vue="outils"]');
    await page.waitForTimeout(200);
    const choix = await page.evaluate(() => {
        const s = document.getElementById('calcToucheStyle');
        return s ? [...s.options].map(o => o.value) : null;
    });
    ck('le réglage existe dans Outils', !!choix && choix.length === 5, (choix || []).join(' · '));
    ck('et propose les quatre reliefs plus la plate',
       !!choix && ['socle', 'elevee', 'douce', 'bombee', 'plate'].every(x => choix.indexOf(x) >= 0),
       (choix || []).join(' · '));

    /* le dessin POSÉ par le navigateur, relief par relief */
    const dessin = {};
    for (const style of ['socle', 'elevee', 'douce', 'bombee', 'plate']) {
        dessin[style] = await page.evaluate((st) => {
            window.choisirLeReliefDesTouches(st);
            const k = [...document.querySelectorAll('#calcClavier .gmc-t')].find(b => b.textContent.trim() === '7');
            const eq = document.querySelector('#calcClavier .gmc-t.eq');
            /* ce que le navigateur peint EN HAUT d'une touche pleine : le
               premier arrêt du dégradé, composé sur sa couleur de fond. */
            const hautDe = (el) => {
                const s = getComputedStyle(el);
                const fond = (s.backgroundColor.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
                const img = s.backgroundImage;
                const m = img && img !== 'none' ? img.match(/rgba?\(([^)]+)\)/) : null;
                if (!m) return fond.slice(0, 3);
                const v = m[1].split(',').map(x => parseFloat(x));
                const a = v.length > 3 ? v[3] : 1;
                return [0, 1, 2].map(i => Math.round(v[i] * a + fond[i] * (1 - a)));
            };
            return {
                ombre: getComputedStyle(k).boxShadow,
                fondu: getComputedStyle(k).backgroundImage !== 'none',
                hautEgal: hautDe(eq),
                encreEgal: (getComputedStyle(eq).color.match(/[\d.]+/g) || []).slice(0, 3).map(Number),
                pose: document.querySelector('#calcPanel .calc-body').dataset.touches
            };
        }, style);
        await page.waitForTimeout(120);
        ck(`« ${style} » est posé sur le panneau`, dessin[style].pose === style, dessin[style].pose);
    }
    ck('« plate » ne porte aucune ombre', dessin.plate.ombre === 'none', dessin.plate.ombre);
    for (const style of ['socle', 'elevee', 'douce', 'bombee']) {
        ck(`« ${style} » dessine une ombre`, dessin[style].ombre !== 'none', dessin[style].ombre.slice(0, 54));
    }
    const ombres = new Set(['socle', 'elevee', 'douce', 'bombee'].map(x => dessin[x].ombre));
    ck('et les quatre ne se ressemblent pas', ombres.size === 4, ombres.size + ' dessins distincts');
    ck('« élevée » et « bombée » ajoutent un lustre', dessin.elevee.fondu && dessin.bombee.fondu);
    /* LE LUSTRE DÉLAVAIT LE « = » : blanc sur blanc, 1,4:1 */
    const lum2 = (c) => {
        const v = c.map(x => {
            const n = x / 255;
            return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    for (const habit of ['', 'nuit', 'papier', 'craie', 'contraste']) {
        await page.evaluate((h) => {
            if (h) document.body.setAttribute('data-theme-fenetre', h);
            else document.body.removeAttribute('data-theme-fenetre');
        }, habit);
        let pire = 99, oux = '';
        for (const style of ['socle', 'elevee', 'douce', 'bombee', 'plate']) {
            const d = await page.evaluate((st) => {
                window.choisirLeReliefDesTouches(st);
                /* les deux touches pleines : « = » et « 2nde » */
                return ['.eq', '.sh'].map((q) => {
                    const t = document.querySelector('#calcClavier .gmc-t' + q);
                    const s = getComputedStyle(t);
                    const fond = (s.backgroundColor.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
                    const m = s.backgroundImage !== 'none' ? s.backgroundImage.match(/rgba?\(([^)]+)\)/) : null;
                    let haut = fond.slice(0, 3);
                    if (m) {
                        const v = m[1].split(',').map(x => parseFloat(x));
                        const a = v.length > 3 ? v[3] : 1;
                        haut = [0, 1, 2].map(i => Math.round(v[i] * a + fond[i] * (1 - a)));
                    }
                    return { q, haut, encre: (s.color.match(/[\d.]+/g) || []).slice(0, 3).map(Number) };
                });
            }, style);
            for (const t of d) {
                const a = lum2(t.haut), b = lum2(t.encre);
                const c = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
                if (c < pire) { pire = c; oux = style + ' ' + t.q + ' sur rgb(' + t.haut.join(',') + ')'; }
            }
        }
        ck(`touches pleines lisibles jusqu'en haut · habillage ${habit || 'par défaut'} (≥ 4,5:1)`,
           pire >= 4.5, 'le pire des cinq reliefs : ' + pire.toFixed(2) + ':1 — ' + oux);
    }
    await page.evaluate(() => document.body.removeAttribute('data-theme-fenetre'));

    /* UNE TOUCHE QUI NE BOUGE PAS SOUS LE DOIGT EST UN DESSIN, PAS UNE TOUCHE.
       On tient vraiment la souris enfoncée dessus. */
    await page.click('#calcPanel .gmc-onglet[data-vue="calcul"]');
    await page.waitForTimeout(200);
    for (const style of ['socle', 'elevee', 'douce', 'bombee']) {
        await page.evaluate((st) => window.choisirLeReliefDesTouches(st), style);
        await page.waitForTimeout(110);
        const cible = await page.evaluateHandle(() =>
            [...document.querySelectorAll('#calcClavier .gmc-t')].find(b => b.textContent.trim() === '8'));
        const el = cible.asElement();
        const boite = el ? await el.boundingBox() : null;
        if (!boite) { ck(`« ${style} » : la touche change d'aspect sous le doigt`, false, 'touche 8 introuvable ou masquée'); continue; }
        const etat = () => page.evaluate(() => {
            const b = [...document.querySelectorAll('#calcClavier .gmc-t')].find(x => x.textContent.trim() === '8');
            const s = getComputedStyle(b);
            return s.boxShadow + ' | ' + s.transform;
        });
        const repos = await etat();
        await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
        await page.mouse.down();
        await page.waitForTimeout(110);
        const appuye = await etat();
        await page.mouse.up();
        await page.waitForTimeout(80);
        ck(`« ${style} » : la touche change d'aspect sous le doigt`, repos !== appuye,
           repos === appuye ? 'identique : ' + repos.slice(0, 40) : 'repos ≠ appui');
    }

    /* ET LE CHOIX SE RETIENT D'UNE SÉANCE À L'AUTRE */
    await page.evaluate(() => window.choisirLeReliefDesTouches('bombee'));
    await page.waitForTimeout(120);
    await page.reload();
    await page.waitForFunction(() => window.app && Array.isArray(window.app.entities), null, { timeout: 25000 });
    await page.waitForTimeout(700);
    const retenu = await page.evaluate(() => {
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
        if (!window.app.isCalculatorOpen) window.app.toggleCalculator();
        return {
            pose: document.querySelector('#calcPanel .calc-body').dataset.touches,
            choisi: (document.getElementById('calcToucheStyle') || {}).value
        };
    });
    ck('le relief choisi survit au rechargement', retenu.pose === 'bombee', JSON.stringify(retenu));
    ck('et le réglage montre celui qui est posé', retenu.choisi === 'bombee', JSON.stringify(retenu));
    await page.evaluate(() => window.choisirLeReliefDesTouches('socle'));

    /* on rend la page comme on l'a trouvée */
    await page.evaluate(() => {
        const a = window.app;
        const i = document.getElementById('calcInput');
        if (i) { i.value = ''; a.calculate(); }
        a.calcOnglet('calcul');
        if (a.isCalculatorOpen) a.toggleCalculator();
        a.entities = []; a.historyPast = []; a.calcHistorique = [];
        try { localStorage.removeItem('geomaster_relief_touches'); } catch (e) { void e; }
        document.body.removeAttribute('data-theme-fenetre');
        a.render();
    });

    console.log('\n=== aucune erreur JS ===');
    ck('la page n\'a rien cassé', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));

    await nav.close();
    console.log(fail === 0 ? '\n=== tout passe ===' : `\n=== ${fail} ROUGE(S) ===`);
    process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('la sonde est tombée : ' + e.message); process.exit(1); });
