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
    /* UNE MESURE N'EST PAS UN CALCUL : la liste arrondit au centième et laisse
       tomber les zéros — « 4 cm », « 5,66 cm » —, comme le trait à côté. */
    ck('et les longueurs mesurées y sont justes (4 cm, sans zéros inutiles)',
       /\[AB\]4 cm/.test(fig) && /5,66 cm/.test(fig) && !/4,00/.test(fig), fig.slice(0, 90));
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
    ck('7 + 3 = 10', e2.res === '10' || e2.res === '10', JSON.stringify(e2.res));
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
            /* L'ÉCRAN NE RÉPOND QU'À « = » depuis que le résultat attend d'être
               demandé. On tape puis on valide, comme on le fait sur une
               machine : c'est le geste qu'il faut mesurer. */
            window.app.calcEgal();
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
       && /≈ 5,656854249 cm/.test(r.sous), r.sous);
    r = await tape('2^10');
    ck('la puissance monte', /gmc-pw/.test(r.rendu) && r.res === '1024', r.res);
    r = await tape('(2+3');
    ck('une parenthèse qu\'on n\'a pas tapée ne s\'affiche pas',
       (r.rendu.match(/gmc-par/g) || []).length === 1, r.rendu.slice(0, 80));
    ck('et la ligne du dessous dit ce qui manque', /parenthèse fermante/.test(r.sous), r.sous);
    r = await tape('AB+BC');
    ck('le curseur est posé dans l\'image', /gmc-cur/.test(r.rendu), r.rendu.slice(0, 60));
    /* LE CURSEUR SE MÈNE À LA FLÈCHE, plus en écrivant dans le champ : celui-ci
       n'est qu'un miroir du texte depuis que l'expression est un arbre. */
    const place = await page.evaluate(() => {
        const ou = () => { const h = document.getElementById('calcRendu').innerHTML;
            return h.indexOf('gmc-cur') / h.length; };
        const avant = ou();
        window.app.calcTouche('gauche'); window.app.calcTouche('gauche'); window.app.calcTouche('gauche');
        return { avant: avant, apres: ou() };
    });
    ck('et il recule dans l\'image quand on appuie sur ◀',
       place.apres >= 0 && place.apres < place.avant,
       'de ' + Math.round(place.avant * 100) + ' % à ' + Math.round(place.apres * 100) + ' % du rendu');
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

    /* ==============================================================
       10. LA MACHINE DE COLLÈGE : ON SORT D'UN BLOC AVEC ▶
       ============================================================== */
    console.log('\n10. les blocs, le tiroir, les réglages');
    await page.click('#calcPanel .gmc-onglet[data-vue="calcul"]');
    await page.waitForTimeout(180);

    /* « √ » n'écrivait que « √( » : l'expression ne se calculait jamais. */
    await clic('AC'); await clic('√'); await clic('=');
    let b = await page.evaluate(() => ({
        texte: document.getElementById('calcInput').value,
        curseur: document.getElementById('calcInput').selectionStart,
        note: document.getElementById('calcApprox').textContent
    }));
    ck('la touche √ ouvre ET ferme son bloc', b.texte === '√()', b.texte);
    ck('et pose le curseur dedans', b.curseur === 2, 'curseur en ' + b.curseur);
    ck('un bloc vide le dit en citant ce qu\'on a tapé',
       /rien dans √\(\)/.test(b.note), b.note);

    await clic('AC');
    for (const t of ['√', '3', 'x²', '+', '5', 'x²', '▶', '+', '1', '=']) await clic(t);
    b = await page.evaluate(() => ({
        texte: document.getElementById('calcInput').value,
        res: document.getElementById('calcResult').textContent
    }));
    /* le texte sérialisé par l'arbre : chaque bloc porte ses parenthèses, que
       le moteur lit comme avant — l'image, elle, n'en montre aucune */
    ck('▶ sort de la racine, comme sur une fx-92', b.texte === '√(3^(2)+5^(2))+1', b.texte);
    ck('et le calcul tombe juste', /^6,83/.test(b.res), b.texte + ' → ' + b.res);

    /* une parenthèse fermante déjà posée se franchit, elle ne se double pas */
    await clic('AC');
    for (const t of ['√', '9', ')', '+', '1']) await clic(t);
    b = await page.evaluate(() => ({
        texte: document.getElementById('calcInput').value,
        res: document.getElementById('calcResult').textContent
    }));
    ck('la touche ) franchit la parenthèse au lieu d\'en ajouter une',
       b.texte === '√(9)+1', b.texte + ' → ' + b.res);

    /* l'exposant et le dénominateur ne portent pas leurs parenthèses */
    const nu = await page.evaluate(() => {
        const lire = (txt, sel) => {
            document.getElementById('calcInput').value = txt;
            window.app.calculate();
            const e = document.querySelector('#calcRendu ' + sel);
            return e ? e.textContent : '(absent)';
        };
        return { pw: lire('3^(2+5)', '.gmc-pw'), fb: lire('1/(2+3)', '.gmc-fb') };
    });
    ck('un exposant ne porte pas ses parenthèses', nu.pw === '2+5', '3^(2+5) montre « ' + nu.pw + ' » en haut');
    ck('un dénominateur non plus', nu.fb === '2+3', '1/(2+3) montre « ' + nu.fb + ' » en bas');

    /* LA REMARQUE N'EST PLUS ROUGE — et reste lisible */
    for (const habit of ['', 'nuit']) {
        const c = await page.evaluate((h) => {
            if (h) document.body.setAttribute('data-theme-fenetre', h);
            else document.body.removeAttribute('data-theme-fenetre');
            document.getElementById('calcInput').value = '√()';
            window.app.calcEgal();
            const d = document.getElementById('calcApprox');
            const lu = (s) => (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
            return { encre: lu(getComputedStyle(d).color), fond: lu(getComputedStyle(d.closest('.gmc-ecran')).backgroundColor) };
        }, habit);
        const rouge = c.encre[0] > c.encre[1] + 55 && c.encre[0] > c.encre[2] + 55;
        const L = (v) => { const x = v.map(n => { const u = n / 255; return u <= 0.03928 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4); });
            return 0.2126 * x[0] + 0.7152 * x[1] + 0.0722 * x[2]; };
        const a = L(c.encre), d2 = L(c.fond);
        const ct = (Math.max(a, d2) + 0.05) / (Math.min(a, d2) + 0.05);
        ck(`la remarque n'est pas rouge · habillage ${habit || 'par défaut'}`, !rouge, 'rgb(' + c.encre.join(',') + ')');
        ck(`et reste lisible · habillage ${habit || 'par défaut'} (≥ 4,5:1)`, ct >= 4.5, ct.toFixed(2) + ':1');
    }
    await page.evaluate(() => document.body.removeAttribute('data-theme-fenetre'));

    /* LE TIROIR SE REFERME, ET NE COUVRE PLUS LES PASTILLES */
    const tir = await page.evaluate(() => {
        window.app.calcFxOuvert = false; window.app.calcTouche('fx');
        const sorties = [...document.querySelectorAll('#calcFx button')]
            .filter(b => !b.dataset.ins && !b.dataset.ex).map(b => b.textContent.trim());
        const ch = document.getElementById('calcChercher');
        const etat = {
            sorties,
            hauteurChamp: Math.round(ch.getBoundingClientRect().height),
            pastilles: getComputedStyle(document.getElementById('calcFigurines')).display,
            aide: (document.querySelector('#calcFx .gmc-aide') || {}).textContent || ''
        };
        const s = sorties.length ? [...document.querySelectorAll('#calcFx button')]
            .find(b => !b.dataset.ins && !b.dataset.ex) : null;
        if (s) s.click();
        etat.clavierRevenu = getComputedStyle(document.getElementById('calcClavier')).display;
        etat.tiroirParti = getComputedStyle(document.getElementById('calcFx')).display;
        return etat;
    });
    ck('le tiroir fx porte sa propre sortie', tir.sorties.length >= 1, tir.sorties.join(' · ') || 'aucune');
    ck('et elle ramène vraiment le clavier',
       tir.clavierRevenu !== 'none' && tir.tiroirParti === 'none',
       'clavier ' + tir.clavierRevenu + ', tiroir ' + tir.tiroirParti);
    ck('les pastilles de la figure ne passent plus sous les fonctions',
       tir.pastilles === 'none', 'display des pastilles : ' + tir.pastilles);
    ck('le champ de recherche ne mange plus la ligne', tir.hauteurChamp <= 26, tir.hauteurChamp + ' px de haut');
    ck('et une aide dit comment on sort d\'un bloc', /▶/.test(tir.aide), tir.aide.slice(0, 60));

    /* DES EXEMPLES, ET QUI PARLENT DE LA FEUILLE OUVERTE.
       La section 8 a vidé la feuille pour mesurer que la liste se vide : on la
       remeuble ici, sans quoi l'on mesurerait les exemples de repli. */
    const ex = await page.evaluate(() => {
        const a = window.app;
        a.entities = [];
        const A = new Point(400, 400, 'A'), B = new Point(600, 400, 'B'), C = new Point(600, 600, 'C');
        a.addEntity(A); a.addEntity(B); a.addEntity(C);
        [[A, B], [B, C], [A, C]].forEach(([x, y]) => a.addEntity(new Segment(x, y, { color: '#000', width: 2 })));
        a.calcFxOuvert = false; a.calcTouche('fx');
        return [...document.querySelectorAll('#calcFx button[data-ex]')].map(b => b.textContent.trim());
    });
    ck('le tiroir propose des exemples', ex.length >= 3, ex.join(' · '));
    ck('et ils citent la figure ouverte, pas une figure imaginaire',
       ex.some(e => /AB|BC|AC/.test(e)), ex.join(' · '));
    const essai = await page.evaluate(() => {
        const b = [...document.querySelectorAll('#calcFx button[data-ex]')].find(x => /AB/.test(x.textContent))
            || document.querySelector('#calcFx button[data-ex]');
        if (!b) return { saisie: '(aucun exemple)', res: '', tiroir: 'inchangé' };
        b.click();
        return {
            saisie: document.getElementById('calcInput').value,
            res: document.getElementById('calcResult').textContent,
            tiroir: getComputedStyle(document.getElementById('calcFx')).display
        };
    });
    ck('toucher un exemple l\'écrit, le calcule et referme le tiroir',
       essai.tiroir === 'none' && essai.res !== '0' && essai.res !== '—',
       essai.saisie + ' → ' + essai.res);

    /* L'APERÇU DES TOUCHES SUIT LE RELIEF CHOISI */
    await page.click('#calcPanel .gmc-onglet[data-vue="outils"]');
    await page.waitForTimeout(180);
    const ap = await page.evaluate(() => {
        const z = document.getElementById('calcApercu');
        const out = { nb: z ? z.children.length : 0, memes: [], vides: [] };
        /* une sonde doit échouer, pas tomber : sans aperçu, rien à comparer */
        if (!z || !z.firstChild) { out.memes = [false]; out.vides = ['aperçu vide']; return out; }
        for (const st of ['socle', 'elevee', 'douce', 'bombee', 'plate']) {
            window.choisirLeReliefDesTouches(st);
            const a = getComputedStyle(z.firstChild).boxShadow;
            const vrai = getComputedStyle([...document.querySelectorAll('#calcClavier .gmc-t')]
                .find(k => k.textContent.trim() === '7')).boxShadow;
            out.memes.push(a === vrai);
            if (st !== 'plate' && a === 'none') out.vides.push(st);
        }
        window.choisirLeReliefDesTouches('socle');
        return out;
    });
    ck('les réglages montrent un aperçu de touches', ap.nb === 4, ap.nb + ' touches');
    ck('et il porte exactement le relief du clavier',
       ap.memes.every(Boolean), ap.memes.filter(Boolean).length + '/5 reliefs identiques');
    ck('aucun relief ne s\'y dessine à plat par erreur', !ap.vides.length, ap.vides.join(' · ') || 'aucun');

    /* LE BORD */
    const bord = await page.evaluate(() => {
        const plaine = () => [...document.querySelectorAll('#calcClavier .gmc-t')].find(k => k.textContent.trim() === '7');
        const lu = () => { const s = getComputedStyle(plaine()); return s.outlineStyle + ' ' + s.outlineWidth; };
        const av = lu();
        const on = window.basculerLeBordDesTouches();
        const ap = lu();
        const bouton = document.getElementById('btnBordTouches').textContent.trim();
        const za = document.getElementById('calcApercu');
        const apercu = (za && za.firstChild) ? getComputedStyle(za.firstChild).outlineStyle : '(aperçu vide)';
        return { av, ap, on, bouton, apercu };
    });
    ck('le bord est absent par défaut', /none/.test(bord.av), bord.av);
    ck('et le réglage le pose vraiment', /solid 1px/.test(bord.ap), bord.ap);
    ck('le bouton dit ce qu\'il a fait', bord.bouton === 'Oui', bord.bouton);
    ck('l\'aperçu le porte aussi', bord.apercu === 'solid', bord.apercu);

    /* CE QU'ON POSE SUR LA FEUILLE SE CHOISIT */
    const pose = await page.evaluate(() => {
        const out = {};
        for (const mode of ['deux', 'resultat', 'expression']) {
            window.app.entities = window.app.entities.filter(e => !(e.formula || e.posePart));
            document.getElementById('calcPosePart').value = mode;
            document.getElementById('calcInput').value = 'AB+BC';
            window.app.calculate();
            window.app.copyResultToCanvas();
            const t = window.app.entities[window.app.entities.length - 1];
            out[mode] = t ? t.text : 'rien posé';
        }
        /* ET LE TEXTE VIVANT SUIT LA FIGURE DANS LE MODE « RÉSULTAT SEUL ».
           On repose une étiquette de ce mode-là : la dernière de la boucle est
           celle de « l'expression seule », qui ne porte aucun nombre et n'a
           donc rien à suivre. */
        window.app.entities = window.app.entities.filter(e => !(e.formula || e.posePart));
        document.getElementById('calcPosePart').value = 'resultat';
        document.getElementById('calcInput').value = 'AB+BC';
        window.app.calculate();
        window.app.copyResultToCanvas();
        out.resultat = window.app.entities[window.app.entities.length - 1].text;
        const pt = window.app.entities.find(e => e.label === 'B');
        pt.x += 100; window.app.render();
        const t = window.app.entities[window.app.entities.length - 1];
        out.apresDeplacement = t ? t.text : 'rien';
        pt.x -= 100; window.app.render();
        return out;
    });
    ck('« les deux » écrit l\'expression et le résultat',
       /^AB\+BC = /.test(pose.deux), pose.deux);
    ck('« le résultat seul » n\'écrit pas la formule',
       !/AB/.test(pose.resultat) && /cm/.test(pose.resultat), pose.resultat);
    ck('« l\'expression seule » n\'écrit aucun nombre',
       pose.expression === 'AB+BC', pose.expression);
    ck('et le résultat seul suit toujours la figure',
       pose.apresDeplacement !== pose.resultat && !/AB/.test(pose.apresDeplacement),
       pose.resultat + ' → ' + pose.apresDeplacement);

    await page.evaluate(() => {
        window.app.entities = window.app.entities.filter(e => !(e.formula || e.posePart));
        if (window.bordDesTouches) window.basculerLeBordDesTouches();
        document.getElementById('calcPosePart').value = 'deux';
        document.getElementById('calcInput').value = '';
        window.app.calculate();
        window.app.calcOnglet('calcul');
    });

    /* ==============================================================
       11. L'EXPRESSION EST UN ARBRE, PAS UNE CHAÎNE
       --------------------------------------------------------------
       « Oula pourquoi ne reprends-tu pas l'affichage de calculatrice sur
       git car là c'est une catastrophe. » La capture montrait, après un
       « + » puis la touche a/b, le SIGNE + empilé en numérateur au-dessus
       d'un 5. C'est ce qu'une chaîne permet : la touche a/b n'y écrivait
       qu'un « / », et le dessin empilait ce qu'il trouvait devant.

       Ici l'expression est un arbre : une fraction est un nœud à deux
       cases, et ce qui entre dans une case y est entré exprès. Les quatre
       mesures qui suivent sont celles des trois reproches de la capture —
       le + empilé, les cases invisibles, l'exposant resté sur la ligne —
       plus le déplacement, qui n'avait aucun sens sur une chaîne.
       ============================================================== */
    console.log('\n11. l\'expression est un arbre, pas une chaîne');
    const arbre = (...acts) => page.evaluate((a) => {
        window.app.calcClear();
        for (const x of a) window.app.calcTouche(x);
        window.app.calcEgal();
        const rd = document.getElementById('calcRendu');
        return {
            texte: document.getElementById('calcInput').value,
            res: document.getElementById('calcResult').textContent,
            num: [...rd.querySelectorAll('.gmc-fh')].map(e => e.textContent).join('|'),
            den: [...rd.querySelectorAll('.gmc-fb')].map(e => e.textContent).join('|'),
            fracs: rd.querySelectorAll('.gmc-fr').length,
            vides: rd.querySelectorAll('.gmc-case').length,
            active: rd.querySelectorAll('.gmc-case-on').length
        };
    }, acts);

    let a1 = await arbre('ins:+', 'bloc:frac', 'ins:5');
    ck('« + » puis a/b : le signe ne monte PAS au numérateur',
       a1.num === '5' && a1.texte === '+(5)/()', 'numérateur « ' + a1.num + ' », texte ' + a1.texte);
    ck('et la case qui manque se voit', a1.vides === 1, a1.vides + ' case(s) en pointillés');

    a1 = await arbre('bloc:frac');
    ck('a/b seule montre ses DEUX cases, dont celle où l\'on écrit',
       a1.vides + a1.active === 2 && a1.active === 1,
       a1.vides + ' en pointillés, ' + a1.active + ' pleine');

    a1 = await arbre('ins:3', 'bloc:frac', 'ins:4');
    ck('« 3 » puis a/b : le 3 est AVALÉ au numérateur',
       a1.num === '3' && a1.den === '4' && a1.texte === '(3)/(4)', a1.texte);

    a1 = await arbre('ins:3', 'bloc:frac', 'ins:4', 'haut', 'ins:7');
    ck('▲ remonte au numérateur', a1.num === '37' && a1.den === '4', a1.num + ' sur ' + a1.den);
    a1 = await arbre('ins:3', 'bloc:frac', 'ins:4', 'haut', 'ins:7', 'bas', 'ins:9');
    ck('▼ redescend au dénominateur', a1.num === '37' && a1.den === '49', a1.num + ' sur ' + a1.den);

    /* ON APPUIE SUR LES TOUCHES, on n'appelle pas leurs actions : c'est la
       touche qui est l'ouvrage. Interroger « car:/ » laissait passer une
       table où « ÷ » posait une fraction empilée — le sabotage ne rougissait
       pas, et c'était la sonde qu'il accusait. */
    const parTouche = (libelle, ...suite) => page.evaluate((a) => {
        window.app.calcClear();
        const touche = (lib) => {
            const t = [...document.querySelectorAll('#calcClavier .gmc-t')]
                .filter(x => x.textContent.replace(/\s+/g, '') === lib)[0];
            if (!t) return false;
            t.click(); return true;
        };
        if (!touche('6')) return { absente: '6' };
        if (!touche(a.lib)) return { absente: a.lib };
        touche('2');
        window.app.calcEgal();
        const rd = document.getElementById('calcRendu');
        return { texte: document.getElementById('calcInput').value,
            res: document.getElementById('calcResult').textContent,
            fracs: rd.querySelectorAll('.gmc-fr').length };
    }, { lib: libelle, suite: suite });
    a1 = await parTouche('÷');
    const a2 = await parTouche('ab');
    ck('la touche ÷ divise en ligne, la touche a/b empile — un seul calcul',
       a1.fracs === 0 && a1.texte === '6/2' && a2.fracs === 1 && a2.texte === '(6)/(2)'
       && a1.res === a2.res && a1.res === '3',
       '÷ → ' + (a1.texte || 'touche ' + a1.absente + ' absente')
       + ' | a/b → ' + (a2.texte || 'touche ' + a2.absente + ' absente') + ' | ' + a1.res);

    a1 = await arbre('bloc:rac', 'ins:1', 'ins:2', 'gauche', 'gauche', 'back');
    ck('⌫ au bord d\'une case défait le bloc et GARDE ce qu\'il contenait',
       a1.texte === '12', a1.texte);

    /* L'EXPOSANT EST-IL EN HAUT ? La question se mesure en pixels, pas en
       feuille de style : « vertical-align: super » était bien écrit, et ne
       faisait rien, parce que la ligne est une boîte flex. */
    const expo = await page.evaluate(() => {
        window.app.calcClear();
        ['ins:3', 'carre'].forEach(a => window.app.calcTouche(a));
        const rd = document.getElementById('calcRendu');
        const pw = rd.querySelector('.gmc-pw');
        const base = [...rd.querySelector('.gmc-expr').childNodes]
            .filter(n => n.nodeType === 3 && n.textContent.trim() === '3')[0];
        if (!pw || !base) return null;
        const r = document.createRange(); r.selectNode(base);
        const b = r.getBoundingClientRect(), e = pw.getBoundingClientRect();
        return { monte: (b.top + b.height / 2) - (e.top + e.height / 2),
            hb: Math.round(b.height), he: Math.round(e.height), texte: pw.textContent };
    });
    ck('l\'exposant est vraiment AU-DESSUS de la ligne',
       !!expo && expo.monte > 3,
       expo ? 'son milieu est ' + expo.monte.toFixed(1) + ' px plus haut que celui du 3' : 'pas de bloc exposant');
    ck('et il est écrit plus petit', !!expo && expo.he < expo.hb,
       expo ? expo.he + ' px contre ' + expo.hb + ' px' : '—');

    /* LE GESTE EXACT DE LA CAPTURE : √ 3 x² + 5 x² puis a/b 5. La fraction
       avalait le « ² » SEUL et laissait son 5 dehors — la machine répondait
       « ^ arrive sans nombre devant ». Un exposant appartient à sa base. */
    a1 = await arbre('bloc:rac', 'ins:3', 'carre', 'ins:+', 'ins:5', 'carre', 'bloc:frac', 'ins:5');
    ck('après « 5² », a/b avale la puissance AVEC sa base',
       a1.num === '52' && a1.texte === '√(3^(2)+(5^(2))/(5))', a1.texte);
    ck('et le calcul suit : √(9+5)', a1.res === '14' || /14/.test(a1.res), a1.res);

    /* UN SEUL CURSEUR, LE PLUS PROFOND : une racine qui contient une fraction
       est active elle aussi, et en dessinait un deuxième. */
    const curseurs = await page.evaluate(() => {
        const compte = (acts) => { window.app.calcClear();
            for (const x of acts) window.app.calcTouche(x);
            document.getElementById('calcInput').focus(); window.app.calcRendre();
            return (document.getElementById('calcRendu').innerHTML.match(/gmc-cur/g) || []).length; };
        return { nu: compte(['ins:3', 'ins:+', 'ins:4']),
            frac: compte(['ins:3', 'bloc:frac', 'ins:4']),
            deux: compte(['bloc:rac', 'ins:3', 'carre', 'ins:+', 'ins:5', 'carre', 'bloc:frac', 'ins:5']),
            trois: compte(['bloc:rac', 'ins:1', 'bloc:frac', 'bloc:rac', 'ins:2']) };
    });
    ck('un seul curseur, même à trois étages de blocs',
       curseurs.nu === 1 && curseurs.frac === 1 && curseurs.deux === 1 && curseurs.trois === 1,
       'ligne ' + curseurs.nu + ', fraction ' + curseurs.frac + ', racine+fraction '
       + curseurs.deux + ', trois étages ' + curseurs.trois);

    const croix = await page.evaluate(() => {
        const t = [...document.querySelectorAll('#calcClavier .gmc-t')];
        const lib = t.map(x => x.textContent.trim());
        /* une flèche absente doit faire ROUGIR la sonde, pas la faire tomber */
        const bo = (f) => { const e = t[lib.indexOf(f)];
            if (!e) return { x: -1, y: -1 };
            const r = e.getBoundingClientRect();
            return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; };
        return { n: t.length, a: bo('◀'), h: bo('▲'), d: bo('▶'), b: bo('▼'),
            manque: ['◀', '▲', '▶', '▼'].filter(f => lib.indexOf(f) < 0) };
    });
    ck('les quatre flèches sont sur le clavier', croix.manque.length === 0, croix.manque.join(' '));
    ck('et elles forment une croix : ▼ sous ▲, ◀ et ▶ de part et d\'autre',
       croix.manque.length === 0 && croix.b.x === croix.h.x && croix.b.y > croix.h.y
       && croix.a.x < croix.h.x && croix.d.x > croix.h.x && croix.a.y === croix.h.y,
       '▲(' + croix.h.x + ',' + croix.h.y + ') ▼(' + croix.b.x + ',' + croix.b.y + ')');
    ck('sans ajouter de rangée : trente-neuf touches, comme avant', croix.n === 39, croix.n + ' touches');

    await page.evaluate(() => { window.app.calcClear(); });

    /* ==============================================================
       12. LE RÉSULTAT ATTEND QU'ON LE DEMANDE, ET S'ÉCRIT COMME SUR UNE
           MACHINE
       --------------------------------------------------------------
       « Lorsque le résultat tombe juste, pas la peine de laisser 2
       décimales. Fais comme les calculatrices normales, laisse un certain
       nombre de chiffres. Et n'écris pas le résultat tout de suite, ou mets
       une option. »

       Deux changements, mesurés ici sur l'écran et non sur la fonction qui
       l'écrit : un périmètre de 6 cm s'annonçait « 6,00 cm » et un tiers
       « 0,33 » ; et la réponse s'affichait pendant la frappe, ce qu'aucune
       machine ne fait.
       ============================================================== */
    console.log('\n12. le résultat attend « = », et s\'écrit comme sur une machine');
    const reglages = await page.evaluate(() => ({
        quand: (document.getElementById('calcQuand') || {}).value,
        dec: (document.getElementById('calcPrecision') || {}).value
    }));
    ck('par défaut, la machine attend « = » et compte en chiffres, pas en décimales',
       reglages.quand === 'egal' && reglages.dec === '-1',
       'résultat : ' + reglages.quand + ' · décimales : ' + reglages.dec);

    const porte = await page.evaluate(() => {
        const lu = () => ({ res: document.getElementById('calcResult').textContent.trim(),
            etat: document.getElementById('calcEtat').textContent.trim(),
            unite: (document.getElementById('calcUniteEtat') || {}).textContent.trim(),
            sous: document.getElementById('calcApprox').textContent.trim() });
        window.app.calcClear();
        ['bloc:rac', 'ins:2', 'fermer'].forEach(a => window.app.calcTouche(a));
        const avant = lu();
        window.app.calcEgal();
        const apres = lu();
        window.app.calcTouche('ins:+');           /* on modifie : l'écran doit se taire */
        const modifie = lu();
        window.app.calcTouche('ins:1'); window.app.calcEgal();
        const revalide = lu();
        return { avant: avant, apres: apres, modifie: modifie, revalide: revalide };
    });
    ck('avant « = », l\'écran ne dit rien', porte.avant.res === '' && porte.avant.sous === '',
       '« ' + porte.avant.res + ' » / « ' + porte.avant.sous + ' »');
    ck('et il ne laisse rien deviner non plus : ni « EXACT », ni l\'unité',
       porte.avant.etat === 'DEG' && !porte.avant.unite,
       porte.avant.etat + ' ' + (porte.avant.unite || '(sans unité)'));
    ck('« = » répond, et la forme exacte apparaît alors',
       porte.apres.res !== '' && /EXACT/.test(porte.apres.etat), porte.apres.etat);
    ck('une ligne modifiée refait taire l\'écran — un reste serait un mensonge',
       porte.modifie.res === '' && porte.modifie.sous === '',
       '« ' + porte.modifie.res + ' »');
    ck('et « = » répond de nouveau', porte.revalide.res !== '', porte.revalide.res);

    const mesure = await page.evaluate(() => {
        const sel = document.getElementById('calcQuand');
        sel.value = 'direct'; window.app.calcQuandChange();
        window.app.calcClear();
        ['ins:7', 'ins:*', 'ins:6'].forEach(a => window.app.calcTouche(a));
        const direct = document.getElementById('calcResult').textContent.trim();
        const garde = (() => { try { return localStorage.getItem('geomaster_calc_quand'); } catch (e) { return null; } })();
        sel.value = 'egal'; window.app.calcQuandChange();
        return { direct: direct, garde: garde };
    });
    ck('le mode « à mesure » répond sans qu\'on le demande', mesure.direct === '42', mesure.direct);
    ck('et le choix se retient d\'une séance à l\'autre', mesure.garde === 'direct', String(mesure.garde));

    /* LES NOMBRES, LUS SUR L'ÉCRAN APRÈS « = » */
    const NOMBRES = [
        ['√(AB²+BC²)', '5,656854249', 'une longueur juste au centième près garde ses dix chiffres'],
        ['12/4', '3', 'un résultat entier s\'écrit sans zéros inutiles'],
        ['périmètre(ABC)', '13,65685425', 'et un périmètre aussi'],
        ['1/3', '0,3333333333', 'un tiers s\'écrit sur dix chiffres, pas sur deux'],
        ['0,1+0,2', '0,3', 'et 0,1+0,2 fait 0,3, sans la poussière du binaire'],
        ['2/3', '0,6666666667', 'le dernier chiffre est arrondi, comme sur une machine'],
        ['123456789*1000', '1,23456789×10¹¹', 'au-delà de dix milliards, la puissance de dix'],
        ['1/80000000000', '1,25×10⁻¹¹', 'et en deçà du milliardième aussi']
    ];
    for (const [expr, attendu, dit] of NOMBRES) {
        const v = await tape(expr);
        const vu = (v.sous && v.sous.indexOf('≈') === 0) ? v.sous.replace('≈', '').trim() : v.res;
        ck(dit, vu.replace(/ (cm|cm²|°)$/, '') === attendu, expr + ' → ' + vu);
    }

    const fixe = await page.evaluate(() => {
        const sel = document.getElementById('calcPrecision');
        sel.value = '2'; window.app.calcQuandChange();
        const i = document.getElementById('calcInput');
        i.value = '12/4'; window.app.calcEgal();
        const deux = document.getElementById('calcResult').textContent.trim();
        sel.value = '-1'; window.app.calcQuandChange();
        i.value = '12/4'; window.app.calcEgal();
        return { deux: deux, auto: document.getElementById('calcResult').textContent.trim() };
    });
    ck('qui demande deux décimales les obtient : le réglage n\'a pas disparu',
       fixe.deux === '3,00' && fixe.auto === '3', fixe.deux + ' puis ' + fixe.auto);

    await page.evaluate(() => {
        window.app.calcClear();
        try { localStorage.removeItem('geomaster_calc_quand'); localStorage.removeItem('geomaster_calc_decimales'); } catch (e) { void e; }
    });

    /* on rend la page comme on l'a trouvée */
    await page.evaluate(() => {
        const a = window.app;
        const i = document.getElementById('calcInput');
        if (i) { i.value = ''; a.calculate(); }
        a.calcOnglet('calcul');
        if (a.isCalculatorOpen) a.toggleCalculator();
        a.entities = []; a.historyPast = []; a.calcHistorique = [];
        try { localStorage.removeItem('geomaster_relief_touches'); } catch (e) { void e; }
        try { localStorage.removeItem('geomaster_bord_touches'); } catch (e) { void e; }
        document.body.removeAttribute('data-theme-fenetre');
        a.render();
    });

    console.log('\n=== aucune erreur JS ===');
    ck('la page n\'a rien cassé', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));

    await nav.close();
    console.log(fail === 0 ? '\n=== tout passe ===' : `\n=== ${fail} ROUGE(S) ===`);
    process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('la sonde est tombée : ' + e.message); process.exit(1); });
