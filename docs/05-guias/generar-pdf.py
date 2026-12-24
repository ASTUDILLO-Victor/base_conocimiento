"""Convierte las guías Markdown de esta carpeta en PDF con reportlab.

Uso:
  python generar-pdf.py                       genera las dos guías
  python generar-pdf.py entrada.md salida.pdf  genera una sola

Subconjunto de Markdown admitido: encabezado con metadatos (--- titulo/subtitulo/corto/dirigida/cubre ---),
# título, ## / ### / #### secciones (numeradas automáticamente), párrafos, listas con - y 1. (la numeración
se toma del texto), bloques de código con ```, tablas con |, > Nota: / > Importante: / > A completar por TI:
(recuadros), **negrita**, `código`, [texto](url) y --- como separador.
"""

from __future__ import annotations

import datetime as dt
import re
import subprocess
import sys
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

AQUI = Path(__file__).resolve().parent
KB_MCP = AQUI.parent.parent

# Paleta de Viamatica (sistema de diseño, hex provisionales)
NAVY = colors.HexColor('#0A1E46')
BLUE = colors.HexColor('#1652C8')
CYAN = colors.HexColor('#00A3CC')
INK = colors.HexColor('#0F1B33')
MUTED = colors.HexColor('#4F5D75')
LINE = colors.HexColor('#DDE3EC')
SURFACE = colors.HexColor('#F4F6FA')
AMBER = colors.HexColor('#B7791F')
AMBER_SOFT = colors.HexColor('#FFF6E5')
BLUE_SOFT = colors.HexColor('#EAF0FC')
GREY_SOFT = colors.HexColor('#F1F3F6')
WHITE = colors.white

PAGE_W, PAGE_H = A4
MARGIN_X = 20 * mm
MARGIN_TOP = 22 * mm
MARGIN_BOTTOM = 20 * mm
FRAME_W = PAGE_W - 2 * MARGIN_X


# ---------------------------------------------------------------- fuentes
def registrar_fuentes() -> tuple[str, str]:
    """Registra Calibri y Consolas desde C:\\Windows\\Fonts; si faltan, usa Helvetica y Courier."""
    fonts = Path(r'C:\Windows\Fonts')
    cuerpo, codigo = 'Helvetica', 'Courier'
    try:
        pdfmetrics.registerFont(TTFont('Calibri', str(fonts / 'calibri.ttf')))
        pdfmetrics.registerFont(TTFont('Calibri-Bold', str(fonts / 'calibrib.ttf')))
        pdfmetrics.registerFont(TTFont('Calibri-Italic', str(fonts / 'calibrii.ttf')))
        pdfmetrics.registerFont(TTFont('Calibri-BoldItalic', str(fonts / 'calibriz.ttf')))
        pdfmetrics.registerFontFamily('Calibri', normal='Calibri', bold='Calibri-Bold', italic='Calibri-Italic', boldItalic='Calibri-BoldItalic')
        cuerpo = 'Calibri'
    except Exception as error:  # noqa: BLE001
        print(f'aviso: sin Calibri ({error}); se usa Helvetica')
    try:
        pdfmetrics.registerFont(TTFont('Consolas', str(fonts / 'consola.ttf')))
        pdfmetrics.registerFont(TTFont('Consolas-Bold', str(fonts / 'consolab.ttf')))
        pdfmetrics.registerFontFamily('Consolas', normal='Consolas', bold='Consolas-Bold', italic='Consolas', boldItalic='Consolas-Bold')
        codigo = 'Consolas'
    except Exception as error:  # noqa: BLE001
        print(f'aviso: sin Consolas ({error}); se usa Courier')
    return cuerpo, codigo


CUERPO, CODIGO = registrar_fuentes()


def estilos() -> dict[str, ParagraphStyle]:
    base = ParagraphStyle('base', fontName=CUERPO, fontSize=10.5, leading=14.5, textColor=INK, alignment=TA_LEFT)
    return {
        'body': base,
        'h1': ParagraphStyle('h1', parent=base, fontName=CUERPO + ('-Bold' if CUERPO == 'Calibri' else '-Bold'), fontSize=18, leading=22, textColor=NAVY, spaceBefore=16, spaceAfter=8, keepWithNext=1),
        'h2': ParagraphStyle('h2', parent=base, fontName=CUERPO + '-Bold', fontSize=13.5, leading=17, textColor=NAVY, spaceBefore=12, spaceAfter=5, keepWithNext=1),
        'h3': ParagraphStyle('h3', parent=base, fontName=CUERPO + '-Bold', fontSize=11.5, leading=15, textColor=BLUE, spaceBefore=9, spaceAfter=3, keepWithNext=1),
        'p': ParagraphStyle('p', parent=base, spaceAfter=6),
        'p_sangrado': ParagraphStyle('p_sangrado', parent=base, spaceAfter=6, leftIndent=16),
        'li': ParagraphStyle('li', parent=base, spaceAfter=3, leftIndent=16, firstLineIndent=0),
        'li2': ParagraphStyle('li2', parent=base, spaceAfter=2, leftIndent=34),
        'code': ParagraphStyle('code', parent=base, fontName=CODIGO, fontSize=8.6, leading=11, textColor=INK, wordWrap='CJK'),
        'cell': ParagraphStyle('cell', parent=base, fontSize=9.3, leading=12),
        'cellh': ParagraphStyle('cellh', parent=base, fontName=CUERPO + '-Bold', fontSize=9.3, leading=12, textColor=WHITE),
        'callout': ParagraphStyle('callout', parent=base, fontSize=10, leading=13.5, spaceAfter=3),
        'callout_title': ParagraphStyle('callout_title', parent=base, fontName=CUERPO + '-Bold', fontSize=10, leading=13.5, spaceAfter=2),
        'cover_kicker': ParagraphStyle('cover_kicker', parent=base, fontSize=11, leading=14, textColor=CYAN),
        'cover_title': ParagraphStyle('cover_title', parent=base, fontName=CUERPO + '-Bold', fontSize=28, leading=34, textColor=WHITE),
        'cover_sub': ParagraphStyle('cover_sub', parent=base, fontSize=14, leading=19, textColor=colors.HexColor('#C9D3E6')),
        'cover_meta': ParagraphStyle('cover_meta', parent=base, fontSize=10.5, leading=15, textColor=MUTED),
        'toc_title': ParagraphStyle('toc_title', parent=base, fontName=CUERPO + '-Bold', fontSize=16, leading=20, textColor=NAVY, spaceAfter=10),
        'toc1': ParagraphStyle('toc1', parent=base, fontName=CUERPO + '-Bold', fontSize=10.5, leading=15, textColor=NAVY),
        'toc2': ParagraphStyle('toc2', parent=base, fontSize=10, leading=14, leftIndent=14, textColor=INK),
        'toc3': ParagraphStyle('toc3', parent=base, fontSize=9.5, leading=13, leftIndent=28, textColor=MUTED),
    }


ST = estilos()


# ---------------------------------------------------------------- texto en línea
def escapar(texto: str) -> str:
    return texto.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


_LINK = re.compile(r'\[([^\]]+)\]\(([^)\s]+)\)')
_BOLD = re.compile(r'\*\*(.+?)\*\*')
_ITALIC = re.compile(r'(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])')


def _formato(texto: str) -> str:
    """Negrita, cursiva y enlaces en un fragmento que no es código."""
    texto = escapar(texto)
    texto = _LINK.sub(lambda m: f'<link href="{m.group(2)}" color="#1652C8">{m.group(1)}</link>', texto)
    texto = _BOLD.sub(r'<b>\1</b>', texto)
    texto = _ITALIC.sub(r'<i>\1</i>', texto)
    return texto


def inline(texto: str) -> str:
    """Convierte Markdown en línea al mini-XML de reportlab. El código entre comillas invertidas no se interpreta."""
    partes = texto.split('`')
    codigos: list[str] = []
    plano = []
    for i, parte in enumerate(partes):
        if i % 2 == 1:
            codigos.append(f'<font face="{CODIGO}" size="9" backcolor="#F1F3F6" color="#0F1B33">{escapar(parte)}</font>')
            plano.append(f'\x00{len(codigos) - 1}\x00')
        else:
            plano.append(parte)
    salida = _formato(''.join(plano))
    return re.sub(r'\x00(\d+)\x00', lambda m: codigos[int(m.group(1))], salida)


# ---------------------------------------------------------------- flowables
class Encabezado(Paragraph):
    """Un título de sección que además entra en el índice y en los marcadores del PDF."""

    def __init__(self, texto: str, nivel: int, numero: str, clave: str):
        super().__init__(f'{numero}&nbsp;&nbsp;{inline(texto)}' if numero else inline(texto), ST[f'h{nivel}'])
        plano = re.sub(r'\*\*|`', '', texto)
        self.toc_nivel = nivel - 1
        self.toc_texto = f'{numero}  {plano}' if numero else plano
        self.toc_clave = clave


def bloque_codigo(lineas: list[str], sangria: int = 0) -> Table:
    """Un bloque de código: una fila por línea, así se parte entre páginas y conserva fondo y borde."""
    filas = []
    for linea in lineas or ['']:
        texto = escapar(linea.rstrip('\n')).replace('\t', '    ')
        texto = re.sub(r' {2,}', lambda m: '&nbsp;' * len(m.group(0)), texto)
        texto = re.sub(r'^ ', '&nbsp;', texto)
        filas.append([Paragraph(texto or '&nbsp;', ST['code'])])
    ancho = FRAME_W - sangria
    for linea in lineas or ['']:
        visible = linea.rstrip('\n').replace('\t', '    ')
        if pdfmetrics.stringWidth(visible, ST['code'].fontName, ST['code'].fontSize) > ancho - 18:
            print(f'aviso: una línea de código de {len(visible)} caracteres se parte en el PDF y no se puede copiar entera: {visible[:60]}…')
    tabla = Table(filas, colWidths=[ancho], hAlign='LEFT')
    tabla.setStyle(
        TableStyle(
            [
                ('BACKGROUND', (0, 0), (-1, -1), SURFACE),
                ('BOX', (0, 0), (-1, -1), 0.6, LINE),
                ('LEFTPADDING', (0, 0), (-1, -1), 9),
                ('RIGHTPADDING', (0, 0), (-1, -1), 9),
                ('TOPPADDING', (0, 0), (-1, -1), 0.6),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 0.6),
                ('TOPPADDING', (0, 0), (0, 0), 6),
                ('BOTTOMPADDING', (0, -1), (0, -1), 6),
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ]
        )
    )
    tabla.spaceBefore = 3
    tabla.spaceAfter = 8
    if sangria:
        tabla.hAlign = 'RIGHT'
    return tabla


def tabla_md(filas: list[list[str]]) -> Table:
    """Tabla con encabezado marino, filas alternadas y celdas que cortan línea."""
    columnas = max(len(f) for f in filas)
    filas = [f + [''] * (columnas - len(f)) for f in filas]
    # ancho mínimo = la palabra más larga de la columna; el resto se reparte según el texto más largo (acotado)
    pesos = []
    minimos = []
    for c in range(columnas):
        textos = [re.sub(r'[`*]', '', f[c]) for f in filas]
        largo = max(len(t) for t in textos)
        pesos.append(min(max(largo, 6), 70))
        palabra = max((w for t in textos for w in t.split()), key=len, default='')
        minimos.append(min(pdfmetrics.stringWidth(palabra, CUERPO + '-Bold', 9.3) + 14, FRAME_W * 0.45))
    libre = FRAME_W - sum(minimos)
    if libre > 0:
        total = sum(pesos)
        anchos = [m + libre * p / total for m, p in zip(minimos, pesos)]
    else:
        factor = FRAME_W / sum(minimos)
        anchos = [m * factor for m in minimos]
    datos = []
    for i, fila in enumerate(filas):
        estilo = ST['cellh'] if i == 0 else ST['cell']
        datos.append([Paragraph(inline(celda), estilo) for celda in fila])
    tabla = Table(datos, colWidths=anchos, repeatRows=1, hAlign='LEFT')
    estilo_tabla = [
        ('BACKGROUND', (0, 0), (-1, 0), NAVY),
        ('LINEBELOW', (0, 0), (-1, 0), 0.8, NAVY),
        ('GRID', (0, 1), (-1, -1), 0.4, LINE),
        ('BOX', (0, 0), (-1, -1), 0.6, LINE),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]
    for i in range(1, len(filas)):
        if i % 2 == 0:
            estilo_tabla.append(('BACKGROUND', (0, i), (-1, i), SURFACE))
    tabla.setStyle(TableStyle(estilo_tabla))
    tabla.spaceBefore = 4
    tabla.spaceAfter = 10
    return tabla


RECUADROS = {
    'nota': ('Nota', BLUE, BLUE_SOFT),
    'importante': ('Importante', AMBER, AMBER_SOFT),
    'a completar por ti': ('A completar por TI', MUTED, GREY_SOFT),
    'aviso': ('Aviso', AMBER, AMBER_SOFT),
}


def recuadro(lineas: list[str]) -> Table:
    """Un blockquote como recuadro con borde izquierdo de color según su primera palabra."""
    texto = '\n'.join(lineas).strip()
    titulo, color, fondo = 'Nota', BLUE, BLUE_SOFT
    m = re.match(r'^\*{0,2}([A-Za-zÁÉÍÓÚáéíóú ]+?)\*{0,2}:\s*', texto)
    if m and m.group(1).strip().lower() in RECUADROS:
        titulo, color, fondo = RECUADROS[m.group(1).strip().lower()]
        texto = texto[m.end():]
    parrafos = [p.strip() for p in re.split(r'\n\s*\n', texto) if p.strip()]
    if parrafos and parrafos[0] and not parrafos[0].startswith(('`', '**', '- ')):
        parrafos[0] = parrafos[0][0].upper() + parrafos[0][1:]
    contenido = [Paragraph(titulo, ParagraphStyle('ct', parent=ST['callout_title'], textColor=color))]
    for p in parrafos:
        if p.startswith('- '):
            for item in p.split('\n'):
                contenido.append(Paragraph('•&nbsp;&nbsp;' + inline(item[2:].strip()), ST['callout']))
        else:
            contenido.append(Paragraph(inline(p.replace('\n', ' ')), ST['callout']))
    tabla = Table([[contenido]], colWidths=[FRAME_W], hAlign='LEFT')
    tabla.setStyle(
        TableStyle(
            [
                ('BACKGROUND', (0, 0), (-1, -1), fondo),
                ('LINEBEFORE', (0, 0), (0, -1), 3, color),
                ('LEFTPADDING', (0, 0), (-1, -1), 12),
                ('RIGHTPADDING', (0, 0), (-1, -1), 10),
                ('TOPPADDING', (0, 0), (-1, -1), 7),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 7),
            ]
        )
    )
    tabla.spaceBefore = 4
    tabla.spaceAfter = 10
    return tabla


def separador() -> Table:
    t = Table([['']], colWidths=[FRAME_W], rowHeights=[6])
    t.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), 0.5, LINE)]))
    t.spaceAfter = 8
    return t


# ---------------------------------------------------------------- parser
_META = re.compile(r'^([a-z_]+):\s*(.*)$')


def leer_metadatos(lineas: list[str]) -> tuple[dict[str, str], list[str]]:
    meta: dict[str, str] = {}
    if lineas and lineas[0].strip() == '---':
        fin = next((i for i in range(1, len(lineas)) if lineas[i].strip() == '---'), None)
        if fin is not None:
            for linea in lineas[1:fin]:
                m = _META.match(linea.strip())
                if m:
                    meta[m.group(1)] = m.group(2).strip()
            return meta, lineas[fin + 1 :]
    return meta, lineas


class Numerador:
    def __init__(self) -> None:
        self.n = [0, 0, 0]

    def siguiente(self, nivel: int) -> str:
        self.n[nivel - 1] += 1
        for i in range(nivel, 3):
            self.n[i] = 0
        return '.'.join(str(x) for x in self.n[:nivel])


def parsear(lineas: list[str], anexo_desde: str | None = None) -> tuple[str, list]:
    """Devuelve (título del documento, flowables)."""
    story: list = []
    titulo_doc = ''
    numerador = Numerador()
    claves = 0
    anexos = 0
    i = 0
    parrafo: list[str] = []

    def cerrar_parrafo() -> None:
        nonlocal parrafo
        if parrafo:
            sangrado = len(parrafo[0]) - len(parrafo[0].lstrip(' ')) >= 2
            story.append(Paragraph(inline(' '.join(s.strip() for s in parrafo)), ST['p_sangrado'] if sangrado else ST['p']))
            parrafo = []

    while i < len(lineas):
        linea = lineas[i].rstrip('\n')
        sin_sangria = linea.lstrip(' ')
        sangria = len(linea) - len(sin_sangria)

        if not linea.strip():
            cerrar_parrafo()
            i += 1
            continue

        # bloque de código
        if sin_sangria.startswith('```'):
            cerrar_parrafo()
            cuerpo = []
            i += 1
            while i < len(lineas) and not lineas[i].strip().startswith('```'):
                cuerpo.append(lineas[i].rstrip('\n')[sangria:] if lineas[i].startswith(' ' * sangria) else lineas[i].rstrip('\n'))
                i += 1
            i += 1
            story.append(bloque_codigo(cuerpo, sangria=16 if sangria else 0))
            continue

        # encabezados
        m = re.match(r'^(#{1,4})\s+(.*)$', linea)
        if m:
            cerrar_parrafo()
            nivel = len(m.group(1))
            texto = m.group(2).strip()
            if nivel == 1:
                titulo_doc = titulo_doc or texto
                i += 1
                continue
            nivel -= 1  # ## = 1, ### = 2, #### = 3
            claves += 1
            if nivel == 1 and anexo_desde and texto.lower().startswith(anexo_desde.lower()):
                if not anexos:
                    numerador = Numerador()
                anexos += 1
            if anexos:
                num = numerador.siguiente(nivel)
                letra = chr(ord('A') + anexos - 1)
                numero = '' if nivel == 1 else f'{letra}.' + num.split('.', 1)[1]
            else:
                numero = numerador.siguiente(nivel)
            story.append(Encabezado(texto, nivel, numero, f'sec{claves}'))
            i += 1
            continue

        # separador
        if re.match(r'^-{3,}$', linea.strip()):
            cerrar_parrafo()
            story.append(separador())
            i += 1
            continue

        # tabla
        if sin_sangria.startswith('|'):
            cerrar_parrafo()
            filas = []
            while i < len(lineas) and lineas[i].strip().startswith('|'):
                fila = lineas[i].strip().strip('|')
                if not re.match(r'^[\s:|-]+$', fila):
                    filas.append([c.strip() for c in re.split(r'(?<!\\)\|', fila)])
                i += 1
            filas = [[c.replace('\\|', '|') for c in f] for f in filas]
            story.append(tabla_md(filas))
            continue

        # recuadro (blockquote)
        if sin_sangria.startswith('>'):
            cerrar_parrafo()
            cuerpo = []
            while i < len(lineas) and lineas[i].strip().startswith('>'):
                cuerpo.append(re.sub(r'^\s*>\s?', '', lineas[i].rstrip('\n')))
                i += 1
            story.append(recuadro(cuerpo))
            continue

        # listas (la numeración se toma del texto)
        m = re.match(r'^(\s*)([-*]|\d+[.)])\s+(.*)$', linea)
        if m:
            cerrar_parrafo()
            marca = m.group(2)
            texto = m.group(3)
            # líneas de continuación: sangradas, sin ser otra lista, tabla, código o recuadro
            j = i + 1
            while j < len(lineas):
                sig = lineas[j].rstrip('\n')
                if not sig.strip():
                    break
                sig_sin = sig.lstrip(' ')
                if (len(sig) - len(sig_sin)) <= sangria or re.match(r'^([-*]|\d+[.)])\s+', sig_sin) or sig_sin.startswith(('```', '|', '>', '#')):
                    break
                texto += ' ' + sig_sin
                j += 1
            nivel = 2 if sangria >= 2 else 1
            estilo = ST['li2'] if nivel == 2 else ST['li']
            if marca in '-*':
                vineta = '•' if nivel == 1 else '–'
            else:
                vineta = marca if marca.endswith('.') else marca[:-1] + '.'
            story.append(Paragraph(inline(texto), ParagraphStyle('item', parent=estilo, bulletIndent=estilo.leftIndent - 14, bulletFontName=CUERPO), bulletText=vineta))
            i = j
            continue

        parrafo.append(linea)
        i += 1

    cerrar_parrafo()
    return titulo_doc, story


# ---------------------------------------------------------------- documento
class Guia(BaseDocTemplate):
    def __init__(self, salida: str, meta: dict[str, str], **kw):
        super().__init__(salida, pagesize=A4, leftMargin=MARGIN_X, rightMargin=MARGIN_X, topMargin=MARGIN_TOP, bottomMargin=MARGIN_BOTTOM, **kw)
        self.meta = meta
        portada = Frame(MARGIN_X, MARGIN_BOTTOM, FRAME_W, PAGE_H - MARGIN_BOTTOM - 95 * mm, id='portada', leftPadding=0, rightPadding=0)
        contenido = Frame(MARGIN_X, MARGIN_BOTTOM, FRAME_W, PAGE_H - MARGIN_TOP - MARGIN_BOTTOM, id='contenido', leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        self.addPageTemplates(
            [
                PageTemplate(id='Portada', frames=[portada], onPage=self._portada),
                PageTemplate(id='Contenido', frames=[contenido], onPage=self._pagina),
            ]
        )

    def _portada(self, canv, doc):
        canv.saveState()
        canv.setFillColor(NAVY)
        canv.rect(0, PAGE_H - 95 * mm, PAGE_W, 95 * mm, stroke=0, fill=1)
        canv.setFillColor(CYAN)
        canv.rect(0, PAGE_H - 95 * mm, PAGE_W, 2.2 * mm, stroke=0, fill=1)
        canv.setFillColor(WHITE)
        canv.setFont(CUERPO + '-Bold' if CUERPO == 'Calibri' else 'Helvetica-Bold', 11)
        canv.drawString(MARGIN_X, PAGE_H - 18 * mm, 'Viamatica · Base de conocimiento')
        canv.setFont(CUERPO, 9)
        canv.setFillColor(colors.HexColor('#C9D3E6'))
        canv.drawRightString(PAGE_W - MARGIN_X, PAGE_H - 18 * mm, self.meta.get('corto', ''))
        canv.setFillColor(MUTED)
        canv.setFont(CUERPO, 8.5)
        canv.drawString(MARGIN_X, 12 * mm, self.meta.get('pie', ''))
        canv.restoreState()

    def _pagina(self, canv, doc):
        canv.saveState()
        canv.setStrokeColor(LINE)
        canv.setLineWidth(0.6)
        canv.line(MARGIN_X, PAGE_H - 14 * mm, PAGE_W - MARGIN_X, PAGE_H - 14 * mm)
        canv.setFillColor(MUTED)
        canv.setFont(CUERPO, 8.5)
        canv.drawString(MARGIN_X, PAGE_H - 12 * mm, self.meta.get('encabezado', ''))
        canv.drawRightString(PAGE_W - MARGIN_X, PAGE_H - 12 * mm, f'Página {doc.page}')
        canv.line(MARGIN_X, 13 * mm, PAGE_W - MARGIN_X, 13 * mm)
        canv.drawString(MARGIN_X, 9 * mm, self.meta.get('pie', ''))
        canv.setFillColor(CYAN)
        canv.rect(PAGE_W - MARGIN_X - 6 * mm, 8.6 * mm, 6 * mm, 1.2 * mm, stroke=0, fill=1)
        canv.restoreState()

    def afterFlowable(self, flowable):
        if isinstance(flowable, Encabezado):
            self.notify('TOCEntry', (flowable.toc_nivel, escapar(flowable.toc_texto), self.page, flowable.toc_clave))
            self.canv.bookmarkPage(flowable.toc_clave)
            self.canv.addOutlineEntry(flowable.toc_texto, flowable.toc_clave, level=flowable.toc_nivel, closed=False)


def version_codigo() -> str:
    try:
        r = subprocess.run(['git', '-C', str(KB_MCP), 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True, check=True)
        return r.stdout.strip()
    except Exception:  # noqa: BLE001
        return ''


def portada(meta: dict[str, str]) -> list:
    hoy = dt.date.today().strftime('%d/%m/%Y')
    version = meta.get('version') or version_codigo()
    bloque = [
        Spacer(1, 10 * mm),
        Paragraph(meta.get('cubre', ''), ST['cover_meta']),
        Spacer(1, 4 * mm),
    ]
    filas = [['Dirigida a', meta.get('dirigida', '')], ['Fecha', hoy], ['Código documentado', f'kb-mcp, commit {version}' if version else 'kb-mcp'], ['Fuente', meta.get('fuente', 'kb-mcp/README.md, docs/ y manuales de Claude Docs')]]
    datos = [[Paragraph(f'<b>{escapar(a)}</b>', ST['cell']), Paragraph(inline(b), ST['cell'])] for a, b in filas]
    t = Table(datos, colWidths=[42 * mm, FRAME_W - 42 * mm], hAlign='LEFT')
    t.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), 0.4, LINE), ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5)]))
    bloque.append(t)
    return bloque


class PortadaTitulo(Paragraph):
    """Se dibuja sobre la banda marina: el frame de la portada empieza debajo, así que el título va en onPage."""


def generar(entrada: Path, salida: Path) -> None:
    lineas = entrada.read_text(encoding='utf-8').splitlines()
    meta, cuerpo = leer_metadatos(lineas)
    titulo_doc, story = parsear(cuerpo, anexo_desde=meta.get('anexo'))
    meta.setdefault('titulo', titulo_doc)
    meta.setdefault('corto', meta['titulo'])
    meta.setdefault('encabezado', meta['titulo'])
    version = meta.get('version') or version_codigo()
    meta.setdefault('pie', f"Viamatica · Base de conocimiento · {meta.get('corto')} · {dt.date.today().strftime('%d/%m/%Y')}" + (f' · kb-mcp {version}' if version else ''))

    doc = Guia(str(salida), meta, title=meta['titulo'], author='Viamatica', subject=meta.get('subtitulo', ''), creator='generar-pdf.py (reportlab)')

    # Título y subtítulo sobre la banda: se dibujan en onPage de la portada
    titulo = meta['titulo']
    subtitulo = meta.get('subtitulo', '')

    def portada_con_titulo(canv, doc_):
        Guia._portada(doc, canv, doc_)
        canv.saveState()
        p = Paragraph(inline(titulo), ST['cover_title'])
        w, h = p.wrap(FRAME_W, 60 * mm)
        p.drawOn(canv, MARGIN_X, PAGE_H - 38 * mm - h)
        if subtitulo:
            s = Paragraph(inline(subtitulo), ST['cover_sub'])
            w2, h2 = s.wrap(FRAME_W, 30 * mm)
            s.drawOn(canv, MARGIN_X, PAGE_H - 42 * mm - h - h2)
        canv.restoreState()

    doc.pageTemplates[0].onPage = portada_con_titulo

    toc = TableOfContents()
    toc.levelStyles = [ST['toc1'], ST['toc2'], ST['toc3']]
    toc.dotsMinLevel = 0

    completo = [
        *portada(meta),
        NextPageTemplate('Contenido'),
        PageBreak(),
        Paragraph('Contenido', ST['toc_title']),
        toc,
        PageBreak(),
        *story,
    ]
    salida.parent.mkdir(parents=True, exist_ok=True)
    pasadas = doc.multiBuild(completo)
    print(f'{salida.name}: {doc.page} páginas, {pasadas} pasadas')


GUIAS = [
    ('01-instalacion-servidor.md', 'Guia 1 - Instalacion de la base de conocimiento en un servidor.pdf'),
    ('02-configuracion-y-uso.md', 'Guia 2 - Configuracion y uso de la base de conocimiento.pdf'),
    ('03-paso-a-paso-servidor.md', 'Guia 3 - Paso a paso para poner la base de conocimiento en el servidor.pdf'),
    ('04-acceso-desde-casa.md', 'Guia 4 - Usar la base de conocimiento desde cualquier red.pdf'),
]


def main(argv: list[str]) -> int:
    if len(argv) == 3:
        generar(Path(argv[1]), Path(argv[2]))
        return 0
    if len(argv) != 1:
        print(__doc__)
        return 2
    for md, pdf in GUIAS:
        if (AQUI / md).exists():
            generar(AQUI / md, AQUI / pdf)
        else:
            print(f'falta {md}')
    return 0


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:  # noqa: BLE001
        pass
    sys.exit(main(sys.argv))
