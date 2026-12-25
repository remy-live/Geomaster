/* POSER UN POINT SUR QUELQUE CHOSE N'EST PAS TRACER CE QUELQUE CHOSE.
 *
 * Relevé dans un rapport d'écoute, le 24 décembre :
 *
 *   ✗ « traces moi un point m sur le cercle »
 *       Quel rayon ? Écrivez « … passant par B », « … de rayon 3 cm »…
 *   ✓ « place moi un point m sur le cercle »
 *       D sur le cercle de centre O
 *
 * Deux phrases qui veulent la même chose, deux réponses. Et en cherchant, pire
 * que le refus : « Trace un point M sur le cercle » répondait « Cercle de
 * centre A » et TRAÇAIT UN CERCLE DE PLUS. Un point demandé, un cercle reçu,
 * annoncé comme une réussite. Le mensonge tranquille est le plus coûteux des
 * défauts : un refus se voit, une fausse réussite s'installe dans la figure.
 *
 * Mesuré sur les verbes qu'on emploie pour poser un point : « place » et
 * « marque » le posaient ; « trace » et « dessine » traçaient un cercle ;
 * « mets » et « ajoute » demandaient un rayon. Trois comportements pour une
 * seule intention.
 *
 * ET LA LETTRE, PENDANT CE TEMPS, SE PERDAIT. « Place-moi un point M sur le
 * cercle » n'entre dans aucune forme que la dictée sache réécrire : la phrase
 * repart telle quelle, en minuscules, et le moteur — qui attend une majuscule —
 * posait un point nommé A, puis D, puis ce qui venait. « J'ai demandé un point
 * M, j'ai eu un D » revient deux fois dans les rapports. C'est le genre de
 * faute qui donne l'impression de ne pas être écouté.
 *
 * UN SABOTAGE EST RESTÉ VERT, ET IL EST CONSIGNÉ ICI. Retirer l'exigence d'un
 * NOM derrière « point » — la règle accepterait alors « trace le point » tout
 * court — ne fait rougir aucune ligne. Dix tournures en « trace le point … »
 * ont été passées des deux façons (intersection des diagonales, concours des
 * médiatrices, concours des hauteurs, milieu, centre du carré, rencontre des
 * bissectrices, point nu, plus proche d'un point, diamétralement opposé) :
 * ZÉRO différence. Aucun témoin trouvé, donc aucune raison mesurée de retirer
 * la garde — ni de la croire utile. On la garde parce qu'elle est la règle la
 * plus étroite des deux, et l'on écrit ici qu'elle n'est pas mesurée.
 *
 * CETTE MÊME MESURE A SORTI DEUX DÉFAUTS QUI NE SONT PAS DE CE CHANTIER, et
 * qu'on note pour ne pas les perdre : « Trace le point centre du carré » TRACE
 * UN CARRÉ ENTIER (neuf objets) au lieu de poser un centre, et « Trace le point
 * de la droite le plus proche de C » TRACE UNE DROITE. Les deux répondent « ✓ ».
 *
 * CE QU'ELLE NE MESURE PAS : ce que Chrome entend. Elle part de la phrase
 * écrite, comme si la reconnaissance avait bien fait son travail.
 */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
const CERCLE = 'Trace le cercle de centre O et de rayon 3 cm';

let fail = 0;
const ck = (nom, ok, detail) => {
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${nom}${detail ? ' — ' + detail : ''}`);
    if (!ok) fail++;
};

(async () => {
    const nav = await chromium.launch({ executablePath: process.env.GM_CHROME });
    const ctx = await nav.newContext({ viewport: { width: 1400, height: 900 } });
    const page = await ctx.newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(String(e).slice(0, 120)));
    await page.goto(PAGE);
    await page.waitForFunction(() => window.app);
    await page.waitForTimeout(600);
    await page.evaluate(() => {
        const m = document.getElementById('customModal');
        if (m) m.style.display = 'none';
        window.app.checkAutoSave = () => {};
    });

    console.log('\n=== tous les verbes posent le point, aucun ne trace la figure ===');
    const verbes = await page.evaluate(async ({ cercle, phrases }) => {
        const a = window.app;
        const out = [];
        for (const ph of phrases) {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.executerConsigne(cercle);
            try { a.stopAnimation(); } catch (e) { void e; }
            const av = a.entities.length;
            const r = a.executerConsigne(ph);
            await new Promise(x => setTimeout(x, 350));
            const neufs = a.entities.slice(av);
            out.push({
                ph, ok: !!(r && r.ok),
                msg: ((r && (r.message || r.erreur)) || '').slice(0, 40),
                pts: neufs.filter(e => e.constructor.name === 'Point').length,
                /* CE QU'IL NE DOIT SURTOUT PAS Y AVOIR : une figure de plus. */
                figures: neufs.filter(e => e.constructor.name !== 'Point').length,
                noms: neufs.filter(e => e.constructor.name === 'Point')
                    .map(e => String(e.label)).join('')
            });
            try { a.stopAnimation(); } catch (e) { void e; }
        }
        return out;
    }, { cercle: CERCLE, phrases: [
        'Trace un point M sur le cercle', 'Place un point M sur le cercle',
        'Mets un point M sur le cercle', 'Marque un point M sur le cercle',
        'Ajoute un point M sur le cercle', 'Dessine un point M sur le cercle',
        'Pose un point M sur le cercle', 'Trace moi un point M sur le cercle',
        'Tracez un point M sur le cercle', 'Trace le point M sur le cercle'
    ] });

    const ratees = verbes.filter(v => !v.ok || v.pts !== 1 || v.figures > 0);
    ck('les dix verbes posent un point, et rien d\'autre',
        ratees.length === 0,
        ratees.length
            ? ratees.map(v => '« ' + v.ph + ' » → ' + (v.figures ? v.figures + ' figure(s) !' : v.msg)).slice(0, 3).join(' · ')
            : verbes.length + ' phrases, un point chacune');
    ck('  et le point s\'appelle M',
        verbes.every(v => v.noms === 'M'),
        verbes.filter(v => v.noms !== 'M').map(v => '« ' + v.ph + ' » → ' + (v.noms || 'sans nom')).join(' · ')
            || 'les dix');

    console.log('\n=== dicté, comme dans le rapport d\'écoute ===');
    const dicte = await page.evaluate(async ({ cercle, phrases }) => {
        const a = window.app;
        const out = [];
        for (const ph of phrases) {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            a.executerConsigne(cercle);
            try { a.stopAnimation(); } catch (e) { void e; }
            const av = a.entities.length;
            const r = a.consigneDictee(ph);
            await new Promise(x => setTimeout(x, 350));
            const neufs = a.entities.slice(av);
            out.push({
                ph, ok: !!(r && r.ok),
                msg: ((r && (r.message || r.erreur)) || '').slice(0, 40),
                ecrit: (GM_CONSIGNE.ecrire(ph, a.consigneLettres()).texte) || '(rien)',
                noms: neufs.filter(e => e.constructor.name === 'Point')
                    .map(e => String(e.label)).join(''),
                figures: neufs.filter(e => e.constructor.name !== 'Point').length
            });
            try { a.stopAnimation(); } catch (e) { void e; }
        }
        return out;
    }, { cercle: CERCLE, phrases: [
        'traces moi un point m sur le cercle', 'place moi un point m sur le cercle',
        'mets un point p sur le cercle', 'trace un point n sur le cercle',
        'ajoute un point q sur le cercle'
    ] });
    const perdues = dicte.filter(v => !v.ok || v.figures > 0);
    ck('aucune ne trace de figure de plus',
        perdues.length === 0,
        perdues.length ? perdues.map(v => '« ' + v.ph + ' » → ' + v.msg).join(' · ')
            : dicte.length + ' phrases dictées');
    /* LA LETTRE DEMANDÉE EST LA LETTRE POSÉE. On la lit dans la phrase plutôt
       que de l'écrire en dur : la sonde dirait sinon la même chose que le code. */
    const malNommees = dicte.filter(v => {
        const voulue = (v.ph.match(/\bpoint\s+([a-z])\b/) || [])[1];
        return !voulue || v.noms !== voulue.toUpperCase();
    });
    ck('  et chacune pose la lettre qu\'on a dite',
        malNommees.length === 0,
        malNommees.length
            ? malNommees.map(v => '« ' + v.ph + ' » → ' + (v.noms || 'sans nom')
                + ' (la dictée écrit « ' + v.ecrit + ' »)').join(' · ')
            : dicte.map(v => v.noms).join(' '));

    console.log('\n=== et ce qui ne doit pas bouger ===');
    const temoins = await page.evaluate(async (cas) => {
        const a = window.app;
        const out = [];
        for (const [prep, ph] of cas) {
            a.entities = []; a.historyPast = [];
            if (a.cslOublier) a.cslOublier();
            if (prep) { a.executerConsigne(prep); try { a.stopAnimation(); } catch (e) { void e; } }
            const av = a.entities.length;
            const r = a.executerConsigne(ph);
            await new Promise(x => setTimeout(x, 350));
            const neufs = a.entities.slice(av);
            out.push({ ph, ok: !!(r && r.ok),
                msg: ((r && (r.message || r.erreur)) || '').slice(0, 36),
                types: neufs.map(e => e.constructor.name) });
            try { a.stopAnimation(); } catch (e) { void e; }
        }
        return out;
    }, [
        [null, 'Trace un point A'],
        /* CE QU'ON A TROUVÉ EN CHERCHANT CE QUE LE « SUR » PROTÉGEAIT. La règle
           exigeait un « sur » derrière le nom du point ; un sabotage qui le
           retirait restait vert, et la recherche d'un témoin a montré l'inverse
           de ce qu'on croyait : la garde NUISAIT. « Trace le point I
           intersection des diagonales de ABCD » répondait « De quoi et de
           quoi ? », parce que la règle du centre d'une figure n'écoute elle
           aussi que « place » et « marque ». Ces deux lignes-là mesurent
           maintenant la phrase qui a tranché. */
        ['Trace un carre ABCD', 'Trace le point I intersection de (AC) et (BD)'],
        ['Trace un carre ABCD', 'Trace le point I intersection des diagonales de ABCD'],
        [null, 'Trace un cercle de rayon 3 cm'],
        [CERCLE, 'Trace un rayon du cercle'],
        [CERCLE, 'Trace une corde du cercle'],
        [CERCLE, 'Trace un diametre du cercle'],
        ['Trace [AB]', 'Trace un point M sur [AB]'],
        [null, 'Trace un carre']
    ]);
    const attendus = {
        'Trace un point A': ['Point'],
        'Trace un cercle de rayon 3 cm': ['Point', 'Point', 'Circle'],
        'Trace un rayon du cercle': ['Point', 'Segment'],
        'Trace une corde du cercle': ['Point', 'Point', 'Segment'],
        'Trace un point M sur [AB]': ['Point'],
        'Trace le point I intersection de (AC) et (BD)': ['Point'],
        'Trace le point I intersection des diagonales de ABCD': ['Point']
    };
    const casses = temoins.filter(v => !v.ok
        || (attendus[v.ph] && v.types.join(',') !== attendus[v.ph].join(',')));
    ck('les voisines gardent exactement ce qu\'elles traçaient',
        casses.length === 0,
        casses.length ? casses.map(v => '« ' + v.ph + ' » → ' + (v.types.join(',') || v.msg)).join(' · ')
            : temoins.length + ' consignes inchangées');
    /* UN DIAMÈTRE ET UN CARRÉ NE SONT PAS DES POINTS : on vérifie qu'ils
       tracent encore quelque chose, sans figer leur compte exact, qui n'est
       pas l'objet de cette sonde. */
    const diam = temoins.find(v => /diametre/.test(v.ph));
    const carre = temoins.find(v => /carre/.test(v.ph));
    ck('  et un diamètre, un carré, tracent toujours des traits',
        diam.types.includes('Segment') && carre.types.filter(t => t === 'Segment').length === 4,
        'diamètre : ' + diam.types.join(',') + ' · carré : ' + carre.types.length + ' objets');

    /* ET IL DOIT TOMBER SUR LE CROISEMENT. Compter un Point ne suffit pas :
       le poseur de points en rendrait un aussi, posé n'importe où. */
    const croix = await page.evaluate(async () => {
        const a = window.app;
        a.entities = []; a.historyPast = [];
        if (a.cslOublier) a.cslOublier();
        a.executerConsigne('Trace un carre ABCD');
        try { a.stopAnimation(); } catch (e) { void e; }
        const r = a.executerConsigne('Trace le point I intersection de (AC) et (BD)');
        await new Promise(x => setTimeout(x, 350));
        const I = a.entities.find(e => e.constructor.name === 'Point' && String(e.label) === 'I');
        if (!I) return { ok: !!(r && r.ok), d: null };
        /* distance du point I aux deux droites, calculée ici */
        const dist = (p, u, v) => {
            const dx = v.x - u.x, dy = v.y - u.y;
            const n = Math.hypot(dx, dy);
            return n < 1e-9 ? Infinity : Math.abs(dy * (p.x - u.x) - dx * (p.y - u.y)) / n;
        };
        const L = (n1, n2) => {
            const p1 = a.entities.find(e => e.constructor.name === 'Point' && String(e.label) === n1);
            const p2 = a.entities.find(e => e.constructor.name === 'Point' && String(e.label) === n2);
            return (p1 && p2) ? dist(I, p1, p2) : Infinity;
        };
        return { ok: !!(r && r.ok), d: Math.max(L('A', 'C'), L('B', 'D')) };
    });
    ck('  et le point d\'intersection tombe bien au croisement',
        croix.ok && croix.d !== null && croix.d < 0.5,
        croix.d === null ? 'pas de point I' : 'à ' + croix.d.toExponential(1) + ' px des deux droites');

    ck('aucune erreur JS', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));

    await nav.close();
    console.log(`\n${fail ? `=== ${fail} échec(s) ===` : '=== tout passe ==='}`);
    process.exit(fail ? 1 : 0);
})();
