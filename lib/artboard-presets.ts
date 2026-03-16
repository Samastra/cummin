export interface ArtboardPreset {
  id: string;
  name: string;
  category: string;
  width: number;
  height: number;
  maxCount?: number;
}

export const ARTBOARD_PRESETS: ArtboardPreset[] = [
  // Apple App Store — iPhone
  {
    id: "iphone-6-9",
    name: 'iPhone 6.9"',
    category: "App Store",
    width: 1320,
    height: 2868,
    maxCount: 10,
  },
  {
    id: "iphone-6-7",
    name: 'iPhone 6.7"',
    category: "App Store",
    width: 1290,
    height: 2796,
    maxCount: 10,
  },
  {
    id: "iphone-6-5",
    name: 'iPhone 6.5"',
    category: "App Store",
    width: 1284,
    height: 2778,
    maxCount: 10,
  },
  {
    id: "iphone-6-1",
    name: 'iPhone 6.1"',
    category: "App Store",
    width: 1179,
    height: 2556,
    maxCount: 10,
  },

  // Apple App Store — iPad
  {
    id: "ipad-13",
    name: 'iPad 13"',
    category: "App Store",
    width: 2064,
    height: 2752,
    maxCount: 10,
  },
  {
    id: "ipad-11",
    name: 'iPad 11"',
    category: "App Store",
    width: 1668,
    height: 2388,
    maxCount: 10,
  },

  // Product Hunt
  {
    id: "product-hunt",
    name: "Gallery Image",
    category: "Product Hunt",
    width: 1270,
    height: 760,
    maxCount: 8,
  },

  // Social / Marketing
  {
    id: "twitter-post",
    name: "Twitter/X Post",
    category: "Social Media",
    width: 1200,
    height: 675,
  },
  {
    id: "instagram-post",
    name: "Instagram Post",
    category: "Social Media",
    width: 1080,
    height: 1080,
  },
  {
    id: "linkedin-post",
    name: "LinkedIn Post",
    category: "Social Media",
    width: 1200,
    height: 627,
  },
];

export function getPresetsByCategory(): Record<string, ArtboardPreset[]> {
  return ARTBOARD_PRESETS.reduce((acc, preset) => {
    if (!acc[preset.category]) {
      acc[preset.category] = [];
    }
    acc[preset.category].push(preset);
    return acc;
  }, {} as Record<string, ArtboardPreset[]>);
}

export function getPresetById(id: string): ArtboardPreset | undefined {
  return ARTBOARD_PRESETS.find((p) => p.id === id);
}
