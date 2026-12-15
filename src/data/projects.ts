// Shared by the Projects app and the GitHub app (as fallback descriptions for repos).
export type Project = {
  icon: string;
  name: string;
  type: string;
  description: string;
  tech: string[];
  // Public GitHub repo name; private projects have no link.
  repo?: string;
  demo?: string;
};

export const projects: Project[] = [
  {
    icon: "🔊",
    name: "VRChatSoundboard",
    type: "Application",
    description: "A soundboard for VRChat with collections, pages, hotkeys and automatic OSC chatbox messages when a sound plays.",
    tech: ["Python", "OSC"],
    repo: "VRChatSoundboard",
  },
  {
    icon: "🥽",
    name: "VRLinks",
    type: "Application",
    description: "Stores website links in collections so you can copy them in VR with one click, including YouTube thumbnails and search.",
    tech: ["Python"],
    repo: "VRLinks",
  },
  {
    icon: "🌐",
    name: "VrcPresence",
    type: "Application",
    description: "Discord Rich Presence for VRChat: shows world, status, instance type, player count and a \"View World\" button.",
    tech: ["C#", "Discord RPC"],
    repo: "VrcPresence",
  },
  {
    icon: "🎵",
    name: "OsuBeatmapUpdater",
    type: "Desktop Tool",
    description: "Checks your local osu!lazer library for outdated beatmaps and downloads the updated sets as .osz files.",
    tech: ["C#", "WPF", ".NET"],
    repo: "OsuBeatmapUpdater",
  },
  {
    icon: "🎣",
    name: "AdvancedFishing",
    type: "Minecraft Plugin",
    description: "Expands vanilla fishing with unique fish, traits like Shiny or Ancient, sizes, levels and an economy.",
    tech: ["Java", "Paper"],
    repo: "AdvancedFishing-Plugin",
  },
  {
    icon: "🌙",
    name: "Veilkeeper",
    type: "Discord Bot",
    description: "A Discord bot with an activity-based points system, dreamy role progression and little fun features.",
    tech: ["Java", "JDA", "MySQL"],
    repo: "Veilkeeper-DiscordBOT",
  },
  {
    icon: "🖥️",
    name: "moonOS",
    type: "Web Development",
    description: "This portfolio! An interactive desktop environment instead of a traditional website.",
    tech: ["React", "TypeScript", "Tailwind", "Vite"],
    repo: "moonOS",
    demo: "https://moonyra.github.io/moonOS/",
  },
  {
    icon: "🛡️",
    name: "Backrooms",
    type: "Discord Bot",
    description: "A custom Discord bot built for exploration of the Backrooms.",
    tech: ["Java", "JDA"],
  },
  {
    icon: "⛏️",
    name: "DreamveilSMP",
    type: "Minecraft Plugins",
    description: "A Minecraft SMP with custom features and plugins created specifically for the server.",
    tech: ["Java", "Paper"],
  },
];
