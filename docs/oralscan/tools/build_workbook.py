#!/usr/bin/env python3
"""KŌMØ OralScan Box V1 — génère le workbook d'achat et de budget.

Usage : python3 docs/oralscan/tools/build_workbook.py
Sortie : docs/oralscan/KOMO_OralScan_Workbook_V1.xlsx

Règles appliquées :
- aucun prix inventé : une cellule de prix vide signifie « à confirmer » ; elle est exclue des
  totaux et comptée dans les lignes non chiffrées ;
- chaque prix porte un statut : Sourcé revendeur / Catalogue Japon / Hypothèse / À confirmer ;
- toutes les hypothèses sont dans l'onglet « Hypothèses » et toutes les sommes sont des formules.
"""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parents[1] / 'KOMO_OralScan_Workbook_V1.xlsx'

FONT = 'Arial'
BLUE = Font(name=FONT, color='0000FF')
BLACK = Font(name=FONT, color='000000')
GREEN = Font(name=FONT, color='008000')
BOLD = Font(name=FONT, bold=True)
HEAD = Font(name=FONT, bold=True, color='FFFFFF')
TITLE = Font(name=FONT, bold=True, size=14)
NOTE = Font(name=FONT, italic=True, color='555555', size=9)
LINK = Font(name=FONT, color='0563C1', underline='single')
YELLOW = PatternFill('solid', fgColor='FFFF00')
HEAD_FILL = PatternFill('solid', fgColor='0B0B0C')
GREY_FILL = PatternFill('solid', fgColor='F1EDE5')
THIN = Side(style='thin', color='CCCCCC')
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical='top')

EUR = '#,##0.00 €;(#,##0.00 €);-'
EUR0 = '#,##0 €;(#,##0 €);-'
NUM = '#,##0;(#,##0);-'
PCT = '0.0%'

H = "'Hypothèses'"  # nom d'onglet cité dans les formules

S = {  # sources (voir docs/oralscan/sources.md)
    'S01': 'https://www.arkray.eu/dental/',
    'S08': 'https://www.dentaltix.com/fr/gc/saliva-check-tests-buffer-bx20u',
    'S11': 'https://fr.rs-online.com/web/p/balances/8823274',
    'S15': 'https://pecogina.jms.cc/product.html',
    'S18': 'https://speechtools.eu/assessment/457-iopi-medical-31-device.html',
    'S21': 'https://axel.as-1.co.jp/asone/maker/MH03149/',
    'S23': 'https://axel.as-1.co.jp/asone/d/8-5766-31/',
    'S30': 'https://fordynet.fordy.jp/products/3115',
    'S33': 'https://www.oralstudio.net/storage/maker/item/contents/001/13047/13047_catalog.pdf',
    'S35': 'https://www.dentrealstore.com/products/smile-line-smile-lite-mdp2-mobile-dental-photography-basic-kit',
    'S36': 'https://www.dentaltix.com/fr/ivoclar-vivadent/optragate-2-ecarteur-de-levres-et-de-joues-sans-latex',
    'S37': 'https://www.ldlc.com/fiche/PB00671473.html',
    'S39': 'https://www.thomann.fr/peli_1560_000_110.htm',
    'S41': 'https://www.hellopro.fr/fabrication-de-calage-mousse-sur-mesure-cut-west-2003095-17349663-produit.html',
    'S42': 'https://shop.fleischhacker.biz/en/medical-products/disinfection-and-hygiene/surface-disinfection/disinfection-wipes/16134/mikrozid-sensitive-wipes-jumbo-wipes',
    'S49': 'https://www.fxstreet.com/news/euro-rises-against-japanese-yen-despite-softer-eurozone-inflation-202612011222',
}


def style_header(ws, row, ncols):
    for c in range(1, ncols + 1):
        cell = ws.cell(row=row, column=c)
        cell.font = HEAD
        cell.fill = HEAD_FILL
        cell.alignment = Alignment(wrap_text=True, vertical='center')
        cell.border = BOX
    ws.row_dimensions[row].height = 32


def title(ws, text, note):
    ws['A1'] = text
    ws['A1'].font = TITLE
    ws['A2'] = note
    ws['A2'].font = NOTE


def widths(ws, ws_widths):
    for i, w in enumerate(ws_widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w


def put(ws, ref, value, font=BLACK, fmt=None, fill=None, comment=None, link=None):
    cell = ws[ref]
    cell.value = value
    cell.font = font
    cell.border = BOX
    cell.alignment = WRAP
    if fmt:
        cell.number_format = fmt
    if fill:
        cell.fill = fill
    if comment:
        cell.comment = Comment(comment, 'KŌMØ')
    if link:
        cell.hyperlink = link
        cell.font = LINK
    return cell


# ---------------------------------------------------------------- Hypothèses
def sheet_hypotheses(wb):
    ws = wb.active
    ws.title = 'Hypothèses'
    title(ws, 'KŌMØ OralScan Box V1 — Hypothèses',
          'Version du 08/12/2026. Cellules jaunes : hypothèses à modifier. Toutes les autres feuilles en dépendent.')
    hdr = ['Paramètre', 'Valeur', 'Unité', 'Statut', 'Source ou commentaire']
    for i, h in enumerate(hdr, 1):
        ws.cell(row=4, column=i, value=h)
    style_header(ws, 4, len(hdr))
    rows = [
        ('Taux EUR/JPY', 177, 'JPY pour 1 €', 'Hypothèse', "Dernier point de marché trouvé (octobre 2026) ; à remplacer par le cours du jour de commande. " + S['S49'], NUM),
        ('Taux USD → EUR', 0.86, '€ pour 1 USD', 'Hypothèse non sourcée', 'À remplacer par le cours de référence BCE', '0.00'),
        ("Frais d'import (transport, droits, frais)", 0.15, '% du prix', 'Hypothèse', "Hypothèse KŌMØ, à remplacer par un devis de transitaire", PCT),
        ('TVA France', 0.20, '%', 'Taux normal', 'Appliquée aux prix HT pour obtenir le TTC', PCT),
        ('Mousse sur mesure (prix retenu)', 900, '€ HT', 'Hypothèse', "Milieu de la fourchette publiée 300–1 500 € (HelloPro, S41). Pas un devis. " + S['S41'], EUR0),
        ('Nombre de bilans du kit de consommables', 30, 'bilans', 'Brief', 'Kit de consommables pour 30 bilans', NUM),
        ('Marge de casse ou d\'échec', 0.10, '%', 'Hypothèse', 'À ajuster après le pilote', PCT),
        ('Coût horaire opérateur chargé', None, '€ / h', 'À renseigner', 'Laissé vide : le coût par bilan exclut alors le temps opérateur', EUR),
        ('Durée du bilan, variante A', 43, 'min', 'Estimation', 'Partie 9 du dossier ; à remplacer par les temps du pilote', NUM),
        ('Durée du bilan, variante B', 59, 'min', 'Estimation', 'Partie 9 du dossier ; à remplacer par les temps du pilote', NUM),
        ('Maintenance annuelle, configuration A', None, '€ HT / an', 'À renseigner', 'Étalonnage de la balance, garanties, piles : à confirmer auprès des fournisseurs', EUR),
        ('Maintenance annuelle, configuration B', None, '€ HT / an', 'À renseigner', 'Idem A + entretien de la mousse et de l’éclairage', EUR),
        ('Maintenance annuelle, configuration C', None, '€ HT / an', 'À renseigner', 'Idem B + appareils japonais (SAV hors UE)', EUR),
    ]
    for r, (p, v, u, st, src, fmt) in enumerate(rows, start=5):
        put(ws, f'A{r}', p, BOLD)
        put(ws, f'B{r}', v, BLUE, fmt, YELLOW)
        put(ws, f'C{r}', u)
        put(ws, f'D{r}', st)
        put(ws, f'E{r}', src, NOTE)
    r = 5 + len(rows) + 2
    ws[f'A{r}'] = 'Légende'
    ws[f'A{r}'].font = BOLD
    legend = [
        ('Texte bleu sur fond jaune', 'Hypothèse ou valeur à saisir'),
        ('Texte bleu', 'Valeur relevée (prix, quantité) saisie à la main'),
        ('Texte noir', 'Formule'),
        ('Texte vert', 'Lien vers un autre onglet'),
        ('Prix vide', '« À confirmer » : exclu des totaux et compté dans les lignes non chiffrées'),
        ('Sourcé revendeur', 'Prix public relevé chez un revendeur, à une date donnée. Pas un devis'),
        ('Catalogue Japon', 'Prix catalogue japonais hors taxe japonaise, hors transport, droits et TVA'),
        ('Hypothèse', 'Valeur de travail choisie par KŌMØ, à remplacer'),
        ('À confirmer', 'Aucune information fiable trouvée'),
        ('ACHETER MAINTENANT / DEMANDER UN DEVIS / GARDER POUR V2', 'Classification du brief (partie 3 du dossier)'),
    ]
    for i, (k, v) in enumerate(legend, start=r + 1):
        put(ws, f'A{i}', k, BOLD)
        put(ws, f'B{i}', v)
        ws.merge_cells(f'B{i}:E{i}')
    ws[f'A{r + 1}'].font = Font(name=FONT, bold=True, color='0000FF')
    ws[f'A{r + 1}'].fill = YELLOW
    ws[f'A{r + 2}'].font = Font(name=FONT, bold=True, color='0000FF')
    ws[f'A{r + 4}'].font = Font(name=FONT, bold=True, color='008000')
    widths(ws, [42, 14, 16, 22, 90])
    ws.freeze_panes = 'A5'


HYP = {  # adresses des hypothèses
    'jpy': f'{H}!$B$5', 'usd': f'{H}!$B$6', 'imp': f'{H}!$B$7', 'tva': f'{H}!$B$8',
    'foam': f'{H}!$B$9', 'n': f'{H}!$B$10', 'margin': f'{H}!$B$11', 'rate': f'{H}!$B$12',
    'durA': f'{H}!$B$13', 'durB': f'{H}!$B$14', 'mA': f'{H}!$B$15', 'mB': f'{H}!$B$16', 'mC': f'{H}!$B$17',
}


def ht_formula(price, cur, vat):
    return (f'=IF({price}="","",IF({cur}="JPY",{price}/{HYP["jpy"]}*(1+{HYP["imp"]}),'
            f'IF({cur}="USD",{price}*{HYP["usd"]}*(1+{HYP["imp"]}),'
            f'IF({vat}="TTC",{price}/(1+{HYP["tva"]}),{price}))))')


# ---------------------------------------------------------------- Sourcing
SOURCING = [
    # id, module, article, fabricant, référence, fournisseur, lien, prix, devise, base, statut, classification, qA, qB, qC, source, alerte
    ('D01', 'S09', 'iPad Air 11" 128 Go Wi-Fi + Cellular', 'Apple', 'MCFV4TY/A (argent, à vérifier)', 'LDLC', S['S37'], 769, 'EUR', 'TTC', 'Sourcé revendeur', 'ACHETER MAINTENANT', 1, 1, 1, 'S37', 'Vérifier le modèle en vente le jour de la commande'),
    ('D02', 'Valise', 'Peli 1560 Protector avec mousse', 'Peli', '1560', 'Thomann', S['S39'], 369, 'EUR', 'TTC', 'Sourcé revendeur', 'ACHETER MAINTENANT', 1, 1, 1, 'S39', 'Prototype ; mousse d’origine en configuration A'),
    ('D03', 'S02', 'Balance KERN EMB 200-2, version étalonnée', 'KERN', 'RS 882-3274', 'RS Components', S['S11'], 262.98, 'EUR', 'HT', 'Sourcé revendeur', 'ACHETER MAINTENANT', 1, 1, 1, 'S11', ''),
    ('D04', 'S03', 'IOPI Pro (kit Standard ou Deluxe)', 'IOPI Medical LLC', 'à confirmer', 'speechtools.eu (ES)', S['S18'], 2856, 'EUR', 'Inconnue', 'Sourcé revendeur', 'DEMANDER UN DEVIS', 1, 1, 1, 'S17, S18', '⚠ COÛT NON VÉRIFIÉ : base TVA inconnue, traitée comme HT par prudence. Déclaration de conformité UE à obtenir'),
    ('D05', 'S04', 'Micro-cravate filaire et adaptateur tablette', '', 'à choisir', '', '', None, 'EUR', 'HT', 'À confirmer', 'ACHETER MAINTENANT', 1, 1, 1, '', 'Usage recherche ; algorithme non validé'),
    ('D06', 'S06', 'Boîte à lumière, fond neutre, mire de couleur (ChewScan)', '', 'à choisir', '', '', None, 'EUR', 'HT', 'À confirmer', 'ACHETER MAINTENANT', 1, 1, 1, '', 'Dimensions à vérifier pour la valise'),
    ('D07', 'S02', 'Poids de contrôle de la balance', '', 'à choisir (notice KERN)', '', '', None, 'EUR', 'HT', 'À confirmer', 'ACHETER MAINTENANT', 1, 1, 1, '', ''),
    ('D08', 'S02', 'Chronomètre numérique', '', 'à choisir', '', '', None, 'EUR', 'HT', 'À confirmer', 'ACHETER MAINTENANT', 1, 1, 1, '', 'Facultatif si minuteur de la tablette'),
    ('D09', 'QC', 'Thermo-hygromètre d’ambiance', '', 'à choisir', '', '', None, 'EUR', 'HT', 'À confirmer', 'ACHETER MAINTENANT', 1, 1, 1, '', ''),
    ('D10', 'S09', 'Coque désinfectable et support de tablette', '', 'à choisir', '', '', None, 'EUR', 'HT', 'À confirmer', 'ACHETER MAINTENANT', 1, 1, 1, '', ''),
    ('D11', 'Valise', 'Mousse PE sur mesure (deux niveaux et couvercle)', 'Atelier à choisir', '—', 'Cut West et autres', S['S41'], f'={HYP["foam"]}', 'EUR', 'HT', 'Hypothèse', 'DEMANDER UN DEVIS', 0, 1, 1, 'S41', 'Devis après réception et mesure des appareils'),
    ('D12', 'Valise', 'Plaque aluminium gravée KŌMØ', '', 'à choisir', 'Graveur local', '', None, 'EUR', 'HT', 'À confirmer', 'DEMANDER UN DEVIS', 0, 1, 1, '', ''),
    ('D13', 'S08', 'Smile Lite MDP2', 'Smile Line SA', 'MDP2', 'DentRealStore (hors UE)', S['S35'], 950, 'USD', 'Inconnue', 'Sourcé revendeur', 'DEMANDER UN DEVIS', 0, 1, 1, 'S35', '⚠ COÛT NON VÉRIFIÉ : prix hors UE, devise peu claire ; prix en euros à demander (+41 32 944 22 44)'),
    ('D14', 'S08', 'Miroirs intra-oraux de photographie', '', 'à choisir avec le dentiste', 'Dentiste partenaire', '', None, 'EUR', 'HT', 'À confirmer', 'DEMANDER UN DEVIS', 0, 2, 2, '', 'Stérilisés par le cabinet'),
    ('D15', 'S01', 'ARKRAY SillHa (analyseur)', 'ARKRAY', 'à confirmer (LH-4912 non trouvé)', 'ARKRAY Europe', S['S01'], None, 'EUR', 'HT', 'À confirmer', 'DEMANDER UN DEVIS', 0, 0, 1, 'S01–S06', '⚠ RÉF. INCERTAINE · ⚠ RISQUE RÉGLEMENTAIRE (IVDR) · disponibilité UE non établie'),
    ('D16', 'S04', 'Takei Kenkokun Handy II', 'Takei Scientific Instruments', 'TKK3352', 'AS ONE (Japon)', S['S21'], 49000, 'JPY', 'HT', 'Catalogue Japon', 'DEMANDER UN DEVIS', 0, 0, 1, 'S21', '⚠ Pas de CE ni de distributeur UE trouvés'),
    ('D17', 'S03', 'JMS TPM-02 (pression linguale)', 'JMS Co., Ltd.', 'TPM-02', 'JMS / orarize (Japon)', S['S15'], 168000, 'JPY', 'HT', 'Catalogue Japon', 'GARDER POUR V2', 0, 0, 1, 'S14, S15', '⚠ Pas de CE ni de distributeur UE trouvés'),
    ('D18', 'S05', 'Life Mucus (humidimètre buccal)', 'Life Co., Ltd.', '—', 'AS ONE (Japon)', S['S23'], 95000, 'JPY', 'HT', 'Catalogue Japon', 'GARDER POUR V2', 0, 0, 1, 'S22, S23', '⚠ Pas de CE ni de distributeur UE trouvés'),
    ('D19', 'S06', 'GC Gluco Sensor GS-IIN', 'GC', 'GS-IIN', 'Fordy (Japon)', S['S30'], 27300, 'JPY', 'HT', 'Catalogue Japon', 'GARDER POUR V2', 0, 0, 1, 'S29, S30', '⚠ Pas de disponibilité UE trouvée'),
    ('D20', 'S06', 'Set de filtration GS-II', 'GC', '—', 'Japon', S['S30'], 3360, 'JPY', 'HT', 'Catalogue Japon', 'GARDER POUR V2', 0, 0, 1, 'S30', ''),
    ('D21', 'S07', 'GC Dental Prescale II, kit de démarrage (films M et L + logiciel)', 'GC', '—', 'Japon', S['S33'], 425000, 'JPY', 'HT', 'Catalogue Japon', 'GARDER POUR V2', 0, 0, 1, 'S32, S33', '⚠ Scanner imposé non chiffré ; usage hors cabinet à étudier'),
    ('D22', 'S07', 'Scanner imposé par Bite Force Analyzer', 'à confirmer', 'à confirmer', '', '', None, 'EUR', 'HT', 'À confirmer', 'GARDER POUR V2', 0, 0, 1, 'S32', ''),
    ('D23', 'S07', 'JMS OBM-01 (alternative au Prescale II)', 'JMS Co., Ltd.', 'OBM-01', '', '', None, 'EUR', 'HT', 'À confirmer', 'GARDER POUR V2', 0, 0, 0, 'S31', 'Prix introuvable'),
    ('D24', 'S07', 'Sumitomo Riko Oramo2 (alternative)', 'Sumitomo Riko', 'Oramo2', '', '', None, 'EUR', 'HT', 'À confirmer', 'GARDER POUR V2', 0, 0, 0, 'S34', 'Prix introuvable'),
    ('D25', 'S05', 'Murata Mucus OC-100 (alternative)', 'Murata / Yoshida', 'OC-100', '', '', None, 'EUR', 'HT', 'À confirmer', 'GARDER POUR V2', 0, 0, 0, 'S24', 'Valeurs non comparables au Mucus de Life'),
]
SRC_FIRST = 4
SRC_LAST = SRC_FIRST + len(SOURCING) - 1


def sheet_sourcing(wb):
    ws = wb.create_sheet('Sourcing')
    title(ws, 'Sourcing des équipements',
          "Prix relevés le 08/12/2026, pas des devis. Prix vide = à confirmer. Quantités par configuration en colonnes O à Q.")
    hdr = ['ID', 'Module', 'Article', 'Fabricant', 'Référence', 'Fournisseur', 'Lien', 'Prix relevé', 'Devise',
           'Base TVA', 'Prix HT unitaire (€)', 'Prix TTC unitaire (€)', 'Statut du prix', 'Classification',
           'Qté A Essential', 'Qté B Premium', 'Qté C Advanced', 'Source (sources.md)', 'Alertes']
    for i, h in enumerate(hdr, 1):
        ws.cell(row=3, column=i, value=h)
    style_header(ws, 3, len(hdr))
    for r, row in enumerate(SOURCING, start=SRC_FIRST):
        (i, mod, art, fab, ref, four, link, price, cur, vat, st, cls, qa, qb, qc, src, alert) = row
        put(ws, f'A{r}', i, BOLD)
        put(ws, f'B{r}', mod)
        put(ws, f'C{r}', art)
        put(ws, f'D{r}', fab)
        put(ws, f'E{r}', ref)
        put(ws, f'F{r}', four)
        put(ws, f'G{r}', 'lien' if link else '', link=link or None)
        if isinstance(price, str):
            put(ws, f'H{r}', price, GREEN, NUM)
        else:
            put(ws, f'H{r}', price, BLUE, NUM if cur == 'JPY' else '#,##0.00')
        put(ws, f'I{r}', cur, BLUE)
        put(ws, f'J{r}', vat, BLUE)
        put(ws, f'K{r}', ht_formula(f'H{r}', f'I{r}', f'J{r}'), BLACK, EUR)
        put(ws, f'L{r}', f'=IF(K{r}="","",K{r}*(1+{HYP["tva"]}))', BLACK, EUR)
        put(ws, f'M{r}', st)
        put(ws, f'N{r}', cls, BOLD)
        put(ws, f'O{r}', qa, BLUE, NUM)
        put(ws, f'P{r}', qb, BLUE, NUM)
        put(ws, f'Q{r}', qc, BLUE, NUM)
        put(ws, f'R{r}', src)
        put(ws, f'S{r}', alert, NOTE)
        if not isinstance(price, str) and price is None:
            ws[f'H{r}'].fill = GREY_FILL
    tr = SRC_LAST + 2
    put(ws, f'C{tr}', 'Lignes sans prix (à confirmer)', BOLD)
    put(ws, f'H{tr}', f'=COUNTBLANK(H{SRC_FIRST}:H{SRC_LAST})', BLACK, NUM)
    dv = DataValidation(type='list', formula1='"ACHETER MAINTENANT,DEMANDER UN DEVIS,GARDER POUR V2"', allow_blank=False)
    ws.add_data_validation(dv)
    dv.add(f'N{SRC_FIRST}:N{SRC_LAST}')
    dv2 = DataValidation(type='list', formula1='"Sourcé revendeur,Catalogue Japon,Hypothèse,À confirmer"', allow_blank=False)
    ws.add_data_validation(dv2)
    dv2.add(f'M{SRC_FIRST}:M{SRC_LAST}')
    widths(ws, [6, 8, 40, 20, 24, 22, 7, 12, 7, 9, 14, 14, 16, 20, 9, 9, 9, 12, 60])
    ws.freeze_panes = 'D4'
    ws.auto_filter.ref = f'A3:S{SRC_LAST}'


# ---------------------------------------------------------------- Consommables
CONS = [
    # id, module, article, réf, fournisseur, lien, prix cond., devise, base, unités/cond., unité, unités/bilan, variante, conservation, stockage, statut, source, alerte
    ('C01', 'S01', 'GC Saliva-Check Buffer (20 tests)', 'GC720000 / 10001767', 'Dentaltix', S['S08'], 98.90, 'EUR', 'HT', 20, 'test', 1, 'B', 'Date de péremption du lot', '15–30 °C (IFU)', 'Sourcé revendeur', 'S08, S10', 'Réalisé par le dentiste partenaire'),
    ('C02', 'S02', 'Tube ou gobelet gradué, salive de repos', 'à choisir', '', '', None, 'EUR', 'HT', None, 'pièce', 1, 'A+B', 'Selon fabricant', 'Sec, fermé', 'À confirmer', '', ''),
    ('C03', 'S02', 'Compresse de gaze (test de Saxon)', 'à choisir', '', '', None, 'EUR', 'HT', None, 'pièce', 1, 'A+B', 'Selon fabricant', 'Sec, fermé', 'À confirmer', 'S13', 'Format de la publication de référence'),
    ('C04', 'S02', 'Pot à couvercle pour pesée', 'à choisir', '', '', None, 'EUR', 'HT', None, 'pièce', 1, 'A+B', '—', 'Sec', 'À confirmer', '', ''),
    ('C05', 'S03', 'Ballonnet lingual IOPI', 'à confirmer', 'IOPI Medical', '', None, 'EUR', 'HT', None, 'pièce', 1, 'A+B', 'à confirmer', 'à confirmer', 'À confirmer', 'S17, S18', 'Règle d’usage unique à confirmer'),
    ('C06', 'S04', 'Bonnette ou protection de micro', 'à choisir', '', '', None, 'EUR', 'HT', None, 'pièce', 1, 'A+B', '—', 'Sec', 'À confirmer', '', ''),
    ('C07', 'S06', 'Hue-Check Gum (gomme bicolore)', '—', 'WiFoAZM (Senden)', '', None, 'EUR', 'HT', None, 'gomme', 2, 'A+B', 'à confirmer', 'à confirmer', 'À confirmer', 'S26', 'Gratuite sur demande motivée selon S26'),
    ('C08', 'S06', 'Sachet zip individuel pour le bol', 'à choisir', '', '', None, 'EUR', 'HT', None, 'pièce', 2, 'A+B', '—', 'Sec', 'À confirmer', '', ''),
    ('C09', 'S06', 'Film transparent de mise à plat du bol', 'à choisir', '', '', None, 'EUR', 'HT', None, 'pièce', 2, 'A+B', '—', 'Sec', 'À confirmer', '', 'Selon la méthode de référence'),
    ('C10', 'S08', 'Ivoclar OptraGate 2, assortiment 40 Regular + 40 Small', '757915WW', 'Dentaltix', S['S36'], 103.90, 'EUR', 'Inconnue', 80, 'pièce', 1, 'B', 'à confirmer', 'à confirmer', 'Sourcé revendeur', 'S36', '⚠ Base TVA inconnue, traitée comme HT'),
    ('C11', 'HYG', 'Gants nitrile non poudrés (paire)', 'à choisir', '', '', None, 'EUR', 'HT', None, 'paire', 2, 'A+B', 'Selon fabricant', 'Sec, à l’abri de la lumière', 'À confirmer', '', 'Ajouter les gants du dentiste en variante B'),
    ('C12', 'HYG', 'Masque médical', 'à choisir', '', '', None, 'EUR', 'HT', None, 'pièce', 1, 'A+B', 'Selon fabricant', 'Sec', 'À confirmer', '', 'Si l’évaluation des risques le prévoit (A1)'),
    ('C13', 'HYG', 'Champ de protection de surface', 'à choisir', '', '', None, 'EUR', 'HT', None, 'pièce', 1, 'A+B', '—', 'Sec', 'À confirmer', '', ''),
    ('C14', 'HYG', 'Schülke Mikrozid sensitive wipes (boîte de 200)', 'Mikrozid sensitive wipes jumbo', 'Fleischhacker', S['S42'], 13.46, 'EUR', 'HT', 200, 'lingette', 8, 'A+B', '3 mois après ouverture (S42)', 'Selon fiche Schülke', 'Sourcé revendeur', 'S42', 'Compatibilité avec chaque notice d’appareil à vérifier'),
    ('C15', 'DOC', 'Étiquette d’identification pseudonymisée (QR)', 'à choisir', '', '', None, 'EUR', 'HT', None, 'étiquette', 6, 'A+B', '—', 'Sec', 'À confirmer', '', ''),
    ('C16', 'HYG', 'Sac à déchets (filière à décider, A1)', 'à choisir', '', '', None, 'EUR', 'HT', None, 'sac', 1, 'A+B', '—', '—', 'À confirmer', '', 'Ordures ménagères ou DASRI : à valider'),
    ('C17', 'HYG', 'Mouchoirs ou serviettes en papier (paquet)', 'à choisir', '', '', None, 'EUR', 'HT', None, 'paquet', 0.1, 'A+B', '—', 'Sec', 'À confirmer', '', ''),
    ('V01', 'S03', 'Sondes JMS JF-TPP (boîte de 25)', 'JF-TPP', 'JMS (Japon)', S['S15'], 12500, 'JPY', 'HT', 25, 'sonde', 1, 'V2', 'à confirmer', 'à confirmer', 'Catalogue Japon', 'S15', '⚠ Conditionnement incohérent selon les sources'),
    ('V02', 'S05', 'Capuchons de capteur Mucus (boîte de 120)', '—', 'AS ONE (Japon)', S['S23'], 12000, 'JPY', 'HT', 120, 'capuchon', 1, 'V2', 'à confirmer', 'à confirmer', 'Catalogue Japon', 'S23', ''),
    ('V03', 'S06', 'Puces capteur GS-II (25)', '—', 'Japon', S['S30'], 10000, 'JPY', 'HT', 25, 'puce', 1, 'V2', 'à confirmer', 'à confirmer', 'Catalogue Japon', 'S30', ''),
    ('V04', 'S06', 'Gommes Glucolumn (10 sachets de 15 g)', '—', 'Japon', S['S30'], 5980, 'JPY', 'HT', 10, 'sachet', 1, 'V2', 'à confirmer', 'à confirmer', 'Catalogue Japon', 'S30', '⚠ Nombre de gommes par sachet à confirmer'),
    ('V05', 'S07', 'Films Dental Prescale II (40)', '—', 'Japon', S['S33'], 29700, 'JPY', 'HT', 40, 'film', 1, 'V2', 'à confirmer', 'à confirmer', 'Catalogue Japon', 'S33', '⚠ Prix catalogue 2019'),
]
C_FIRST = 4
C_LAST = C_FIRST + len(CONS) - 1


def sheet_consommables(wb):
    ws = wb.create_sheet('Consommables_30')
    title(ws, 'Consommables pour N bilans (N et marge dans « Hypothèses »)',
          "Usage unique. Variante : A+B = tous les bilans ; B = avec dentiste partenaire ; V2 = configuration C seulement. Prix vide = à confirmer.")
    hdr = ['ID', 'Module', 'Article', 'Référence', 'Fournisseur', 'Lien', 'Prix du conditionnement', 'Devise',
           'Base TVA', 'Unités par conditionnement', 'Prix HT du conditionnement (€)', 'Prix HT par unité (€)',
           'Unité', 'Unités par bilan', 'Variante', 'Unités nécessaires (N bilans + marge)',
           'Conditionnements à commander', 'Coût total HT (€)', 'Coût HT par bilan (€)', 'Conservation',
           'Stockage', 'Statut du prix', 'Source', 'Alertes']
    for i, h in enumerate(hdr, 1):
        ws.cell(row=3, column=i, value=h)
    style_header(ws, 3, len(hdr))
    for r, row in enumerate(CONS, start=C_FIRST):
        (i, mod, art, ref, four, link, price, cur, vat, per, unit, ub, var, cons, stock, st, src, alert) = row
        put(ws, f'A{r}', i, BOLD)
        put(ws, f'B{r}', mod)
        put(ws, f'C{r}', art)
        put(ws, f'D{r}', ref)
        put(ws, f'E{r}', four)
        put(ws, f'F{r}', 'lien' if link else '', link=link or None)
        put(ws, f'G{r}', price, BLUE, NUM if cur == 'JPY' else '#,##0.00', GREY_FILL if price is None else None)
        put(ws, f'H{r}', cur, BLUE)
        put(ws, f'I{r}', vat, BLUE)
        put(ws, f'J{r}', per, BLUE, NUM)
        put(ws, f'K{r}', ht_formula(f'G{r}', f'H{r}', f'I{r}'), BLACK, EUR)
        put(ws, f'L{r}', f'=IF(OR(K{r}="",J{r}=""),"",K{r}/J{r})', BLACK, '#,##0.000 €;(#,##0.000 €);-')
        put(ws, f'M{r}', unit)
        put(ws, f'N{r}', ub, BLUE, '0.0#')
        put(ws, f'O{r}', var, BLUE)
        put(ws, f'P{r}', f'=ROUNDUP(N{r}*{HYP["n"]}*(1+{HYP["margin"]}),0)', BLACK, NUM)
        put(ws, f'Q{r}', f'=IF(J{r}="","",ROUNDUP(P{r}/J{r},0))', BLACK, NUM)
        put(ws, f'R{r}', f'=IF(OR(K{r}="",Q{r}=""),"",Q{r}*K{r})', BLACK, EUR)
        put(ws, f'S{r}', f'=IF(L{r}="","",L{r}*N{r})', BLACK, EUR)
        put(ws, f'T{r}', cons)
        put(ws, f'U{r}', stock)
        put(ws, f'V{r}', st)
        put(ws, f'W{r}', src)
        put(ws, f'X{r}', alert, NOTE)
    t = C_LAST + 2
    rows = [
        ('Total HT, variante A+B', f'=SUMIFS(R{C_FIRST}:R{C_LAST},O{C_FIRST}:O{C_LAST},"A+B")', f'=SUMIFS(S{C_FIRST}:S{C_LAST},O{C_FIRST}:O{C_LAST},"A+B")', f'=SUMPRODUCT((O{C_FIRST}:O{C_LAST}="A+B")*(G{C_FIRST}:G{C_LAST}=""))'),
        ('Total HT, ajout variante B', f'=SUMIFS(R{C_FIRST}:R{C_LAST},O{C_FIRST}:O{C_LAST},"B")', f'=SUMIFS(S{C_FIRST}:S{C_LAST},O{C_FIRST}:O{C_LAST},"B")', f'=SUMPRODUCT((O{C_FIRST}:O{C_LAST}="B")*(G{C_FIRST}:G{C_LAST}=""))'),
        ('Total HT, ajout V2 (configuration C)', f'=SUMIFS(R{C_FIRST}:R{C_LAST},O{C_FIRST}:O{C_LAST},"V2")', f'=SUMIFS(S{C_FIRST}:S{C_LAST},O{C_FIRST}:O{C_LAST},"V2")', f'=SUMPRODUCT((O{C_FIRST}:O{C_LAST}="V2")*(G{C_FIRST}:G{C_LAST}=""))'),
    ]
    put(ws, f'C{t - 1}', '', BOLD)
    put(ws, f'R{t - 1}', 'Coût total HT (€)', BOLD)
    put(ws, f'S{t - 1}', 'Coût HT par bilan (€)', BOLD)
    put(ws, f'T{t - 1}', 'Lignes non chiffrées', BOLD)
    for k, (lab, f1, f2, f3) in enumerate(rows):
        rr = t + k
        put(ws, f'C{rr}', lab, BOLD)
        put(ws, f'R{rr}', f1, BLACK, EUR)
        put(ws, f'S{rr}', f2, BLACK, EUR)
        put(ws, f'T{rr}', f3, BLACK, NUM)
    ws[f'C{t + 4}'] = ("Le coût par bilan est un coût marginal (unités consommées × prix unitaire). "
                       "Le coût total arrondit au conditionnement entier. Les lignes non chiffrées sont exclues : "
                       "ces totaux sont des minimums connus.")
    ws[f'C{t + 4}'].font = NOTE
    ws.merge_cells(f'C{t + 4}:X{t + 4}')
    widths(ws, [6, 7, 40, 22, 18, 7, 12, 7, 9, 11, 14, 12, 10, 9, 8, 13, 13, 14, 13, 22, 20, 15, 10, 48])
    ws.freeze_panes = 'D4'
    ws.auto_filter.ref = f'A3:X{C_LAST}'
    return {'tA': t, 'tB': t + 1, 'tV2': t + 2}


# ---------------------------------------------------------------- Budget
def sheet_budget(wb, ct):
    ws = wb.create_sheet('Budget_ABC')
    title(ws, 'Budget des trois configurations',
          'Estimations à partir de prix publics relevés et d’hypothèses. Ce ne sont pas des devis fournisseurs.')
    hdr = ['Indicateur', 'A — Essential Box', 'B — Premium Box', 'C — Advanced Lab', 'Commentaire']
    for i, h in enumerate(hdr, 1):
        ws.cell(row=3, column=i, value=h)
    style_header(ws, 3, len(hdr))
    q = {'B': 'O', 'C': 'P', 'D': 'Q'}
    cons_ht = {
        'B': f"=Consommables_30!S{ct['tA']}",
        'C': f"=Consommables_30!S{ct['tA']}+Consommables_30!S{ct['tB']}",
        'D': f"=Consommables_30!S{ct['tA']}+Consommables_30!S{ct['tB']}+Consommables_30!S{ct['tV2']}",
    }
    cons_tot = {
        'B': f"=Consommables_30!R{ct['tA']}",
        'C': f"=Consommables_30!R{ct['tA']}+Consommables_30!R{ct['tB']}",
        'D': f"=Consommables_30!R{ct['tA']}+Consommables_30!R{ct['tB']}+Consommables_30!R{ct['tV2']}",
    }
    cons_nc = {
        'B': f"=Consommables_30!T{ct['tA']}",
        'C': f"=Consommables_30!T{ct['tA']}+Consommables_30!T{ct['tB']}",
        'D': f"=Consommables_30!T{ct['tA']}+Consommables_30!T{ct['tB']}+Consommables_30!T{ct['tV2']}",
    }
    maint = {'B': HYP['mA'], 'C': HYP['mB'], 'D': HYP['mC']}
    dur = {'B': HYP['durA'], 'C': HYP['durB'], 'D': HYP['durB']}
    desc = {
        'B': 'Premiers bilans fonctionnels par un opérateur formé (variante A) : salive (débit), pression linguale, diadococinésie, ChewScan, questionnaire. Mousse d’origine.',
        'C': 'Version commercialisable (hôtels, centres, cabinets) : A + mousse sur mesure, identité visuelle, kit photo et kit salivaire pour le dentiste partenaire (variante B).',
        'D': 'B + appareils japonais des critères publiés (pression linguale JMS, Mucus, GS-IIN, Prescale II, Kenkokun) et SillHa. Cadre de recherche ou marquage CE requis.',
    }
    lines = [
        ('Description', lambda c: desc[c], None, None),
        ('Investissement initial HT', lambda c: f'=SUMPRODUCT(Sourcing!$K${SRC_FIRST}:$K${SRC_LAST},Sourcing!{q[c]}${SRC_FIRST}:{q[c]}${SRC_LAST})', EUR, 'Équipements chiffrés × quantités (onglet Sourcing)'),
        ('Investissement initial TTC', lambda c: f'={c}5*(1+{HYP["tva"]})', EUR, 'TVA 20 % (y compris TVA à l’import)'),
        ('Lignes d’équipement non chiffrées', lambda c: f'=SUMPRODUCT((Sourcing!{q[c]}${SRC_FIRST}:{q[c]}${SRC_LAST}>0)*(Sourcing!$H${SRC_FIRST}:$H${SRC_LAST}=""))', NUM, 'À confirmer : exclues du total'),
        ('Consommables HT par bilan', lambda c: cons_ht[c], EUR, 'Coût marginal des lignes chiffrées'),
        ('Consommables HT pour le kit de N bilans', lambda c: cons_tot[c], EUR, 'Arrondi au conditionnement'),
        ('Lignes de consommables non chiffrées', lambda c: cons_nc[c], NUM, 'À confirmer : exclues du total'),
        ('Total HT (investissement + kit de consommables)', lambda c: f'={c}5+{c}9', EUR, 'Minimum connu'),
        ('Total TTC', lambda c: f'={c}11*(1+{HYP["tva"]})', EUR, ''),
        ('Maintenance annuelle HT', lambda c: f'=IF({maint[c]}="","à renseigner",{maint[c]})', EUR, 'Onglet Hypothèses'),
        ('Durée du bilan (min)', lambda c: f'={dur[c]}', NUM, 'Estimation ; C : durée B + tests V2 à mesurer'),
        ('Poids estimé de la valise chargée (kg)', lambda c: {'B': 12.3, 'C': 12.7, 'D': 'à estimer'}[c], '0.0', 'Estimation, 07-valise.md (B = A + éclairage photo). C : deuxième valise ou poste fixe (scanner Prescale)'),
        ('Encombrement', lambda c: {'B': 'Peli 1560 : 561 × 455 × 265 mm', 'C': 'Peli 1560 : 561 × 455 × 265 mm', 'D': 'Peli 1560 + deuxième valise ou poste fixe'}[c], None, 'Fiche Peli (S38)'),
    ]
    for k, (lab, fn, fmt, com) in enumerate(lines, start=4):
        put(ws, f'A{k}', lab, BOLD)
        for c in 'BCD':
            v = fn(c)
            is_formula = isinstance(v, str) and v.startswith('=')
            font = BLACK
            if is_formula and ('Consommables_30!' in v or 'Hypothèses' in v) and not v.startswith('=SUMPRODUCT') and not v.startswith('=IF('):
                font = GREEN
            if not is_formula and not isinstance(v, str):
                font = BLUE
            put(ws, f'{c}{k}', v, font, fmt)
        put(ws, f'E{k}', com, NOTE)
    ws.row_dimensions[4].height = 90
    widths(ws, [42, 30, 30, 30, 60])
    ws.freeze_panes = 'B4'


# ---------------------------------------------------------------- Coût par bilan
def sheet_cost(wb):
    ws = wb.create_sheet('Coût_par_bilan')
    title(ws, 'Coût réel d’un bilan pour 30, 100 et 300 participants',
          "Formule : (investissement HT + 1 an de maintenance) ÷ N + consommables HT par bilan + temps opérateur. "
          "N = bilans réalisés la première année. Minimum connu : les lignes non chiffrées sont exclues.")
    put(ws, 'A4', 'Nombre de participants (N)', BOLD)
    for c, n in zip('BCD', (30, 100, 300)):
        put(ws, f'{c}4', n, BLUE, NUM, YELLOW)
    put(ws, 'E4', 'Temps opérateur inclus ?', BOLD)
    style_header(ws, 3, 5)
    ws['A3'] = 'Coût HT par bilan (€)'
    ws['B3'] = 'N = colonne B'
    ws['C3'] = 'N = colonne C'
    ws['D3'] = 'N = colonne D'
    ws['E3'] = ''
    cfg = [('A — Essential Box', 'B'), ('B — Premium Box', 'C'), ('C — Advanced Lab', 'D')]
    for k, (lab, bc) in enumerate(cfg, start=5):
        put(ws, f'A{k}', lab, BOLD)
        for c in 'BCD':
            f = (f"=(Budget_ABC!{bc}$5+N(Budget_ABC!{bc}$13))/{c}$4+Budget_ABC!{bc}$8"
                 f"+IF({HYP['rate']}=\"\",0,{HYP['rate']}*Budget_ABC!{bc}$14/60)")
            put(ws, f'{c}{k}', f, BLACK, EUR)
        put(ws, f'E{k}', f'=IF({HYP["rate"]}="","Non : coût horaire non renseigné","Oui")', BLACK)
    put(ws, 'A9', 'Coût TTC par bilan (€)', BOLD)
    for k, (lab, _) in enumerate(cfg, start=10):
        put(ws, f'A{k}', lab, BOLD)
        for c in 'BCD':
            put(ws, f'{c}{k}', f'={c}{k - 5}*(1+{HYP["tva"]})', BLACK, EUR)
    put(ws, 'A14', 'Dont part de l’investissement HT (€)', BOLD)
    for k, (lab, bc) in enumerate(cfg, start=15):
        put(ws, f'A{k}', lab, BOLD)
        for c in 'BCD':
            put(ws, f'{c}{k}', f'=Budget_ABC!{bc}$5/{c}$4', BLACK, EUR)
    put(ws, 'A19', 'Lignes non chiffrées (équipements + consommables)', BOLD)
    for k, (lab, bc) in enumerate(cfg, start=20):
        put(ws, f'A{k}', lab, BOLD)
        put(ws, f'B{k}', f'=Budget_ABC!{bc}$7+Budget_ABC!{bc}$10', GREEN, NUM)
    ws['A24'] = ('Lecture : ces coûts sont des minimums. Ils baissent avec N parce que l’investissement est réparti. '
                 'Ils monteront quand les lignes « à confirmer » (ballonnets IOPI, gomme, contenants, gants…) seront chiffrées.')
    ws['A24'].font = NOTE
    ws.merge_cells('A24:E24')
    ws.row_dimensions[24].height = 30
    widths(ws, [46, 18, 18, 18, 36])


# ---------------------------------------------------------------- Statut des commandes
def sheet_orders(wb):
    ws = wb.create_sheet('Statut_commandes')
    title(ws, 'Statut des commandes et des devis',
          "À remplir au fil de l'eau. Colonnes F à P : saisie. La ligne grisée est un exemple de format : à supprimer.")
    hdr = ['ID', 'Article', 'Fournisseur', 'Action', 'Classification', 'Date de la demande', 'Date du devis reçu',
           'Montant du devis HT (€)', 'Date de commande', 'Date de réception', 'Dimensions mesurées (mm)',
           'Poids mesuré (g)', 'Notice reçue (O/N)', 'Nettoyage compatible vérifié (O/N)', 'Statut', 'Commentaire']
    for i, h in enumerate(hdr, 1):
        ws.cell(row=3, column=i, value=h)
    style_header(ws, 3, len(hdr))
    ex = ['EX', 'Exemple : balance', 'RS Components', 'Acheter', 'ACHETER MAINTENANT', '2027-01-05', '—', 262.98,
          '2027-01-05', '2027-01-08', '220 × 160 × 60', 640, 'O', 'O', 'Mesuré', 'Ligne d’exemple, à supprimer']
    for i, v in enumerate(ex, 1):
        c = ws.cell(row=4, column=i, value=v)
        c.font = Font(name=FONT, italic=True, color='888888')
        c.fill = GREY_FILL
        c.border = BOX
    ws['H4'].number_format = EUR
    action = {'ACHETER MAINTENANT': 'Acheter', 'DEMANDER UN DEVIS': 'Demander un devis', 'GARDER POUR V2': 'Information (V2)'}
    items = [(i, art, four or '', action[cls], cls) for (i, _m, art, _f, _r, four, *_rest) in SOURCING
             for cls in [_rest[5]]]
    items += [(i, art, four or 'à choisir', 'Sourcer' if price is None else 'Acheter', '')
              for (i, _m, art, _r, four, _l, price, *_x) in CONS if not i.startswith('V')]
    for r, (i, art, four, act, cls) in enumerate(items, start=5):
        put(ws, f'A{r}', i, BOLD)
        put(ws, f'B{r}', art)
        put(ws, f'C{r}', four)
        put(ws, f'D{r}', act)
        put(ws, f'E{r}', cls)
        for col in 'FGHIJKLMNP':
            put(ws, f'{col}{r}', None, BLUE)
        ws[f'H{r}'].number_format = EUR
        for col in 'FGIJ':
            ws[f'{col}{r}'].number_format = 'yyyy-mm-dd'
        put(ws, f'O{r}', 'À faire', BLUE, fill=YELLOW)
    last = 4 + len(items)
    dv = DataValidation(type='list', formula1='"À faire,Demandé,Devis reçu,Commandé,Reçu,Mesuré,Bloqué,Abandonné"')
    ws.add_data_validation(dv)
    dv.add(f'O5:O{last}')
    on = DataValidation(type='list', formula1='"O,N"')
    ws.add_data_validation(on)
    on.add(f'M5:N{last}')
    t = last + 2
    put(ws, f'B{t}', 'Montant total des devis reçus HT', BOLD)
    put(ws, f'H{t}', f'=SUM(H5:H{last})', BLACK, EUR)
    put(ws, f'B{t + 1}', 'Lignes encore « À faire »', BOLD)
    put(ws, f'H{t + 1}', f'=COUNTIF(O5:O{last},"À faire")', BLACK, NUM)
    widths(ws, [6, 42, 22, 18, 20, 12, 12, 14, 12, 12, 16, 10, 9, 12, 12, 40])
    ws.freeze_panes = 'C5'


# ---------------------------------------------------------------- Fournisseurs
def sheet_suppliers(wb):
    ws = wb.create_sheet('Fournisseurs')
    title(ws, 'Contacts fournisseurs',
          'Seuls les contacts trouvés dans les sources sont indiqués. Sinon : formulaire du site officiel. Modèles de courriel : annexe A3.')
    hdr = ['Fournisseur', 'Produits', 'Pays', 'Contact', 'Lien', 'Langue du courriel', 'Objet de la demande', 'Source']
    for i, h in enumerate(hdr, 1):
        ws.cell(row=3, column=i, value=h)
    style_header(ws, 3, len(hdr))
    rows = [
        ('IOPI Medical LLC', 'IOPI Pro, ballonnets', 'États-Unis', 'info@iopimedical.com', S['S18'], 'EN', 'Devis UE, déclaration de conformité, prix et règle d’usage des ballonnets, dimensions', 'S17, S18'),
        ('Smile Line SA', 'Smile Lite MDP2', 'Suisse', '+41 32 944 22 44', 'https://medicalexpo.com/prod/smile-line-sa/product-74080-1079834.html', 'FR', 'Prix en euros, distributeur français, dimensions', 'S35'),
        ('ARKRAY (Europe)', 'SillHa', 'Japon / Europe', 'Formulaire de contact du site', S['S01'], 'EN', 'Référence européenne, statut IVDR, prix, consommables, export de données', 'S01'),
        ('GC Europe', 'Saliva-Check Buffer', 'Belgique', 'Formulaire du site ; achat via dépôt dentaire', 'https://www.gc.dental/europe/en/products/salivacheckbuffer', 'FR', 'Classe IVDR, déclaration de conformité, notice en vigueur', 'S07'),
        ('Dentaltix', 'Saliva-Check Buffer, OptraGate', 'Espagne', 'Boutique en ligne', S['S08'], 'FR', 'Commande', 'S08, S36'),
        ('RS Components', 'Balance KERN étalonnée, Peli 1560', 'France', 'Boutique en ligne', S['S11'], 'FR', 'Commande', 'S11, S39'),
        ('Thomann', 'Peli 1560', 'Allemagne', 'Boutique en ligne', S['S39'], 'FR', 'Commande', 'S39'),
        ('LDLC', 'iPad Air', 'France', 'Boutique en ligne', S['S37'], 'FR', 'Commande', 'S37'),
        ('Fleischhacker', 'Mikrozid sensitive wipes', 'Allemagne', 'Boutique en ligne B2B', S['S42'], 'EN', 'Commande', 'S42'),
        ('WiFoAZM (Senden)', 'Hue-Check Gum', 'Allemagne', 'à trouver', '', 'EN', 'Demande motivée de gommes, méthode de référence, ViewGum', 'S26'),
        ('Université de Berne, Reconstructive Dentistry and Gerodontology', 'Hue-Check Gum, ViewGum', 'Suisse', 'à trouver', '', 'EN', 'Approvisionnement et licence ViewGum', 'S26, S27'),
        ('Takei Scientific Instruments / AS ONE', 'Kenkokun Handy II TKK3352', 'Japon', 'à trouver', S['S21'], 'EN', 'Export vers l’UE, statut réglementaire, notice', 'S21'),
        ('JMS Co., Ltd.', 'TPM-02, OBM-01', 'Japon', 'à trouver', S['S15'], 'EN', 'Distributeur UE, marquage CE (V2)', 'S14, S15'),
        ('Life Co., Ltd.', 'Mucus', 'Japon', 'à trouver', '', 'EN', 'Distributeur UE, marquage CE (V2)', 'S22'),
        ('Cut West et autres ateliers (HelloPro)', 'Mousse sur mesure', 'France', 'Via HelloPro', S['S41'], 'FR', 'Devis après mesure des appareils', 'S41'),
    ]
    for r, row in enumerate(rows, start=4):
        for i, v in enumerate(row, 1):
            col = get_column_letter(i)
            if i == 5 and v:
                put(ws, f'{col}{r}', 'lien', link=v)
            else:
                put(ws, f'{col}{r}', v, BOLD if i == 1 else BLACK)
    widths(ws, [36, 30, 14, 34, 7, 10, 60, 10])
    ws.freeze_panes = 'B4'


def main():
    wb = Workbook()
    sheet_hypotheses(wb)
    sheet_sourcing(wb)
    ct = sheet_consommables(wb)
    sheet_budget(wb, ct)
    sheet_cost(wb)
    sheet_orders(wb)
    sheet_suppliers(wb)
    for ws in wb.worksheets:
        ws.sheet_view.zoomScale = 90
    wb.save(OUT)
    print(OUT)


if __name__ == '__main__':
    main()
