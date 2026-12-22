# Domain-Umzug rottalerpferd.de: Wix → Netlify

Die Domain bleibt bei **Strato**. Geändert werden nur zwei DNS-Einträge, damit die Adresse auf Netlify zeigt statt auf Wix.
**Die E-Mail (MX) bleibt unangetastet.**

## Stand vor dem Umzug (abgefragt am 22.12.2026)

| Name | Typ | Wert | Was tun? |
|---|---|---|---|
| rottalerpferd.de | A | 23.236.62.147 (Wix) | **ändern** auf `75.2.60.5` |
| www.rottalerpferd.de | CNAME | rottalerpferd.de | **ändern** auf `website-u6dc.netlify.app` |
| rottalerpferd.de | MX | smtpin.rzone.de (Priorität 5) | **nicht anfassen** (Strato-Mail) |
| _dmarc.rottalerpferd.de | TXT | v=DMARC1;p=reject; | **nicht anfassen** |
| Nameserver | NS | shades14 / docks06.rzone.de | **nicht anfassen** |

Es gibt keinen AAAA-Eintrag (IPv6). Falls Strato beim Umstellen doch einen anzeigt: löschen, Netlify unterstützt IPv6 auf dieser Adresse nicht.

## Vorher erledigt?

- [ ] Datenschutzerklärung geprüft (die Seite hat einen Standardtext, siehe unten)
- [ ] Registergericht und VR-Nummer im Studio eingetragen
- [ ] Kontaktformular in Netlify freigeschaltet und getestet (siehe unten)

## Schritt 1: Domain in Netlify eintragen

1. Netlify → Projekt → **Domain management** → **Add a domain**.
2. `www.rottalerpferd.de` eingeben. Netlify fragt, ob auch `rottalerpferd.de` dazukommen soll: ja.
3. `www.rottalerpferd.de` als **Primary domain** einstellen. Aufrufe ohne www leitet Netlify dann automatisch auf www um.
4. Netlify zeigt „Pending DNS verification“. Das ist normal, bis Schritt 2 erledigt ist.
   Falls Netlify dort andere Werte nennt als in der Tabelle oben, gelten die von Netlify.

## Schritt 2: DNS bei Strato umstellen

Strato-Login → **Domains** → rottalerpferd.de → **DNS-Einstellungen** (Zahnrad).

1. **A-Record**: von `23.236.62.147` auf `75.2.60.5` ändern.
2. **CNAME für www**: Subdomain `www` anlegen bzw. bearbeiten, CNAME auf `website-u6dc.netlify.app`.
   Bei Strato liegt das unter „Subdomains“ → www → DNS-Einstellungen → CNAME.
3. **MX-Record**: nicht ändern. Wenn Strato beim Ändern des A-Records fragt, ob auch die Mail-Einstellungen
   umgestellt werden sollen, auf **Strato-Mailserver behalten** lassen.

Die Umstellung braucht wenige Minuten bis einige Stunden (TTL hier: 150 Sekunden, also meist schnell).

## Schritt 3: Prüfen

- Netlify → Domain management: beide Domains grün, **HTTPS** mit Let's-Encrypt-Zertifikat aktiv
  (stellt Netlify automatisch aus, notfalls „Verify DNS configuration“ / „Provision certificate“ klicken).
- https://www.rottalerpferd.de lädt die neue Seite, https://rottalerpferd.de leitet auf www um.
- Alte Wix-Links funktionieren, z. B. https://www.rottalerpferd.de/blog → Aktuelles.
- **E-Mail testen**: eine Mail an die Vereinsadresse schicken und eine von ihr verschicken.

## Schritt 4: Danach

1. **Google Search Console** (search.google.com/search-console): Property „Domain“ rottalerpferd.de anlegen,
   den angezeigten TXT-Eintrag bei Strato hinzufügen (zusätzlich, nichts löschen), dann
   **Sitemaps** → `https://www.rottalerpferd.de/sitemap-index.xml` einreichen.
2. Optional **GoatCounter**: Konto anlegen, in Netlify unter Environment variables
   `PUBLIC_GOATCOUNTER` = gewählter Code setzen, neu bauen. Die Datenschutzerklärung ergänzt sich dann selbst.
3. **Wix kündigen**, spätestens vor dem 16.09.2027. Vorher sicherstellen, dass die Domain *nicht* über Wix
   registriert ist (sie liegt bei Strato, also nur das Wix-Paket kündigen).

## Kontaktformular (Netlify Forms)

Das Formular nutzt Netlify Forms, ein zusätzliches Konto ist nicht nötig.

1. Netlify → Projekt → **Forms** → **Enable form detection**.
2. Einmal neu bauen lassen (Deploys → Trigger deploy), dann erscheint das Formular „kontakt“.
3. Forms → **Form notifications** → **Add notification** → Email notification → Vereins-E-Mail eintragen.
4. Auf der Seite /kontakt/ eine Testnachricht schicken.

Wer lieber Formspree will: in Netlify `PUBLIC_FORMSPREE_ID` setzen, dann geht das Formular dorthin.

## Datenschutzerklärung

Solange im Studio unter **Allgemeine Einstellungen → Datenschutzerklärung** nichts steht, zeigt die Seite
einen Standardtext aus `web/src/components/DatenschutzStandard.astro`. Er beschreibt genau, was die Seite
technisch tut (Netlify, Sanity, eigene Schriften, keine Cookies, Kontakt, Links, Rechte, Aufsichtsbehörde Bayern).
Er ist sorgfältig formuliert, aber keine Rechtsberatung. Wer ihn mit einem Generator (z. B. e-recht24)
abgleicht oder ersetzt, trägt den neuen Text einfach im Studio ein: dann hat der Studio-Text Vorrang.
