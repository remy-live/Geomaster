/* LES OPTIONS DU CODAGE, DERRIÈRE L'APPUI LONG.
 *
 * « Dans le codage magique, j'aimerais un peu d'options du genre marquer tous
 * les angles droits, écrire toutes les longueurs. »
 *
 * CE QUI SE MESURE ICI, et pourquoi chaque chose y est.
 *
 * 1. L'APPUI LONG NE CODE PAS LA FIGURE EN PASSANT. C'est le danger propre à ce
 *    bouton-là, et il n'existait pas sur les autres : le navigateur envoie un
 *    clic APRÈS l'appui long, et sur le croquis ce clic choisit l'outil qu'on
 *    allait choisir de toute façon. Ici il coderait toute la figure sans qu'on
 *    l'ait demandé. La sonde ouvre donc les options par l'appui long et vérifie
 *    qu'AUCUNE marque n'est apparue — et, l'autre moitié comptant autant, que
 *    le clic simple, lui, code toujours les égalités.
 *
 * 2. LES ANGLES DROITS SE MARQUENT LÀ OÙ ILS SONT DROITS. Une perpendiculaire
 *    construite peint déjà son carré ; le trou comblé ici est le coin droit
 *    obtenu à l'équerre ou par chance, qui restait nu. La figure d'essai porte
 *    donc un vrai angle droit ET un coin de 88° : l'un doit être marqué, l'autre
 *    jamais. Un carré posé sur un 88° fabrique une figure fausse, et l'élève
 *    croit sa perpendiculaire perpendiculaire.
 *
 * 3. DEUX FOIS LA MÊME COMMANDE NE DONNE PAS DEUX CARRÉS. C'est la garde
 *    d'addEntity, et on la mesure d'ici parce que c'est d'ici qu'on la sollicite
 *    en masse.
 *
 * 4. UNE LONGUEUR PAR GROUPE DE CODAGE, ET NON AUCUNE. Cette sonde a d'abord
 *    exigé le contraire — « ce qui est codé ne s'écrit pas en chiffres » — et
 *    c'était faux d'une figure entière : « Quand je mets "écris toutes les
 *    longueurs", il ne m'en écrit même pas une de celle qui est codée. » Mesuré
 *    sur un carré dont les quatre côtés portent le même trait : ZÉRO longueur
 *    écrite, et « Tout est déjà codé » pour toute réponse — la figure repartait
 *    sans une seule mesure. Une marque dit « ces côtés sont égaux » ; elle ne
 *    dit pas COMBIEN. Mais l'écrire quatre fois serait l'autre faute, celle que
 *    la règle d'origine évitait : sur une feuille on l'écrit UNE fois et le
 *    codage la porte aux autres. On mesure donc les deux moitiés — un
 *    représentant par groupe, et rien de plus.
 *
 * 5. « TOUT DÉCODER » REND LA FIGURE NUE SANS TOUCHER AU TRAVAIL D'AUTRUI. Il
 *    retire les marques, les longueurs écrites et les angles droits QU'IL A
 *    POSÉS ; un angle placé à la main doit survivre, et la sonde en pose un
 *    exprès pour le vérifier.
 *
 * LES GESTES PASSENT PAR L'INTERFACE, pas par les méthodes : le panneau est
 * ouvert par un vrai appui long et les trois commandes sont déclenchées par un
 * vrai clic sur leurs rangées. Un câblage oublié se verrait, ce qu'un appel
 * direct ne montrerait jamais.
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
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app && window.app.entities);
    await page.waitForTimeout(600);

    /* LA BAGUETTE VIT DANS LA PALETTE DE STYLE, et la palette peut être fermée
       ou repliée : mesuré, son bouton rendait alors un rectangle de 0 px et la
       sonde pressait le vide — six vrais verts pour rien. On l'ouvre donc, et on
       le dit si l'on n'y arrive pas. */
    const ouvrirPalette = () => page.evaluate(() => {
        const a = window.app;
        const pan = document.getElementById('stylePalettePanel');
        if (!pan) return 'PALETTE ABSENTE';
        if (getComputedStyle(pan).display === 'none' && a.toggleStylePalette) a.toggleStylePalette();
        if (a.basculerPliagePalette) a.basculerPliagePalette(false);
        const b = document.getElementById('btnCodageAuto');
        if (!b) return 'BOUTON ABSENT';
        const r = b.getBoundingClientRect();
        return (r.width > 4 && r.height > 4) ? 'ok' : 'BOUTON DE 0 PX';
    });

    /* LA FIGURE D'ESSAI, posée dans la page avec les objets de la page.
       Un coin droit en B (ABC), un coin de 88° en D (CDE), et deux segments
       de même longueur pour que le clic simple ait quelque chose à coder. */
    const planter = () => page.evaluate(() => {
        const a = window.app;
        a.entities = []; a.historyPast = []; a.selectedObject = null;
        const P = (x, y, n) => { const p = new Point(x, y, n); a.addEntity(p); return p; };
        const S = (p, q) => { const s = new Segment(p, q); a.addEntity(s); return s; };
        const A = P(200, 500, 'A'), B = P(200, 300, 'B'), C = P(400, 300, 'C');
        S(A, B); S(B, C);                       // angle droit en B
        const D = P(700, 300, 'D'), E = P(700, 520, 'E'), F = P(900, 307, 'F');
        S(E, D); S(D, F);                       // 88° en D (mesuré plus bas)
        a.render();
        const seg = a.entities.filter(e => e instanceof Segment);
        return {
            segments: seg.length,
            enB: (() => { const m = new Angle(A, B, C); return +m.getAngleValue().toFixed(2); })(),
            enD: (() => { const m = new Angle(E, D, F); return +m.getAngleValue().toFixed(2); })(),
        };
    });

    const etat = () => page.evaluate(() => {
        const a = window.app;
        const seg = a.entities.filter(e => e instanceof Segment);
        return {
            marques: seg.filter(s => s.coding && s.coding !== 'mark-none').length,
            longueurs: seg.filter(s => s.showLength).length,
            segments: seg.length,
            angles: a.entities.filter(e => e instanceof Angle).length,
            droits: a.entities.filter(e => e instanceof Angle
                && Math.abs(e.getAngleValue() - 90) < 0.5).length,
            poses: a.entities.filter(e => e instanceof Angle && e.gmCodageAuto).length,
            mains: a.entities.filter(e => e instanceof Angle && !e.gmCodageAuto).length,
            panneau: (() => { const p = document.getElementById('codageOptions');
                return !!p && p.style.display !== 'none'; })(),
        };
    });

    /* L'APPUI LONG, AU POINTEUR, SUR LE VRAI BOUTON. On refuse de presser si
       le bouton n'est pas là : une sonde qui presse le vide passerait. */
    const appuiLong = async (duree) => {
        const b = await page.evaluate(() => {
            const el = document.getElementById('btnCodageAuto');
            if (!el) return null;
            const r = el.getBoundingClientRect();
            if (r.width < 4 || r.height < 4) return null;
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        if (!b) return false;
        await page.mouse.move(b.x, b.y);
        await page.mouse.down();
        await page.waitForTimeout(duree);
        await page.mouse.up();
        await page.waitForTimeout(180);
        return true;
    };
    const cliquerRangee = async (id) => {
        const vu = await page.evaluate((id) => {
            const el = document.getElementById(id);
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return (r.width > 4 && r.height > 4) ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
        }, id);
        if (!vu) return false;
        await page.mouse.click(vu.x, vu.y);
        await page.waitForTimeout(220);
        return true;
    };

    // ==================================================================
    console.log('\n=== 1. l\'appui long ouvre les options et ne code rien ===');
    const pal = await ouvrirPalette();
    ck('la palette de style est ouverte, baguette à portée de clic', pal === 'ok', pal);
    const fig = await planter();
    ck('la figure d\'essai est posée', !!fig && fig.segments === 4,
       fig ? fig.segments + ' segments, coin B ' + fig.enB + '°, coin D ' + fig.enD + '°' : 'RIEN');
    ck('  et ses deux coins sont bien l\'un droit, l\'autre non',
       !!fig && Math.abs(fig.enB - 90) < 0.1 && Math.abs(fig.enD - 90) > 1.5,
       fig ? 'B ' + fig.enB + '° / D ' + fig.enD + '°' : 'RIEN');
    const avant = await etat();
    const presse = await appuiLong(700);
    ck('le bouton de codage existe et se laisse presser', presse, presse ? '#btnCodageAuto' : 'BOUTON ABSENT');
    const ouvert = await etat();
    ck('l\'appui long ouvre le panneau des options', ouvert.panneau, ouvert.panneau ? 'ouvert' : 'fermé');
    ck('  et il n\'a RIEN codé au passage',
       ouvert.marques === avant.marques && ouvert.angles === avant.angles
       && ouvert.longueurs === avant.longueurs,
       `${ouvert.marques} marque(s), ${ouvert.angles} angle(s), ${ouvert.longueurs} longueur(s) écrite(s)`);

    console.log('\n=== 2. le clic simple code toujours les égalités ===');
    await page.evaluate(() => window.app.fermerOptionsCodage());
    await planter();
    const court = await appuiLong(60);
    const apresClic = await etat();
    ck('un clic bref code les longueurs égales', court && apresClic.marques >= 2,
       apresClic.marques + ' segment(s) marqué(s) — [AB] et [DE] mesurent 200 px');

    // ==================================================================
    console.log('\n=== 3. marquer tous les angles droits ===');
    await planter();
    await appuiLong(700);
    const ouv3 = await etat();
    ck('les options sont ouvertes', ouv3.panneau, ouv3.panneau ? 'ouvertes' : 'FERMÉES');
    const clic3 = await cliquerRangee('optAnglesDroits');
    ck('la rangée « Marquer tous les angles droits » se clique', clic3,
       clic3 ? 'cliquée' : 'RANGÉE ABSENTE');
    const m3 = await etat();
    ck('le coin droit est marqué, et lui seul', m3.droits === 1 && m3.angles === 1,
       `${m3.angles} angle(s) posé(s), dont ${m3.droits} droit(s) — le coin de 88° doit rester nu`);
    ck('  et le panneau s\'est refermé', !m3.panneau, m3.panneau ? 'resté ouvert' : 'fermé');

    console.log('\n=== 4. deux fois la même commande, un seul carré ===');
    await appuiLong(700);
    await cliquerRangee('optAnglesDroits');
    const m4 = await etat();
    ck('rappuyer n\'ajoute pas un second carré au même coin', m4.angles === 1,
       m4.angles + ' angle(s) dans la figure');

    // ==================================================================
    console.log('\n=== 5. écrire toutes les longueurs : une par groupe de codage ===');
    await planter();
    const code = await page.evaluate(() => {
        const a = window.app;
        const s = a.entities.filter(e => e instanceof Segment);
        if (!s.length) return 0;
        s[0].coding = 'mark-1';       // [AB] porte déjà une marque d'égalité
        a.render();
        return s.length;
    });
    ck('un segment de la figure porte une marque', code === 4, code + ' segment(s)');
    await appuiLong(700);
    const clic5 = await cliquerRangee('optToutesLongueurs');
    ck('la rangée « Écrire toutes les longueurs » se clique', clic5,
       clic5 ? 'cliquée' : 'RANGÉE ABSENTE');
    const m5 = await etat();
    ck('les quatre longueurs sont écrites, le codé compris',
       m5.longueurs === 4,
       m5.longueurs + ' longueur(s) écrite(s) sur 4 segments, dont 1 déjà codé');
    const codeIntact = await page.evaluate(() => {
        const s = window.app.entities.filter(e => e instanceof Segment)[0];
        return s ? { marque: s.coding, chiffre: !!s.showLength } : null;
    });
    ck('  et le segment codé garde sa marque EN PLUS de son chiffre',
       !!codeIntact && codeIntact.marque === 'mark-1' && codeIntact.chiffre === true,
       codeIntact ? codeIntact.marque + ', chiffre ' + (codeIntact.chiffre ? 'écrit' : 'absent') : 'SEGMENT ABSENT');

    /* LA FIGURE DE LA PLAINTE : un carré dont les quatre côtés portent LE MÊME
       trait. Avant, elle repartait nue. Et l'autre moitié compte autant : une
       seule longueur, pas quatre — c'est le codage qui la porte aux autres. */
    const carre = (avecChiffre) => page.evaluate((avec) => {
        const a = window.app;
        a.entities = []; a.historyPast = []; a.selectedObject = null;
        const P = (x, y, n) => { const p = new Point(x, y, n); a.addEntity(p); return p; };
        const A = P(350, 500, 'A'), B = P(350, 250, 'B'), C = P(600, 250, 'C'), D = P(600, 500, 'D');
        const cotes = [new Segment(A, B), new Segment(B, C), new Segment(C, D), new Segment(D, A)];
        cotes.forEach((s, i) => { s.coding = 'mark-1'; if (avec && i === 2) s.showLength = true; a.addEntity(s); });
        a.render();
        return cotes.length;
    }, avecChiffre);

    await carre(false);
    await appuiLong(700);
    await cliquerRangee('optToutesLongueurs');
    const q1 = await etat();
    ck('le carré aux quatre côtés codés reçoit UNE longueur', q1.longueurs === 1,
       q1.longueurs + ' longueur(s) sur 4 côtés égaux');
    ck('  et ses quatre marques restent', q1.marques === 4, q1.marques + ' marque(s)');
    await appuiLong(700);
    await cliquerRangee('optToutesLongueurs');
    const q2 = await etat();
    ck('  rappuyer n\'en ajoute pas une seconde', q2.longueurs === 1, q2.longueurs + ' longueur(s)');

    await carre(true);
    await appuiLong(700);
    await cliquerRangee('optToutesLongueurs');
    const q3 = await etat();
    ck('un groupe qui dit DÉJÀ sa longueur n\'en reçoit pas une autre',
       q3.longueurs === 1, q3.longueurs + ' longueur(s)');

    /* ON REPOSE LA FIGURE QUE LA SECTION 6 ATTEND : elle décode ce que cette
       section-ci a écrit, et compte ses points pour poser l'angle de la main. */
    await planter();
    await page.evaluate(() => {
        const s = window.app.entities.filter(e => e instanceof Segment);
        if (s.length) s[0].coding = 'mark-1';
        window.app.render();
    });
    await appuiLong(700);
    await cliquerRangee('optToutesLongueurs');

    // ==================================================================
    console.log('\n=== 6. tout décoder rend la figure nue, et rien de plus ===');
    /* On pose EXPRÈS un angle à la main : « tout décoder » n'a pas le droit de
       le supprimer — c'est le travail de quelqu'un d'autre. SUR L'AUTRE COIN, et
       la première écriture de cette sonde s'est trompée là-dessus : posé sur le
       coin DROIT, il était le même angle que celui que la commande allait poser,
       addEntity fusionnait les deux à bon droit, et la commande ne posait plus
       rien — un vrai rouge, qui disait que la sonde mesurait deux choses au même
       endroit. L'angle de la main va donc sur le coin de 88°. */
    await page.evaluate(() => {
        const a = window.app;
        const p = a.entities.filter(e => e instanceof Point);
        if (p.length >= 6) {
            const m = new Angle(p[4], p[3], p[5]);   // E, sommet D, F : le coin de 88°
            m.coding = 'mark-1';
            a.addEntity(m);
        }
        a.render();
    });
    await appuiLong(700);
    await cliquerRangee('optAnglesDroits');
    const plein = await etat();
    ck('la figure est bien chargée avant de décoder',
       plein.longueurs === 4 && plein.marques >= 1 && plein.poses >= 1 && plein.mains >= 1,
       `${plein.longueurs} longueur(s), ${plein.marques} marque(s), ${plein.poses} angle(s) posé(s) ici, ${plein.mains} à la main`);
    await appuiLong(700);
    const clic6 = await cliquerRangee('optToutDecoder');
    ck('la rangée « Tout décoder » se clique', clic6, clic6 ? 'cliquée' : 'RANGÉE ABSENTE');
    const nu = await etat();
    ck('plus une marque, plus un chiffre', nu.marques === 0 && nu.longueurs === 0,
       `${nu.marques} marque(s), ${nu.longueurs} longueur(s)`);
    ck('les angles droits posés par la commande sont retirés', nu.poses === 0,
       nu.poses + ' reste(nt)');
    ck('  et l\'angle placé à la main est toujours là', nu.mains >= 1,
       nu.mains + ' angle(s) de la main');
    ck('les segments de la figure sont intacts', nu.segments === 4, nu.segments + ' segment(s)');

    // ==================================================================
    console.log('\n=== 7. marquer l\'angle d\'un coin sans poser trois points ===');
    /* « Pour tracer un angle droit — le petit carré — il faut forcément mettre
       3 points. » L'outil Angle attend trois clics ; sur une figure déjà tracée,
       les trois sommets sont déjà là. Le menu de l'objet est l'endroit juste :
       c'est là qu'un segment affiche déjà sa longueur. LE MENU S'OUVRE AU CLIC
       DROIT (ou à l'appui long au doigt), et il faut le REFERMER entre deux
       mesures : laissé ouvert, il avale le clic suivant — mesuré, la deuxième
       ouverture rendait encore le premier objet, et c'était le menu, pas le
       logiciel. */
    const cadre = await page.evaluate(() => {
        const a = window.app, r = a.canvas.getBoundingClientRect();
        return { g: r.left, h: r.top, x: a.view.x, y: a.view.y, z: a.view.zoom };
    });
    const ecran = (x, y) => ({ x: cadre.g + x * cadre.z + cadre.x, y: cadre.h + y * cadre.z + cadre.y });
    const ouvrirMenu = async (x, y) => {
        await page.evaluate(() => {
            const m = document.getElementById('contextMenu');
            if (m) m.style.display = 'none';
            window.app.selectedObject = null;
        });
        const q = ecran(x, y);
        await page.mouse.move(q.x, q.y);
        await page.waitForTimeout(140);
        await page.mouse.click(q.x, q.y, { button: 'right' });
        await page.waitForTimeout(300);
        return page.evaluate(() => {
            const a = window.app;
            const r = document.getElementById('rowAngleIci');
            const b = document.getElementById('btnAngleIci');
            const q = b ? b.getBoundingClientRect() : null;
            return {
                choisi: a.selectedObject ? (a.selectedObject.label || a.selectedObject.constructor.name) : 'rien',
                rangee: !!r && r.style.display !== 'none',
                cliquable: !!(q && q.width > 4 && q.height > 4),
            };
        });
    };
    const cliquerAngleIci = async () => {
        const b = await page.evaluate(() => {
            const el = document.getElementById('btnAngleIci');
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return (r.width > 4 && r.height > 4) ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
        });
        if (!b) return false;
        await page.mouse.click(b.x, b.y);
        await page.waitForTimeout(280);
        return true;
    };

    await planter();
    const surB = await ouvrirMenu(200, 300);
    ck('le menu du coin B s\'ouvre et propose de marquer l\'angle',
       surB.choisi === 'B' && surB.rangee && surB.cliquable,
       `objet « ${surB.choisi} », rangée ${surB.rangee ? 'présente' : 'ABSENTE'}`);
    const fait = await cliquerAngleIci();
    ck('le bouton se clique', fait, fait ? 'cliqué' : 'BOUTON ABSENT');
    const unSeul = await page.evaluate(() => {
        const an = window.app.entities.filter(e => e instanceof Angle);
        return { n: an.length, v: an[0] ? +an[0].getAngleValue().toFixed(2) : null,
                 auto: an[0] ? !!an[0].gmCodageAuto : null };
    });
    ck('un angle est posé sur le coin, et il est droit',
       unSeul.n === 1 && Math.abs(unSeul.v - 90) < 0.1,
       `${unSeul.n} angle(s), ${unSeul.v}°`);
    ck('  et il n\'est pas signé « posé par la commande » : il est de la main',
       unSeul.auto === false, unSeul.auto ? 'signé auto' : 'non signé');

    await ouvrirMenu(200, 300);
    await cliquerAngleIci();
    const encore = await page.evaluate(() => window.app.entities.filter(e => e instanceof Angle).length);
    ck('recommencer sur le même coin n\'en pose pas un second', encore === 1, encore + ' angle(s)');

    const surA = await ouvrirMenu(200, 500);
    ck('un bout de segment qui n\'est pas un coin ne propose rien',
       surA.choisi === 'A' && !surA.rangee,
       `objet « ${surA.choisi} », rangée ${surA.rangee ? 'PRÉSENTE' : 'absente'}`);
    const surSeg = await ouvrirMenu(300, 300);
    ck('  ni un segment', surSeg.rangee === false,
       `objet « ${surSeg.choisi} », rangée ${surSeg.rangee ? 'PRÉSENTE' : 'absente'}`);

    /* UN COIN À TROIS CÔTÉS NE SE DEVINE PAS. On ajoute une diagonale à B :
       trois segments y arrivent, trois angles s'y rencontrent, et lequel marquer
       n'est plus une question de géométrie mais de choix — c'est l'outil Angle
       qui le fait dire. La rangée doit donc DISPARAÎTRE du même coin qui la
       proposait à l'instant. Sans cette mesure, la règle « deux et pas trois »
       ne mordait pas : sabotée en « deux ou plus », la sonde restait verte. */
    await page.evaluate(() => {
        const a = window.app;
        const B = a.entities.find(e => e instanceof Point && e.label === 'B');
        const T = new Point(360, 520, 'T');
        a.addEntity(T);
        if (B) a.addEntity(new Segment(B, T));
        a.render();
    });
    const surB3 = await ouvrirMenu(200, 300);
    ck('un coin où TROIS côtés se rejoignent ne propose plus rien',
       surB3.choisi === 'B' && !surB3.rangee,
       `objet « ${surB3.choisi} », rangée ${surB3.rangee ? 'PRÉSENTE' : 'absente'}`);

    /* ET « TOUT DÉCODER » L'ÉPARGNE : il est posé à la main. */
    await page.evaluate(() => {
        const m = document.getElementById('contextMenu');
        if (m) m.style.display = 'none';
        window.app.selectedObject = null;
    });
    await ouvrirPalette();
    await appuiLong(700);
    await cliquerRangee('optToutDecoder');
    const apresDecodage = await page.evaluate(() => window.app.entities.filter(e => e instanceof Angle).length);
    ck('« Tout décoder » épargne l\'angle marqué à la main', apresDecodage === 1,
       apresDecodage + ' angle(s) après décodage');

    ck('aucune erreur de page', erreurs.length === 0, erreurs.slice(0, 2).join(' | ') || 'rien');
    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
