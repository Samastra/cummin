import { Smartphone, Tablet, Monitor, Share2, Laptop } from "lucide-react";

export interface ArtboardPreset {
  id: string;
  name: string;
  category: string;
  width: number;
  height: number;
}

export const PRESET_CATEGORIES = [
  { id: "App Store", name: "Phone", icon: Smartphone },
  { id: "Tablet", name: "Tablet", icon: Tablet },
  { id: "Desktop", name: "Laptop & Web", icon: Laptop },
  { id: "Social Media", name: "Social", icon: Share2 },
];

export const ARTBOARD_PRESETS: ArtboardPreset[] = [
  // Apple App Store — iPhone
  { id: "iphone-6-9", name: 'iPhone 6.9"', category: "App Store", width: 1320, height: 2868 },
  { id: "iphone-6-7", name: 'iPhone 6.7"', category: "App Store", width: 1290, height: 2796 },
  { id: "iphone-6-1", name: 'iPhone 6.1"', category: "App Store", width: 1179, height: 2556 },

  // Apple App Store — iPad
  { id: "ipad-13", name: 'iPad 13"', category: "Tablet", width: 2064, height: 2752 },
  { id: "ipad-11", name: 'iPad 11"', category: "Tablet", width: 1668, height: 2388 },

  // Desktop / Laptop
  { id: "macbook-16", name: "MacBook Pro 16\"", category: "Desktop", width: 3456, height: 2234 },
  { id: "macbook-14", name: "MacBook Pro 14\"", category: "Desktop", width: 3024, height: 1964 },
  { id: "desktop-hd", name: "Desktop HD", category: "Desktop", width: 1920, height: 1080 },

  // Product Hunt
  { id: "product-hunt", name: "PH Gallery", category: "Social Media", width: 1270, height: 760 },

  // Social / Marketing
  { id: "twitter-post", name: "Twitter/X Post", category: "Social Media", width: 1200, height: 675 },
  { id: "instagram-post", name: "Instagram Post", category: "Social Media", width: 1080, height: 1080 },
  { id: "linkedin-post", name: "LinkedIn Post", category: "Social Media", width: 1200, height: 627 },
];

export function getPresetsByCategory() {
  const grouped: Record<string, ArtboardPreset[]> = {};
  ARTBOARD_PRESETS.forEach(p => {
    if (!grouped[p.category]) grouped[p.category] = [];
    grouped[p.category].push(p);
  });
  return grouped;
}
