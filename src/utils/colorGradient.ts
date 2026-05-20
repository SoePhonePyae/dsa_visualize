// Color gradient interpolation utility for mapping numeric values to a smooth color spectrum.
// The gradient is applied based on value rank, so the smallest value gets the start color,
// and the largest value gets the end color, regardless of display order on the canvas.

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

// Convert RGB to hex string for use in CSS.
function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? `0${hex}` : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

// Convert HSL to RGB for smoother color transitions across the spectrum.
// Using HSL allows us to rotate through hue while keeping saturation and lightness constant.
function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h * 6) % 2 - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 1 / 6) {
    r = c;
    g = x;
  } else if (h < 2 / 6) {
    r = x;
    g = c;
  } else if (h < 3 / 6) {
    g = c;
    b = x;
  } else if (h < 4 / 6) {
    g = x;
    b = c;
  } else if (h < 5 / 6) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return {
    r: (r + m) * 255,
    g: (g + m) * 255,
    b: (b + m) * 255,
  };
}

// Interpolate a color along the HSL gradient at position t (0 to 1).
// The gradient spans blue (240°) → cyan (180°) → green (120°) → yellow (60°) → orange (30°) → red (0°).
// This creates a cool-to-warm spectrum that is intuitive for numeric ranking.
function interpolateGradientColor(t: number): string {
  // Clamp t to [0, 1]
  const clamped = Math.max(0, Math.min(1, t));

  // Map t across the hue spectrum: start at 240° (blue) and end at 0° (red).
  const hue = 240 * (1 - clamped);

  // Use full saturation and moderate lightness for vibrant, readable colors.
  const hsl: HSL = {
    h: hue,
    s: 75,
    l: 55,
  };

  const rgb = hslToRgb(hsl);
  return rgbToHex(rgb);
}

// Assign gradient colors to a set of bubble values.
// Each bubble gets a color based on its rank when all values are sorted in ascending order.
export function assignGradientColors(values: number[]): Map<number, string> {
  if (values.length === 0) {
    return new Map();
  }

  // Create a sorted copy to determine rank without changing the original order.
  const sorted = [...values].sort((a, b) => a - b);

  // Build a map from each unique sorted value to its color.
  const colorMap = new Map<number, string>();

  sorted.forEach((value, index) => {
    if (!colorMap.has(value)) {
      // Calculate the position t in the gradient: rank / (total - 1).
      // If only one value, use the midpoint (t = 0.5) for a balanced color.
      const t = sorted.length === 1 ? 0.5 : index / (sorted.length - 1);
      colorMap.set(value, interpolateGradientColor(t));
    }
  });

  return colorMap;
}
