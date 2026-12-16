// ─────────────────────────────────────────────────────────────────────────────
//  Alle Sätze der Seite an einem Ort. Einfach die Texte in "…" ändern.
//
//  • Platzhalter in {geschweiften Klammern} werden automatisch ersetzt,
//    z. B. {name} → Name aus dem Gästebuch. Bitte drin lassen.
//  • Listen (in [ … ]) darfst du beliebig verlängern oder kürzen.
//  • Projekt-Beschreibungen stehen in src/data/projects.ts.
// ─────────────────────────────────────────────────────────────────────────────

export const texte = {
  about: {
    tagline: "Developer • Creator • Dreamer",
    intro: "A little more about me, myself and I",
    statusLaedt: "Loading status…",
    statusNichtVerfuegbar: "Status not available",
  },

  projects: {
    titel: "Things I've built.",
    untertitel: "A collection of projects, experiments and things I've spent some of my time on.",
  },

  github: {
    titel: "My code & projects.",
    // Wird nur gezeigt, falls GitHub keine Bio liefert.
    ersatzBio: "Most of my coding projects end up on GitHub.",
    button: "Visit my GitHub",
  },

  skills: {
    titel: "My tools.",
  },

  music: {
    untertitel: "My music taste ♡",
    musikvideosUntertitel: "Music videos I love",
    geradeGehoert: "Currently listening",
    nichtsLaeuft: "Nothing playing currently :(",
  },

  guestbook: {
    titel: "Leave a little note.",
    untertitel: "Say hello with your name, pronouns and a short message.",
    nachrichtPlatzhalter: "Write a short message...",
    button: "Sign the guestbook",
    leer: "No messages yet.",
  },

  settings: {
    themeUntertitel: "Choose a theme for your desktop.",
    wallpaperUntertitel: "Pick a background. Tip: right-click the desktop for quick access.",
  },

  terminal: {
    begruessung: ["moonOS Terminal [Version 1.0]", 'Type "help" to see available commands.'],
    platzhalter: "type a command...",
    // Für den Befehl "fortune": eine Zeile wird zufällig ausgewählt.
    fortunes: [
      "Small steps still move you forward.",
      "Any sufficiently advanced bug is indistinguishable from a feature.",
      "Make something today that your future self will enjoy.",
      "The best interface is the one that feels like home.",
      "Keep creating weird little things. They often become the most memorable.",
    ],
  },

  boot: {
    kicker: "A new day, a new session",
    titel: "Waking up your world",
    untertitel: "Getting your little corner of the internet ready.",
    fusszeile: "KERNEL 1.0.0-MOONOS · SESSION INITIALIZING",
    // Log-Zeilen beim Starten. "status" steht über dem Ladebalken.
    // Zeilen mit "[ WAIT ]" dauern etwas länger und lassen den Balken kurz stehen.
    log: [
      { status: "Starting session", meldung: "[  OK  ] moonOS session started" },
      { status: "Loading desktop", meldung: "[  OK  ] Loading desktop interface" },
      { status: "Waiting for browser", meldung: "[ WAIT ] Waiting for browser resources" },
      { status: "Preparing workspace", meldung: "[  OK  ] Preparing desktop workspace" },
      { status: "Restoring local data", meldung: "[  OK  ] Reading guestbook from local storage" },
      { status: "Checking local data", meldung: "[ WAIT ] Checking saved browser data" },
      { status: "Loading desktop media", meldung: "[  OK  ] Preparing background media" },
      { status: "Checking connection", meldung: "[  OK  ] Browser connection checked" },
      { status: "Finishing setup", meldung: "[ WAIT ] Waiting for interface to finish loading" },
      { status: "Desktop ready", meldung: "[  OK  ] moonOS desktop is ready" },
    ],
  },

  shutdown: {
    kicker: "Until next time",
    titel: "Going to sleep..",
    untertitel: "Saving your session and tucking everything in.",
    fusszeile: "SYNCING SESSION · SAFE TO POWER OFF",
    log: [
      { status: "Closing windows", meldung: "[  OK  ] Closing open desktop windows" },
      { status: "Saving local data", meldung: "[  OK  ] Guestbook changes saved by browser" },
      { status: "Finishing browser tasks", meldung: "[ WAIT ] Waiting for browser tasks to finish" },
      { status: "Stopping desktop", meldung: "[  OK  ] Stopping desktop animations" },
      { status: "Releasing interface", meldung: "[  OK  ] Releasing desktop interface" },
      { status: "Closing session", meldung: "[ WAIT ] Closing moonOS session" },
      { status: "Session closed", meldung: "[  OK  ] moonOS session ended" },
    ],
  },

  // Benachrichtigungen unten rechts.
  benachrichtigungen: {
    willkommen: { titel: "Welcome to moonOS!", text: "Open apps from the taskbar or right-click the desktop for options." },
    willkommenZurueck: { titel: "Welcome back to moonOS!", text: "Your windows are right where you left them." },
    gaestebuchDanke: { titel: "Thanks, {name}!", text: "Your note was added to the guestbook." },
    hoertGerade: { titel: "Moonyra is listening to", text: "{song} – {artist}" },
    jetztOnline: "Moonyra is now online",
    jetztOffline: "Moonyra went offline",
    jetztAbwesend: "Moonyra is now away",
    jetztNichtStoeren: "Moonyra is now on do not disturb",
    offline: { titel: "You're offline", text: "Some live features (GitHub, Discord) are paused." },
    wiederOnline: { titel: "Back online", text: "Connection restored." },
  },
};

// Ersetzt {platzhalter} in einem Text, z. B. fuellen("Hi {name}", { name: "Moony" }).
export function fuellen(text: string, werte: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (ganz, schluessel: string) => werte[schluessel] ?? ganz);
}
