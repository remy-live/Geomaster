/* L'INSTRUMENT DÉCIDE, PAS LE MODE.
 *
 * « Mais du coup, quand on a le mode libre, on ne peut tracer des segments sur
 *   la règle quand on démarre de 0. J'aurais bien aimé. »
 *
 * Et avant cela : « Tu vois, dans la vraie vie on n'active pas un mode crayon
 * quand on veut être libre — on trace. »
 *
 * CE QUI ÉTAIT MESURÉ. Règle sortie, mine posée sur la graduation 0, glissée le
 * long du bord sur 300 px : le stylo libre laissait une `Annotation`. De
 * l'encre, et rien d'autre — pas de points, pas de longueur lue pendant le
 * geste, pas de crayon au rejeu. Le MÊME geste, outil segment en main, donnait
 * `Point`, `ToolAnimation(trace, ruler)`, `Segment`, `Point`. Pour obtenir un
 * trait à la règle il fallait éteindre le mode libre, tracer, le rallumer — un
 * aller-retour que personne ne fait avec une vraie règle, où la mine posée
 * contre le plastique ne peut tout simplement pas faire autre chose qu'un trait
 * droit.
 *
 * CE QUI EST EXIGÉ ICI. Le mode ne s'éteint pas : il s'efface le temps d'UN
 * trait, et revient de lui-même au doigt levé. Les deux moitiés comptent, et la
 * seconde autant que la première — un mode qu'on perd en traçant serait pire
 * que le détour qu'on remplace. La sonde vérifie donc, dans l'ordre :
 *
 *   — que le trait au bord de la règle est un VRAI segment, avec ses deux
 *     points et l'animation qui fera paraître le crayon au rejeu ;
 *   — qu'il démarre bien AU ZÉRO, puisque c'est de là qu'on mesure ;
 *   — que pendant le geste l'aperçu est celui du segment (élastique, longueur),
 *     et non une trace d'encre ;
 *   — que la touche du stylo RESTE allumée pendant l'emprunt : le mode n'est
 *     pas éteint, il laisse passer un trait ;
 *   — qu'au doigt levé la main levée est revenue ;
 *   — qu'à un centimètre de là, loin de la règle, le stylo écrit toujours ;
 *   — que le CORPS de la règle se déplace toujours sous la mine libre — une
 *     mine ne traverse pas le plastique, elle le pousse ;
 *   — que l'équerre fait pareil par son bord ;
 *   — que prendre un outil soi-même annule l'emprunt, pour qu'aucun trait resté
 *     en suspens ne garde la main levée en gage ;
 *   — et que la règle RANGÉE, le stylo redevient libre au même endroit : la
 *     règle de l'instrument ne vaut que s'il y a un instrument.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = process.env.GM_PAGE || ('file://' + path.resolve(__dirname, '..', 'index.html'));

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

(async () => {
    const nav = await chromium.launch();
    const p = await nav.newPage({ viewport: { width: 1400, height: 900 } });
    const erreurs = [];
    p.on('pageerror', (e) => erreurs.push(e.message));
    await p.goto(PAGE);
    await p.waitForFunction(() => window.app && window.app.entities, null, { timeout: 20000 });

    /* ---------- outillage ---------- */
    const pageDe = (quoi, u, v) => p.evaluate(([quoi, u, v]) => {
        const w = quoi === 'ruler' ? window.app.rulerWidget : window.app.setSquareWidget;
        const g = w.toGlobal(u, v);
        const rc = window.app.canvas.getBoundingClientRect();
        const vw = window.app.view;
        return { x: rc.left + vw.x + g.x * vw.zoom, y: rc.top + vw.y + g.y * vw.zoom };
    }, [quoi, u, v]);

    const geste = async (pts, pause) => {
        await p.mouse.move(pts[0].x, pts[0].y);
        await p.mouse.down();
        for (const q of pts.slice(1)) { await p.mouse.move(q.x, q.y); await p.waitForTimeout(10); }
        if (pause) await pause();
        await p.mouse.up();
        await p.waitForTimeout(200);
    };

    const traceSur = async (quoi, u0, v0, u1, v1, pause) => {
        const pts = [];
        for (let i = 0; i <= 16; i++) {
            pts.push(await pageDe(quoi, u0 + (u1 - u0) * i / 16, v0 + (v1 - v0) * i / 16));
        }
        await geste(pts, pause);
    };

    const vider = () => p.evaluate(() => { window.app.entities = []; window.app.render(); });
    const stylo = () => p.evaluate(() => { if (window.app.currentTool !== 'stylo') window.app.setTool('stylo'); });
    const bilan = () => p.evaluate(() => {
        const a = window.app, es = a.entities;
        const seg = es.find(e => e.constructor && e.constructor.name === 'Segment');
        const anim = es.find(e => e.constructor && e.constructor.name === 'ToolAnimation' && e.widgetType);
        return {
            types: es.map(e => (e.constructor ? e.constructor.name : '?')),
            outil: a.currentTool,
            emprunt: a.outilAvantInstrument || null,
            segment: !!seg,
            encre: es.some(e => e.constructor && e.constructor.name === 'Annotation'),
            instrument: anim ? anim.widgetType : null,
            bouts: seg ? [{ x: seg.p1.x, y: seg.p1.y }, { x: seg.p2.x, y: seg.p2.y }] : null,
        };
    });

    /* ====================================================================
       1. LE TRAIT AU BORD DE LA RÈGLE, MINE LIBRE
       ==================================================================== */
    console.log('\n=== 1. Le stylo libre, départ au 0, le long de la règle ===');
    await p.evaluate(() => { window.app.entrerTableau(); window.app.toggleWidget('ruler'); });
    await p.waitForTimeout(400);
    await stylo();
    await vider();

    let enCours = null;
    const bLit = () => p.evaluate(() => {
        const b = document.getElementById('gmTbStylo');
        return !!b && b.classList.contains('actif');
    });

    await traceSur('ruler', 4, -7, 300, -7, async () => {
        enCours = await p.evaluate(() => ({
            outil: window.app.currentTool,
            emprunt: window.app.outilAvantInstrument || null,
            tire: !!window.app.isDraggingCreation,
            encre: !!window.app.traitCroquis,
        }));
        enCours.lit = await p.evaluate(() => {
            const b = document.getElementById('gmTbStylo');
            return !!b && b.classList.contains('actif');
        });
    });

    const r1 = await bilan();
    ck('le geste laisse un vrai segment', r1.segment, r1.types.join(' + '));
    ck('aucune trace d\'encre à la place', !r1.encre, r1.encre ? 'une Annotation est là' : 'aucune Annotation');
    ck('le segment porte ses deux points',
        r1.types.filter(t => t === 'Point').length === 2,
        r1.types.filter(t => t === 'Point').length + ' point(s)');
    ck('l\'animation dit « tracé à la règle »', r1.instrument === 'ruler',
        'widgetType = ' + r1.instrument);

    /* le départ doit tomber sur le zéro : c'est de là qu'on mesure */
    const depart = r1.bouts ? await p.evaluate(([x, y]) => {
        const l = window.app.rulerWidget.toLocal(x, y);
        return { u: Math.round(l.x * 10) / 10, v: Math.round(l.y * 10) / 10 };
    }, [r1.bouts[0].x, r1.bouts[0].y]) : null;
    ck('le trait démarre au zéro de la règle',
        !!depart && Math.abs(depart.u) <= 10,
        depart ? `u = ${depart.u} px du zéro` : 'pas de segment');

    /* ====================================================================
       2. L'APERÇU PENDANT LE GESTE, ET LE MODE QUI REVIENT
       ==================================================================== */
    console.log('\n=== 2. Pendant le geste, et après ===');
    ck('pendant le geste, c\'est l\'aperçu du segment',
        !!enCours && enCours.outil === 'segment' && enCours.tire === true,
        enCours ? `outil=${enCours.outil} tire=${enCours.tire}` : 'rien relevé');
    ck('pendant le geste, aucune trace d\'encre en cours',
        !!enCours && enCours.encre === false,
        enCours ? 'traitCroquis = ' + enCours.encre : 'rien relevé');
    ck('la touche du stylo RESTE allumée pendant l\'emprunt',
        !!enCours && enCours.lit === true,
        enCours ? 'allumée = ' + enCours.lit : 'rien relevé');
    ck('au doigt levé, la main levée est revenue', r1.outil === 'stylo',
        'outil = ' + r1.outil);
    ck('et rien n\'est resté en gage', !r1.emprunt, 'emprunt = ' + r1.emprunt);
    ck('la touche du stylo est toujours allumée après', await bLit());

    /* ====================================================================
       3. LOIN DE LA RÈGLE, LE STYLO ÉCRIT TOUJOURS
       ==================================================================== */
    console.log('\n=== 3. Loin de la règle ===');
    await stylo();
    await vider();
    const a0 = await pageDe('ruler', 4, -7);
    const a1 = await pageDe('ruler', 300, -7);
    const loin = [];
    for (let i = 0; i <= 16; i++) {
        loin.push({ x: a0.x + (a1.x - a0.x) * i / 16, y: a0.y + 330 });
    }
    await geste(loin);
    const r3 = await bilan();
    ck('à 330 px de la règle, c\'est de l\'encre', r3.encre, r3.types.join(' + '));
    ck('et surtout pas un segment', !r3.segment);
    ck('le mode libre n\'a pas bougé', r3.outil === 'stylo' && !r3.emprunt,
        `outil=${r3.outil} emprunt=${r3.emprunt}`);

    /* ====================================================================
       4. LE CORPS DE LA RÈGLE SE DÉPLACE TOUJOURS
       ==================================================================== */
    console.log('\n=== 4. Le corps de la règle, sous la mine libre ===');
    await stylo();
    await vider();
    const pose = await p.evaluate(() => ({ x: window.app.rulerWidget.x, y: window.app.rulerWidget.y }));
    const m0 = await pageDe('ruler', 200, 40);
    await geste([m0, { x: m0.x + 30, y: m0.y + 30 }, { x: m0.x + 60, y: m0.y + 60 }]);
    const bouge = await p.evaluate(([x, y]) => {
        const w = window.app.rulerWidget;
        return Math.round(Math.hypot(w.x - x, w.y - y));
    }, [pose.x, pose.y]);
    const r4 = await bilan();
    ck('la règle s\'est bien déplacée', bouge > 40, bouge + ' px');
    ck('et aucun segment n\'a été tracé en la poussant', !r4.segment, r4.types.join(' + ') || 'rien');
    await p.evaluate(([x, y]) => { const w = window.app.rulerWidget; w.x = x; w.y = y; window.app.render(); }, [pose.x, pose.y]);

    /* ====================================================================
       5. L'ÉQUERRE FAIT PAREIL, PAR SON BORD
       ==================================================================== */
    console.log('\n=== 5. L\'équerre, LES DEUX CÔTÉS DE L\'ANGLE DROIT ===');
    await p.evaluate(() => { window.app.toggleWidget('ruler'); window.app.toggleWidget('setsquare'); });
    await p.waitForTimeout(300);
    const taille = () => p.evaluate(() => ({
        w: Math.round(window.app.setSquareWidget.width),
        h: Math.round(window.app.setSquareWidget.height),
    }));
    const remettre = () => p.evaluate(() => {
        const w = window.app.setSquareWidget; w.width = 400; w.height = 250; window.app.render();
    });

    await remettre(); await stylo(); await vider();
    await traceSur('setsquare', 40, -7, 300, -7);
    const r5 = await bilan();
    ck('le GRAND côté donne un segment', r5.segment, r5.types.join(' + '));
    ck('l\'animation dit « tracé à l\'équerre »', r5.instrument === 'setsquare',
        'widgetType = ' + r5.instrument);
    ck('et la main levée est revenue', r5.outil === 'stylo' && !r5.emprunt,
        `outil=${r5.outil} emprunt=${r5.emprunt}`);

    await remettre(); await stylo(); await vider();
    await traceSur('setsquare', -7, 40, -7, 200);
    const r5b = await bilan();
    ck('le PETIT côté donne un segment lui aussi', r5b.segment, r5b.types.join(' + '));
    ck('et son animation dit aussi « équerre »', r5b.instrument === 'setsquare',
        'widgetType = ' + r5b.instrument);

    /* LE BOUT DE CHAQUE CÔTÉ. Mesuré avant : les poignées d'agrandissement
       sont des disques de 30 px centrés sur les bouts, et la moitié de chaque
       disque débordait du côté de la feuille. Mine posée à u = 385 sur 400 et
       glissée vers l'intérieur : l'équerre passait de 400 à 200 px de large,
       sans rien tracer. On voulait un trait, on rétrécissait son instrument. */
    await remettre(); await stylo(); await vider();
    await traceSur('setsquare', 385, -8, 150, -8);
    const r5c = await bilan();
    const t5c = await taille();
    ck('le grand côté se trace jusqu\'au BOUT', r5c.segment, r5c.types.join(' + '));
    ck('et l\'équerre n\'a pas rétréci en route', t5c.w === 400, t5c.w + ' px de large');

    await remettre(); await stylo(); await vider();
    await traceSur('setsquare', -8, 240, -8, 80);
    const r5d = await bilan();
    const t5d = await taille();
    ck('le petit côté se trace jusqu\'au BOUT', r5d.segment, r5d.types.join(' + '));
    ck('et l\'équerre n\'a pas raccourci en route', t5d.h === 250, t5d.h + ' px de haut');

    /* ET LA POIGNÉE DOIT MARCHER ENCORE : elle garde tout son disque du côté du
       triangle. Une correction qui l'aurait emportée coûterait plus qu'elle ne
       rapporte — on ne peut plus agrandir son équerre. */
    await remettre();
    await p.evaluate(() => window.app.setTool('move'));
    const g5 = await pageDe('setsquare', 395, 15);
    await geste([g5, { x: g5.x - 60, y: g5.y }, { x: g5.x - 120, y: g5.y }]);
    const t5e = await taille();
    ck('la poignée agrandit toujours, prise côté triangle', t5e.w < 340,
        t5e.w + ' px de large');
    await remettre();

    /* ====================================================================
       6. PRENDRE UN OUTIL ANNULE L'EMPRUNT
       ==================================================================== */
    console.log('\n=== 6. Prendre un outil pendant l\'emprunt ===');
    const apresChoix = await p.evaluate(() => {
        const a = window.app;
        a.outilAvantInstrument = 'stylo';
        a.setTool('circle');
        return { outil: a.currentTool, emprunt: a.outilAvantInstrument || null };
    });
    ck('l\'emprunt est annulé par un choix explicite', !apresChoix.emprunt,
        'emprunt = ' + apresChoix.emprunt);
    ck('et c\'est l\'outil choisi qui reste', apresChoix.outil === 'circle',
        'outil = ' + apresChoix.outil);

    /* ====================================================================
       7. RÈGLE RANGÉE : LE STYLO REDEVIENT LIBRE AU MÊME ENDROIT
       ==================================================================== */
    console.log('\n=== 7. Sans instrument, rien ne décide ===');
    await p.evaluate(() => { window.app.toggleWidget('setsquare'); window.app.toggleWidget('ruler'); });
    await p.waitForTimeout(300);
    const chemin = [];
    for (let i = 0; i <= 16; i++) chemin.push(await pageDe('ruler', 4 + 296 * i / 16, -7));
    await p.evaluate(() => { window.app.toggleWidget('ruler'); });   // on la range
    await p.waitForTimeout(300);
    await stylo();
    await vider();
    await geste(chemin);
    const r7 = await bilan();
    ck('la règle rangée, le même geste écrit à l\'encre', r7.encre, r7.types.join(' + '));
    ck('et ne trace aucun segment', !r7.segment);

    /* ====================================================================
       8. HORS DU TABLEAU, DANS L'ÉDITEUR, LA MÊME RÈGLE
       ==================================================================== */
    console.log('\n=== 8. Dans l\'éditeur aussi ===');
    await p.evaluate(() => {
        const a = window.app;
        if (a.modeTableau && a.quitterTableau) a.quitterTableau();
        else if (a.modeTableau && a.entrerTableau) a.entrerTableau();
    });
    await p.waitForTimeout(400);
    const dansEditeur = await p.evaluate(() => !window.app.modeTableau);
    await p.evaluate(() => { if (!window.app.activeWidgets.ruler) window.app.toggleWidget('ruler'); });
    await p.waitForTimeout(300);
    await stylo();
    await vider();
    await traceSur('ruler', 4, -7, 300, -7);
    const r8 = await bilan();
    ck('on est bien sorti du mode tableau', dansEditeur, 'modeTableau = ' + !dansEditeur);
    ck('dans l\'éditeur aussi, l\'instrument décide', r8.segment, r8.types.join(' + '));
    ck('et la main levée revient', r8.outil === 'stylo' && !r8.emprunt,
        `outil=${r8.outil} emprunt=${r8.emprunt}`);

    /* ====================================================================
       9. LA CIBLE FANTÔME
       « Quand le stylo libre s'approche du 0 de la règle ou de l'équerre, il
         faut voir la cible fantôme pour comprendre qu'on peut tracer. »
       Mesuré avant : au survol du bord, mine libre en main, la toile était
       RIGOUREUSEMENT identique — pas un pixel ne changeait. La règle existait
       et ne se voyait nulle part. On compare donc des IMAGES, puisque c'est
       d'images qu'il s'agit : la même zone de toile, loin du bord et près du
       bord.
       ==================================================================== */
    console.log('\n=== 9. La cible fantôme ===');
    await p.evaluate(() => {
        const a = window.app;
        if (a.activeWidgets.setsquare) a.toggleWidget('setsquare');
        if (!a.activeWidgets.ruler) a.toggleWidget('ruler');
        a.entities = []; a.render();
    });
    await p.waitForTimeout(350);
    await stylo();

    const cadre = await p.evaluate(() => {
        const w = window.app.rulerWidget;
        const rc = window.app.canvas.getBoundingClientRect();
        const vw = window.app.view;
        const g = w.toGlobal(0, 0);
        const px = rc.left + vw.x + g.x * vw.zoom;
        const py = rc.top + vw.y + g.y * vw.zoom;
        return { x: Math.round(px - 60), y: Math.round(py - 90), width: 320, height: 180 };
    });

    const auLoin = await pageDe('ruler', 200, -300);
    await p.mouse.move(auLoin.x, auLoin.y);
    await p.waitForTimeout(220);
    const imgVide = await p.screenshot({ clip: cadre });

    const auZero = await pageDe('ruler', 14, -9);
    await p.mouse.move(auZero.x, auZero.y);
    await p.waitForTimeout(250);
    const imgCible = await p.screenshot({ clip: cadre });
    ck('au survol du zéro, quelque chose paraît',
        Buffer.compare(imgVide, imgCible) !== 0,
        Buffer.compare(imgVide, imgCible) !== 0 ? 'la toile a changé' : 'pas un pixel');

    const c9 = await p.evaluate(() => {
        const c = window.app.cibleSurvol;
        if (!c) return null;
        const w = c.widget;
        const l = w.toLocal(c.point.x, c.point.y);
        return { type: c.type, axe: c.axe, u: Math.round(l.x), v: Math.round(l.y),
                 long: Math.round(Math.hypot(c.bord[1].x - c.bord[0].x, c.bord[1].y - c.bord[0].y)) };
    });
    ck('la cible se pose SUR le bord de la règle',
        !!c9 && Math.abs(c9.v) < 1,
        c9 ? `à ${c9.v} px du bord, u = ${c9.u}` : 'aucune cible');
    ck('et elle montre un bout de ce bord',
        !!c9 && c9.long > 20, c9 ? c9.long + ' px de long' : 'aucune cible');

    await p.mouse.move(auLoin.x, auLoin.y);
    await p.waitForTimeout(250);
    const imgEteinte = await p.screenshot({ clip: cadre });
    ck('elle s\'éteint quand on s\'éloigne',
        Buffer.compare(imgVide, imgEteinte) === 0,
        Buffer.compare(imgVide, imgEteinte) === 0 ? 'toile revenue à l\'identique' : 'il reste quelque chose');

    /* Elle n'appartient qu'à la main levée : l'outil segment n'a rien à
       annoncer, il TRACE des segments, c'est son nom. */
    await p.evaluate(() => window.app.setTool('segment'));
    await p.mouse.move(auZero.x, auZero.y);
    await p.waitForTimeout(250);
    const imgSegment = await p.screenshot({ clip: cadre });
    ck('aucune cible avec l\'outil segment en main',
        Buffer.compare(imgVide, imgSegment) === 0);

    /* LA CIBLE NE MENT PAS : partout où elle paraît, l'appui trace ; partout
       où elle ne paraît pas, il ne trace pas. C'est le seul contrat qui
       compte — une cible qui promet à côté est pire que pas de cible. */
    await stylo();
    const accord = await p.evaluate(() => {
        const a = window.app, w = a.rulerWidget, faux = [];
        /* UNE SONDE DOIT ÉCHOUER, PAS PLANTER. Sur une version qui n'a pas
           encore la cible, cette fonction n'existe pas : l'appel jetait une
           exception et emportait TOUTE la sonde — les contrôles d'après
           n'étaient même plus posés. Un manque se raconte ; il ne tue pas. */
        if (typeof a.cibleInstrument !== 'function') {
            return { absente: true, testes: 0, nb: 1, faux: [] };
        }
        for (let u = -70; u <= 470; u += 10) {
            for (const v of [-25, -14, -6, 4, 12, 30]) {
                const g = w.toGlobal(u, v);
                const dit = !!a.cibleInstrument(g.x, g.y);
                /* ce que handlePointerDown ferait, par le même chemin */
                let pris = false;
                const map = { ruler: a.rulerWidget, setsquare: a.setSquareWidget,
                              protractor: a.protractorWidget, compass: a.compassWidget };
                for (const t of a.widgetZOrder) {
                    if (!a.activeWidgets[t]) continue;
                    const ww = map[t];
                    if (ww && ww.getHitZone(g.x, g.y)) { pris = true; break; }
                }
                const trace = !pris && !!a.getNearbyWidget(g.x, g.y);
                if (dit !== trace) faux.push({ u, v, dit, trace });
            }
        }
        return { testes: 55 * 6, faux: faux.slice(0, 5), nb: faux.length };
    });
    ck('la cible dit vrai partout où on l\'a demandée',
        !accord.absente && accord.nb === 0,
        accord.absente ? 'cibleInstrument() n\'existe pas sur cette version'
            : `${accord.testes - accord.nb}/${accord.testes} points d'accord`
              + (accord.nb ? ' — ex. ' + JSON.stringify(accord.faux[0]) : ''));

    /* ---------- aucune exception en route ---------- */
    console.log('\n=== 10. Aucune exception ===');
    ck('la page n\'a lancé aucune erreur', erreurs.length === 0,
        erreurs.length ? erreurs.slice(0, 3).join(' | ') : 'silence');

    await nav.close();
    console.log(fail ? `\n\x1b[31m${fail} contrôle(s) en échec\x1b[0m` : '\n\x1b[32mTOUT VERT\x1b[0m');
    process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('\x1b[31m✗ la sonde a planté : ' + e.message + '\x1b[0m'); process.exit(1); });
