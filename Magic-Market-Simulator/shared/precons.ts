export interface Precon {
  slug: string;
  name: string;
  commander: string;
  commanderImageUrl: string;
  description: string;
  powerLevel: string;
  setName: string;
  setCode: string;
  releaseDate: string;
  deckCheckUrl: string;
}

export const PRECONS: Precon[] = [
  {
    slug: "blight-curse",
    name: "Blight Curse",
    commander: "Auntie Ool, Cursewretch",
    commanderImageUrl: "https://cards.scryfall.io/large/front/9/a/9a2e4252-9fbc-4d43-8935-db2cafaa7b5f.jpg?1768940605",
    description: "-1/-1 drain, unleash creature combos",
    powerLevel: "5.5 - 6.0",
    setName: "Lorwyn Eclipsed Commander",
    setCode: "ECC",
    releaseDate: "Jan 22, 2026",
    deckCheckUrl: "https://deckcheck.co/deck/blight-curse"
  },
  {
    slug: "dance-of-the-elements",
    name: "Dance of the Elements",
    commander: "Ashling, the Limitless",
    commanderImageUrl: "https://cards.scryfall.io/large/front/5/9/5924c01f-2815-4e37-b700-3ba6cc81e0e4.jpg?1768940591",
    description: "Summon huge elementals, sacrifice and duplicate",
    powerLevel: "4.5 - 5.0",
    setName: "Lorwyn Eclipsed Commander",
    setCode: "ECC",
    releaseDate: "Jan 22, 2026",
    deckCheckUrl: "https://deckcheck.co/deck/dance-of-the-elements"
  },
  {
    slug: "counter-intelligence",
    name: "Counter Intelligence",
    commander: "Inspirit, Flagship Vessel",
    commanderImageUrl: "https://cards.scryfall.io/large/front/4/6/46900ec7-eb18-45c4-8e90-a48b665cfdee.jpg?1754673464",
    description: "Boost artifacts, proliferate counters",
    powerLevel: "4.5 - 5.0",
    setName: "Edge of Eternities Commander",
    setCode: "EOC",
    releaseDate: "Jul 31, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/counter-intelligence"
  },
  {
    slug: "world-shaper",
    name: "World Shaper",
    commander: "Hearthhull, the Worldseed",
    commanderImageUrl: "https://cards.scryfall.io/large/front/6/b/6b913e79-a9f6-44d4-bb37-c4f6f66b8151.jpg?1754673442",
    description: "Sacrifice lands, grow back stronger",
    powerLevel: "4.5 - 5.0",
    setName: "Edge of Eternities Commander",
    setCode: "EOC",
    releaseDate: "Jul 31, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/world-shaper"
  },
  {
    slug: "counter-blitz",
    name: "Counter Blitz",
    commander: "Tidus, Yuna's Guardian",
    commanderImageUrl: "https://cards.scryfall.io/large/front/2/c/2cfd4494-346c-4cbc-8072-e267254cefcc.jpg?1752052930",
    description: "Add counters, pass them around",
    powerLevel: "4.5 - 5.0",
    setName: "Final Fantasy Commander",
    setCode: "FIC",
    releaseDate: "Jun 12, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/counter-blitz"
  },
  {
    slug: "scions-spellcraft",
    name: "Scions & Spellcraft",
    commander: "Y'shtola, Night's Blessed",
    commanderImageUrl: "https://cards.scryfall.io/large/front/c/7/c7f2c2d5-e052-49e8-b5de-712858c2ea78.jpg?1752052932",
    description: "Be a master caster, card advantage and control",
    powerLevel: "5.0 - 5.5",
    setName: "Final Fantasy Commander",
    setCode: "FIC",
    releaseDate: "Jun 12, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/scions-spellcraft"
  },
  {
    slug: "revival-trance",
    name: "Revival Trance",
    commander: "Terra, Herald of Hope",
    commanderImageUrl: "https://cards.scryfall.io/large/front/5/a/5aa1a2d7-6133-41a9-9662-9008d1309935.jpg?1752052929",
    description: "Fill your graveyard, revive your fallen heroes",
    powerLevel: "4.0 - 4.5",
    setName: "Final Fantasy Commander",
    setCode: "FIC",
    releaseDate: "Jun 12, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/revival-trance"
  },
  {
    slug: "limit-break",
    name: "Limit Break",
    commander: "Cloud, Ex-SOLDIER",
    commanderImageUrl: "https://cards.scryfall.io/large/front/0/7/07b4e4f8-6a31-4533-be51-668ce3ddc84f.jpg?1752052926",
    description: "Equip weapons, raise your stats past 7 power",
    powerLevel: "5.0 - 5.5",
    setName: "Final Fantasy Commander",
    setCode: "FIC",
    releaseDate: "Jun 12, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/limit-break"
  },
  {
    slug: "temur-roar",
    name: "Temur Roar",
    commander: "Eshki, Temur's Roar",
    commanderImageUrl: "https://cards.scryfall.io/large/front/f/f/ff9aa863-8773-452d-946c-ae334c632e11.jpg?1745970953",
    description: "Ramp mana, summon dragons",
    powerLevel: "4.5 - 5.0",
    setName: "Tarkir: Dragonstorm Commander",
    setCode: "TDC",
    releaseDate: "Apr 10, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/temur-roar"
  },
  {
    slug: "abzan-armor",
    name: "Abzan Armor",
    commander: "Felothar the Steadfast",
    commanderImageUrl: "https://cards.scryfall.io/large/front/2/c/2c3549f6-25df-4ea7-84ad-922ccd4af6b2.jpg?1745970956",
    description: "Play defenders, turn toughness into power",
    powerLevel: "4.5 - 5.0",
    setName: "Tarkir: Dragonstorm Commander",
    setCode: "TDC",
    releaseDate: "Apr 10, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/abzan-armor"
  },
  {
    slug: "jeskai-striker",
    name: "Jeskai Striker",
    commander: "Shiko and Narset, Unified",
    commanderImageUrl: "https://cards.scryfall.io/large/front/5/a/5a42fc7d-52ac-4e95-9e04-8f8fa7f687c8.jpg?1745970975",
    description: "Cast extra spells, flurry spell effects",
    powerLevel: "5.5 - 6.0",
    setName: "Tarkir: Dragonstorm Commander",
    setCode: "TDC",
    releaseDate: "Apr 10, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/jeskai-striker"
  },
  {
    slug: "mardu-surge",
    name: "Mardu Surge",
    commander: "Zurgo Stormrender",
    commanderImageUrl: "https://cards.scryfall.io/large/front/d/c/dc8eb325-75c9-4331-830d-3f7d62d77290.jpg?1745970988",
    description: "Make attacker tokens, Sacrifice them for value",
    powerLevel: "5.0 - 5.5",
    setName: "Tarkir: Dragonstorm Commander",
    setCode: "TDC",
    releaseDate: "Apr 10, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/mardu-surge"
  },
  {
    slug: "sultai-arisen",
    name: "Sultai Arisen",
    commander: "Kotis, Sibsig Champion",
    commanderImageUrl: "https://cards.scryfall.io/large/front/b/9/b9ea2e9c-c1c7-4870-877a-023118909f56.jpg?1745970960",
    description: "Fill the graveyard, return with zombie druids",
    powerLevel: "4.0 - 4.5",
    setName: "Tarkir: Dragonstorm Commander",
    setCode: "TDC",
    releaseDate: "Apr 10, 2025",
    deckCheckUrl: "https://deckcheck.co/deck/sultai-arisen"
  },
  {
    slug: "creative-energy",
    name: "Creative Energy",
    commander: "Satya, Aetherflux Genius",
    commanderImageUrl: "https://cards.scryfall.io/large/front/3/b/3b964bbe-54cc-425c-9cc6-c877f82af7ba.jpg?1727175658",
    description: "Energy counters, powerful payoffs",
    powerLevel: "5.0 - 5.5",
    setName: "Modern Horizons 3 Commander",
    setCode: "M3C",
    releaseDate: "Jun 13, 2024",
    deckCheckUrl: "https://deckcheck.co/deck/creative-energy"
  },
  {
    slug: "eldrazi-incursion",
    name: "Eldrazi Incursion",
    commander: "Ulalek, Fused Atrocity",
    commanderImageUrl: "https://cards.scryfall.io/large/front/f/d/fdad1b0e-d3cc-4d76-ae7e-fee12558cf2c.jpg?1735676761",
    description: "Start small, eldrazi smash",
    powerLevel: "4.5 - 5.0",
    setName: "Modern Horizons 3 Commander",
    setCode: "M3C",
    releaseDate: "Jun 13, 2024",
    deckCheckUrl: "https://deckcheck.co/deck/eldrazi-incursion"
  },
  {
    slug: "squirreled-away",
    name: "Squirreled Away",
    commander: "Hazel of the Rootbloom",
    commanderImageUrl: "https://cards.scryfall.io/large/front/1/2/1269ca79-907e-4932-9e77-a9a5d2929060.jpg?1721428131",
    description: "Hoard tokens, squirrels",
    powerLevel: "5.0 - 5.5",
    setName: "Bloomburrow Commander",
    setCode: "BLC",
    releaseDate: "Aug 1, 2024",
    deckCheckUrl: "https://deckcheck.co/deck/squirreled-away"
  },
  {
    slug: "quick-draw",
    name: "Quick Draw",
    commander: "Stella Lee, Wild Card",
    commanderImageUrl: "https://cards.scryfall.io/large/front/2/a/2a8a7696-b5d9-4378-9d5c-2c9007e4df63.jpg?1714110409",
    description: "Sling multiple spells, unleash big turns",
    powerLevel: "5.0 - 5.5",
    setName: "Outlaws of Thunder Junction Commander",
    setCode: "OTC",
    releaseDate: "Apr 18, 2024",
    deckCheckUrl: "https://deckcheck.co/deck/quick-draw"
  },
  {
    slug: "most-wanted",
    name: "Most Wanted",
    commander: "Olivia, Opulent Outlaw",
    commanderImageUrl: "https://cards.scryfall.io/large/front/5/5/55e6c31b-f9e9-4e42-a875-985d99300d9d.jpg?1714110406",
    description: "Earn treasure, buy outlaws",
    powerLevel: "5.0 - 5.5",
    setName: "Outlaws of Thunder Junction Commander",
    setCode: "OTC",
    releaseDate: "Apr 18, 2024",
    deckCheckUrl: "https://deckcheck.co/deck/most-wanted"
  },
  {
    slug: "endless-punishment",
    name: "Endless Punishment",
    commander: "Valgavoth, Harrower of Souls",
    commanderImageUrl: "https://cards.scryfall.io/large/front/8/d/8d7c1f6c-af45-4449-8cf8-e13830b3df8a.jpg?1726596807",
    description: "Punish your opponents, make them pay",
    powerLevel: "4.5 - 5.0",
    setName: "Duskmourn: House of Horror Commander",
    setCode: "DSC",
    releaseDate: "Sep 26, 2024",
    deckCheckUrl: "https://deckcheck.co/deck/endless-punishment"
  },
  {
    slug: "jump-scare",
    name: "Jump Scare!",
    commander: "Zimone, Mystery Unraveler",
    commanderImageUrl: "https://cards.scryfall.io/large/front/3/0/30f23588-5064-48d9-a271-039df757f8d2.jpg?1726596680",
    description: "Tricky instants, mysterious face-down cards",
    powerLevel: "5.0 - 5.5",
    setName: "Duskmourn: House of Horror Commander",
    setCode: "DSC",
    releaseDate: "Sep 26, 2024",
    deckCheckUrl: "https://deckcheck.co/deck/jump-scare"
  }
];

export function getPreconBySlug(slug: string): Precon | undefined {
  return PRECONS.find(p => p.slug === slug);
}
