/* LA PERPENDICULAIRE RENCONTRE TOUJOURS SA DROITE, ET SON PIED EST UN POINT.
 *
 * Trois défauts de la même famille, trouvés en poussant les phrases que le
 * catalogue n'illustre pas, et mesurés avant d'être réparés.
 *
 * 1. UN REFUS FAUX SUR LA FORMULATION LA PLUS NATURELLE. « La perpendiculaire à
 *    (AB) passant par C coupe (AB) en H » répondait « Un objet ne se coupe pas
 *    lui-même » — alors qu'une perpendiculaire rencontre toujours sa droite, au
 *    pied. Trois formulations sur huit étaient touchées. La cause : le résolveur
 *    d'objets cherche la droite CITÉE dans le texte, et « (AB) » est citée des
 *    deux côtés de « coupe ». En retirant « à (AB) » la phrase marchait déjà et
 *    posait H à 0,00 px de (AB) : c'est ce qui prouvait que le calcul n'était
 *    pas en cause, seulement la lecture.
 *
 * 2. « PLACE LE PIED DE LA PERPENDICULAIRE » NE POSAIT AUCUN POINT. La phrase
 *    retraçait la perpendiculaire et répondait « Perpendiculaire à (AB) passant
 *    par C » : les mots « place » et « pied » étaient ignorés tous les deux. La
 *    doctrine manquante était déjà écrite vingt lignes plus haut, pour la
 *    hauteur — « place » n'est pas « trace » —, et personne ne l'avait portée
 *    jusqu'ici.
 *
 * 3. « … ET PLACE SON PIED » ÉTAIT REFUSÉ APRÈS AVOIR TRACÉ. La seconde moitié
 *    de la phrase répondait « Le pied de quoi ? Tracez d'abord une hauteur »,
 *    alors que la perpendiculaire venait d'être tracée sous nos yeux : la règle
 *    qui répond à « son pied » ne se souvenait que des hauteurs.
 *
 * CE QUI SE MESURE ICI EST LA FIGURE, pas le message. Un point nommé H annoncé
 * « pied » mais posé à 14 px de la droite passerait n'importe quelle
 * vérification de texte. La sonde relève donc la DISTANCE du pied à (AB) et
 * l'ANGLE que fait (CH) avec elle.
 *
 * ET LE PIED DOIT ÊTRE VIVANT. C'est la leçon de la sonde de la hauteur : un
 * pied calculé puis oublié se retrouve loin du vrai dès qu'on tire le sommet.
 * On tire donc C de 200 px et l'on exige que le pied reste à 0 px de la droite
 * et l'angle à 90° — un point mort réussirait tout le reste et échouerait ici.
 *
 * LES DEUX GARDES COMPTENT AUTANT QUE LES TROIS CORRECTIONS : « trace la
 * perpendiculaire » doit continuer de TRACER sans poser de point nommé, et
 * « place son pied » sans rien sur la feuille doit rester refusé en disant ce
 * qui manque.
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
    await page.waitForTimeout(500);

    /* La feuille de départ, et la mesure sur la FIGURE : où tombe le point
       nommé, et sous quel angle on l'atteint depuis C. */
    const jouer = (phrases, prep) => page.evaluate(([phrases, prep]) => {
        const a = window.app;
        a.entities = []; a.historyPast = []; a._cslSujet = null;
        if (a.cslOublier) a.cslOublier();
        (prep || ['Place les points A, B et C', 'Trace la droite (AB)'])
            .forEach((p) => { try { a.executerConsigneAvec(p, false); } catch (e) { void e; } });
        const n0 = a.entities.length;
        const sorties = [];
        for (const p of phrases) {
            try { const r = a.executerConsigneAvec(p, false);
                  sorties.push({ ok: !!(r && r.ok), msg: (r && r.message) || '' }); }
            catch (e) { return { boum: e.message, sorties }; }
        }
        const A = a.entities.find((e) => e.label === 'A');
        const B = a.entities.find((e) => e.label === 'B');
        const C = a.entities.find((e) => e.label === 'C');
        const neufs = a.entities.slice(n0);
        const types = {};
        neufs.forEach((e) => { const n = e.constructor.name; types[n] = (types[n] || 0) + 1; });
        /* le point qui compte : un Point NOMMÉ et VISIBLE, apparu maintenant */
        const pied = neufs.filter((e) => e.constructor.name === 'Point'
            && e.label && e.visible !== false).pop();
        const mesurer = (p) => {
            if (!p || !A || !B) return null;
            const ux = B.x - A.x, uy = B.y - A.y, L = Math.hypot(ux, uy) || 1;
            const d = Math.abs((p.x - A.x) * uy - (p.y - A.y) * ux) / L;
            let ang = null;
            if (C) {
                const vx = p.x - C.x, vy = p.y - C.y, M = Math.hypot(vx, vy);
                if (M > 1e-6) {
                    const co = (ux * vx + uy * vy) / (L * M);
                    ang = Math.acos(Math.max(-1, Math.min(1, co))) * 180 / Math.PI;
                }
            }
            return { sur: +d.toFixed(3), angle: ang === null ? null : +ang.toFixed(3) };
        };
        const avant = mesurer(pied);
        /* ON TIRE C : un pied vivant suit, un pied mort reste. */
        let apres = null, bouge = null;
        if (pied && C) {
            const x0 = pied.x, y0 = pied.y;
            C.x += 200; C.y -= 120;
            a.entities.forEach((e) => { if (e.update) e.update(); });
            apres = mesurer(pied);
            bouge = +Math.hypot(pied.x - x0, pied.y - y0).toFixed(1);
        }
        return { sorties, types, nom: pied ? pied.label : null, avant, apres, bouge,
                 parents: pied && pied.parents ? pied.parents.length : 0 };
    }, [phrases, prep || null]);

    // ==================================================================
    console.log('\n=== 1. la perpendiculaire coupe bien sa droite ===');
    const FORMES = [
        'La perpendiculaire à (AB) passant par C coupe (AB) en H',
        'La perpendiculaire à (AB) coupe (AB) en H',
        '(AB) coupe la perpendiculaire à (AB) passant par C en H',
    ];
    for (const f of FORMES) {
        const r = await jouer(['Trace la perpendiculaire à (AB) passant par C', f]);
        const d = r.avant;
        ck(`« ${f.slice(0, 46)}… »`,
           !r.boum && r.sorties.length === 2 && r.sorties[1].ok && r.nom === 'H'
           && d && d.sur <= 0.5 && d.angle !== null && Math.abs(d.angle - 90) <= 0.5,
           r.boum ? 'BOUM ' + r.boum
                  : (r.sorties[1] ? r.sorties[1].msg.slice(0, 44) : 'rien')
                    + (d ? ` | ${d.sur} px de (AB), angle ${d.angle}°` : ' | AUCUN POINT NOMMÉ'));
    }
    /* La formulation qui marchait déjà : elle doit continuer. */
    const temoin = await jouer(['Trace la perpendiculaire à (AB) passant par C',
                                'La perpendiculaire coupe (AB) en H']);
    ck('et celle qui marchait déjà marche toujours',
       !temoin.boum && temoin.nom === 'H' && temoin.avant && temoin.avant.sur <= 0.5,
       temoin.boum || (temoin.avant ? temoin.avant.sur + ' px de (AB)' : 'aucun point'));

    // ==================================================================
    console.log('\n=== 2. « place le pied » pose un point, et il est vivant ===');
    for (const [quoi, phrase, attendu] of [
        ['sans nom écrit', 'Place le pied de la perpendiculaire à (AB) passant par C', null],
        ['avec le nom écrit', 'Marque le point H pied de la perpendiculaire à (AB) passant par C', 'H'],
    ]) {
        const r = await jouer([phrase]);
        ck(`${quoi} : un point nommé apparaît sur (AB)`,
           !r.boum && r.sorties[0] && r.sorties[0].ok && !!r.nom
           && (!attendu || r.nom === attendu)
           && r.avant && r.avant.sur <= 0.5 && Math.abs(r.avant.angle - 90) <= 0.5,
           r.boum ? 'BOUM ' + r.boum
                  : (r.sorties[0] ? r.sorties[0].msg.slice(0, 40) : 'rien')
                    + ` | nom « ${r.nom} »`
                    + (r.avant ? `, ${r.avant.sur} px de (AB), angle ${r.avant.angle}°` : ', AUCUN POINT'));
        ck('  et il suit quand on tire C',
           r.bouge !== null && r.bouge > 5 && r.apres
           && r.apres.sur <= 0.5 && Math.abs(r.apres.angle - 90) <= 0.5,
           r.apres ? `déplacé de ${r.bouge} px, puis ${r.apres.sur} px de (AB), angle ${r.apres.angle}°`
                   : 'rien à tirer');
        ck('  et il est construit, pas posé',
           r.parents >= 3, r.parents + ' parent(s), il en faut trois');
    }

    // ==================================================================
    console.log('\n=== 3. « trace la perpendiculaire … et place son pied » ===');
    const deux = await jouer(['Trace la perpendiculaire à (AB) passant par C et place son pied']);
    ck('la droite est tracée ET le pied posé',
       !deux.boum && deux.sorties[0] && deux.sorties[0].ok
       && (deux.types.PerpendicularLine || 0) >= 1 && !!deux.nom
       && deux.avant && deux.avant.sur <= 0.5,
       deux.boum ? 'BOUM ' + deux.boum
                 : (deux.sorties[0] ? deux.sorties[0].msg.slice(0, 56) : 'rien')
                   + ' | ' + JSON.stringify(deux.types));

    // ==================================================================
    /* LES DEUX GARDES. */
    console.log('\n=== 4. « trace » trace encore, et ne pose pas de point ===');
    for (const p of ['Trace la perpendiculaire à (AB) passant par C',
                     'Construis la perpendiculaire à (AB) passant par C',
                     'Trace la parallèle à (AB) passant par C']) {
        const r = await jouer([p]);
        const droite = (r.types.PerpendicularLine || 0) + (r.types.ParallelLine || 0);
        ck(`« ${p.slice(0, 44)}… »`,
           !r.boum && r.sorties[0] && r.sorties[0].ok && droite >= 1 && r.nom === null,
           r.boum ? 'BOUM ' + r.boum
                  : JSON.stringify(r.types) + (r.nom ? ` | POINT « ${r.nom} » EN TROP` : ''));
    }

    console.log('\n=== 5. et « place son pied » sans rien reste refusé ===');
    const nu = await jouer(['Place son pied'], ['Place les points A, B et C']);
    ck('la phrase est refusée',
       !nu.boum && nu.sorties[0] && !nu.sorties[0].ok,
       nu.boum || (nu.sorties[0] ? nu.sorties[0].msg.slice(0, 70) : 'rien'));
    ck('  et le refus dit ce qui manque',
       !nu.boum && nu.sorties[0] && /hauteur|perpendiculaire/i.test(nu.sorties[0].msg),
       nu.sorties[0] ? nu.sorties[0].msg.slice(0, 80) : 'rien');

    ck('aucune erreur de page', erreurs.length === 0, erreurs.slice(0, 2).join(' | ') || 'rien');
    await nav.close();
    console.log(fail === 0 ? '\n\x1b[32mTOUT VERT\x1b[0m' : `\n\x1b[31m${fail} ÉCHEC(S)\x1b[0m`);
    process.exit(fail ? 1 : 0);
})();
