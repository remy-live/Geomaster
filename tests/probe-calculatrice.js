/* « LA CALCULATRICE EST UN PEU DÉSUÈTE » — ce qu'elle répondait, mesuré.
 *
 * Avant de dessiner quoi que ce soit, les cinquante expressions qu'un élève de
 * collège tape vraiment ont été passées à l'ancienne calculatrice. Onze lignes
 * étaient fausses ou muettes, et les deux premières sont les pires :
 *
 *        3,5 + 1     répondait 6         0,5 × 4   répondait 20
 *
 *    La virgule française était lue comme le séparateur d'arguments, donc
 *    « 3,5+1 » devenait trois nombres. Un élève qui tape son nombre à la
 *    française obtenait une réponse fausse SANS AUCUN message.
 *
 *        round(3,14159 ; 2)   rien       -3^2   rien (JS refuse « -3 ** 2 »)
 *        2π, 2(3+4), AB²      rien       PGCD(12;18)   rien
 *        Angle(A, B, C)       rien (les espaces)
 *        1/0   Infinity       √(-1)   NaN
 *
 * ET L'ÉCRAN MENTAIT. Mesuré au clavier : on tape « 2+2 », il affiche 4 ; on
 * tape « (2+3 », il affiche toujours 4 ; on tape « pipo », il affiche toujours
 * 4. L'ancienne calculate() ne touchait pas l'écran quand l'évaluation
 * échouait — le résultat précédent restait comme s'il répondait à la question
 * qu'on venait de poser.
 *
 * Enfin, elle répondait « 9.20 » — point décimal, aucune unité — pendant que
 * la figure, dans la même fenêtre, disait « 4,80 cm ».
 *
 * CE QUE MESURE CETTE SONDE : les valeurs rendues par le moteur, le contenu
 * des deux lignes de l'écran, le texte posé sur la figure, et le coût d'une
 * évaluation. Pas une ligne du moteur n'est lue : on lui pose des questions.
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
    const page = await nav.newPage({ viewport: { width: 1400, height: 950 } });
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && Array.isArray(window.app.entities),
                               null, { timeout: 25000 });
    await page.waitForTimeout(800);

    /* La feuille de référence : A(400,400) B(600,400) C(600,600), soit un
       triangle rectangle isocèle de 4 cm de côté sur papier blanc. */
    await page.evaluate(() => {
        try { localStorage.removeItem('geoMaster_backup'); } catch (e) { void e; }
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        const a = window.app;
        a.checkAutoSave = () => {};
        a.entities = []; a.historyPast = [];
        a.addEntity(new Point(400, 400, 'A'));
        a.addEntity(new Point(600, 400, 'B'));
        a.addEntity(new Point(600, 600, 'C'));
    });

    const repond = (liste) => page.evaluate((l) => {
        const a = window.app, out = {};
        for (const e of l) {
            const r = a.evaluerDetail(e);
            out[e] = r.erreur ? '⛔' + r.erreur
                : { v: r.valeur, u: r.unite, x: r.exactTexte };
        }
        return out;
    }, liste);

    /* ==============================================================
       1. LES ONZE RÉPONSES FAUSSES OU MUETTES
       ============================================================== */
    console.log('\n1. les onze lignes que l\'ancienne calculatrice ratait');
    const attendu = {
        '3,5+1': 4.5, '0,5*4': 2, '0,5+0,25': 0.75, ',5+1': 1.5,
        'round(3.14159,2)': 3.14, 'arrondi(3,14159;2)': 3.14,
        '-3^2': -9, '2π': 2 * Math.PI, '2(3+4)': 14, 'AB²': 16,
        'PGCD(12;18)': 6, 'Angle(A, B, C)': 90,
    };
    const r1 = await repond(Object.keys(attendu).concat(['1/0', '√(-1)']));
    for (const e of Object.keys(attendu)) {
        const got = r1[e];
        const ok = got && typeof got === 'object' && Math.abs(got.v - attendu[e]) < 1e-9;
        ck(`« ${e} » vaut ${String(attendu[e]).slice(0, 8)}`, ok,
           ok ? '' : 'rendu : ' + JSON.stringify(got));
    }
    ck('« 1/0 » n\'est plus l\'infini mais une erreur nommée',
       typeof r1['1/0'] === 'string' && /z[ée]ro/i.test(r1['1/0']), String(r1['1/0']));
    ck('« √(-1) » n\'est plus NaN mais une erreur nommée',
       typeof r1['√(-1)'] === 'string' && /n[ée]gatif/i.test(r1['√(-1)']), String(r1['√(-1)']));

    /* ==============================================================
       2. L'ÉCRAN NE GARDE PAS UNE RÉPONSE PÉRIMÉE
       ============================================================== */
    console.log('\n2. l\'écran ne garde pas une réponse périmée');
    const ecran = (t) => page.evaluate((txt) => {
        const i = document.getElementById('calcInput');
        if (!i) return { manque: 'calcInput' };
        /* on valide : l'écran ne répond plus qu'à « = » */
        i.value = txt; window.app.calcEgal();
        const r = document.getElementById('calcResult'), s = document.getElementById('calcApprox');
        return { res: r ? r.textContent.trim() : null, sous: s ? s.textContent.trim() : null };
    }, t);
    await page.evaluate(() => { if (!window.app.isCalculatorOpen) window.app.toggleCalculator(); });
    await page.waitForTimeout(300);
    const bon = await ecran('2+2');
    ck('« 2+2 » s\'affiche', !bon.manque && /^4/.test(bon.res || ''), JSON.stringify(bon));
    for (const faux of ['(2+3', 'pipo', 'AD']) {
        const e = await ecran(faux);
        const texte = ((e.res || '') + ' ' + (e.sous || '')).trim();
        ck(`« ${faux} » efface le 4 et dit ce qui cloche`,
           !/4/.test(e.res || '') && texte.length > 8, texte || '(rien)');
        await ecran('2+2');
    }

    /* ==============================================================
       3. LES UNITÉS SE PROPAGENT
       ============================================================== */
    console.log('\n3. les longueurs portent leur unité');
    const r3 = await repond(['AB', 'AB+BC', 'AB*BC', 'AB/BC', '∠ABC', 'aire(ABC)',
                             'périmètre(ABC)', '√(AB²+BC²)', 'AB^3', '2+2', 'cos(60)*AB']);
    const unite = (e) => (r3[e] && r3[e].u !== undefined) ? r3[e].u : '⛔' + r3[e];
    const U = { 'AB': 'cm', 'AB+BC': 'cm', 'AB*BC': 'cm²', 'AB/BC': '', '∠ABC': '°',
                'aire(ABC)': 'cm²', 'périmètre(ABC)': 'cm', '√(AB²+BC²)': 'cm',
                'AB^3': 'cm³', '2+2': '', 'cos(60)*AB': 'cm' };
    for (const e of Object.keys(U)) {
        ck(`« ${e} » est en « ${U[e] || 'rien' } »`, unite(e) === U[e], 'rendu : ' + unite(e));
    }
    ck('AB vaut bien 4 cm sur papier blanc', r3['AB'] && Math.abs(r3['AB'].v - 4) < 1e-9,
       JSON.stringify(r3['AB']));
    ck('l\'aire du triangle vaut 8 cm²', r3['aire(ABC)'] && Math.abs(r3['aire(ABC)'].v - 8) < 1e-9,
       JSON.stringify(r3['aire(ABC)']));

    /* ==============================================================
       4. LES FORMES EXACTES — ET CELLES QU'IL NE FAUT PAS INVENTER
       ============================================================== */
    console.log('\n4. les formes exactes, et celles qu\'il ne faut pas inventer');
    const r4 = await repond(['7/2', '3/4+1/6', '√(AB²+BC²)', '3π/2', '√2/2',
                             'périmètre(ABC)', '1,5', '2^100', 'AB/3', '√2+√3']);
    const exact = (e) => (r4[e] && r4[e].x !== undefined) ? r4[e].x : '⛔' + r4[e];
    const X = { '7/2': '7/2', '3/4+1/6': '11/12', '√(AB²+BC²)': '4√2', '3π/2': '3π/2', '√2/2': '√2/2' };
    for (const e of Object.keys(X)) ck(`« ${e} » s'écrit « ${X[e]} »`, exact(e) === X[e], 'rendu : ' + exact(e));
    /* une mesure n'est pas un quotient d'entiers : 13,656854… s'annonçait 47321/3465 */
    ck('le périmètre mesuré ne s\'annonce pas comme une fraction', exact('périmètre(ABC)') === '',
       'rendu : ' + exact('périmètre(ABC)'));
    ck('AB/3 non plus', exact('AB/3') === '', 'rendu : ' + exact('AB/3'));
    ck('un décimal tapé au clavier reste un décimal', exact('1,5') === '', 'rendu : ' + exact('1,5'));
    ck('2^100 ne devient pas un multiple de π', exact('2^100') === '', 'rendu : ' + exact('2^100'));
    ck('√2+√3 ne devient pas un radical fabriqué', exact('√2+√3') === '', 'rendu : ' + exact('√2+√3'));

    /* ==============================================================
       5. CHAQUE ERREUR A UN NOM
       ============================================================== */
    console.log('\n5. chaque erreur a un nom');
    const r5 = await repond(['AD', 'A', 'ABC', '(2+3', '2+3)', 'pipo', 'sin()', '5/0', 'ln(0)']);
    const dit = (e, motif) => {
        const t = r5[e];
        const ok = typeof t === 'string' && motif.test(t);
        ck(`« ${e} » : ${motif.source}`, ok, String(t).slice(0, 80));
    };
    dit('AD', /le point D n'existe pas/);
    dit('A', /tout seul/);
    dit('ABC', /polygone/);
    dit('(2+3', /parenth[èe]se fermante/);
    dit('2+3)', /parenth[èe]se/);
    dit('pipo', /ni une fonction ni des points/);
    dit('5/0', /z[ée]ro/);
    dit('ln\(0\)', /strictement positif/);

    /* ==============================================================
       6. LE TEXTE VIVANT POSÉ SUR LA FIGURE
       ============================================================== */
    console.log('\n6. le texte posé sur la figure');
    const vivants = await page.evaluate(() => {
        const a = window.app;
        const pose = (f, prec) => {
            const t = new TextLabel(500, 700, '');
            t.formula = f; t.isDynamic = true; t.precision = prec;
            a.addEntity(t); return t;
        };
        const t1 = pose('AB+BC', 2), t2 = pose('√(AB²+BC²)', -1), t3 = pose('aire(ABC)', 1);
        a.render();
        const out = { t1: t1.text, t2: t2.text, t3: t3.text };
        /* le point s'en va : le texte doit dire qu'il ne sait plus */
        const B = a.entities.find(e => e instanceof Point && e.label === 'B');
        a.entities = a.entities.filter(e => e !== B);
        a.render();
        out.sansB = t1.text;
        a.addEntity(B); a.render();
        out.revenu = t1.text;
        a.entities = a.entities.filter(e => e !== t1 && e !== t2 && e !== t3);
        a.render();
        return out;
    });
    ck('« AB+BC » s\'écrit avec une virgule et son unité', vivants.t1 === 'AB+BC = 8,00 cm', vivants.t1);
    ck('« √(AB²+BC²) » s\'écrit exactement quand on n\'a pas fixé les décimales',
       vivants.t2 === '√(AB²+BC²) = 4√2 cm', vivants.t2);
    ck('« aire(ABC) » porte les cm²', vivants.t3 === 'aire(ABC) = 8,0 cm²', vivants.t3);
    ck('le point effacé donne « = ? » et non un reste', /= \?$/.test(vivants.sansB), vivants.sansB);
    ck('le point revenu redonne la valeur', vivants.revenu === 'AB+BC = 8,00 cm', vivants.revenu);

    /* ==============================================================
       7. CE QUE COÛTE UNE ÉVALUATION
       ============================================================== */
    console.log('\n7. le coût');
    const cout = await page.evaluate(() => {
        const a = window.app, ctx = a.contexteCalcul();
        for (let i = 0; i < 3000; i++) a.evaluerDetail('AB+BC', ctx);      /* chauffe */
        const t0 = performance.now();
        for (let i = 0; i < 5000; i++) a.evaluerDetail('AB+BC', ctx);
        const avec = (performance.now() - t0) / 5000 * 1000;
        const t1 = performance.now();
        for (let i = 0; i < 5000; i++) a.evaluerDetail('√(AB²+BC²)');
        const sans = (performance.now() - t1) / 5000 * 1000;
        return { avec: +avec.toFixed(1), sans: +sans.toFixed(1) };
    });
    ck('une évaluation reste sous 80 µs', cout.avec < 80, cout.avec + ' µs (AB+BC)');
    ck('et sous 150 µs en relisant la feuille', cout.sans < 150, cout.sans + ' µs (√(AB²+BC²))');

    /* on rend la page comme on l'a trouvée */
    await page.evaluate(() => {
        const a = window.app;
        const i = document.getElementById('calcInput');
        if (i) { i.value = ''; a.calculate(); }
        if (a.isCalculatorOpen) a.toggleCalculator();
        a.entities = []; a.historyPast = [];
        a.render();
    });

    console.log('\n=== aucune erreur JS ===');
    ck('la page n\'a rien cassé', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));

    await nav.close();
    console.log(fail === 0 ? '\n=== tout passe ===' : `\n=== ${fail} ROUGE(S) ===`);
    process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('la sonde est tombée : ' + e.message); process.exit(1); });
