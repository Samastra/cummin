export interface MockupStyle {
  id: string;
  name: string;
  type: 'borderless' | 'flat' | 'perspective';
  width: number;
  height: number;
  cornerRadius: number;
  svgPath?: string; // For Flat Outline
  screenPadding?: number; // Distance from bezel to screen
  perspectiveData?: {
    points: { x: number; y: number }[]; // 4 points for the skewed screen (quadrilateral)
    frameUrl?: string; // If using a pre-rendered 3D frame image
  };
}

export const MOCKUP_STYLES: MockupStyle[] = [
  {
    id: 'borderless',
    name: 'Borderless UI',
    type: 'borderless',
    width: 400,
    height: 864,
    cornerRadius: 50,
  },
  {
    id: 'iphone-16-pro-flat',
    name: 'iPhone 16 Pro (Flat)',
    type: 'flat',
    width: 440,
    height: 900,
    cornerRadius: 60,
    screenPadding: 20,
    // A simplified high-quality SVG path for iPhone 16 Pro
    svgPath: `
      <svg width="440" height="900" viewBox="0 0 440 900" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Outer Bezel -->
        <rect x="5" y="5" width="430" height="890" rx="55" fill="#1C1C1C" stroke="#333" stroke-width="2"/>
        <!-- Inner Screen Area (will be clipped) -->
        <rect x="20" y="20" width="400" height="860" rx="45" fill="#000"/>
        <!-- Dynamic Island -->
        <rect x="155" y="45" width="130" height="36" rx="18" fill="#000" stroke="#111" stroke-width="1"/>
      </svg>
    `,
  },
  {
    id: 'iphone-16-pro-3d',
    name: 'iPhone 16 Pro (3D)',
    type: 'perspective',
    width: 600,
    height: 900,
    cornerRadius: 60,
    perspectiveData: {
      // Skewed screen coordinates matching a 3D-tilted frame
      points: [
        { x: 120, y: 100 }, // Top Left
        { x: 480, y: 50 },  // Top Right
        { x: 480, y: 800 }, // Bottom Right
        { x: 120, y: 850 }, // Bottom Left
      ]
    }
  }
];
