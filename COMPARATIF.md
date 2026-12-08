# GéoMaster face aux ténors de la géométrie dynamique

*Établi le 8 décembre 2026, version `2026-12-07 · 18h`.*

## Ce qui est mesuré et ce qui est lu

Les chiffres de **GéoMaster** sont mesurés ici, le 8 décembre 2026, sur
`index_offline.html` du dépôt, chargé dans Chromium en `file://`. Les chiffres
des **autres logiciels** sont lus dans leur documentation : je n'ai installé ni
GeoGebra, ni Cabri, ni Sketchpad, et je ne les ai pas mesurés. Quand une source
est ancienne ou n'est pas officielle, c'est écrit.

Deux réserves de méthode valent pour tout ce document. D'abord, le proxy de cet
atelier bloque `github.io` : la page publiée n'est pas joignable d'ici, donc
tout porte sur le fichier du dépôt et non sur ce qu'un élève voit en ligne.
Ensuite, une documentation n'est pas une mesure : « GeoGebra revendique WCAG 2.2
AA » veut dire que GeoGebra l'écrit, pas que je l'ai vérifié au lecteur d'écran.

## Où en sont les ténors

| Logiciel | État en décembre 2026 | Prix |
|---|---|---|
| **GeoGebra** | Le standard de fait. Graphique, CAS, géométrie, 3D, tableur, probabilités, mode examen dans un même paquet. Accessibilité revendiquée WCAG 2.2 AA pour la Calculator Suite, lecture des objets au lecteur d'écran (NVDA, JAWS, VoiceOver), navigation à la tabulation. | Gratuit |
| **Desmos Geometry** | Compas, parallèles, perpendiculaires, milieux sous le menu *More Tools*. Publie un rapport de conformité d'accessibilité (ACR, édition WCAG) daté de mars 2024, couvrant WCAG 2.0, 2.1 et 2.2 aux niveaux A, AA et AAA, testé avec JAWS, NVDA et VoiceOver. | Gratuit |
| **Cabri** | L'ancêtre français, né à Grenoble. `Cabri II Plus` reste un logiciel installé et payant ; `Cabri Express` est gratuit en ligne, sous licence non commerciale pour les personnes physiques. | II Plus payant (≈ 700 € établissement d'après une source ancienne et non officielle) · Express gratuit |
| **The Geometer's Sketchpad** | **Mort.** McGraw Hill l'a retiré en juillet 2019, le support s'est arrêté le 30 juin 2020, aucune mise à jour prévue et aucun remplacement annoncé. Les licences existantes fonctionnent tant que les systèmes le permettent. | Plus vendu |
| **Polypad** (Mathigon, racheté par Amplify en 2021) | Gratuit, sans compte pour commencer, géométrie dynamique parmi plus de cinquante manipulables, application mobile qui fonctionne hors ligne. | Gratuit |
| **InstrumenPoche** (Sésamath) | Le seul qui partage notre idée : des instruments virtuels — crayon, règle, équerre, réquerre, compas, rapporteur — qu'on voit bouger. Mais chaque animation est un fichier XML **écrit à la main**. | Gratuit |

## Ce que nous faisons mieux

**La phrase en français est l'interface, et elle est vérifiée une par une.**
Mesuré : **232 phrases** rangées en **20 rubriques**, chacune réellement
rejouée dans un navigateur par `tests/catalogue.js`, qui recopie la réponse
obtenue. GeoGebra a une barre de saisie et des commandes de la forme
`Perpendiculaire( <Point>, <Droite> )` ; je n'ai trouvé **aucune source** disant
qu'il accepte *« Trace la perpendiculaire à (AB) passant par C »* — ce qui n'est
pas la même chose que l'affirmer impossible. Chez les autres, le chemin normal
reste le menu : choisir l'outil, cliquer le point, cliquer la droite.

**L'orthographe est tolérée.** Mesuré : *« Traingle ABC »* est comprise, les
accents sont facultatifs, une faute par mot est admise et le logiciel dit quel
mot il a corrigé. C'est un détail d'adulte et un gouffre d'élève de sixième.

**Les gestes sont montrés, et engendrés depuis la phrase.** Quatorze phrases du
catalogue sont des demandes de méthode — *« Montre-moi comment on trace deux
droites parallèles »*, *« Comment reporter une longueur au compas ? »* — et le
logiciel pose la règle, glisse l'équerre, ouvre le compas. InstrumenPoche sait
faire ces gestes depuis plus longtemps que nous, mais il faut écrire le script
XML ; ici la demande en français suffit. C'est, de tout ce document, la chose
que je crois la plus singulière.

**Un seul fichier, hors ligne pour de vrai, sans compte.** Mesuré : **5,36 Mo**
en un fichier, **zéro requête réseau** au chargement en `file://` (ni police,
ni bibliothèque, ni mouchard), **346 ms** avant que la feuille soit prête,
aucun compte, aucune installation. À comparer : l'installateur hors ligne de
GeoGebra Classic 6 est annoncé entre 65 Mo et 108 Mo selon deux sources
tierces qui ne se recoupent pas, et Cabri II Plus s'installe et s'achète.
Un fichier qui tient sur une clé et s'ouvre d'un double-clic survit à un
réseau d'établissement en panne.

**Les quatre instruments sont là, et manipulables.** Mesuré : règle, équerre,
compas, rapporteur. Et depuis la version `18h`, un trait commencé sur un bord
d'instrument ne le quitte plus : angle droit à **89,985°**, écart à l'arête
**0,00 px**.

**Tout est remesuré à chaque fois.** 164 sondes, et chaque correction doit
échouer sur la version d'avant pour être crue. Je ne connais pas d'équivalent
public chez les autres ; cela ne veut pas dire qu'ils ne testent pas, cela veut
dire que je n'ai rien vu.

## Ce que nous faisons moins bien

**L'accessibilité : zéro, et c'est le seul écart qui soit de nature.** Il n'y a
ici aucun chemin clavier et rien pour un lecteur d'écran. GeoGebra revendique
WCAG 2.2 AA et lit ses objets à NVDA, JAWS et VoiceOver ; Desmos publie un
rapport de conformité. Un élève aveugle ne peut pas se servir de GéoMaster. Tout
le reste de cette liste est une question de moyens ; celle-ci est une porte
fermée.

**Pas de 3D manipulable.** Nous dessinons des solides en perspective cavalière
et leurs patrons — et le logiciel refuse honnêtement le cylindre et la sphère,
qu'il ne sait pas encore dessiner. GeoGebra a une vraie vue 3D qui tourne.

**Pas de CAS, pas de tableur, pas de traceur de fonctions, pas de
probabilités, pas de mode examen.** GeoGebra a les cinq dans le même paquet.
Nous faisons de la géométrie de collège, et rien d'autre.

**Pas d'écosystème.** GeoGebra, ce sont des millions de ressources partagées,
des classes, des comptes, des manuels qui s'y branchent. Polypad a plus de
cinquante manipulables. Nous avons un fichier et un journal.

**Pas d'applications natives.** Ni App Store, ni Play Store, ni installateur.
Polypad a une application mobile qui marche hors ligne ; nous avons une page
web — qui marche hors ligne aussi, mais qu'il faut savoir enregistrer.

**Le catalogue engendré n'est pas encore branché à l'interface.** Mesuré :
l'interface propose **89 liens d'exemple écrits à la main** dans le HTML, et
**162 des 232 phrases vérifiées ne sont montrées nulle part** — un élève ne
peut découvrir que ce que quelqu'un a pensé à recopier. Deux des phrases
proposées, *« Trace une rosace de 3 cm »* et *« Trace un cœur de 4 cm »*, ne
sont pas dans le catalogue : elles sont donc annoncées sans qu'aucune sonde ne
les rejoue. Et le texte de la page parle encore de « 218 phrases » — un chiffre
vrai le jour où il a été écrit, faux aujourd'hui. La liste qui ne périme pas
existe ; l'interface lit encore l'autre.

**Un seul auteur, 57 142 lignes dans un seul fichier**, contre des équipes et
vingt-cinq ans d'histoire. C'est la force du projet le jour où il faut changer
quelque chose, et sa fragilité tous les autres jours.

## Le verdict

Nous ne sommes pas un concurrent de GeoGebra et il ne faut pas essayer de
l'être : ils ont la 3D, le CAS, le tableur, l'écosystème et l'accessibilité.
Nous sommes autre chose — **un cahier de géométrie qui comprend le français
écrit et qui montre les gestes à l'équerre**, sur le programme du collège
français, en un fichier hors ligne et sans compte. Sur ce créneau-là, les
ténors ne sont pas en face : GeoGebra demande d'apprendre son interface,
InstrumenPoche demande d'écrire du XML, Sketchpad est mort, Cabri se paie.

Le trou à combler en premier n'est ni la 3D ni le CAS : c'est le clavier et le
lecteur d'écran.

## Sources

- GeoGebra — [Accessibility](https://help.geogebra.org/hc/en-us/articles/20048444963869-Accessibility) · [Accessibility (manuel)](https://geogebra.github.io/docs/manual/en/Accessibility) · [Installation](https://wiki.geogebra.org/en/Reference:GeoGebra_Installation) · taille d'après [pcmacstore](https://pcmacstore.com/fr/app/1182481622/geogebra-classic-6) et [WAPT / Tranquil IT](https://wapt.tranquil.it/store/fr/tis-geogebra) (sources tierces, chiffres divergents)
- Desmos — [Accessibility Conformance Report, WCAG Edition](https://desmos.com/acr-geometry) · [Geometry Tool User Guide](https://help.desmos.com/hc/en-us/articles/25041924352909-Desmos-Geometry-Tool-User-Guide)
- Cabri — [Cabri Express](https://cabri.com/fr/enterprise/cabri-express) · [licence Cabri Express non commerciale](https://cabri.com/wp-content/uploads/licence-Cabri-Express-non-commerciale.pdf) · prix anciens d'après [Publimath](https://bibnum.publimath.fr/APL/APL03028.pdf) et [Virtual Image](https://virtualimage.co.uk/html/cabri.html) (non officiels)
- Sketchpad — [Geometer's Sketchpad Software Retirement FAQ, McGraw Hill](https://www.mheducation.com/prek-12/support/knowledge/geometer-sketchpad-software-retirement) · [Wikipédia](https://en.wikipedia.org/wiki/The_Geometer%27s_Sketchpad)
- Polypad — [mathigon.org](https://mathigon.org/) · [Teacher Resources](https://mathigon.org/teachers) · [Tech & Learning](https://www.techlearning.com/how-to/what-is-polypad-and-how-can-teachers-use-it)
- InstrumenPoche — [documentation XML (Sésamath)](https://instrumenpoche.sesamath.net/IMG/xml_iep.pdf) · [fiche académie de Lyon](https://tice42.enseigne.ac-lyon.fr/spip/IMG/pdf/instrumenpoche.pdf) · [fiche académie de Nancy-Metz](https://dane.ac-nancy-metz.fr/wp-content/plugins/base-inclusion/Fiches%5CFiche_Constructions_animees.pdf)
