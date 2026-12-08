/* ======================================================================
   LE PANDA : UNE FEUILLE RÉELLE, ET CE QUE LE LOGICIEL EN COMPREND

   « Ce serait idéal si GéoMaster avec sa grammaire le comprenait. »

   CETTE SONDE N'EST PAS UN CONTRÔLE DE PLUS, C'EST UNE TOISE. Les dix-huit
   lignes sont celles d'une feuille d'exercice distribuée en classe —
   « Animaux compassés : Le Panda » —, recopiées MOT POUR MOT, y compris
   « Tracer au milieu de la page », y compris les indices C1 C2 C3 écrits à
   plat. On ne corrige pas l'énoncé pour faire passer le logiciel : c'est le
   logiciel qu'on mesure.

   CHAQUE LIGNE EST JUGÉE SUR CE QU'ELLE PROMET, pas sur « il s'est passé
   quelque chose ». « Tracer les cercles de centres E et F » promet DEUX
   cercles, l'un centré sur E, l'autre sur F, de 2 cm. En produire un seul,
   centré sur un point inventé, n'est pas une demi-réussite : c'est un échec
   qui ne se voit qu'en comptant — et c'est exactement ce que le logiciel
   faisait au premier passage.

   LA PARTITION EST ÉPINGLÉE, DANS LES DEUX SENS. La sonde exige que les
   lignes qui marchent soient EXACTEMENT celles de la liste MARCHENT, et que
   celles qui échouent soient EXACTEMENT celles de NE_MARCHENT_PAS. Une ligne
   réparée la fait donc ROUGIR — c'est voulu : on déplace la ligne d'une liste
   à l'autre en le disant, et le journal garde la trace du jour où elle a
   changé de camp. Une toise qu'on peut améliorer sans rien écrire ne mesure
   plus rien.
   ====================================================================== */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
let fail = 0;
const ck = (nom, ok, detail) => {
    if (!ok) fail++;
    console.log((ok ? '  ok   ' : '  RATÉ ') + nom + (detail ? ' — ' + detail : ''));
};

/* LES DIX-HUIT LIGNES, MOT POUR MOT. */
const LIGNES = [
    "Tracer au milieu de la page un segment [OQ] vertical de 6 cm de long.",
    "Placer le point P milieu de [OQ], puis le point R milieu de [OP].",
    "Tracer le cercle C1 de centre O et de rayon 6 cm.",
    "Tracer le cercle C2 de centre R et de rayon 7 cm.",
    "Nommer A et B les points d'intersection de C1 et C2.",
    "Tracer le cercle C3 de centre Q et de rayon 4 cm.",
    "Tracer le cercle de centre A et de rayon 3 cm ; il coupe le cercle C2 en deux points dont le plus près de Q est appelé C.",
    "Tracer le cercle de centre B et de rayon 3 cm ; il coupe le cercle C2 en deux points dont le plus près de Q est appelé D.",
    "Tracer le segment [QC] ; il coupe le cercle C3 en E.",
    "Tracer le segment [QD] ; il coupe le cercle C3 en F.",
    "Tracer les cercles de centres E et F et de rayon 2 cm.",
    "Tracer le segment [QA] ; placer dessus le point G tel que QG = 5 cm.",
    "Tracer le segment [QB] ; placer dessus le point H tel que QH = 5 cm.",
    "Tracer les cercles de centres G et H et de rayon 1 cm.",
    "Tracer les cercles de centres G et H et de rayon 6 mm.",
    "Nommer S le point d'intersection de la droite (OQ) avec le cercle C3 qui n'appartient pas au segment [OQ].",
    "Tracer les cercles de centres G et H et de rayon 6,5 cm ; ils coupent [QS] en un point T.",
    "Tracer le cercle de centre T et de rayon 3,2 cm.",
];

/* CE QUE CHAQUE LIGNE PROMET. Rendre une chaîne vide = tenu ; sinon, la
   raison. L'état « e » porte les points en cm, les cercles et les segments. */
const TOL = 0.12;
const d = (e, a, b) => (e.pt[a] && e.pt[b])
    ? Math.hypot(e.pt[a].x - e.pt[b].x, e.pt[a].y - e.pt[b].y) : null;
const prs = (x, y) => x !== null && Math.abs(x - y) <= TOL;
const existe = (e, ...n) => n.filter((x) => !e.pt[x]);
const cercle = (e, centre, r) => e.cercles.some((c) => c.centre === centre && Math.abs(c.r - r) <= TOL);
const segment = (e, a, b) => e.segments.some((s) => (s[0] === a && s[1] === b) || (s[0] === b && s[1] === a));

/* « PLACER DESSUS » VEUT DIRE SUR LE SEGMENT, ET LA DISTANCE NE SUFFIT PAS.
   C'est le DESSIN qui me l'a appris, pas la toise : elle disait 18 sur 18 alors
   que la figure n'était pas un panda. Mes promesses pour G, H et T ne
   vérifiaient que la distance à Q — QG = 5 cm était juste, mais G se trouvait
   à 4,47 cm du segment [QA], et H au-delà de Q, de l'autre côté. Une promesse
   qui ne tient qu'à une distance laisse le point tourner autour du cercle.
   Rend l'écart au segment et la position le long de lui : 0 à l'origine,
   1 à l'extrémité. */
const surLeSegment = (e, n, a, b) => {
    if (!e.pt[n] || !e.pt[a] || !e.pt[b]) return null;
    const dx = e.pt[b].x - e.pt[a].x, dy = e.pt[b].y - e.pt[a].y;
    const L2 = dx * dx + dy * dy;
    if (L2 < 1e-9) return null;
    const k = ((e.pt[n].x - e.pt[a].x) * dx + (e.pt[n].y - e.pt[a].y) * dy) / L2;
    const ecart = Math.abs((e.pt[n].x - e.pt[a].x) * dy - (e.pt[n].y - e.pt[a].y) * dx) / Math.sqrt(L2);
    return { k, ecart };
};
const dessus = (e, n, a, b) => {
    const v = surLeSegment(e, n, a, b);
    if (!v) return 'manque ' + n;
    if (v.ecart > TOL) return n + ' est à ' + v.ecart.toFixed(2) + ' cm du segment [' + a + b + ']';
    if (v.k < -0.02 || v.k > 1.02) return n + ' n\'est pas ENTRE ' + a + ' et ' + b + ' (k = ' + v.k.toFixed(2) + ')';
    return '';
};

/* Les deux croisements de deux cercles, calculés et non crus. */
function croisements(c1, r1, c2, r2) {
    const dx = c2.x - c1.x, dy = c2.y - c1.y, D = Math.hypot(dx, dy);
    if (D === 0 || D > r1 + r2 || D < Math.abs(r1 - r2)) return [];
    const a = (r1 * r1 - r2 * r2 + D * D) / (2 * D);
    const h2 = r1 * r1 - a * a;
    if (h2 < 0) return [];
    const h = Math.sqrt(h2);
    const mx = c1.x + (a * dx) / D, my = c1.y + (a * dy) / D;
    return [{ x: mx + (h * dy) / D, y: my - (h * dx) / D },
            { x: mx - (h * dy) / D, y: my + (h * dx) / D }];
}

const PROMESSES = [
    (e) => { const m = existe(e, 'O', 'Q'); if (m.length) return 'manque ' + m.join(' ');
             if (!segment(e, 'O', 'Q')) return 'pas de segment [OQ]';
             if (!prs(d(e, 'O', 'Q'), 6)) return 'OQ = ' + (d(e, 'O', 'Q') || '?').toFixed(2) + ' cm';
             const v = Math.abs(e.pt.O.x - e.pt.Q.x);
             return v <= 0.15 ? '' : 'pas vertical (' + v.toFixed(2) + ' cm d\'écart en x)'; },
    (e) => { const m = existe(e, 'P', 'R'); if (m.length) return 'manque ' + m.join(' ');
             if (!prs(d(e, 'O', 'P'), 3) || !prs(d(e, 'P', 'Q'), 3)) return 'P n\'est pas le milieu de [OQ]';
             return (prs(d(e, 'O', 'R'), 1.5) && prs(d(e, 'R', 'P'), 1.5)) ? '' : 'R n\'est pas le milieu de [OP]'; },
    (e) => cercle(e, 'O', 6) ? (e.noms.C1 ? '' : 'le cercle n\'est pas retenu sous le nom C1')
                             : 'pas de cercle de centre O et de rayon 6 cm',
    (e) => cercle(e, 'R', 7) ? (e.noms.C2 ? '' : 'le cercle n\'est pas retenu sous le nom C2')
                             : 'pas de cercle de centre R et de rayon 7 cm',
    (e) => { const m = existe(e, 'A', 'B'); if (m.length) return 'manque ' + m.join(' ');
             for (const n of ['A', 'B']) {
                 if (!prs(d(e, 'O', n), 6)) return n + ' n\'est pas sur C1';
                 if (!prs(d(e, 'R', n), 7)) return n + ' n\'est pas sur C2';
             }
             return ''; },
    (e) => cercle(e, 'Q', 4) ? (e.noms.C3 ? '' : 'le cercle n\'est pas retenu sous le nom C3')
                             : 'pas de cercle de centre Q et de rayon 4 cm',
    (e) => { if (!cercle(e, 'A', 3)) return 'pas de cercle de centre A et de rayon 3 cm';
             if (!e.pt.C) return 'manque C';
             if (!prs(d(e, 'A', 'C'), 3) || !prs(d(e, 'R', 'C'), 7)) return 'C n\'est pas sur les deux cercles';
             const x = croisements(e.pt.A, 3, e.pt.R, 7);
             if (x.length !== 2) return 'les deux cercles ne se coupent pas';
             const pr = x.map((p) => Math.hypot(p.x - e.pt.Q.x, p.y - e.pt.Q.y));
             const bon = pr[0] <= pr[1] ? x[0] : x[1];
             return Math.hypot(bon.x - e.pt.C.x, bon.y - e.pt.C.y) <= TOL
                 ? '' : 'C est le croisement le plus LOIN de Q'; },
    (e) => { if (!cercle(e, 'B', 3)) return 'pas de cercle de centre B et de rayon 3 cm';
             if (!e.pt.D) return 'manque D';
             if (!prs(d(e, 'B', 'D'), 3) || !prs(d(e, 'R', 'D'), 7)) return 'D n\'est pas sur les deux cercles';
             const x = croisements(e.pt.B, 3, e.pt.R, 7);
             if (x.length !== 2) return 'les deux cercles ne se coupent pas';
             const pr = x.map((p) => Math.hypot(p.x - e.pt.Q.x, p.y - e.pt.Q.y));
             const bon = pr[0] <= pr[1] ? x[0] : x[1];
             return Math.hypot(bon.x - e.pt.D.x, bon.y - e.pt.D.y) <= TOL
                 ? '' : 'D est le croisement le plus LOIN de Q'; },
    (e) => { if (!segment(e, 'Q', 'C')) return 'pas de segment [QC]';
             if (!e.pt.E) return 'manque E';
             return prs(d(e, 'Q', 'E'), 4) ? '' : 'E n\'est pas sur C3'; },
    (e) => { if (!segment(e, 'Q', 'D')) return 'pas de segment [QD]';
             if (!e.pt.F) return 'manque F';
             return prs(d(e, 'Q', 'F'), 4) ? '' : 'F n\'est pas sur C3'; },
    (e) => (cercle(e, 'E', 2) && cercle(e, 'F', 2)) ? ''
        : 'il faut DEUX cercles de 2 cm, centrés sur E et sur F',
    (e) => { if (!segment(e, 'Q', 'A')) return 'pas de segment [QA]';
             if (!e.pt.G) return 'manque G';
             if (!prs(d(e, 'Q', 'G'), 5)) return 'QG = ' + (d(e, 'Q', 'G') || 0).toFixed(2) + ' cm';
             return dessus(e, 'G', 'Q', 'A'); },
    (e) => { if (!segment(e, 'Q', 'B')) return 'pas de segment [QB]';
             if (!e.pt.H) return 'manque H';
             if (!prs(d(e, 'Q', 'H'), 5)) return 'QH = ' + (d(e, 'Q', 'H') || 0).toFixed(2) + ' cm';
             return dessus(e, 'H', 'Q', 'B'); },
    (e) => (cercle(e, 'G', 1) && cercle(e, 'H', 1)) ? ''
        : 'il faut DEUX cercles de 1 cm, centrés sur G et sur H',
    (e) => (cercle(e, 'G', 0.6) && cercle(e, 'H', 0.6)) ? ''
        : 'il faut DEUX cercles de 6 mm, centrés sur G et sur H',
    (e) => { if (!e.pt.S) return 'manque S';
             if (!prs(d(e, 'Q', 'S'), 4)) return 'S n\'est pas sur C3';
             if (Math.abs(e.pt.S.x - e.pt.Q.x) > 0.15) return 'S n\'est pas sur la droite (OQ)';
             const entre = (e.pt.S.y - e.pt.O.y) * (e.pt.S.y - e.pt.Q.y) < 0;
             return entre ? 'S est sur [OQ], l\'énoncé veut l\'autre' : ''; },
    (e) => { if (!cercle(e, 'G', 6.5) || !cercle(e, 'H', 6.5)) return 'il faut DEUX cercles de 6,5 cm';
             if (!e.pt.T) return 'manque T';
             return dessus(e, 'T', 'Q', 'S'); },
    (e) => cercle(e, 'T', 3.2) ? '' : 'pas de cercle de centre T et de rayon 3,2 cm',
];

/* LA PARTITION MESURÉE AUJOURD'HUI — SIX SUR DIX-HUIT.
   Elle était de quatre au premier passage : 3, 4, 6 et 18. Les lignes 1 et 2
   l'ont rejointe quand la PLACE est devenue une notion de la grammaire —
   « au milieu de la page » dit où l'on trace, pas quoi, et le seul mot
   « milieu » suffisait à envoyer la phrase à la famille du milieu d'un
   segment. Ce déplacement a fait rougir la toise, et c'est pour ça qu'il est
   écrit ici : une réparation qui passerait en silence ne se verrait jamais.

   Puis la 11 l'a rejointe avec le PLURIEL — « les cercles de centres E et F »
   traçait UN cercle sur un point A inventé. Elle est la seule des quatre
   lignes au pluriel à avoir bougé : 14, 15 et 17 demandent G et H, que les
   lignes 12 et 13 ne savent pas encore placer, et chaque ligne est jugée sur
   SA promesse. Le pluriel achète donc une ligne aujourd'hui et en débloquera
   trois le jour où la clause après le point-virgule sera lue.

   PUIS SEPT LIGNES D'UN COUP, 4 → 11, par deux réparations : le cercle
   désigné PAR SON NOM (« de C1 et C2 ») et le POINT-VIRGULE séparateur. Et
   la 11 est redescendue — elle était tenue POUR RIEN : E et F existaient par
   accident, posés par les lignes 9 et 10 qui perdaient leur segment en
   silence. Le point-virgule a supprimé l'accident, donc la 11 échoue
   désormais pour la bonne raison. Une toise qui monte toujours ne mesure
   rien : celle-ci descend quand une réussite était fausse.

   CE QUI RESTE, ET QU'ON A MESURÉ PLUTÔT QUE SUPPOSÉ. Les lignes 7 et 8
   tracent bien le cercle et calculent bien les deux croisées : elles
   prennent la MAUVAISE des deux. « dont le plus près de Q » n'est pas lu, et
   le logiciel prend « celui du haut ». Pire, et c'est un défaut ANTÉRIEUR à
   ce travail : la réponse de la ligne 7 est « Q et C — croisement ». Le mot
   Q, lu dans « le plus près de Q », est pris pour un nom À POSER, si bien
   qu'un SECOND point nommé Q naît sur une croisée. Tout ce qui s'appuie sur
   Q suit : mesuré, le cercle C3 — de centre Q et de rayon 4 cm — se
   retrouve avec un rayon de 7,87 cm sur le logiciel d'avant ce travail, et
   de 11,27 cm après, parce qu'on y pose maintenant les DEUX croisées et que
   le faux Q tombe ailleurs. Le défaut n'est pas nouveau, son ampleur l'est.
   C'est la prochaine réparation, et elle vaut plus que les lignes de cette
   feuille : un nom déjà pris ne doit JAMAIS être reposé.

   PUIS CINQ LIGNES D'UN COUP, 11 → 16, avec cette seule réparation. Le filtre
   qui choisit entre deux croisées existait déjà et savait lire « le plus près
   de Q » : il n'était jamais alimenté, la condition n'étant cherchée que dans
   les tournures en « tel que ». Et la clause en « dont » n'étant exclue de
   rien, le Q qu'elle CITE était pris pour un nom à poser. Les deux défauts
   avaient la même cause et la même réparation : ôter la condition de la zone
   des noms, quelle que soit la tournure qui l'introduit. Ce qui reste nomme,
   le reste cite.

LES DIX-HUIT, ET LE DESSIN EST UN PANDA. Il a fallu, pour les deux
   dernières, trois maillons manquants et pas une famille nouvelle : « avec »
   joint deux objets qui se coupent comme « et » ; la condition qui choisit
   entre deux croisées se lit aussi après « qui », et la famille de
   l'intersection, qui ne la regardait jamais, passe enfin par le filtre —
   lequel savait déjà lire l'appartenance NIÉE à un segment ; et l'aiguillage
   du verbe « couper » ne testait que le singulier, si bien que « ILS coupent
   [QS] » repartait vers le placement libre.

   ET LA TOISE A MENTI AVANT ÇA — c'est le DESSIN qui l'a dit. Elle a
   annoncé 18 sur 18 alors que la figure n'était pas un panda : mes promesses
   pour G, H et T ne vérifiaient que la DISTANCE à Q. QG = 5 cm était juste,
   mais G se trouvait à 4,47 cm du segment [QA], et T à 2,66 cm de [QS],
   derrière Q. Une promesse qui ne tient qu'à une distance laisse le point
   tourner autour du cercle. Promesses renforcées — écart au segment ET
   position le long de lui — le compte honnête est retombé à 15, puis
   « placer DESSUS » (un pronom que personne ne lisait) a rendu 12 et 13, et le
   pluriel du verbe a rendu 17. REGARDER LE DESSIN RESTE LA DERNIÈRE MESURE.

   La 18, enfin, n'est plus tenue pour une mauvaise raison : T est construit
   par la 17 au lieu d'être inventé par le singulier. */
const MARCHENT = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const NE_MARCHENT_PAS = [];

(async () => {
    const navigateur = await chromium.launch({ executablePath: process.env.GM_CHROME || undefined, args: ['--no-sandbox'] });
    const p = await navigateur.newPage({ viewport: { width: 1400, height: 1000 } });
    const erreurs = [];
    p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 120)));
    await p.goto(PAGE);
    await p.waitForTimeout(2400);
    await p.evaluate(() => {
        app.entities = []; app.historyPast = []; app._consignes = []; app._cslSujet = null;
        if (app.cslOublier) app.cslOublier();
    });

    const tenues = [];
    const raisons = {};
    for (let i = 0; i < LIGNES.length; i++) {
        const etat = await p.evaluate(async (ph) => {
            try {
                app.executerConsigneAvec(ph, undefined);
                await new Promise((r) => setTimeout(r, 170));
            } catch (e) { /* une consigne qui lève ne doit pas tuer la toise */ }
            const U = 50 / (app.cmScale || 1);
            const pt = {};
            app.entities.forEach((x) => {
                if (x.constructor.name === 'Point' && x.label) pt[x.label] = { x: x.x / U, y: x.y / U };
            });
            const cercles = app.entities.filter((x) => x.constructor.name === 'Circle').map((x) => ({
                centre: (x.p1 && x.p1.label) || null,
                r: (x.p2 ? Math.hypot(x.p2.x - x.p1.x, x.p2.y - x.p1.y) : (x.radius || 0)) / U,
            }));
            const segments = app.entities.filter((x) => x.constructor.name === 'Segment')
                .map((x) => [(x.p1 && x.p1.label) || '?', (x.p2 && x.p2.label) || '?']);
            let noms = {};
            try { noms = Object.assign({}, app.cslMemoire().cercles || {}); } catch (e) { noms = {}; }
            Object.keys(noms).forEach((k) => { noms[k] = true; });
            return { pt, cercles, segments, noms };
        }, LIGNES[i]);

        let raison;
        try { raison = PROMESSES[i](etat); } catch (e) { raison = 'la promesse a levé : ' + String(e).slice(0, 60); }
        if (!raison) tenues.push(i + 1); else raisons[i + 1] = raison;
        console.log('  ' + String(i + 1).padStart(2) + (raison ? '  ·  ' : '  ok ') + LIGNES[i].slice(0, 56)
            + (raison ? '\n         ' + raison : ''));
    }

    const ratees = LIGNES.map((_, i) => i + 1).filter((n) => tenues.indexOf(n) < 0);
    console.log('\n       ' + tenues.length + '/18 lignes tenues : ' + tenues.join(' '));
    console.log('       ' + ratees.length + ' manquées : ' + ratees.join(' '));

    /* LES DEUX SENS. Sans la seconde moitié, réparer une ligne passerait
       inaperçu, et la toise cesserait de mesurer le jour où elle sert. */
    ck('les lignes tenues sont exactement celles qu\'on a épinglées',
        String(tenues) === String(MARCHENT), 'tenues ' + tenues.join(' ') + ' · épinglées ' + MARCHENT.join(' '));
    ck('les lignes manquées sont exactement celles qu\'on a épinglées',
        String(ratees) === String(NE_MARCHENT_PAS), 'manquées ' + ratees.join(' ') + ' · épinglées ' + NE_MARCHENT_PAS.join(' '));
    ck('aucune consigne n\'a fait lever la page', erreurs.length === 0, erreurs.join(' | ') || 'rien');

    console.log('\n' + (fail ? fail + ' RATÉ(S)' : 'tout passe'));
    await navigateur.close();
    process.exit(fail ? 1 : 0);
})();
