export const mockBriefs = [
  {
    id: "brief-001",
    gameName: "Stellar Conquest",
    genre: "Strategy",
    platforms: ["PC", "Mobile"],
    status: "completed",
    createdAt: "2025-06-02T10:30:00Z",
    campaignType: "Launch",
    contentTypes: ["Ad Copy", "Social Posts", "Blog", "Email"],
    description: "An epic space strategy game where players build galactic empires.",
  },
  {
    id: "brief-002",
    gameName: "Shadow Legends RPG",
    genre: "RPG",
    platforms: ["iOS", "Android"],
    status: "completed",
    createdAt: "2025-06-01T14:20:00Z",
    campaignType: "Update",
    contentTypes: ["Ad Copy", "Social Posts", "Video Script"],
    description: "Dark fantasy RPG with epic boss battles and deep lore.",
  },
  {
    id: "brief-003",
    gameName: "Pixel Racers",
    genre: "Racing",
    platforms: ["PC", "Console"],
    status: "processing",
    createdAt: "2025-06-03T09:15:00Z",
    campaignType: "Seasonal",
    contentTypes: ["Social Posts", "Email"],
    description: "Retro-styled racing game with modern multiplayer features.",
  },
  {
    id: "brief-004",
    gameName: "Dungeon Crawlers Online",
    genre: "Action",
    platforms: ["PC"],
    status: "pending",
    createdAt: "2025-06-03T11:45:00Z",
    campaignType: "Event",
    contentTypes: ["Ad Copy", "Blog", "Video Script"],
    description: "Cooperative dungeon exploration with procedurally generated levels.",
  },
  {
    id: "brief-005",
    gameName: "Farm & Friends",
    genre: "Simulation",
    platforms: ["Mobile", "PC"],
    status: "failed",
    createdAt: "2025-05-30T16:00:00Z",
    campaignType: "Launch",
    contentTypes: ["Social Posts", "Email", "Blog"],
    description: "Relaxing farming simulator with social features and seasonal events.",
  },
  {
    id: "brief-006",
    gameName: "Neon Strike",
    genre: "FPS",
    platforms: ["PC", "Console"],
    status: "completed",
    createdAt: "2025-05-28T08:30:00Z",
    campaignType: "Update",
    contentTypes: ["Ad Copy", "Social Posts", "Video Script", "Blog"],
    description: "Cyberpunk FPS with neon-lit arenas and competitive ranked modes.",
  },
];

export const mockResults = {
  "brief-001": {
    id: "brief-001",
    gameName: "Stellar Conquest",
    genre: "Strategy",
    platforms: ["PC", "Mobile"],
    status: "completed",
    createdAt: "2025-06-02T10:30:00Z",
    campaignType: "Launch",
    completedAt: "2025-06-02T10:35:00Z",
    content: {
      adCopy: [
        {
          title: "Command the Galaxy",
          body: "Build your empire from a single outpost to a galactic superpower. Stellar Conquest combines deep strategic gameplay with stunning visuals — every decision shapes the fate of entire star systems. Ready to conquer the cosmos?",
          cta: "Play Now — Free to Start",
          platform: "Google Ads",
        },
        {
          title: "Your Empire Awaits",
          body: "From humble beginnings to galactic domination. Forge alliances, wage wars, and discover ancient technologies across 200+ unique star systems. The universe won't conquer itself.",
          cta: "Download Free Today",
          platform: "Facebook Ads",
        },
        {
          title: "Think Bigger. Think Galactic.",
          body: "Every choice matters in Stellar Conquest. Will you be a peaceful trader or a ruthless conqueror? Build fleets, research tech, and dominate the galaxy your way.",
          cta: "Start Your Conquest",
          platform: "Instagram Ads",
        },
      ],
      socialPosts: [
        {
          platform: "Twitter/X",
          content: "🚀 The galaxy isn't going to conquer itself.\n\nStellar Conquest is LIVE — build your empire, forge alliances, and dominate the cosmos.\n\n200+ star systems. Infinite strategies. One question: How far will you go?\n\n#StellarConquest #GameLaunch #StrategyGaming",
        },
        {
          platform: "Instagram",
          content: "✨ Welcome to the age of galactic empires.\n\nStellar Conquest drops TODAY — and the universe is yours for the taking. Every decision echoes across star systems. Every alliance could change everything.\n\nWho's ready to build their empire? 🌌\n\n#StellarConquest #GamingCommunity #StrategyGames #NewGameAlert",
        },
        {
          platform: "LinkedIn",
          content: "Excited to announce the launch of Stellar Conquest — our most ambitious strategy game to date.\n\nKey highlights:\n🔹 200+ procedurally influenced star systems\n🔹 Deep diplomatic & economic systems\n🔹 Cross-platform play (PC & Mobile)\n🔹 Built by a passionate team of 40+ developers\n\nStrategy gaming just leveled up. Available now on all platforms.",
        },
      ],
      blogArticle: {
        title: "Stellar Conquest Launch: Building the Galaxy You've Always Dreamed Of",
        excerpt: "After three years of development, Stellar Conquest is finally here. Discover how we built a strategy game that lets you truly feel like a galactic emperor.",
        body: `Today marks a milestone we've been working toward for over three years — Stellar Conquest is officially live.

When we set out to build Stellar Conquest, we had a simple but ambitious vision: create a strategy game where every decision truly matters. Not just in the moment, but across an entire galaxy of interconnected star systems, economies, and civilizations.

## What Makes Stellar Conquest Different?

Most strategy games give you a map and say "conquer it." We wanted something deeper. In Stellar Conquest, the galaxy is a living, breathing ecosystem:

- **Dynamic Economies**: Trade routes shift based on supply and demand. Block a key resource lane, and watch entire sectors adapt.
- **Emergent Diplomacy**: AI factions remember your actions. Betray an ally, and word spreads. Honor a treaty, and doors open.
- **Persistent Consequences**: Every war scar, every alliance, every trade deal shapes the galaxy permanently.

## Built for Every Strategist

Whether you prefer peaceful expansion, economic domination, military conquest, or diplomatic maneuvering — there's a path to victory that matches your playstyle.

## Cross-Platform, Cross-Play

Play on PC during your evening sessions and continue your empire on mobile during your commute. Your galaxy travels with you.

Ready to write your chapter in galactic history? Stellar Conquest is available now.`,
      },
      emailCopy: {
        subject: "🚀 Your Galaxy Awaits — Stellar Conquest is LIVE",
        preview: "Build your empire across 200+ star systems. Play free today.",
        body: `Commander,

The stars are calling — and today, you answer.

Stellar Conquest is officially live. After three years of development, we're thrilled to invite you into a galaxy where every decision shapes the fate of civilizations.

**What's waiting for you:**
• 200+ unique star systems to explore and conquer
• Deep strategic gameplay with real consequences  
• Cross-platform play — PC & Mobile
• Regular content updates planned monthly

**Launch Week Bonus:** All players who join this week receive the exclusive "Founder's Fleet" starter pack — 3 legendary ships + 10,000 bonus credits.

Your empire isn't going to build itself.

[PLAY NOW — FREE TO START]

Clear skies, Commander.
The Stellar Conquest Team`,
      },
      videoScript: {
        title: "Stellar Conquest — Official Launch Trailer Script",
        duration: "60 seconds",
        script: `[0-5s] FADE IN: Deep space. Stars slowly drift across a dark void.
NARRATOR (V.O.): "In the vastness of space..."

[5-15s] A small outpost appears, lights flickering to life on an asteroid.
NARRATOR: "...every empire begins with a single outpost."

[15-25s] TIME LAPSE: The outpost grows into a thriving space station. Ships begin docking. Trade routes light up like neural pathways.
NARRATOR: "But what you build... is entirely up to you."

[25-40s] MONTAGE: Fleet formations, diplomatic summits, economic dashboards, planetary colonization. Each scene more epic than the last.
NARRATOR: "Forge alliances. Command fleets. Shape economies. Every decision echoes across the galaxy."

[40-50s] CLIMAX: A massive space battle. Ships clash in stunning detail. Explosions light up the void.
NARRATOR: "The question isn't whether the galaxy will remember you..."

[50-58s] PULL BACK: The entire galaxy map, glowing with activity.
NARRATOR: "...it's what they'll remember."

[58-60s] LOGO REVEAL: "STELLAR CONQUEST" with tagline "Your Empire Awaits"
SUPER: "Available Now — Free to Play"`,
      },
    },
  },
};

// Generate results for brief-006 as well
mockResults["brief-006"] = {
  id: "brief-006",
  gameName: "Neon Strike",
  genre: "FPS",
  platforms: ["PC", "Console"],
  status: "completed",
  createdAt: "2025-05-28T08:30:00Z",
  campaignType: "Update",
  completedAt: "2025-05-28T08:36:00Z",
  content: {
    adCopy: [
      {
        title: "Season 4: Neon Uprising",
        body: "New maps. New weapons. New chaos. Neon Strike Season 4 drops with the biggest update yet — featuring the Uprising game mode, 3 neon-soaked arenas, and the devastating Plasma Railgun.",
        cta: "Update Now",
        platform: "Google Ads",
      },
      {
        title: "The Arena Evolved",
        body: "Neon Strike just got electrifying. Season 4 brings ranked overhaul, new legendary skins, and the most competitive gameplay yet. The neon never sleeps.",
        cta: "Jump In",
        platform: "Facebook Ads",
      },
    ],
    socialPosts: [
      {
        platform: "Twitter/X",
        content: "⚡ SEASON 4: NEON UPRISING is LIVE\n\n🔫 Plasma Railgun\n🗺️ 3 New Arenas\n🏆 Ranked 2.0\n🎨 20+ Legendary Skins\n\nThe neon burns brighter than ever. Update now.\n\n#NeonStrike #Season4 #FPS",
      },
    ],
    blogArticle: {
      title: "Neon Strike Season 4: Everything You Need to Know",
      excerpt: "Season 4 brings the biggest content drop in Neon Strike history. Here's the full breakdown.",
      body: "Season 4 of Neon Strike is our most ambitious update yet. Read on for the full details on new weapons, maps, ranked changes, and more.",
    },
    emailCopy: {
      subject: "⚡ Season 4 is HERE — Neon Strike Update",
      preview: "New maps, weapons, and ranked mode. Update now!",
      body: "Soldier, Neon Strike Season 4: Neon Uprising is live. Update your game to access all new content including the Plasma Railgun, 3 new arenas, and Ranked 2.0.",
    },
    videoScript: {
      title: "Season 4: Neon Uprising — Trailer Script",
      duration: "30 seconds",
      script: "[0-10s] Quick cuts of neon-lit combat. [10-20s] New weapon reveals. [20-30s] Logo and CTA.",
    },
  },
};

// Simulated brief submission
export function simulateSubmission(briefData) {
  return new Promise((resolve) => {
    const id = `brief-${String(Date.now()).slice(-6)}`;
    setTimeout(() => {
      resolve({
        id,
        ...briefData,
        status: "completed",
        createdAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      });
    }, 5000);
  });
}

export const genreOptions = [
  "Action", "Adventure", "RPG", "Strategy", "Simulation",
  "Sports", "Racing", "Puzzle", "FPS", "MOBA",
  "Battle Royale", "Horror", "Platformer", "Sandbox",
];

export const platformOptions = ["PC", "Console", "iOS", "Android", "Mobile", "Web"];

export const campaignTypes = ["Launch", "Update", "Seasonal", "Event", "Re-engagement"];

export const contentTypeOptions = [
  "Ad Copy", "Social Posts", "Blog", "Email", "Video Script",
];

export const toneOptions = [
  "Exciting", "Professional", "Playful", "Epic", "Mysterious", "Casual", "Urgent",
];

export const regionOptions = [
  "Global", "North America", "Europe", "Asia Pacific",
  "Latin America", "Middle East", "Southeast Asia",
];

export const dashboardStats = {
  totalBriefs: mockBriefs.length,
  inProgress: mockBriefs.filter((b) => b.status === "processing" || b.status === "pending").length,
  completed: mockBriefs.filter((b) => b.status === "completed").length,
  successRate: Math.round(
    (mockBriefs.filter((b) => b.status === "completed").length /
      mockBriefs.filter((b) => b.status !== "processing" && b.status !== "pending").length) *
      100
  ),
};
