/* ======================================================================
   UNE CROIX QU'ON NE PEUT PAS CLIQUER N'EST PAS UNE CROIX

   « La calculatrice ne se ferme pas. » — « Et aussi la modale doit bien
   être au-dessus, tout à l'heure elle était sous la modale de style. »

   DEUX DÉFAUTS EMPILÉS, ET LE PREMIER CACHAIT LE SECOND.

   (1) LE RECOUVREMENT. Mesuré, calculatrice ouverte :

           #calcPanel          x 1068 → 1380   y  70 → 618   z-index 5000
           #stylePalettePanel  x 1328 → 1380   y  60 → 294   z-index 5000
           la croix est en (1356, 91)
           elementFromPoint(1356, 91) → puceCouleurRond

       Sept fenêtres flottantes, toutes à 5000. À z-index égal, c'est
       l'ORDRE DANS LE DOCUMENT qui tranche, et la palette vient après :
       elle recouvrait la croix d'une fenêtre ouverte APRÈS elle.

   (2) LA CAPTURE DU POINTEUR. Le clic atteignait enfin la croix, et la
       calculatrice ne se fermait toujours pas : l'en-tête capture le
       pointeur pour le glisser-déposer, donc le relâchement lui revient et
       le navigateur ne fabrique JAMAIS de « click » sur le bouton. Mesuré :
       l'événement était reçu par « panel-header », pas par « close-btn ».

   LE REMÈDE ÉTAIT DÉJÀ ÉCRIT DEUX FOIS DANS CE FICHIER, avec sa raison —
   « c'est le défaut qui avait rendu la croix des consignes inopérante » —
   et manquait à deux poignées sur quatre. Un correctif qu'on réécrit à la
   main à chaque poignée est un correctif qu'on oubliera ; la section 5 en
   fait une règle mesurée au lieu d'une consigne.

   ET MON PREMIER TEST DISAIT « ÇA MARCHE ». Il appelait « .click() » en
   JavaScript, qui traverse les recouvrements ET ne dépend pas de la
   capture du pointeur. Les deux défauts lui étaient invisibles. Cette
   sonde clique donc À LA SOURIS, aux coordonnées — mesurer l'artefact, pas
   la méthode.

   CE QU'ELLE FIXE SANS LE RÉPARER : la croix de la palette de style est en
   « display:none » tant que la palette est repliée. C'est voulu — on ne
   ferme pas ce qui tient en cinquante pixels — et la section 6 le fixe
   pour qu'on sache le jour où cela change.

   A/B contre la version d'avant : 5 rouges, sans planter.
   ====================================================================== */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
let fail = 0;
const ck = (nom, ok, detail) => {
    if (!ok) fail++;
    console.log((ok ? '  ok   ' : '  RATÉ ') + nom + (detail ? ' — ' + detail : ''));
};

(async () => {
    const navigateur = await chromium.launch({ executablePath: process.env.GM_CHROME || undefined, args: ['--no-sandbox'] });
    const p = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
    p.on('pageerror', e => { console.log('  ERREUR DE PAGE : ' + String(e).slice(0, 160)); fail++; });
    await p.goto(PAGE);
    await p.waitForTimeout(2400);

    const affiche = (id) => p.evaluate((i) => {
        const e = document.getElementById(i);
        return e ? getComputedStyle(e).display : 'ABSENT';
    }, id);

    /* 1. LA CROIX DE LA CALCULATRICE FERME LA CALCULATRICE, À LA SOURIS. */
    console.log('\n1. la croix de la calculatrice, cliquée à la souris');
    await p.evaluate(() => app.toggleCalculator());
    await p.waitForTimeout(400);
    ck('la calculatrice s\'ouvre', (await affiche('calcPanel')) === 'flex');
    let empeche = '';
    try { await p.click('#calcHeader .close-btn', { timeout: 4000 }); }
    catch (e) { empeche = 'le clic n\'a pas pu aboutir (recouvrement)'; }
    await p.waitForTimeout(400);
    ck('le clic atteint la croix', empeche === '', empeche);
    ck('et la calculatrice se ferme', (await affiche('calcPanel')) === 'none');

    /* ---------------------------------------------------------------
       2. LA FENÊTRE DE DEVANT N'A AUCUN BOUTON RECOUVERT.
       J'avais d'abord exigé que PLUS AUCUN bouton ne soit recouvert, et
       la sonde a eu raison de moi : quand deux fenêtres se chevauchent,
       celle de derrière a forcément des boutons sous l'autre — c'est ce
       que « derrière » veut dire. Exiger le contraire aurait interdit le
       chevauchement, pas le défaut. Ce qu'on exige est que celle qu'on a
       devant les yeux réponde entièrement.
       On ne regarde pas un pixel de dessin : on demande au navigateur QUI
       recevrait le clic. C'est la seule question qui compte. */
    console.log('\n2. la fenêtre de devant n\'a aucun bouton recouvert');
    await p.evaluate(() => {
        app.toggleCalculator();
        try { app.toggleInstructions(); } catch (e) { }
        try { app.toggleInstrumentsDock(); } catch (e) { }
    });
    await p.waitForTimeout(600);
    const couvertes = await p.evaluate(() => {
        const out = [];
        const ouvertes = [...document.querySelectorAll('.floating-window')]
            .filter(f => getComputedStyle(f).display !== 'none');
        const plan = (f) => parseInt(f.style.zIndex || getComputedStyle(f).zIndex, 10) || 0;
        const devant = ouvertes.sort((a, b) => plan(b) - plan(a))[0];
        for (const f of (devant ? [devant] : [])) {
            {
            for (const b of f.querySelectorAll('button')) {
                const r = b.getBoundingClientRect();
                if (r.width < 3 || r.height < 3) continue;
                const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                if (!e || (!f.contains(e) && e !== f)) {
                    out.push((f.id || f.className) + ' › ' + (b.className || b.textContent).slice(0, 14)
                        + ' recouvert par ' + (e ? (e.id || e.className || e.tagName) : 'rien'));
                }
            }
            }
        }
        return out;
    });
    ck('la fenêtre de devant reçoit tous ses clics', couvertes.length === 0,
        couvertes.slice(0, 3).join(' | ') || 'aucun recouvrement');

    /* 3. LA FENÊTRE QU'ON TOUCHE PASSE DEVANT. */
    console.log('\n3. la fenêtre qu\'on touche passe devant');
    const plan = (id) => p.evaluate((i) => {
        const e = document.getElementById(i);
        return e ? parseInt(e.style.zIndex || getComputedStyle(e).zIndex, 10) || 0 : -1;
    }, id);
    ck('la calculatrice, ouverte en dernier, est devant la palette',
        (await plan('calcPanel')) > (await plan('stylePalettePanel')),
        (await plan('calcPanel')) + ' vs ' + (await plan('stylePalettePanel')));
    /* On touche l'autre : elle doit repasser devant. */
    const poignee = await p.evaluate(() => {
        const h = document.getElementById('paletteHandle');
        if (!h) return null;
        const r = h.getBoundingClientRect();
        return { x: r.left + 8, y: r.top + r.height / 2 };
    });
    if (poignee) {
        await p.mouse.move(poignee.x, poignee.y);
        await p.mouse.down(); await p.mouse.up();
        await p.waitForTimeout(300);
        ck('touchée, la palette repasse devant la calculatrice',
            (await plan('stylePalettePanel')) > (await plan('calcPanel')),
            (await plan('stylePalettePanel')) + ' vs ' + (await plan('calcPanel')));
    } else {
        ck('touchée, la palette repasse devant la calculatrice', false, 'poignée absente');
    }

    /* 4. LE GLISSER N'A PAS ÉTÉ CASSÉ PAR LE GARDE-FOU. */
    console.log('\n4. le glisser marche encore');
    const ou = () => p.evaluate(() => {
        const r = document.getElementById('calcPanel').getBoundingClientRect();
        return { x: Math.round(r.left), y: Math.round(r.top) };
    });
    const a = await ou();
    const tete = await p.evaluate(() => {
        const r = document.getElementById('calcHeader').getBoundingClientRect();
        return { x: r.left + 30, y: r.top + r.height / 2 };
    });
    await p.mouse.move(tete.x, tete.y);
    await p.mouse.down();
    await p.mouse.move(tete.x - 160, tete.y + 120, { steps: 10 });
    await p.mouse.up();
    await p.waitForTimeout(300);
    const c = await ou();
    ck('la calculatrice suit la poignée', Math.abs((c.x - a.x) + 160) < 6 && Math.abs((c.y - a.y) - 120) < 6,
        'déplacement ' + (c.x - a.x) + ',' + (c.y - a.y) + ' pour -160,120');

    /* ---------------------------------------------------------------
       5. UN GLISSER NE COMMENCE JAMAIS SUR UNE COMMANDE.
       C'est la règle, et non le correctif : on APPUIE sur la croix et on
       tire. Si la fenêtre suit, c'est que la poignée a pris la main sur
       le bouton — et le clic, lui, n'arrivera jamais. */
    console.log('\n5. appuyer sur une commande ne déplace pas la fenêtre');
    const avant = await ou();
    const croix = await p.evaluate(() => {
        const b = document.querySelector('#calcHeader .close-btn');
        const r = b.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await p.mouse.move(croix.x, croix.y);
    await p.mouse.down();
    await p.mouse.move(croix.x - 120, croix.y + 90, { steps: 8 });
    const pendant = await ou();
    await p.mouse.up();
    await p.waitForTimeout(300);
    ck('tirer depuis la croix ne déplace rien',
        pendant.x === avant.x && pendant.y === avant.y,
        'avant ' + avant.x + ',' + avant.y + ' pendant ' + pendant.x + ',' + pendant.y);

    /* 6. CE QUI EST VOLONTAIRE, ET QU'ON FIXE POUR LE SAVOIR.
       Repliée, la palette ne montre pas sa croix : sur 50 px, une croix
       posée contre le bord droit recouvre la poignée centrée, et les
       couper en deux cibles de 25 px est la moitié de ce qu'un doigt sait
       viser. On la referme par le bouton de la barre du haut.

       CETTE SECTION A CHANGÉ DEUX FOIS DE FORME EN UNE JOURNÉE, parce que
       la palette a déménagé dans une fenêtre puis en est revenue. Elle
       exige maintenant les DEUX MOITIÉS : que la croix soit cachée là où
       elle gênerait, et qu'il reste un chemin pour fermer — sans quoi
       l'absence de croix serait une impasse et non un choix. */
    console.log('\n6. la croix de la palette repliée est cachée, à dessein');
    const repliee = await p.evaluate(() => {
        const pan = document.getElementById('stylePalettePanel');
        if (!pan) return { absente: true };
        if (!pan.classList.contains('repliee') && app.basculerPliagePalette) app.basculerPliagePalette(true);
        const b = pan.querySelector('.close-palette');
        return { absente: false,
                 croix: b ? getComputedStyle(b).display : 'CROIX ABSENTE',
                 large: Math.round(pan.getBoundingClientRect().width) };
    });
    ck('la palette est là, et étroite',
        repliee.absente === false && repliee.large <= 56, JSON.stringify(repliee));
    ck('repliée, elle ne montre pas de croix', repliee.croix === 'none', String(repliee.croix));
    const fermeeAilleurs = await p.evaluate(() => {
        const b = document.getElementById('btnToggleStylePalette');
        if (!b) return 'BOUTON ABSENT';
        b.click();
        const pan = document.getElementById('stylePalettePanel');
        return pan ? getComputedStyle(pan).display : 'PALETTE ABSENTE';
    });
    ck('le bouton de la barre du haut la ferme', fermeeAilleurs === 'none', fermeeAilleurs);

    await navigateur.close();
    console.log(fail ? '\n' + fail + ' RATÉ(S)' : '\nTout passe.');
    process.exit(fail ? 1 : 0);
})();
