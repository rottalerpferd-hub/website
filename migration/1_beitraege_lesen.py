"""Liest alle Blogbeiträge von rottalerpferd.de und speichert sie als roh/beitraege.json.

Aufruf: python -I migration/1_beitraege_lesen.py
"""
import json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path
from bs4 import BeautifulSoup, NavigableString

HIER = Path(__file__).parent
ROH = HIER / 'roh'
UA = {'User-Agent': 'Mozilla/5.0 (Rottaler-Migration)'}
WIX_ID = re.compile(r'(cf2476_[0-9a-f]{32}~mv2\.[a-zA-Z]+)')


def hole(url):
    for versuch in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read().decode('utf-8', 'replace')
        except Exception as e:  # noqa
            if versuch == 2:
                raise
            time.sleep(2)


def bild_id(tag):
    for attr in ('src', 'data-src', 'data-pin-media'):
        v = tag.get(attr) or ''
        m = WIX_ID.search(urllib.parse.unquote(v))
        if m:
            return m.group(1)
    return None


def spans(el):
    """Text eines Elements mit Links und Fettschrift als Portable-Text-Spans."""
    teile = []

    def lauf(node, marks):
        if isinstance(node, NavigableString):
            if str(node):
                teile.append({'text': str(node), 'marks': list(marks)})
            return
        if node.name == 'br':
            teile.append({'text': '\n', 'marks': list(marks)})
            return
        neu = list(marks)
        if node.name in ('strong', 'b') or 'font-weight:bold' in (node.get('style') or '').replace(' ', ''):
            neu.append('strong')
        if node.name in ('em', 'i'):
            neu.append('em')
        if node.name == 'a' and node.get('href'):
            neu.append({'link': node['href']})
        for c in node.children:
            lauf(c, neu)

    lauf(el, [])
    return teile


def blocks_aus(beschreibung):
    blocks, bilder = [], []
    gesehen = set()
    for el in beschreibung.find_all(['p', 'h1', 'h2', 'h3', 'h4', 'li', 'img', 'wow-image', 'blockquote']):
        if el.name in ('img', 'wow-image'):
            b = bild_id(el) if el.name == 'img' else None
            if el.name == 'wow-image':
                info = el.get('data-image-info')
                if info:
                    m = WIX_ID.search(info)
                    b = m.group(1) if m else None
            if b and b not in gesehen:
                gesehen.add(b)
                alt = el.get('alt') or ''
                bilder.append({'id': b, 'alt': alt})
            continue
        if el.find_parent('li') and el.name == 'p':
            continue
        text = el.get_text('', strip=False).strip()
        if not text:
            continue
        stil = {'h1': 'h2', 'h2': 'h2', 'h3': 'h2', 'h4': 'h2'}.get(el.name, 'normal')
        blocks.append({'stil': stil, 'liste': el.name == 'li', 'spans': spans(el)})
    return blocks, bilder


def main():
    slugs = json.loads((ROH / 'alle_posts.json').read_text('utf-8'))
    ergebnis = []
    for i, slug in enumerate(slugs, 1):
        url = 'https://www.rottalerpferd.de/post/' + urllib.parse.quote(slug)
        html = hole(url)
        s = BeautifulSoup(html, 'html.parser')
        titel = (s.select_one('[data-hook="post-title"]') or s.find('h1'))
        titel = titel.get_text(strip=True) if titel else slug
        datum = None
        for meta in ('article:published_time', 'og:published_time'):
            m = s.find('meta', property=meta)
            if m:
                datum = m['content'][:10]
        if not datum:
            m = re.search(r'"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})', html)
            datum = m.group(1) if m else None
        og = s.find('meta', property='og:image')
        titelbild = None
        if og:
            m = WIX_ID.search(urllib.parse.unquote(og['content']))
            titelbild = m.group(1) if m else None
        held = s.select_one('[data-hook="post-hero-image"] img')
        if held and bild_id(held):
            titelbild = bild_id(held)
        beschreibung = s.select_one('[data-hook="post-description"]')
        blocks, bilder = blocks_aus(beschreibung) if beschreibung else ([], [])
        ergebnis.append({'alterSlug': slug, 'url': url, 'titel': titel, 'datum': datum, 'titelbild': titelbild, 'blocks': blocks, 'bilder': bilder})
        print(f'{i:2}/{len(slugs)} {datum} {len(blocks):3} Absätze {len(bilder):3} Bilder  {titel[:60]}', flush=True)
        time.sleep(0.5)
    (ROH / 'beitraege.json').write_text(json.dumps(ergebnis, ensure_ascii=False, indent=1), 'utf-8')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
