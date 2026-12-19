# Rottaler Pferd – neue Website

Neue Website für den Förderkreis des Rottaler Pferdes e. V. (bisher Wix).

- `web/` – die Website (Astro, statisch). Design wie im Canvas-Entwurf.
- `studio/` – Sanity Studio: hier pflegt der Vorstand die Inhalte.

## Lokal starten

Voraussetzung: Node.js 22 (LTS).

```
cd web
npm install
npm run dev
```

Ohne Sanity-Zugang zeigt die Seite die Beispieldaten aus `web/src/data/beispiel.json`.

## Sanity verbinden

1. Auf sanity.io ein Konto und ein Projekt anlegen (Dataset `production`).
2. `studio/.env` aus `studio/.env.example` anlegen und die Projekt-ID eintragen.
3. `web/.env` aus `web/.env.example` anlegen und dieselbe Projekt-ID eintragen.
4. Studio starten: `cd studio && npm install && npm run dev`, später mit `npm run deploy` unter rottalerpferd.sanity.studio veröffentlichen.

## Inhaltstypen in Sanity

| Bereich | Inhaltstyp |
|---|---|
| Startseite, Kontakt, Impressum, Datenschutz | Allgemeine Einstellungen |
| Aktuelles | Beitrag (mit Bildergalerie) |
| Termine | Termin (vergangene werden ausgeblendet) |
| Hengste | Hengst (Schalter „in dieser Decksaison anzeigen“) |
| Archiv | Bildergalerie (je Jahr) |
| Verein | Vorstandsmitglied |
| Verkaufspferde, Fanartikel, Links | eigene kleine Typen |

## Veröffentlichen

Hosting über Netlify (`netlify.toml` liegt bei). In Netlify einen Build-Hook anlegen und in Sanity unter
API → Webhooks eintragen, damit jede Veröffentlichung die Seite neu baut. Einmal täglich neu bauen lassen,
damit vergangene Termine verschwinden.

## Noch offen

- Inhalte von der Wix-Seite übernehmen (Beiträge, Galerien mit ca. 600 Fotos, Aufnahmeantrag-PDF).
- Formspree-Formular anlegen und `PUBLIC_FORMSPREE_ID` setzen.
- Datenschutzerklärung vom Verein in Sanity eintragen.
- Domain rottalerpferd.de umstellen.

## Übernahme von der alten Wix-Seite (einmalig, schon erledigt)

Im Ordner `migration/`:

1. `python -I 1_beitraege_lesen.py` liest alle Blogbeiträge von rottalerpferd.de nach `roh/beitraege.json`.
   Die Galerie-Listen stehen in `roh/galerien.json` (aus den Wix-Seitendaten).
2. `npm install && node 2_nach_sanity.mjs` lädt Bilder, Videos und das PDF hoch und schreibt alle Dokumente.
   Braucht `SANITY_WRITE_TOKEN` in `studio/.env`. Das Skript kann gefahrlos erneut laufen:
   Bereits hochgeladene Dateien merkt es sich in `roh/assets.json`, Dokumente werden mit festen IDs überschrieben.
   **Achtung:** Ein erneuter Lauf überschreibt Änderungen, die inzwischen im Studio gemacht wurden.

Alte Wix-Adressen (`/post/...`, `/blog`) leitet die erzeugte Datei `_redirects` auf die neuen Seiten um.
Den Schreib-Token nach der Übernahme in sanity.io/manage wieder löschen.
