// Everything the player can choose. The game imports these lists too, so ids and colours have one home.
// Colours are sRGB hex. `flake` is the tint of the metallic flakes, `metal` how strong they show (0..1).

export const PAINTS = [
  { id: 'ichigo', name: 'Strawberry Milk', text: 'Creamy pink, like a strawberry milkshake', srgb: '#f2a8bd', flake: '#fff1f6', metal: 0.38 },
  { id: 'sakura', name: 'Sakura Pink', text: 'Soft blossom pink that glows in low light', srgb: '#d85a8c', flake: '#ffc2dc', metal: 0.35 },
  { id: 'lavendel', name: 'Lavender Dream', text: 'Soft lilac with a dreamy shine', srgb: '#b49be6', flake: '#f4ecff', metal: 0.4 },
  { id: 'indigo', name: 'Indigo Blue', text: 'Deep dyed, like old workwear', srgb: '#1b2d4c', flake: '#5f82b8', metal: 0.5 },
  { id: 'tusche', name: 'Ink Black', text: 'Almost black, a cool grey in the light', srgb: '#101315', flake: '#4b5156', metal: 0.6 },
  { id: 'kiefer', name: 'Pine Green', text: 'Dark as the undergrowth after rain', srgb: '#1d3a2c', flake: '#6d9a72', metal: 0.5 },
  { id: 'torii', name: 'Torii Red', text: 'The red of the gates at the forest shrine', srgb: '#b32c17', flake: '#ff8a52', metal: 0.2 },
  { id: 'kastanie', name: 'Chestnut Brown', text: 'Warm and rich, made for autumn', srgb: '#472519', flake: '#b0714a', metal: 0.5 },
  { id: 'ginkgo', name: 'Ginkgo Yellow', text: 'Autumn leaves in their best week', srgb: '#c4942a', flake: '#ffd77a', metal: 0.3 },
  { id: 'nebel', name: 'Mist Silver', text: 'Cool silver that takes on any mood', srgb: '#8d9595', flake: '#e4ecec', metal: 0.8 },
  { id: 'schnee', name: 'Snow White', text: 'Clear, with a fine pearl', srgb: '#dcdcd6', flake: '#ffffff', metal: 0.15 },
];

/** Custom paint uses the player's own hex colour, stored as `garage.custom`. */
export const CUSTOM_PAINT = 'custom';
export const DEFAULT_CUSTOM = '#ff8fc8';

/** Accepts #rgb or #rrggbb and returns lowercase #rrggbb, or null. */
export function cleanHex(v) {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(s)) return '#' + [...s.slice(1)].map(c => c + c).join('').toLowerCase();
  return null;
}
const lighten = (hex, k) => '#' + [1, 3, 5].map(i => {
  const v = parseInt(hex.slice(i, i + 2), 16);
  return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0');
}).join('');
export function customPaint(hex) {
  const srgb = cleanHex(hex) || DEFAULT_CUSTOM;
  return { id: CUSTOM_PAINT, name: 'Custom colour', text: 'Your own mix', srgb, flake: lighten(srgb, 0.55), metal: 0.35 };
}
/** The paint object for a saved garage state, resolving the custom colour when selected. */
export function resolvePaint(garage) {
  if (garage?.paint === CUSTOM_PAINT) return customPaint(garage.custom);
  return PAINTS.find(p => p.id === garage?.paint) || PAINTS[0];
}

/** Choice of metallic sparkle in the paint. The scale feeds uSparkle in src/assets/car/materials.js. */
export const SPARKLES = [['off', 'Off'], ['subtle', 'Subtle'], ['medium', 'Medium'], ['strong', 'Strong']];
export const DEFAULT_SPARKLE = 'strong';
const SPARKLE_SCALE = { off: 0, subtle: 0.45, medium: 1, strong: 1.8 };
export const sparkleScale = id => SPARKLE_SCALE[id] ?? SPARKLE_SCALE[DEFAULT_SPARKLE];

/** Seat leather colours. The default matches the original cognac hide in src/assets/car/materials.js. */
export const SEATS = [
  { id: 'cognac', name: 'Cognac', text: 'Warm saddle hide, as the car was built', srgb: '#734d35' },
  { id: 'charcoal', name: 'Charcoal', text: 'Dark, quiet and easy to live with', srgb: '#252628' },
  { id: 'ivory', name: 'Ivory', text: 'Pale hide that brightens the cabin', srgb: '#d8c9ae' },
  { id: 'oxblood', name: 'Oxblood', text: 'Deep red, rich in low light', srgb: '#641c1c' },
  { id: 'midnight', name: 'Midnight Blue', text: 'Dark blue that catches the sky', srgb: '#1f324a' },
  { id: 'blush', name: 'Blush Pink', text: 'Soft pink to match a blossom paint', srgb: '#d996aa' },
  { id: 'lilac', name: 'Lilac Mist', text: 'Pale lilac hide that makes the cabin feel like spring', srgb: '#c9b5de' },
];
export const DEFAULT_SEAT = 'blush';

/** Driver appearance. `profile` stores these ids; resolveProfile adds the colours the car shader uses. */
export const GENDERS = [['male', 'Man'], ['female', 'Woman']];
export const DEFAULT_GENDER = GENDERS[0][0];

export const HAIR_STYLES = [
  { id: 'crop', name: 'Short Crop', text: 'Neat and close, under the cap or in the wind' },
  { id: 'swept', name: 'Swept Fringe', text: 'Loose hair brushed across the brow' },
  { id: 'bun', name: 'Bun', text: 'Gathered in a knot at the back' },
  { id: 'pony', name: 'Ponytail', text: 'Tied low and free to swing' },
  { id: 'long', name: 'Long and Loose', text: 'Falls past the shoulders' },
];
export const DEFAULT_HAIR = HAIR_STYLES[0].id;

export const HAIR_COLORS = [
  { id: 'raven', name: 'Raven Black', text: 'Deep and dark, like lacquered wood', srgb: '#1d1816' },
  { id: 'chestnut', name: 'Chestnut', text: 'Warm brown with a little red', srgb: '#5a3521' },
  { id: 'auburn', name: 'Auburn', text: 'Copper that catches the low sun', srgb: '#8a3b1f' },
  { id: 'honey', name: 'Honey Blonde', text: 'Light and golden', srgb: '#c79a5b' },
  { id: 'silver', name: 'Moon Silver', text: 'Cool grey with a soft shine', srgb: '#b9b7b1' },
  { id: 'sakura', name: 'Sakura Pink', text: 'Blossom pink, bright against the green', srgb: '#d989a2' },
  { id: 'lilac', name: 'Lilac Haze', text: 'Soft pastel purple with a springtime glow', srgb: '#bda5d8' },
];
export const DEFAULT_HAIR_COLOR = 'sakura';

export const OUTFITS = [
  { id: 'canvas', name: 'Canvas Pullover', text: 'Ecru knit, charcoal trousers and a wool cap', cloth: '#aaa291', trousers: '#1d1d1d', cap: true, capColor: '#aaa291' },
  { id: 'pine', name: 'Pine Green', text: 'Deep green wool, black trousers and a matching cap', cloth: '#334f3f', trousers: '#181a1b', cap: true, capColor: '#334f3f' },
  { id: 'vermilion', name: 'Vermilion', text: 'Torii red knit and black trousers, cap left at home', cloth: '#b33722', trousers: '#1b1b1c', cap: false },
  { id: 'midnight', name: 'Midnight Blue', text: 'Deep blue knit with slate trousers, no cap', cloth: '#263a58', trousers: '#2a2d33', cap: false },
  { id: 'blossom', name: 'Blossom', text: 'Sakura pink knit with cream trousers, no cap', cloth: '#d47693', trousers: '#cfc2ac', cap: false },
  { id: 'lavender', name: 'Lavender Cloud', text: 'Lilac knit, cream trousers and a soft blush cap', cloth: '#b9a3e3', trousers: '#f0e6df', cap: true, capColor: '#f2c4d8' },
];
export const DEFAULT_OUTFIT = 'blossom';

/** Sanitizes a saved profile to known ids. */
export function cleanProfile(profile) {
  const p = profile && typeof profile === 'object' ? profile : {};
  return {
    gender: GENDERS.some(([id]) => id === p.gender) ? p.gender : DEFAULT_GENDER,
    hair: HAIR_STYLES.some(h => h.id === p.hair) ? p.hair : DEFAULT_HAIR,
    hairColor: HAIR_COLORS.some(c => c.id === p.hairColor) ? p.hairColor : DEFAULT_HAIR_COLOR,
    outfit: OUTFITS.some(o => o.id === p.outfit) ? p.outfit : DEFAULT_OUTFIT,
  };
}

/** Profile ids plus the colours and gear flags the car needs to draw the driver. */
export function resolveProfile(profile) {
  const ids = cleanProfile(profile), color = HAIR_COLORS.find(c => c.id === ids.hairColor), outfit = OUTFITS.find(o => o.id === ids.outfit);
  return {
    gender: ids.gender, hair: ids.hair, hairColor: color.srgb,
    cloth: outfit.cloth, trousers: outfit.trousers, cap: outfit.cap !== false, capColor: outfit.capColor || outfit.cloth,
  };
}

export const RIMS = [
  { id: 'bronze', name: 'Bronze', srgb: '#7d5a35' },
  { id: 'graphit', name: 'Graphite', srgb: '#75797c' },
  { id: 'schwarz', name: 'Black', srgb: '#111314' },
  { id: 'silber', name: 'Silver', srgb: '#b4b9bb' },
  { id: 'gold', name: 'Matte Gold', srgb: '#a98a4c' },
  { id: 'rose', name: 'Rose Gold', srgb: '#e2a3ad' },
];

export const CONDITIONS = [
  { id: 'sun', name: 'Komorebi', text: 'Sunlight falling through the leaves', clock: '15:20' },
  { id: 'overcast', name: 'Overcast', text: 'Soft light, dry ground', clock: '16:40' },
  { id: 'golden', name: 'Golden Hour', text: 'Low sun, long beams between the trunks', clock: '18:05' },
  { id: 'mist', name: 'Morning Mist', text: 'Short sight, damp ground', clock: '06:20' },
  { id: 'rain', name: 'Rain', text: 'Wet ground, little grip, brake early', clock: '14:15' },
  { id: 'moon', name: 'Moonlit Night', text: 'Only headlights, lanterns and the moon', clock: '23:30' },
];

export const MODES = {
  free: { name: 'Free Drive', text: 'Every lane open, no clock' },
  time: { name: 'Time Trial', text: 'Four sectors, one best time' },
  drift: { name: 'Drift', text: 'Sideways through the leaves, points for angle and length' },
  level: { name: 'Levels', text: 'Timed runs, one harder than the last' },
};

/**
 * Nine timed levels. Each step tightens the clock, lowers the grip a little and moves on to worse light and weather.
 * time is the limit in seconds for a full lap of the route, reward is paid once for the first clear.
 */
export const LEVELS = [
  { id: 1, route: 'waldrunde', conditions: 'sun', time: 118, grip: 1.00, reward: 25 },
  { id: 2, route: 'waldrunde', conditions: 'overcast', time: 110, grip: 0.995, reward: 35 },
  { id: 3, route: 'waldrunde', conditions: 'golden', time: 103, grip: 0.99, reward: 45 },
  { id: 4, route: 'schreinpfad', conditions: 'mist', time: 110, grip: 0.985, reward: 60 },
  { id: 5, route: 'schreinpfad', conditions: 'rain', time: 104, grip: 0.98, reward: 75 },
  { id: 6, route: 'schreinpfad', conditions: 'moon', time: 98, grip: 0.975, reward: 90 },
  { id: 7, route: 'bergkamm', conditions: 'mist', time: 143, grip: 0.97, reward: 110 },
  { id: 8, route: 'bergkamm', conditions: 'rain', time: 133, grip: 0.965, reward: 140 },
  { id: 9, route: 'bergkamm', conditions: 'moon', time: 125, grip: 0.96, reward: 180 },
];

/** Cars in the garage. The starter numbers match src/game/vehicle/params.js and src/assets/car/spec.js. */
export const CARS = [
  { id: 'v12', name: 'Hayate V12', type: 'Coupe', style: 'coupe', price: 0, text: 'The original. A singing V12 and a chassis you can lean on.', specs: [['Power', '740 hp'], ['Torque', '672 Nm'], ['Weight', '1,460 kg']], tune: { torque: 1, mass: 1460, downforce: 1, grip: 1, brakes: 1, final: 1 } },
  { id: 'v12s', name: 'Hayate V12 S', type: 'Sport', style: 'sport', price: 120, text: 'Lighter, sharper, more boost. Coils and brakes to match.', specs: [['Power', '800 hp'], ['Torque', '732 Nm'], ['Weight', '1,410 kg']], tune: { torque: 1.09, mass: 1410, downforce: 1.05, grip: 1.01, brakes: 1.05, final: 1 } },
  { id: 'gt', name: 'Hayate GT', type: 'Endurance GT', style: 'gt', price: 300, text: 'Built for the long ridge. More downforce and a wider power band.', specs: [['Power', '880 hp'], ['Torque', '806 Nm'], ['Weight', '1,350 kg']], tune: { torque: 1.20, mass: 1350, downforce: 1.15, grip: 1.03, brakes: 1.10, final: 0.97 } },
  { id: 'rs', name: 'Hayate RS', type: 'Track RS', style: 'rs', price: 600, text: 'The quickest Hayate. Light, loud and hungry for the red line.', specs: [['Power', '990 hp'], ['Torque', '900 Nm'], ['Weight', '1,280 kg']], tune: { torque: 1.34, mass: 1280, downforce: 1.28, grip: 1.05, brakes: 1.15, final: 0.94 } },
];
export const MODEL = CARS[0];

/** Value of one collected coin on the road, in coins. */
export const COIN_VALUE = 1;

export const MEDALS = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };

/** Defaults for the settings object. Percent values are 0..100, renderScale 50..100. */
export const SETTINGS = {
  version: 2, quality: 'auto', renderScale: 100, motionBlur: 70,
  cameraDistance: 'mid', cameraShake: 50,
  volumeEngine: 80, volumeForest: 70, volumeMusic: 40,
  steerHelp: 'light', gears: 'auto', units: 'kmh', language: 'en',
};

export const QUALITY = [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra'], ['max', 'Max']];

// `keys` marks tips about keys, they are not shown on touch devices.
export const TIPS = [
  'The handbrake frees the tail. Then get on the throttle and countersteer.',
  'Leaves are more slippery than dirt. Look for the bright track in the middle.',
  'Twelve stone lanterns stand in the forest. Some are easiest to spot on a moonlit night.',
  'Gold coins lie along every lane. Collect them to buy faster cars in the garage.',
  'Levels pay coins and get harder every time: less time, less grip, worse weather.',
  'Lift just before the apex and the car turns in by itself.',
  { keys: true, text: 'Press F to stop time and take a photo.' },
  { keys: true, text: 'Press H to hide the display and see nothing but forest.' },
  'A drift chain continues if you are sideways again within three seconds.',
  'Strawberry Milk paint, Blush Pink seats and Strong sparkle make every lap a little sweeter.',
  'Sakura petals drift through the forest. Take a photo when the light falls just right.',
];

export const PHOTO = { fov: 45, focus: 5, aperture: 2.8, exposure: 0, tilt: 0 };
