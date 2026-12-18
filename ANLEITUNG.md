# Unsere 14 Tage – Anleitung

## Was steckt wo?
| Datei | Wofür |
|---|---|
| `content.json` | **Alle Inhalte**: Titel, Widmung, Startdatum, Geheimcode und die 14 Tage. Nur diese Datei musst du normalerweise ändern. |
| `index.html` | Grundgerüst der Seite |
| `style.css` | Farben und Aussehen |
| `app.js` | Logik: Tage freischalten, Videos zeigen, „erledigt“ merken |
| `manifest.json` | Macht die Seite installierbar (Name, Icon, Farben) |
| `sw.js` | Service Worker: App funktioniert auch offline |
| `icons/` | App-Icon |

## Inhalte ändern (content.json)
- `startdatum`: An diesem Tag öffnet sich Tag 1, danach jeden Tag ein weiterer. Format `JJJJ-MM-TT`. Leer lassen (`""`) = alle Tage sofort offen.
- `code`: Optionaler Geheimcode beim ersten Öffnen, z. B. `"salsa"`. Leer = kein Code. (Das ist eine nette Hürde, kein echter Schutz.)
- `video`: YouTube-Link einfügen, z. B. `"https://youtu.be/abc123XYZ00"`. Tipp: Video auf YouTube als **„Nicht gelistet“** hochladen, dann findet es niemand außer euch.
- `kategorie`: `salsa`, `bachata`, `kochen` oder `koeln`.

## Zum Testen alle Tage sehen
Hänge `?alle=1` an die Adresse, z. B. `https://NAME.github.io/unsere-14-tage/?alle=1`.

## Lokal ansehen
Im Ordner ein Terminal öffnen und `python3 -m http.server` starten, dann http://localhost:8000 öffnen.

## Nach Änderungen
Die Versionsnummer an **drei Stellen** auf dieselbe neue Zahl setzen, damit Handys sicher die neue Version laden:
- `sw.js`: `const VERSION = 'v7';`
- `index.html`: `style.css?v=7` und `app.js?v=7`

Nach dem Hochladen 1 bis 2 Minuten warten, dann die Seite neu laden.
