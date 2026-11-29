from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parents[1] / 'assets' / '9x16'
OUT.mkdir(parents=True, exist_ok=True)

S = 2
W, H = 1080, 1920
PW, PH = W * S, H * S

C = {
    'deep': '#12302d',
    'deep2': '#1d3c36',
    'ink': '#17332d',
    'paper': '#f5f5ee',
    'white': '#fffef9',
    'line': '#d8dfd5',
    'muted': '#9fb7ad',
    'muted_dark': '#576a62',
    'pale': '#c8e7aa',
    'pale2': '#dbedc5',
    'accent': '#df6e42',
    'blue': '#9fc7d5',
    'grid': '#2b4a43',
}

FONT_REGULAR = 'C:/Windows/Fonts/segoeui.ttf'
FONT_BOLD = 'C:/Windows/Fonts/segoeuib.ttf'
FONT_LIGHT = 'C:/Windows/Fonts/segoeuil.ttf'


def font(size, weight='regular'):
    path = {'regular': FONT_REGULAR, 'bold': FONT_BOLD, 'light': FONT_LIGHT}[weight]
    return ImageFont.truetype(path, int(size * S))


def box(xy):
    return tuple(int(round(v * S)) for v in xy)


def xy(x, y):
    return int(round(x * S)), int(round(y * S))


def lw(width):
    return max(1, int(round(width * S)))


def rr(draw, rect, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box(rect), radius=int(radius * S), fill=fill,
                           outline=outline, width=lw(width))


def line(draw, points, fill, width=1):
    draw.line([xy(x, y) for x, y in points], fill=fill, width=lw(width), joint='curve')


def ellipse(draw, rect, fill, outline=None, width=1):
    draw.ellipse(box(rect), fill=fill, outline=outline, width=lw(width))


def text_width(draw, value, f):
    return draw.textlength(value, font=f) / S


def wrap_text(draw, value, f, max_width):
    lines = []
    for paragraph in value.split('\n'):
        words = paragraph.split()
        if not words:
            lines.append('')
            continue
        current = words[0]
        for word in words[1:]:
            trial = current + ' ' + word
            if text_width(draw, trial, f) <= max_width:
                current = trial
            else:
                lines.append(current)
                current = word
        lines.append(current)
    return lines


def text_block(draw, pos, value, f, fill, max_width, line_height, spacing=0):
    x, y = pos
    lines = wrap_text(draw, value, f, max_width)
    for index, item in enumerate(lines):
        draw.text(xy(x, y + index * line_height), item, font=f, fill=fill)
    return len(lines) * line_height + spacing


def centered_text(draw, center_x, y, value, f, fill):
    width = text_width(draw, value, f)
    draw.text(xy(center_x - width / 2, y), value, font=f, fill=fill)


def draw_logo(draw, label):
    ellipse(draw, (72, 58, 126, 112), C['pale2'])
    centered_text(draw, 99, 70, 'M', font(24, 'bold'), C['ink'])
    draw.text(xy(142, 67), 'MATTER', font=font(24, 'bold'), fill=C['white'])
    matter_w = text_width(draw, 'MATTER', font(24, 'bold'))
    draw.text(xy(142 + matter_w + 4, 67), 'LAB', font=font(24, 'light'), fill=C['white'])
    label_width = text_width(draw, label.upper(), font(15, 'bold'))
    rr(draw, (1080 - 72 - label_width - 30, 66, 1008, 104), 19, C['deep2'], outline=C['grid'])
    centered_text(draw, 1080 - 72 - (label_width + 30) / 2, 77, label.upper(), font(15, 'bold'), C['pale'])


def draw_header_text(draw, cfg):
    y = 164
    headline_height = text_block(draw, (72, y), cfg['headline'], font(64, 'bold'), C['white'], 936, 74)
    y += headline_height + 18
    text_block(draw, (72, y), cfg['subhead'], font(29), C['muted'], 900, 40)


def draw_card_header(draw, title, right):
    rr(draw, (72, 540, 1008, 620), 26, C['deep2'])
    draw.text(xy(104, 565), title.upper(), font=font(18, 'bold'), fill=C['pale'])
    right_width = text_width(draw, right.upper(), font(15, 'bold'))
    draw.text(xy(976 - right_width, 568), right.upper(), font=font(15, 'bold'), fill=C['muted'])


def draw_beaker(draw, x, y, w=250, h=340, liquid='#cfe3df'):
    # Back graduation marks.
    graduation_step = (h - 100) / 7
    for i in range(8):
        yy = y + 68 + i * graduation_step
        line(draw, [(x + w - 48, yy), (x + w - 16, yy)], '#8fa49c', 3)
    # Liquid body and meniscus.
    rr(draw, (x + 10, y + 145, x + w - 10, y + h - 12), 22, liquid)
    ellipse(draw, (x + 10, y + 132, x + w - 10, y + 160), '#e6f0ed')
    # Glass walls, lip, and base highlight.
    line(draw, [(x + 5, y + 20), (x + 5, y + h - 30)], '#d8e5df', 8)
    line(draw, [(x + w - 5, y + 20), (x + w - 5, y + h - 30)], '#d8e5df', 8)
    line(draw, [(x + 5, y + h - 28), (x + 32, y + h - 4), (x + w - 32, y + h - 4), (x + w - 5, y + h - 28)], '#d8e5df', 8)
    line(draw, [(x, y + 20), (x + w, y + 20)], '#eef5f1', 7)
    line(draw, [(x + 34, y + 45), (x + 34, y + h - 50)], '#ffffff', 3)


def metric_row(draw, x, y, label, value, width=410):
    draw.text(xy(x, y), label, font=font(20), fill=C['muted_dark'])
    value_width = text_width(draw, value, font(22, 'bold'))
    draw.text(xy(x + width - value_width, y - 2), value, font=font(22, 'bold'), fill=C['ink'])
    line(draw, [(x, y + 38), (x + width, y + 38)], C['line'], 2)


def draw_master_visual(draw):
    draw_card_header(draw, 'Aqueous bench', 'PHREEQC')
    rr(draw, (72, 620, 1008, 1240), 26, C['white'], outline=C['line'])
    draw_beaker(draw, 130, 705, 270, 390)
    draw.text(xy(470, 690), 'LIVE READING', font=font(17, 'bold'), fill=C['accent'])
    draw.text(xy(470, 724), 'Equilibrium calculated', font=font(34, 'bold'), fill=C['ink'])
    metric_row(draw, 470, 800, 'pH', '6.997')
    metric_row(draw, 470, 862, 'Ionic strength', '0.00100 mol/kgw')
    metric_row(draw, 470, 924, 'Final species', '7 reported')
    rr(draw, (470, 1002, 910, 1072), 14, '#eef4e8', outline=C['line'])
    draw.text(xy(492, 1022), 'Replay verified · input + inventory match', font=font(20, 'bold'), fill=C['ink'])
    steps = [('1', 'Dispense'), ('2', 'Equilibrate'), ('3', 'Record'), ('4', 'Replay')]
    sx = 118
    for index, (number, label) in enumerate(steps):
        cx = sx + index * 220
        ellipse(draw, (cx, 1132, cx + 52, 1184), C['pale'] if index < 3 else C['accent'])
        centered_text(draw, cx + 26, 1144, number, font(18, 'bold'), C['ink'] if index < 3 else C['white'])
        centered_text(draw, cx + 26, 1194, label, font(17, 'bold'), C['muted_dark'])
        if index < 3:
            line(draw, [(cx + 60, 1158), (cx + 202, 1158)], C['line'], 3)


def draw_titration_visual(draw):
    draw_card_header(draw, 'Reference titration', '25.00 mL equivalence')
    rr(draw, (72, 620, 1008, 1240), 26, C['white'], outline=C['line'])
    x0, y0, cw, ch = 145, 710, 790, 390
    # Grid.
    for i in range(5):
        yy = y0 + i * ch / 4
        line(draw, [(x0, yy), (x0 + cw, yy)], '#e2e7df', 2)
    for i in range(6):
        xx = x0 + i * cw / 5
        line(draw, [(xx, y0), (xx, y0 + ch)], '#edf0ea', 2)
    # Axes.
    line(draw, [(x0, y0), (x0, y0 + ch), (x0 + cw, y0 + ch)], C['ink'], 4)
    # Equivalence marker.
    eqx = x0 + cw * 25 / 30
    line(draw, [(eqx, y0), (eqx, y0 + ch)], C['accent'], 4)
    # Steep titration curve approximation.
    points = []
    for i in range(90):
        ml = i * 30 / 89
        # Smooth strong acid/base curve shaped for visual communication, not data display.
        ph = 1.1 + ml * 0.07 + 8.7 / (1 + pow(2.718281828, -(ml - 25) * 20))
        px = x0 + cw * ml / 30
        py = y0 + ch - (ph / 14) * ch
        points.append((px, py))
    line(draw, points, C['deep'], 7)
    for ml, ph in [(0, 1.1), (12.5, 1.56), (24.9, 3.77), (25, 6.99), (25.1, 10.2), (30, 11.86)]:
        px = x0 + cw * ml / 30
        py = y0 + ch - (ph / 14) * ch
        ellipse(draw, (px - 8, py - 8, px + 8, py + 8), C['pale'], outline=C['deep'], width=3)
    draw.text(xy(x0, y0 + ch + 30), '0', font=font(17), fill=C['muted_dark'])
    centered_text(draw, eqx, y0 + ch + 30, '25 mL', font(17, 'bold'), C['accent'])
    centered_text(draw, x0 + cw, y0 + ch + 30, '30 mL', font(17), fill=C['muted_dark'])
    draw.text(xy(92, y0 - 10), 'pH', font=font(18, 'bold'), fill=C['muted_dark'])
    rr(draw, (126, 1146, 954, 1212), 15, '#eef4e8', outline=C['line'])
    centered_text(draw, 540, 1164, 'Reference-checked against standalone USGS PHREEQC', font(21, 'bold'), C['ink'])


def draw_periodic_visual(draw):
    draw_card_header(draw, 'Stockroom exploration', 'Periodic table')
    rr(draw, (72, 620, 1008, 1240), 26, C['white'], outline=C['line'])
    symbols = [('H', 1, True), ('C', 6, True), ('O', 8, True), ('Na', 11, True), ('Mg', 12, True), ('S', 16, True),
               ('Cl', 17, True), ('K', 19, True), ('Ca', 20, True), ('He', 2, False), ('Fe', 26, False), ('Cu', 29, False)]
    start_x, start_y, tile, gap = 126, 694, 126, 18
    for index, (symbol, number, stocked) in enumerate(symbols):
        row, col = divmod(index, 6)
        x = start_x + col * (tile + gap)
        y = start_y + row * (tile + gap)
        fill = '#dcecc9' if stocked else '#f1f2eb'
        outline = '#a4bd92' if stocked else C['line']
        rr(draw, (x, y, x + tile, y + tile), 14, fill, outline=outline, width=3)
        draw.text(xy(x + 13, y + 10), str(number), font=font(15), fill=C['muted_dark'])
        centered_text(draw, x + tile / 2, y + 44, symbol, font(32, 'bold'), C['ink'])
    draw_beaker(draw, 152, 990, 200, 210)
    draw.text(xy(420, 1010), 'Browse the table.', font=font(33, 'bold'), fill=C['ink'])
    draw.text(xy(420, 1062), 'Find stocked elements.', font=font(33, 'bold'), fill=C['ink'])
    draw.text(xy(420, 1114), 'Test the sequence.', font=font(33, 'bold'), fill=C['ink'])
    rr(draw, (420, 1166, 910, 1216), 16, C['deep2'])
    centered_text(draw, 665, 1179, 'Safe rehearsal in the browser', font(20, 'bold'), C['pale'])


def draw_species_visual(draw):
    draw_card_header(draw, 'Final beaker inventory', 'Equilibrium species')
    rr(draw, (72, 620, 1008, 1240), 26, C['white'], outline=C['line'])
    draw_beaker(draw, 126, 720, 230, 360)
    draw.text(xy(420, 700), 'INSPECTED STATE', font=font(17, 'bold'), fill=C['accent'])
    rows = [
        ('Water (H₂O)', '1.250 kg'),
        ('Sodium (Na)', '0.001 mol'),
        ('Chloride (Cl)', '0.001 mol'),
        ('Na⁺ species', 'reported'),
        ('Cl⁻ species', 'reported'),
    ]
    y = 748
    for label, value in rows:
        metric_row(draw, 420, y, label, value, 480)
        y += 70
    rr(draw, (420, 1096, 900, 1174), 14, '#eef4e8', outline=C['line'])
    draw.text(xy(444, 1118), 'Mass balance stays attached', font=font(21, 'bold'), fill=C['ink'])
    draw.text(xy(444, 1148), 'to the final inventory.', font=font(21, 'bold'), fill=C['ink'])


def draw_workflow_visual(draw):
    draw_card_header(draw, 'Documented training run', 'Replay verification')
    rr(draw, (72, 620, 1008, 1240), 26, C['white'], outline=C['line'])
    items = [
        ('Plan the sequence', 'ordered action log'),
        ('Record every unit', 'mmol · mL · g · °C'),
        ('Save the evidence', 'solver + database fingerprint'),
        ('Replay the output', 'fresh calculation check'),
    ]
    y = 700
    for index, (title, detail) in enumerate(items):
        rr(draw, (130, y, 950, y + 106), 18, '#f4f6ef' if index < 3 else '#eaf3df', outline=C['line'], width=2)
        ellipse(draw, (160, y + 25, 214, y + 79), C['pale'] if index < 3 else C['accent'])
        if index < 3:
            centered_text(draw, 187, y + 38, str(index + 1), font(21, 'bold'), C['ink'])
        else:
            line(draw, [(173, y + 52), (184, y + 64), (203, y + 37)], C['white'], 7)
        draw.text(xy(240, y + 20), title, font=font(26, 'bold'), fill=C['ink'])
        draw.text(xy(240, y + 60), detail, font=font(20), fill=C['muted_dark'])
        y += 126
    draw.text(xy(130, 1190), 'SHA-256', font=font(16, 'bold'), fill=C['accent'])
    draw.text(xy(230, 1190), 'input · reporting · provenance', font=font(20, 'bold'), fill=C['ink'])


VISUALS = {
    'master': draw_master_visual,
    'titration': draw_titration_visual,
    'periodic': draw_periodic_visual,
    'species': draw_species_visual,
    'workflow': draw_workflow_visual,
}

CONFIGS = [
    {
        'file': 'matterlab-master-9x16.png',
        'label': 'Solver-backed chemistry',
        'headline': 'A chemistry bench\nthat shows its work.',
        'subhead': 'Run aqueous equilibrium and gas-law experiments in the browser while keeping actions, assumptions, solver provenance, and replay evidence together.',
        'visual': 'master',
        'proofs': [('PHREEQC-backed', 'pinned engine + database'), ('Replayable', 'fresh solver verification'), ('Inspectable', 'final species inventory')],
        'boundary': 'Focused equilibrium, dilution, titration, and ideal-gas bench. Not a replacement for laboratory measurement or safety review.',
    },
    {
        'file': 'matterlab-higher-education-9x16.png',
        'label': 'Higher education',
        'headline': 'Give students a bench\nthat shows its work.',
        'subhead': 'Use solver-backed titration, dilution, and replayable records for pre-lab, lecture demonstrations, and post-lab review.',
        'visual': 'titration',
        'proofs': [('Reference-checked', 'six documented pH points'), ('Action-logged', 'every step preserved'), ('Replayable', 'verify saved output')],
        'boundary': 'A focused teaching bench—not a complete virtual-lab curriculum or substitute for supervised laboratory work.',
    },
    {
        'file': 'matterlab-secondary-education-9x16.png',
        'label': 'STEM education',
        'headline': 'Experiment first.\nInspect the evidence next.',
        'subhead': 'Explore the periodic-table stockroom, dilution, titration, and gas laws in a safe browser-based rehearsal space.',
        'visual': 'periodic',
        'proofs': [('Interactive', 'dispense · dilute · heat'), ('Transparent', 'notebook stays visible'), ('Replayable', 'saved runs check again')],
        'boundary': 'Designed for preparation, demonstration, and reflection alongside hands-on science—not as a replacement for it.',
    },
    {
        'file': 'matterlab-water-training-9x16.png',
        'label': 'Water training',
        'headline': 'Make aqueous equilibrium\nvisible and replayable.',
        'subhead': 'Connect pH, dilution, ionic strength, mass balance, and speciation with a controlled PHREEQC-backed training bench.',
        'visual': 'species',
        'proofs': [('Mass-aware', 'totals + solvent mass'), ('Species inventory', 'positive equilibrium species'), ('Pinned model', 'engine + database hashes')],
        'boundary': 'For concept training only. Not a treatment design, compliance, or sample-analysis tool.',
    },
    {
        'file': 'matterlab-workforce-training-9x16.png',
        'label': 'Lab workforce',
        'headline': 'Practice the sequence.\nPreserve the evidence.',
        'subhead': 'Train protocol order, units, documentation, and replay habits before staff touch the physical bench.',
        'visual': 'workflow',
        'proofs': [('Ordered actions', 'sequence stays visible'), ('Provenance', 'solver + input fingerprints'), ('Repeatable', 'fresh-output replay')],
        'boundary': 'Preparation for supervised training—not competency certification, SOP qualification, LIMS, or safety sign-off.',
    },
]


def draw_proof_cards(draw, proofs):
    x = 72
    for title, detail in proofs:
        rr(draw, (x, 1290, x + 300, 1480), 22, C['deep2'], outline=C['grid'])
        ellipse(draw, (x + 24, 1316, x + 58, 1350), C['pale'])
        line(draw, [(x + 33, 1333), (x + 40, 1341), (x + 51, 1324)], C['ink'], 4)
        draw.text(xy(x + 24, 1370), title, font=font(23, 'bold'), fill=C['white'])
        text_block(draw, (x + 24, 1412), detail, font(18), C['muted'], 252, 24)
        x += 318


def draw_footer(draw, cfg):
    rr(draw, (72, 1548, 1008, 1654), 28, C['pale'])
    centered_text(draw, 540, 1580, 'Open the live bench', font(31, 'bold'), C['ink'])
    centered_text(draw, 540, 1622, 'lab.michitai.com', font(24, 'bold'), C['ink'])
    text_block(draw, (72, 1700), cfg['boundary'], font(20), C['muted'], 936, 28)
    centered_text(draw, 540, 1848, 'MATTERLAB · RUN THE EXPERIMENT. KEEP THE EVIDENCE.', font(15, 'bold'), '#789189')


def render(cfg):
    image = Image.new('RGB', (PW, PH), C['deep'])
    draw = ImageDraw.Draw(image)
    # Subtle laboratory grid and glow.
    for x in range(0, W + 1, 90):
        line(draw, [(x, 0), (x, H)], '#163a35', 1)
    for y in range(0, H + 1, 90):
        line(draw, [(0, y), (W, y)], '#163a35', 1)
    ellipse(draw, (-240, -280, 620, 580), '#173d36')
    ellipse(draw, (700, 1220, 1360, 1880), '#173d36')

    draw_logo(draw, cfg['label'])
    draw_header_text(draw, cfg)
    VISUALS[cfg['visual']](draw)
    draw_proof_cards(draw, cfg['proofs'])
    draw_footer(draw, cfg)

    result = image.resize((W, H), Image.Resampling.LANCZOS)
    result.save(OUT / cfg['file'], optimize=True)
    print(OUT / cfg['file'])


def main():
    for cfg in CONFIGS:
        render(cfg)


if __name__ == '__main__':
    main()
