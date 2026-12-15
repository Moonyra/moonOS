import { useState } from "react";
import avatar from "../../assets/discord-avatar.jpg";
import banner from "../../assets/discord-banner.jpg";
import { activityText, statusInfo, useLanyard } from "../../hooks/useLanyard";

const DISCORD_NAME = "moony.rae";

const hobbies = ["💻 Coding", "🎧 Music", "🕹️ Gaming", "🎹 Piano", "🌌 VRChat", "🎨 Anime"];

const favs = [
  { emoji: "🗺️", label: "Countries", value: "Japan, Spain, Germany" },
  { emoji: "🥤", label: "Drinks", value: "Zero Monster, Sprite, Fanta, Cola, Water" },
  { emoji: "📺", label: "Anime", value: "Call of the Night, TenSura, Bocchi The Rock, One Piece" },
  { emoji: "🗣️", label: "Languages", value: "German, English" },
  { emoji: "🍝", label: "Food", value: "Baked Potatoes, Spaghetti Bolognese" },
  { emoji: "🎮", label: "Games", value: "VRChat, osu!, Minecraft" },
];

const repos = [
  { emoji: "🔊", name: "VRChatSoundboard", lang: "Python", description: "Soundboard for VRChat with collections, hotkeys and automatic OSC chatbox messages." },
  { emoji: "🥽", name: "VRLinks", lang: "Python", description: "Keeps your website links organized so you can copy them in VR with one click." },
  { emoji: "🌐", name: "VrcPresence", lang: "C#", description: "Discord Rich Presence for VRChat: world, instance, player count and a \"View World\" button." },
  { emoji: "🎵", name: "OsuBeatmapUpdater", lang: "C#", description: "Finds outdated beatmaps in your osu!lazer library and downloads the updated sets." },
  { emoji: "🎣", name: "AdvancedFishing-Plugin", lang: "Java", description: "Minecraft plugin with unique fish, traits, sizes, levels and an economy." },
  { emoji: "🌙", name: "Veilkeeper-DiscordBOT", lang: "Java", description: "Discord bot with points, dreamy role progression and little fun features." },
  { emoji: "🖥️", name: "moonOS", lang: "TypeScript", description: "This desktop! A portfolio that feels like a tiny operating system." },
];

const langColor: Record<string, string> = {
  Python: "bg-[#3572a5]",
  "C#": "bg-[#178600]",
  Java: "bg-[#b07219]",
  TypeScript: "bg-[#3178c6]",
};

const socials = [
  { emoji: "🐙", name: "GitHub", handle: "@Moonyra", url: "https://github.com/Moonyra" },
  { emoji: "🎧", name: "Spotify", handle: "@Moonyra", url: "https://open.spotify.com/user/mfnzqlxo89yv3uvna2f5th253" },
];

export default function AboutApp() {
  const [kopiert, setKopiert] = useState(false);
  const lanyard = useLanyard();
  // No data (no ID configured, not on the Lanyard server, or still loading): grey dot instead of a fake status.
  const status = lanyard.data
    ? statusInfo[lanyard.data.discord_status]
    : { label: lanyard.loading ? "Lade Status…" : "Status nicht verfügbar", color: "bg-[#4e5058]" };
  const aktivitaet = lanyard.data ? activityText(lanyard.data) : null;

  async function nameKopieren() {
    try {
      await navigator.clipboard.writeText(DISCORD_NAME);
      setKopiert(true);
      window.setTimeout(() => setKopiert(false), 1800);
    } catch {
      // Clipboard can be blocked by the browser; the name stays visible anyway.
    }
  }

  return (
    <div className="min-h-full bg-[#111214] text-[#f2f3f5]">
      {/* banner */}
      <div className="h-32 overflow-hidden sm:h-40">
        <img className="h-full w-full object-cover object-[center_30%]" src={banner} alt="" aria-hidden="true" />
      </div>

      <div className="space-y-5 px-6 pb-7">
        {/* avatar + name */}
        <div className="flex items-end gap-4">
          <div className="relative -mt-12 shrink-0">
            <img className="h-24 w-24 rounded-full border-[6px] border-[#111214] object-cover object-top" src={avatar} alt="Moonys Profilbild" />
            <span className={`absolute bottom-1.5 right-1.5 h-5 w-5 rounded-full border-4 border-[#111214] ${status.color}`} title={status.label} />
          </div>
          <div className="min-w-0 pb-1">
            <h2 className="text-2xl font-bold tracking-tight">Moonyra</h2>
            <p className="text-sm text-[#b5bac1]">{DISCORD_NAME} • Developer • Creator • Dreamer</p>
            {(lanyard.configured || import.meta.env.DEV) && (
              <p className="mt-1 truncate text-xs text-[#b5bac1]" title={aktivitaet ?? undefined}>
                <span className="font-semibold text-[#dbdee1]">{status.label}</span>
                {import.meta.env.DEV && !lanyard.configured && <> · DISCORD_USER_ID in src/data/desktop.ts fehlt</>}
                {import.meta.env.DEV && lanyard.error === "user_not_monitored" && <> · Lanyard: Account ist nicht auf discord.gg/lanyard</>}
                {aktivitaet && <> · {aktivitaet}</>}
              </p>
            )}
          </div>
        </div>

        <p className="rounded-xl bg-[#1e1f22] p-4 leading-6 text-[#dbdee1]">
          A little more about me, my hobbies and the things I enjoy ✨
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-xl bg-[#1e1f22] p-4">
            <h3 className="mb-3 font-bold">👤 Me</h3>
            <div className="space-y-2 text-sm text-[#b5bac1]">
              <p>🎂 <strong className="text-[#f2f3f5]">Age:</strong> 18 years</p>
              <p>
                💬 <strong className="text-[#f2f3f5]">Discord:</strong>{" "}
                <button className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[#dbdee1] transition hover:bg-[#5865f2]/40" onClick={nameKopieren} title="Discord-Namen kopieren">
                  {kopiert ? "✅ kopiert!" : `@${DISCORD_NAME}`}
                </button>
              </p>
              <p>🌍 <strong className="text-[#f2f3f5]">Nationality:</strong> German</p>
              <p>🕕 <strong className="text-[#f2f3f5]">Timezone:</strong> CET/CEST</p>
            </div>
          </section>

          <section className="rounded-xl bg-[#1e1f22] p-4">
            <h3 className="mb-3 font-bold">🎯 Hobbies</h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-[#b5bac1]">
              {hobbies.map((hobby) => (
                <span className="rounded-lg bg-[#2b2d31] px-3 py-2" key={hobby}>{hobby}</span>
              ))}
            </div>
          </section>
        </div>

        <section className="rounded-xl bg-[#1e1f22] p-4">
          <h3 className="mb-3 font-bold">⭐ Favs <span className="font-normal text-[#b5bac1]">(in order)</span></h3>
          <div className="grid gap-2 text-sm leading-5 text-[#b5bac1]">
            {favs.map(({ emoji, label, value }) => (
              <p key={label}>{emoji} <strong className="text-[#f2f3f5]">{label}:</strong> {value}</p>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-[#1e1f22] p-4">
          <h3 className="mb-3 font-bold">📦 Repos</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {repos.map(({ emoji, name, lang, description }) => (
              <a
                className="group flex flex-col rounded-lg bg-[#2b2d31] p-3 transition hover:-translate-y-0.5 hover:bg-[#35373c]"
                href={`https://github.com/Moonyra/${name}`}
                target="_blank"
                rel="noreferrer"
                key={name}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[#f2f3f5] group-hover:underline">{emoji} {name}</span>
                  <span className="shrink-0 text-xs text-[#949ba4] transition group-hover:text-[#dbdee1]">↗</span>
                </span>
                <span className="mt-1 flex-1 text-xs leading-5 text-[#b5bac1]">{description}</span>
                <span className="mt-2 flex items-center gap-1.5 text-[11px] text-[#949ba4]">
                  <span className={`h-2.5 w-2.5 rounded-full ${langColor[lang] ?? "bg-[#80848e]"}`} />
                  {lang}
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-[#1e1f22] p-4">
          <h3 className="mb-3 font-bold">🔗 Socials</h3>
          <div className="flex flex-wrap gap-2">
            {socials.map(({ emoji, name, handle, url }) => (
              <a className="flex items-center gap-2 rounded-lg bg-[#2b2d31] px-3 py-2 text-sm transition hover:bg-[#5865f2]/40" href={url} target="_blank" rel="noreferrer" key={name}>
                <span>{emoji}</span>
                <span className="font-semibold text-[#f2f3f5]">{name}</span>
                <span className="text-[#949ba4]">{handle}</span>
              </a>
            ))}
            <button className="flex items-center gap-2 rounded-lg bg-[#2b2d31] px-3 py-2 text-sm transition hover:bg-[#5865f2]/40" onClick={nameKopieren} title="Discord-Namen kopieren">
              <span>💬</span>
              <span className="font-semibold text-[#f2f3f5]">Discord</span>
              <span className="text-[#949ba4]">{kopiert ? "kopiert!" : DISCORD_NAME}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
