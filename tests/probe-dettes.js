/* LES PETITES DETTES, RÉPARÉES EN UNE FOIS.
 *
 * « Le 3, le 4, et réparer les erreurs en une fois. »
 *
 * Quatre dettes sans rapport entre elles, qui n'avaient qu'un point commun :
 * chacune était trop petite pour mériter son commit, et toutes ensemble
 * faisaient une interface qui se laisse aller. CE QUI SE MESURE ICI :
 *
 * 1. LA COCHE DE VALIDATION N'EST JAMAIS SEULE SUR SA RANGÉE. Mesuré à 380 px
 *    avec dix favoris : la barre du texte faisait QUATRE rangées et 140 px —
 *    rangée 1 les réglages, rangée 2 le bouton « ∉ ≤ » tout seul, rangée 3 les
 *    dix favoris et « x² », rangée 4 la coche TOUTE SEULE. Sur un téléphone de
 *    820 px de haut, c'est 17 % de la feuille mangés par une barre, pour un
 *    seul bouton sur la dernière ligne.
 *
 *    DEUX CORRECTIFS MESURÉS FAUX AVANT LE BON, et c'est pour ça qu'on mesure :
 *    laisser la zone des favoris se replier (flex-wrap seul) ne change RIEN —
 *    elle n'est pas comprimée, elle est seule sur sa ligne et y tient ; la
 *    faire rétrécir (flex: 1 1 0) gagne 34 px à 380 px mais en PERD 56 à 320,
 *    où elle se replie en colonne. Le bon renvoie les favoris EN DERNIER : la
 *    coche reste avec les boutons de contrôle.
 *
 *    LES DEUX MOITIÉS COMPTENT. Une sonde qui n'exigerait que « la coche n'est
 *    pas seule » resterait verte si l'on supprimait les favoris ; une sonde qui
 *    ne mesurerait que les dix favoris laisserait pourrir les cas à 0, 3 et 6,
 *    qui sont le quotidien. On mesure donc les quatre comptes à deux largeurs,
 *    et l'on exige qu'AUCUN cas ne soit pire qu'avant.
 *
 *    ET LES RANGÉES SE COMPTENT PAR CHEVAUCHEMENT, pas par ordonnée. Ma
 *    première mesure groupait les boutons par leur « top » exact et annonçait
 *    CINQ rangées là où la capture d'écran en montre quatre : deux boutons de
 *    hauteurs différentes sur une même rangée n'ont pas le même haut. La sonde
 *    mesurait ma méthode, pas la barre.
 *
 * 2. DEUX FLÈCHES DEUX FOIS PLUS PETITES QUE LEUR VOISINE. La barre de rejeu
 *    écrivait ses boutons d'étape avec ⏴ et ⏵ (U+23F4 et U+23F5, bloc
 *    « Miscellaneous Technical »), qu'Arial n'a pas : ils tombaient sur une
 *    police de secours. Mesuré DANS LA BARRE, même police 18 px : ⏴ et ⏵
 *    avançaient de 9 px quand le ▶ d'à côté en prend 16,5. Les vingt-cinq
 *    autres flèches de l'application écrivent déjà ◀ et ▶ (U+25C0, U+25B6).
 *    On ne mesure pas « le caractère est absent de la police » — on ne peut pas
 *    le savoir d'ici — on mesure ce qui se voit : une flèche de la même barre
 *    ne doit pas se dessiner moitié moins large que sa voisine.
 *
 * 3. UN NOM D'HABILLAGE NE PORTE PAS DE MILLÉSIME. « Trend 2025 🎨 » : on est
 *    en décembre 2026, c'est la tendance de l'an dernier. (Ce n'est PAS une
 *    question d'anglais : « Pop Art 🍭 » et « Blue Lagoon 🌊 » restent, et ne
 *    vieillissent pas.) LA MOITIÉ QUI COMPTE est la clé : le nom affiché
 *    change, mais c'est `trend2025` qui dort dans le localStorage des élèves,
 *    et elle doit continuer de choisir le bon habillage.
 *
 * 4. LE CODE MORT EST PARTI, ET LUI SEUL. Sept méthodes n'étaient appelées de
 *    nulle part — ni dans index.html, ni dans les sondes. TROIS CANDIDATS SUR
 *    DIX N'EN ÉTAIENT PAS, et la sonde les protège maintenant nommément :
 *    `versRepere` est appelé par probe-repere.js, `trous` par
 *    probe-designation.js — ce sont des API de sonde, invisibles à un comptage
 *    d'appels dans index.html seul — et `applyCrop` est mort mais documenté
 *    comme tel, son dessin de poignées et ses six modes de glissement vivant
 *    ailleurs : l'ôter est une autre opération.
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..');
const PAGE = 'file://' + path.resolve(RACINE, 'index.html');

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

const DIX = ['∈', '∉', '≤', '≥', 'π', '∠', '√', '≠', '∞', '∥'];

(async () => {
    const nav = await chromium.launch();
    const erreurs = [];

    /* LA BARRE DU TEXTE, PAR LE GESTE ENTIER : outil texte, clic sur la
       feuille. Ouvrir la barre à la main en forçant son display mesurerait un
       affichage que personne n'obtient jamais. */
    const barre = async (large, favoris) => {
        const p = await nav.newPage({ viewport: { width: large, height: 820 } });
        p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 100)));
        await p.addInitScript((f) => {
            try { localStorage.setItem('gm_symboles_favoris', JSON.stringify(f)); } catch (e) { }
        }, favoris);
        await p.goto(PAGE);
        await p.waitForFunction(() => window.app && Array.isArray(window.app.entities),
            null, { timeout: 30000 });
        const ou = await p.evaluate(() => {
            const a = window.app;
            a.entities = []; a.historyPast = [];
            a.setTool('text');
            const r = a.canvas.getBoundingClientRect();
            return { x: r.left + 200 * a.view.zoom + a.view.x, y: r.top + 200 * a.view.zoom + a.view.y };
        });
        await p.mouse.click(ou.x, ou.y);
        await p.waitForTimeout(300);
        const m = await p.evaluate(() => {
            if (window.app.majFavorisBarre) window.app.majFavorisBarre();
            const bar = document.getElementById('textFormatToolbar');
            if (!bar) return { manque: 'textFormatToolbar' };
            const vus = [...bar.querySelectorAll('button, input, select')].map((x) => {
                const r = x.getBoundingClientRect();
                return { id: x.id || x.getAttribute('data-favori') || '·', haut: r.top, bas: r.bottom };
            }).filter((x) => x.bas > x.haut);
            vus.sort((a, c) => a.haut - c.haut);
            const rangs = [];
            for (const v of vus) {
                const r = rangs.find((r) => v.haut < r.bas - 2 && v.bas > r.haut + 2);
                if (r) { r.haut = Math.min(r.haut, v.haut); r.bas = Math.max(r.bas, v.bas); r.ids.push(v.id); }
                else rangs.push({ haut: v.haut, bas: v.bas, ids: [v.id] });
            }
            const i = rangs.findIndex((r) => r.ids.includes('btnValiderTexte'));
            return {
                ouvert: getComputedStyle(bar).display !== 'none',
                rangees: rangs.length,
                hauteur: Math.round(bar.getBoundingClientRect().height),
                cocheLa: i >= 0,
                cocheSeule: i >= 0 && rangs[i].ids.length === 1,
                voisins: i >= 0 ? rangs[i].ids.filter((x) => x !== 'btnValiderTexte').join(' ') : ''
            };
        });
        await p.close();
        return m;
    };

    console.log('\n1. la barre du texte : la coche n\'est jamais seule sur sa rangée');
    const CAS = [[380, 0], [380, 3], [380, 6], [380, 10], [320, 3], [320, 6], [320, 10]];
    const seules = [];
    const hauteurs = [];
    for (const [large, n] of CAS) {
        const m = await barre(large, DIX.slice(0, n));
        if (m.manque) { ck(`barre à ${large} px avec ${n} favoris`, false, m.manque); continue; }
        hauteurs.push(`${large}/${n} : ${m.rangees} rangées, ${m.hauteur} px`);
        ck(`  ${large} px, ${n} favoris — ${m.rangees} rangées, ${m.hauteur} px`,
            m.ouvert && m.cocheLa && !m.cocheSeule,
            m.cocheSeule ? 'LA COCHE EST SEULE' : ('avec ' + (m.voisins || '—')));
        if (m.cocheSeule) seules.push(`${large}/${n}`);
        /* LA HAUTEUR AUSSI : la coche accompagnée au prix d'une barre plus
           haute serait un marché de dupe. Avant : 140 px à 380/10. */
        if (large === 380 && n === 10)
            ck('  et la barre a maigri à 380 px avec dix favoris (140 px avant)',
                m.hauteur <= 115, m.hauteur + ' px');
    }
    ck('AUCUN des sept cas ne laisse la coche seule', seules.length === 0, seules.join(' | '));

    console.log('\n2. les flèches de la barre de rejeu, dans leur propre barre');
    const p2 = await nav.newPage({ viewport: { width: 1280, height: 800 } });
    p2.on('pageerror', (e) => erreurs.push(String(e).slice(0, 100)));
    await p2.goto(PAGE);
    await p2.waitForFunction(() => window.app, null, { timeout: 30000 });
    const fleches = await p2.evaluate(() => {
        const avance = (id) => {
            const e = document.getElementById(id);
            if (!e) return null;
            const st = getComputedStyle(e);
            const c = document.createElement('canvas').getContext('2d');
            c.font = st.fontSize + ' ' + st.fontFamily;
            const t = e.textContent.trim();
            return { t, px: +c.measureText(t).width.toFixed(2) };
        };
        return {
            prev: avance('btnStepPrev'), play: avance('btnPlay'), next: avance('btnStepNext'),
            tbPrev: avance('gmTbPrev'), tbNext: avance('gmTbNext'),
            vieux: (document.body.innerHTML.match(/[⏴⏵]/g) || []).length
        };
    });
    ck('les trois boutons de la barre de rejeu existent',
        !!(fleches.prev && fleches.play && fleches.next));
    if (fleches.prev && fleches.play && fleches.next) {
        const ecart = (a) => Math.abs(a.px - fleches.play.px);
        ck(`« précédent » se dessine comme son voisin ▶ (${fleches.play.px} px)`,
            ecart(fleches.prev) < 2, `${fleches.prev.t} = ${fleches.prev.px} px`);
        ck('« suivant » aussi', ecart(fleches.next) < 2,
            `${fleches.next.t} = ${fleches.next.px} px`);
    }
    ck('plus un seul ⏴ ni ⏵ dans la page', fleches.vieux === 0, fleches.vieux + ' restant(s)');
    if (fleches.tbPrev && fleches.tbNext)
        ck('et la barre du tableau non plus',
            !/[⏴⏵]/.test(fleches.tbPrev.t + fleches.tbNext.t),
            fleches.tbPrev.t + ' ' + fleches.tbNext.t);

    console.log('\n3. l\'habillage : le nom change, la clé reste');
    const habit = await p2.evaluate(() => {
        if (!window.choisirLHabillageDInstruments) return { manque: 'choisirLHabillageDInstruments' };
        window.choisirLHabillageDInstruments('trend2025');
        const bac = document.getElementById('fa-habits');
        const noms = bac ? [...bac.querySelectorAll('.fa-nom')].map((x) => x.textContent) : [];
        let cle = null;
        try { cle = localStorage.getItem('geoToolStyle'); } catch (e) { }
        return { cle, noms, choisi: !!(window.ToolStyle && window.ToolStyle.name) };
    });
    ck('la clé « trend2025 » choisit toujours son habillage', habit.cle === 'trend2025', habit.cle);
    ck('les neuf habillages sont nommés', (habit.noms || []).length >= 9,
        String((habit.noms || []).length));
    const millesime = (habit.noms || []).filter((n) => /\b(?:19|20)\d\d\b/.test(n));
    ck('aucun nom d\'habillage ne porte de millésime', millesime.length === 0,
        millesime.join(' | '));

    console.log('\n4. le code mort est parti, et lui seul');
    const html = fs.readFileSync(path.resolve(RACINE, 'index.html'), 'utf8');
    const MORTS = ['prefixePolice', 'curseurTableau', 'basculerSansPoints', 'autoCodeSegments',
        'ecrireProgramme', 'basculerEnonceLibre', 'arreterTransformation'];
    const restants = MORTS.filter((n) => html.indexOf(n) >= 0);
    ck('les sept méthodes mortes ont disparu', restants.length === 0, restants.join(' | '));
    /* LES GARDÉS, NOMMÉMENT. Un comptage d'appels dans index.html seul les
       aurait déclarés morts : ils sont appelés depuis les sondes. */
    const GARDES = [['versRepere', 'probe-repere.js'], ['trous', 'probe-designation.js']];
    for (const [nom, sonde] of GARDES) {
        const dansLaPage = html.indexOf(nom + '(') >= 0;
        const dansLaSonde = fs.readFileSync(path.resolve(__dirname, sonde), 'utf8').indexOf(nom + '(') >= 0;
        ck(`« ${nom} » est gardé : ${sonde} l'appelle`, dansLaPage && dansLaSonde,
            (dansLaPage ? '' : 'absent de la page ') + (dansLaSonde ? '' : 'absent de la sonde'));
    }
    ck('« applyCrop » est gardé avec son dessin de poignées',
        html.indexOf('applyCrop') >= 0 && html.indexOf('crop-nw') >= 0);

    const vivant = await p2.evaluate(() => ({
        app: !!window.app, entites: Array.isArray(window.app && window.app.entities),
        trace: (() => {
            try {
                window.app.entities = [];
                window.app.cslLirePhrase('Trace le cercle de centre A et de rayon 3 cm');
                return window.app.entities.length;
            } catch (e) { return 'LEVÉE ' + String(e).slice(0, 60); }
        })()
    }));
    ck('l\'application vit encore et trace', vivant.app && vivant.entites
        && typeof vivant.trace === 'number' && vivant.trace > 0, String(vivant.trace));

    ck('aucune erreur de page', erreurs.length === 0, erreurs.slice(0, 2).join(' | ') || 'rien');
    console.log('\n   hauteurs mesurées : ' + hauteurs.join(' · '));
    await p2.close();
    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
