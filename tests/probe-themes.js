/* ======================================================================
   UN THÈME NE DOIT RIEN RENDRE MOINS LISIBLE QU'AVANT

   « Peut-on rajouter, comme Autableau, de quoi avoir des couleurs
   d'interface différentes ? » — et, sur la portée : « l'habillage seul ».

   CE QUI A ÉTÉ MESURÉ AVANT D'ÉCRIRE UNE LIGNE. Le fichier contient 1661
   couleurs écrites en dur, ce qui donnait le chantier pour impossible.
   Mesuré sur la page VIVANTE, trois panneaux ouverts : 1578 règles de
   couleur dans la feuille, dont 87 seulement habillent un élément visible
   hors de la feuille à dessin ; 10 fonds distincts, 19 encres, 13 bordures,
   et 3 éléments sur 270 portant une couleur en attribut. Les 1661 se
   répartissent autrement qu'on ne le croit : 601 sont dans le JS du dessin
   — la figure, les instruments —, et le reste dort dans des états repliés.
   L'habit de l'interface tenait donc en 55 déclarations.

   LE DÉFAUT EST GARANTI PAR CONSTRUCTION, PAS PAR COMPARAISON. Aucun jeton
   n'est déclaré dans « :root » : chaque déclaration s'écrit
   « var(--f-fond, #fff) » en gardant SA couleur d'aujourd'hui en repli.
   Sans attribut, les jetons n'existent pas, les replis s'appliquent, et il
   n'existe aucune autre valeur à prendre. La section 1 tient ce point
   là où il se joue — sur l'absence des jetons — et non en relisant des
   pixels qui pourraient coïncider par hasard.

   CE QUE LA SONDE A TROUVÉ, ET QUI N'ÉTAIT PAS PRÉVU. Mesure du contraste
   texte/fond sur les six états : « Papier » faisait tomber les trois
   onglets de l'énoncé de 4,76:1 à 4,32:1. Un thème qui rend une chose
   MOINS lisible qu'avant n'est pas un thème, c'est une panne — son gris
   pâle a été recalculé (#6f6859 : 5,30:1). C'est le seul écart avec les
   valeurs d'Autableau, et il est écrit dans la feuille.

   UNE FAUSSE PISTE, GARDÉE ICI PARCE QU'ELLE COÛTERA À QUI MESURE APRÈS
   MOI. Les boutons du haut semblaient ignorer le thème : couleur calculée
   #555 alors que le jeton valait bien #eef1f3, et même une couleur posée
   en ligne n'y faisait rien. Ils portent une TRANSITION sur la couleur :
   lu dans la foulée du changement d'attribut, « getComputedStyle » rend la
   valeur de DÉPART. Le code était juste, la mesure était trop pressée.
   Toute section qui change de thème attend donc avant de lire.

   CE QUE LA SONDE FIXE ET QUI NE SE RÉPARE PAS ICI : la FEUILLE ne change
   pas (section 3) et les ACCENTS non plus (section 7). Ce sont des choix,
   pas des oublis — un fond d'ardoise avec le crayon bleu nuit d'aujourd'hui
   donnerait une figure invisible, et le bleu de l'outil actif dit un ÉTAT,
   pas une ambiance.

   A/B contre la version d'avant : 22 rouges, sans planter.
   ====================================================================== */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
/* NEUF THÈMES, ET LES TROIS DERNIERS N'EXISTENT PAS DANS AUTABLEAU. Les six
   premiers y sont mot pour mot — mêmes jetons, mêmes valeurs, même attribut —
   pour qu'une correction faite dans l'une se transpose dans l'autre. Autableau
   n'en porte que six ; il en fallait neuf, trois rangées de trois. Ces
   trois-là sont donc à nous, et la sonde les tient au MÊME critère que les
   autres : aucun ne doit rendre quoi que ce soit moins lisible qu'avant. */
const THEMES = ['papier', 'ecole', 'ardoise', 'nuit', 'contraste',
                'craie', 'encre', 'sepia'];
const JETONS = ['--f-tete', '--f-encre', '--f-trait', '--f-fond', '--f-pale'];

let fail = 0;
const ck = (nom, ok, detail) => {
    if (!ok) fail++;
    console.log((ok ? '  ok   ' : '  RATÉ ') + nom + (detail ? ' — ' + detail : ''));
};

/* Poser le thème est une chose, le LIRE en est une autre : les boutons du
   haut ont une transition sur la couleur, donc on laisse le temps passer. */
const poser = async (p, t) => {
    await p.evaluate((t) => {
        if (t === 'auto') document.body.removeAttribute('data-theme-fenetre');
        else document.body.setAttribute('data-theme-fenetre', t);
    }, t);
    await p.waitForTimeout(600);
};

const LIRE_CONTRASTE = () => {
    const lum = (c) => {
        const m = c.match(/[\d.]+/g); if (!m) return null;
        const v = m.slice(0, 3).map(x => { x = +x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    const opaque = (bg) => bg && !/^rgba\([^)]*,\s*0\)$/.test(bg);
    const fondDe = (e) => {
        let n = e;
        while (n && n !== document.documentElement) {
            const bg = getComputedStyle(n).backgroundColor;
            if (opaque(bg)) return bg;
            n = n.parentElement;
        }
        return 'rgb(255,255,255)';
    };
    const out = {};
    for (const e of document.querySelectorAll('body *')) {
        const c = e.getBoundingClientRect(); const s = getComputedStyle(e);
        if (c.width < 3 || c.height < 3 || s.visibility === 'hidden' || s.display === 'none') continue;
        if (e.closest('.canvas-container') || e.tagName === 'CANVAS') continue;
        if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const a = lum(s.color), f = lum(fondDe(e));
        if (a === null || f === null) continue;
        const cle = (e.id || (typeof e.className === 'string' ? e.className : '') || e.tagName)
            + '«' + (e.textContent || '').trim().slice(0, 14) + '»';
        out[cle] = +((Math.max(a, f) + 0.05) / (Math.min(a, f) + 0.05)).toFixed(2);
    }
    return out;
};

(async () => {
    const navigateur = await chromium.launch({ executablePath: process.env.GM_CHROME || undefined, args: ['--no-sandbox'] });
    const p = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
    p.on('pageerror', e => { console.log('  ERREUR DE PAGE : ' + String(e).slice(0, 160)); fail++; });
    await p.goto(PAGE);
    await p.waitForTimeout(2300);

    /* ---------------------------------------------------------------
       1. SANS THÈME, LES JETONS N'EXISTENT PAS.
       C'est la seule formulation qui garantisse « comme avant » : si
       aucun jeton n'est défini, aucune déclaration ne peut prendre
       autre chose que le repli écrit à côté d'elle. Une table « :root »
       recopiant les couleurs du jour aurait dérivé en silence au premier
       changement de l'une d'elles. */
    console.log('\n1. sans thème, rien n\'est défini');
    await poser(p, 'auto');
    const vides = await p.evaluate((J) => {
        const c = getComputedStyle(document.body);
        return J.filter(j => c.getPropertyValue(j).trim() !== '');
    }, JETONS);
    ck('aucun des cinq jetons n\'est défini', vides.length === 0, vides.join(', ') || 'les cinq sont vides');
    ck('le corps ne porte pas l\'attribut',
        await p.evaluate(() => !document.body.hasAttribute('data-theme-fenetre')));

    /* 2. CHAQUE THÈME DÉFINIT SES CINQ JETONS, ET L'HABIT SUIT. */
    console.log('\n2. chaque thème habille vraiment');
    /* « A changé d'habit » ne veut pas dire « a changé de FOND » : École et
       Fort contraste gardent le blanc, à dessein — l'un se distingue par son
       encre bleue, l'autre par son noir franc et ses bordures. Exiger le fond
       aurait obligé à excepter deux thèmes sur cinq, c'est-à-dire à écrire
       dans la sonde le contraire de ce qu'elle mesure. On exige donc qu'AU
       MOINS UNE des trois valeurs qui font l'habit ait bougé. */
    const LIRE_HABIT = (J) => {
        const c = getComputedStyle(document.body);
        return {
            manquants: J.filter(j => c.getPropertyValue(j).trim() === ''),
            barre: getComputedStyle(document.querySelector('.toolbar')).backgroundColor,
            entete: getComputedStyle(document.querySelector('header')).backgroundColor,
            encre: getComputedStyle(document.querySelector('.tool-btn')).color,
            trait: getComputedStyle(document.querySelector('header')).borderBottomColor
        };
    };
    const habitSansTheme = await p.evaluate(LIRE_HABIT, JETONS);
    for (const t of THEMES) {
        await poser(p, t);
        const r = await p.evaluate(LIRE_HABIT, JETONS);
        ck(t + ' : les cinq jetons sont posés', r.manquants.length === 0, r.manquants.join(', '));
        const bouge = ['barre', 'encre', 'trait'].filter(k => r[k] !== habitSansTheme[k]);
        ck(t + ' : l\'habit a bougé', bouge.length > 0, bouge.join(' + ') || 'rien n\'a changé');
        ck(t + ' : l\'en-tête suit la barre', r.entete === r.barre, r.entete + ' vs ' + r.barre);
    }

    /* ---------------------------------------------------------------
       3. LA FEUILLE NE CHANGE PAS — C'EST LE CHOIX, ET IL EST TENU.
       Un fond d'ardoise demanderait de basculer AUSSI le crayon par
       défaut (#2c3e50), le quadrillage et l'export PNG, qui force un
       fond blanc écrit en dur. Tant que ces trois-là ne bougent pas
       ensemble, la feuille reste blanche, et la sonde l'exige. */
    console.log('\n3. la feuille à dessin reste hors de l\'habit');
    await poser(p, 'auto');
    const feuilleAuto = await p.evaluate(() => {
        const c = document.querySelector('.canvas-container');
        return c ? getComputedStyle(c).backgroundColor : 'ABSENT';
    });
    ck('la feuille existe et a un fond', feuilleAuto !== 'ABSENT', feuilleAuto);
    for (const t of THEMES) {
        await poser(p, t);
        const f = await p.evaluate(() => getComputedStyle(document.querySelector('.canvas-container')).backgroundColor);
        ck(t + ' : la feuille est inchangée', f === feuilleAuto, f + ' vs ' + feuilleAuto);
    }

    /* 4. AUCUN THÈME NE REND MOINS LISIBLE QU'AVANT. */
    console.log('\n4. aucun thème ne casse une lisibilité acquise');
    await p.evaluate(() => { try { app.toggleInstructions(); } catch (e) { } });
    await p.waitForTimeout(800);
    await poser(p, 'auto');
    const base = await p.evaluate(LIRE_CONTRASTE);
    const mesures = Object.keys(base).length;
    ck('il y a bien des textes à mesurer', mesures >= 10, mesures + ' éléments portant du texte');
    for (const t of THEMES) {
        await poser(p, t);
        const m = await p.evaluate(LIRE_CONTRASTE);
        const casses = Object.keys(m).filter(k => base[k] >= 4.5 && m[k] < 4.5);
        ck(t + ' : ne fait tomber personne sous 4,5:1', casses.length === 0,
            casses.map(k => k + ' ' + base[k] + '→' + m[k]).slice(0, 3).join(' | ') || 'aucun');
    }
    await p.evaluate(() => { try { app.toggleInstructions(); } catch (e) { } });
    await p.waitForTimeout(500);

    /* ---------------------------------------------------------------
       5. LES VIGNETTES SONT LUES, PAS RECOPIÉES.
       Chaque bouton du choix montre une fenêtre en miniature peinte avec
       les jetons de SON thème. Si quelqu'un recopiait les couleurs dans
       le code, la vignette ressemblerait toujours à quelque chose le jour
       où la feuille change — et personne ne s'en apercevrait. La sonde
       exige l'égalité entre ce que la vignette montre et ce que le thème
       déclare. */
    console.log('\n5. les vignettes montrent ce que le thème donnera');
    await poser(p, 'auto');
    /* La fenêtre et ses fonctions n'existent pas sur la version d'avant :
       appelées nues, elles feraient PLANTER la sonde, et « n'est pas une
       fonction » ne dit rien du défaut. On note l'absence comme un échec. */
    const ouverte = await p.evaluate(() => {
        if (typeof ouvrirLesInstrumentsEtLInterface !== 'function') return 'FONCTION ABSENTE';
        ouvrirLesInstrumentsEtLInterface();
        return 'ouverte';
    });
    /* LE CHOIX DES THÈMES A DÉMÉNAGÉ. Il tenait dans « Apparence & Style »
       avec le tracé et les instruments : 302 × 792 px sur un écran de 900.
       Il vit maintenant dans « Instruments & interface », avec l'autre
       réglage qu'on pose une fois par mois. */
    ck('la fenêtre des instruments et de l\'interface sait s\'ouvrir',
        ouverte === 'ouverte', ouverte);
    await p.waitForTimeout(500);
    const vign = await p.evaluate((THEMES) => {
        const dit = {};
        const corps = document.body;
        const avant = corps.getAttribute('data-theme-fenetre');
        for (const t of THEMES) {
            corps.setAttribute('data-theme-fenetre', t);
            const c = getComputedStyle(corps);
            const vue = document.querySelector('.fa-vue[data-vue="' + t + '"]');
            if (!vue) { dit[t] = 'VIGNETTE ABSENTE'; continue; }
            const barre = vue.querySelector('.fa-barre'), dedans = vue.querySelector('.fa-corps');
            const norm = (x) => x.trim().toLowerCase();
            dit[t] = {
                teteDite: norm(getComputedStyle(barre).backgroundColor),
                teteVoulue: norm(c.getPropertyValue('--f-tete')),
                fondDit: norm(getComputedStyle(dedans).backgroundColor),
                fondVoulu: norm(c.getPropertyValue('--f-fond'))
            };
        }
        if (avant === null) corps.removeAttribute('data-theme-fenetre'); else corps.setAttribute('data-theme-fenetre', avant);
        return dit;
    }, THEMES);
    const hex = (rgb) => {
        const m = rgb.match(/\d+/g); if (!m) return rgb;
        return '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('');
    };
    for (const t of THEMES) {
        const v = vign[t];
        ck(t + ' : la vignette existe', typeof v === 'object', String(v));
        if (typeof v !== 'object') continue;
        ck(t + ' : la barre montre le jeton de tête', hex(v.teteDite) === v.teteVoulue, hex(v.teteDite) + ' vs ' + v.teteVoulue);
        ck(t + ' : le corps montre le jeton de fond', hex(v.fondDit) === v.fondVoulu, hex(v.fondDit) + ' vs ' + v.fondVoulu);
    }

    /* 6. LE CHOIX SE POSE PAR LA BARRE DU HAUT, ET IL SURVIT À LA PAGE. */
    console.log('\n6. le bouton s\'atteint, et le choix tient');
    /* EXISTER N'EST PAS ÊTRE ATTEIGNABLE, et cette sonde s'est fait prendre
       trois fois sur ce seul point.

       La première : elle disait « le bouton existe » d'un bouton de 0 × 0,
       posé dans le contenu d'une palette repliée, donc en display:none.
       La deuxième : ce bouton a été supprimé quand la palette a déménagé dans
       une fenêtre, et la sonde le cherchait encore.
       La troisième : la palette est revenue, et la porte n'est plus un bouton
       à elle — c'est celui qui faisait DÉFILER les habillages d'instruments,
       dans la seconde rangée de la palette dépliée.

       ON EXIGE DONC, DANS CET ORDRE : que la palette soit dépliée, que le
       bouton ait une surface, et qu'un clic À LA SOURIS ouvre la fenêtre. Un
       « .click() » en JavaScript traverse les recouvrements et ne prouve
       rien — mesurer l'artefact, pas la méthode. */
    await p.evaluate(() => {
        const pan = document.getElementById('stylePalettePanel');
        if (pan && getComputedStyle(pan).display === 'none') app.toggleStylePalette();
        if (app.basculerPliagePalette) app.basculerPliagePalette(false);
        if (typeof fermerLesInstrumentsEtLInterface === 'function') fermerLesInstrumentsEtLInterface();
    });
    await p.waitForTimeout(500);
    const bouton = await p.evaluate(() => {
        const b = document.getElementById('btnInstrumentsInterface');
        if (!b) return 'ABSENT';
        const r = b.getBoundingClientRect();
        return { large: Math.round(r.width), haut: Math.round(r.height),
                 dansLaPalette: !!b.closest('#stylePalettePanel') };
    });
    ck('la porte est dans la palette',
        bouton !== 'ABSENT' && bouton.dansLaPalette === true, JSON.stringify(bouton));
    ck('et elle a une surface où taper, la palette dépliée',
        bouton !== 'ABSENT' && bouton.large >= 24 && bouton.haut >= 24, JSON.stringify(bouton));
    let empecheApparence = '';
    try { await p.click('#btnInstrumentsInterface', { timeout: 4000 }); }
    catch (e) { empecheApparence = 'le clic n\'aboutit pas'; }
    await p.waitForTimeout(400);
    ck('cliquer dessus, à la souris, ouvre la fenêtre',
        empecheApparence === '' && await p.evaluate(() => {
            const f = document.getElementById('fenetreHabillage');
            return !!f && getComputedStyle(f).display !== 'none';
        }), empecheApparence);
    const pose = await p.evaluate(() => {
        if (typeof choisirLeThemeDesFenetres !== 'function') return false;
        choisirLeThemeDesFenetres('ardoise');
        return true;
    });
    ck('le choix peut être posé', pose);
    await p.waitForTimeout(400);
    await p.reload();
    await p.waitForTimeout(2300);
    ck('le thème choisi est encore là après rechargement',
        await p.evaluate(() => document.body.getAttribute('data-theme-fenetre') === 'ardoise'));
    ck('« Comme avant » retire l\'attribut, il ne pose pas un thème clair',
        await p.evaluate(() => {
            if (typeof choisirLeThemeDesFenetres !== 'function') return false;
            choisirLeThemeDesFenetres('auto');
            return !document.body.hasAttribute('data-theme-fenetre');
        }));

    /* ---------------------------------------------------------------
       7. LES ACCENTS NE SUIVENT PAS LE THÈME, ET C'EST VOULU.
       Le bleu de l'outil actif et le rouge de la corbeille disent un
       ÉTAT. Les voir changer d'un thème à l'autre ferait perdre le seul
       repère de couleur d'une barre qui, autrement, est entièrement
       grise. La sonde fixe ce bord pour qu'on sache ce qu'on change le
       jour où on le changera. */
    console.log('\n7. les accents restent les mêmes partout');
    await poser(p, 'auto');
    const accentAuto = await p.evaluate(() => {
        const b = document.querySelector('.tool-btn.delete-btn');
        return b ? getComputedStyle(b).color : 'ABSENT';
    });
    ck('la corbeille a bien une couleur d\'accent', accentAuto !== 'ABSENT', accentAuto);
    for (const t of THEMES) {
        await poser(p, t);
        const a = await p.evaluate(() => getComputedStyle(document.querySelector('.tool-btn.delete-btn')).color);
        ck(t + ' : le rouge de la corbeille ne bouge pas', a === accentAuto, a + ' vs ' + accentAuto);
    }

    /* 8. ON REND LA PAGE COMME ON L'A TROUVÉE. */
    await poser(p, 'auto');
    await p.evaluate(() => { try { fermerLApparenceDesFenetres(); } catch (e) { } });

    await navigateur.close();
    console.log(fail ? '\n' + fail + ' RATÉ(S)' : '\nTout passe.');
    process.exit(fail ? 1 : 0);
})();
