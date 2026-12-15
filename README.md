# moonOS Desktop

moonOS Desktop ist Moonyras interaktive Portfolio-Seite im Stil eines kleinen
persönlichen Betriebssystems. Statt einer klassischen Landingpage kannst du
Fenster öffnen, verschieben, minimieren, maximieren und in der Größe ändern.

## Funktionen

### Desktop

- Fenstersystem mit Ziehen, Größe ändern, Minimieren und Maximieren
  (auch per Doppelklick auf die Titelleiste)
- Taskleiste wie bei einem echten OS: Klick öffnet, holt nach vorne oder
  minimiert das aktive Fenster
- Offene Fenster, Positionen, Größen und Reihenfolge werden gespeichert und
  beim nächsten Besuch wiederhergestellt
- Rechtsklick-Menü auf dem Desktop: Hintergrund, Theme, Apps öffnen, alle
  Fenster minimieren/schließen, Anordnung zurücksetzen
- Wallpaper-Auswahl: Moonlight (Video), Duo, Moonyra, Nebula und Midnight
- Themes: DarkPurple, Blossom, Darkblue und Dark (werden gespeichert)
- Benachrichtigungen, z. B. Begrüßung, Gästebuch, Online/Offline sowie
  Discord-Status und Songwechsel
- Taskleiste mit Uhrzeit, Online-Status, CPU-/RAM-Anzeige und echter
  Mondphase (Klick für Details)
- Animierter Start- und Herunterfahr-Bildschirm
- Mobile Ansicht: Fenster im Vollbild, scrollbare Taskleiste

### Apps

- **About me**: Discord-Profilkarte mit Banner, Live-Status, Hobbys, Favs,
  Repos und Socials
- **Projects**: öffentliche und private Projekte mit Links zu GitHub
- **GitHub**: Live-Daten von GitHub (Profil, Repos, letzte Aktivität,
  Contribution-Grafik)
- **Skills**
- **Music Player**: Spotify-Profil, „Gerade gehört“ live über Discord,
  Lieblingsgenres, -artists und Musikvideos
- **Guestbook**: Name (max. 15 Zeichen), Pronomen (max. 10 Zeichen) und
  Nachricht (max. 150 Zeichen), lokal im Browser gespeichert
- **Settings**: Theme und Wallpaper
- **Terminal**: `help`, `apps`, `open`, `close`, `matrix`, `neofetch`,
  `fortune`, `moon` und `clear`, mit Befehlsverlauf über ↑/↓

## Entwicklung

```bash
npm install
npm run dev      # Entwicklungsserver
npm run build    # Produktions-Build nach dist/
npm run lint
```

## Live-Daten einrichten

**Discord-Status und „Gerade gehört“** laufen über
[Lanyard](https://github.com/Phineas/lanyard):

1. Mit dem Discord-Account dem Lanyard-Server beitreten: discord.gg/lanyard
2. Die Discord-Benutzer-ID in `src/data/desktop.ts` bei `DISCORD_USER_ID`
   eintragen (Discord → Einstellungen → Erweitert → Entwicklermodus, dann
   Rechtsklick aufs Profil → „Benutzer-ID kopieren“)
3. Prüfen: `https://api.lanyard.rest/v1/users/<ID>` muss `"success": true`
   liefern

Ohne Lanyard zeigt das About-Fenster „Status nicht verfügbar“; beim lokalen
Entwickeln steht dort zusätzlich der Grund.

**GitHub** braucht keinen Schlüssel. Der Benutzername steht in
`src/hooks/useGithub.ts` (`GITHUB_USER`). Weil die öffentliche API nur
60 Anfragen pro Stunde erlaubt, werden die Daten 10 Minuten im Browser
zwischengespeichert.

## Projektstruktur

- `src/App.tsx`: Desktop-Zustand, Fenstersystem und Taskleiste
- `src/components/`: Desktop-Komponenten (Wallpaper, Rechtsklick-Menü,
  Benachrichtigungen, Mondphase, Start-/Shutdown-Sequenz …)
- `src/components/apps/`: Inhalte der einzelnen Fenster-Apps
- `src/data/desktop.ts`: App-Registry, Themes, Wallpaper, Discord-ID und
  gemeinsame Typen
- `src/data/projects.ts`: Projektliste (genutzt von Projects und GitHub)
- `src/hooks/`: Lanyard (Discord), GitHub und System-Benachrichtigungen
- `src/lib/`: Mondphasen-Berechnung und Benachrichtigungs-Store
- `src/assets/`: Medien (Videos, Bilder)
- `public/`: Favicon

## Tech-Stack

- React 19 (mit React Compiler)
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Lanyard API und GitHub REST API

**MOSTLY MADE BY AI AS A FUN PROJECT!**
