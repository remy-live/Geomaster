/* ======================================================================
   UN COMMENTAIRE QUI PERD SON OUVERTURE DEVIENT DU TEXTE

   J'ai déplacé la palette de style dans une fenêtre et supprimé au
   passage le bouton « btnApparence ». Le bouton est bien parti ; le
   « <!-- » de son commentaire aussi, et les QUATORZE LIGNES DE PROSE
   qui suivaient sont restées. Elles ne sont plus un commentaire : elles
   sont du contenu. Le navigateur les a affichées, en toutes lettres, au
   milieu de la fenêtre, entre le tracé et les instruments — trois cents
   pixels de justification de conception offerts à l'élève.

   AUCUNE SONDE NE L'A VU. La page ne lève aucune erreur : un commentaire
   amputé est du HTML parfaitement valide. « voir2.js » annonçait trois
   sections, quatre instruments, six thèmes, « debordeEnBas: false » —
   tout juste, et à côté de la plaque. C'est la CAPTURE D'ÉCRAN qui l'a
   dit, et une capture d'écran n'est pas une sonde : personne ne la
   regarde à chaque commit.

   D'où celle-ci, qui mesure trois choses, dans trois registres :

     1. LA PAGE RENDUE. Aucun nœud de texte visible ne contient « --> ».
        C'est la signature exacte du défaut : la fermeture d'un
        commentaire dont l'ouverture a disparu s'imprime à l'écran.
     2. LA SOURCE. Tout « --> » du fichier ferme un « <!-- ». On parcourt
        le fichier d'ouverture en fermeture ; ce qui dépasse est orphelin.
        L'inverse aussi : un « <!-- » jamais refermé avale la fin de la
        page.
     3. LA FENÊTRE « APPARENCE & STYLE ». Aucun texte visible n'y
        dépasse cent vingt caractères. La plus longue phrase légitime en
        fait soixante et une (« L'habit des fenêtres et des barres. La
        feuille ne change pas. ») ; de la prose échappée en fait des
        centaines. C'est la mesure qui aurait crié la première.

   LES DEUX MOITIÉS COMPTENT, et le sabotage m'a repris sur LAQUELLE.
   La section 2 attrape le défaut même dans une fenêtre jamais ouverte ;
   la section 1 et la section 3 l'attrapent même si un jour la source est
   générée et qu'il n'y a plus de fichier à lire.

   MAIS LA SECTION 2 NE VOIT PAS UNE OUVERTURE SANS FERMETURE, et je
   croyais le contraire. J'ai retiré le « --> » de ce commentaire-ci :
   elle est restée verte. La raison est dans l'algorithme — il apparie du
   premier « <!-- » au premier « --> » qui suit, donc la fermeture du
   commentaire SUIVANT referme celui qu'on a amputé, et le compte tombe
   juste. Ce défaut-là ne se voit pas aux délimiteurs : il se voit à ce
   qui a disparu. C'est la section 3 qui l'a dit, « FENÊTRE ABSENTE » —
   la fenêtre entière avait été avalée par le commentaire.

   SABOTAGE — deux artefacts cassés, mesurés :
     · la prose orpheline d'aujourd'hui : 3 rouges, un par section
       (section 1 : un nœud de texte porte « --> » ; section 2 : une
       fermeture orpheline ligne 13540 ; section 3 : 727 caractères de
       prose dans la fenêtre).
     · une ouverture jamais refermée : 2 rouges, tous deux en section 3
       (la fenêtre n'existe plus), AUCUN en section 2.
   Sur l'artefact réparé : tout passe.

   LE SEUIL DE CENT VINGT CARACTÈRES, mesuré et non deviné : le plus long
   texte légitime de la fenêtre en fait 61 (« L'habit des fenêtres et des
   barres. La feuille ne change pas. »), le suivant 19. La prose échappée
   en faisait 727. Entre 61 et 727, le seuil peut se tromper de beaucoup
   sans rien changer.
   ====================================================================== */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const FICHIER = path.resolve(__dirname, '..', 'index.html');
const PAGE = 'file://' + FICHIER;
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

    /* 1. LA PAGE RENDUE NE MONTRE AUCUNE FERMETURE DE COMMENTAIRE. */
    console.log('\n1. aucun « --> » ne s\'imprime dans la page');
    const fuites = await p.evaluate(() => {
        const marque = '--' + '>';
        const sortie = [];
        const marcheur = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = marcheur.nextNode())) {
            const t = n.nodeValue || '';
            if (!t.includes(marque) && !t.includes('<!' + '--')) continue;
            const pere = n.parentElement;
            if (!pere) continue;
            const nom = pere.tagName.toLowerCase();
            if (nom === 'script' || nom === 'style' || nom === 'template') continue;
            sortie.push((pere.id || nom) + ' : ' + t.trim().replace(/\s+/g, ' ').slice(0, 70));
        }
        return sortie;
    });
    ck('la liste des nœuds de texte a pu être dressée', Array.isArray(fuites));
    if (Array.isArray(fuites)) {
        ck('aucun nœud de texte ne porte de marque de commentaire',
            fuites.length === 0, fuites.length ? fuites.length + ' : ' + fuites[0] : '');
    }

    /* ---------------------------------------------------------------
       2. LA SOURCE : CHAQUE FERMETURE FERME UNE OUVERTURE.
       On avance d'un « <!-- » au « --> » qui le suit. Si un « --> »
       apparaît alors qu'aucun commentaire n'est ouvert, il est orphelin
       — c'est exactement ce qui s'est passé. Si un « <!-- » n'a plus de
       fermeture, toute la fin du fichier devient invisible.
       --------------------------------------------------------------- */
    console.log('\n2. dans la source, tout « --> » ferme un « <!-- »');
    const src = fs.readFileSync(FICHIER, 'utf8');
    ck('le fichier a pu être lu', src.length > 10000, src.length + ' octets');
    const ouvre = '<!' + '--', ferme = '--' + '>';
    const ligneDe = (i) => src.slice(0, i).split('\n').length;
    let i = 0, orphelins = [], ouvertes = 0, derniereOuverture = -1;
    while (i < src.length) {
        const a = src.indexOf(ouvre, i);
        const b = src.indexOf(ferme, i);
        if (b === -1) break;
        if (a === -1 || b < a) { orphelins.push(ligneDe(b)); i = b + 3; continue; }
        ouvertes++; derniereOuverture = a;
        const fin = src.indexOf(ferme, a + 4);
        if (fin === -1) { i = src.length; break; }
        i = fin + 3;
    }
    const jamaisReferme = derniereOuverture !== -1 && src.indexOf(ferme, derniereOuverture + 4) === -1;
    ck('au moins un commentaire a été trouvé', ouvertes > 0, ouvertes + ' commentaires');
    ck('aucune fermeture orpheline', orphelins.length === 0,
        orphelins.length ? 'ligne(s) ' + orphelins.slice(0, 5).join(', ') : '');
    ck('aucune ouverture sans fermeture', !jamaisReferme,
        jamaisReferme ? 'ligne ' + ligneDe(derniereOuverture) : '');

    /* 3. LA FENÊTRE « APPARENCE & STYLE » NE CONTIENT QUE DES ÉTIQUETTES. */
    console.log('\n3. dans la palette et la fenêtre, aucun texte n\'est de la prose');
    /* LES DEUX, parce que les deux sont précédées d'un long commentaire et
       qu'il suffit d'en amputer un. N'en regarder qu'une serait garder la
       moitié d'une garde — et c'est la palette qui avait été touchée. */
    const ouverte = await p.evaluate(() => {
        if (typeof ouvrirLesInstrumentsEtLInterface !== 'function') return 'FONCTION ABSENTE';
        const pan = document.getElementById('stylePalettePanel');
        if (pan && getComputedStyle(pan).display === 'none') app.toggleStylePalette();
        if (app.basculerPliagePalette) app.basculerPliagePalette(false);
        ouvrirLesInstrumentsEtLInterface();
        const f = document.getElementById('fenetreHabillage');
        if (!pan || !f) return 'FENÊTRE ABSENTE';
        return getComputedStyle(pan).display + '+' + getComputedStyle(f).display;
    });
    ck('la palette et la fenêtre sont ouvertes', ouverte === 'flex+flex', ouverte);
    await p.waitForTimeout(500);
    const longs = await p.evaluate(() => {
        const sortie = [];
        for (const id of ['stylePalettePanel', 'fenetreHabillage']) {
            const f = document.getElementById(id);
            if (!f) return null;
            const marcheur = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
            let n;
            while ((n = marcheur.nextNode())) {
                const t = (n.nodeValue || '').trim().replace(/\s+/g, ' ');
                if (t.length > 120) sortie.push(id + ' — ' + t.length + ' car. : ' + t.slice(0, 55));
            }
        }
        return sortie;
    });
    ck('leur contenu a pu être parcouru', Array.isArray(longs));
    if (Array.isArray(longs)) {
        ck('aucun texte de plus de 120 caractères', longs.length === 0,
            longs.length ? longs[0] : '');
    }

    await navigateur.close();
    console.log(fail ? '\n' + fail + ' RATÉ(S)' : '\nTout passe.');
    process.exit(fail ? 1 : 0);
})();
