// The snacks in the machine. Edit freely: change names, colors, or slots.
//
//   id     kebab-case; also the photo filename: public/snacks/<id>.png
//   name   shown on hover, in the tray, and on the reveal screen
//   slot   slot code (A1–A4, B1–B4, C1–C4, D1–D7, E1–E4); each slot used once
//   color  background of the placeholder card shown when there is no photo
//   shape  'bag' | 'box' | 'bar': sets how it looks and falls (brief §7)
//
// ★ = appears in the episode.

export const SNACKS = [
  { id: 'fritos', name: 'Fritos', slot: 'A1', color: '#e0a526', shape: 'bag' }, // ★
  { id: 'doritos-nacho-cheese', name: 'Doritos Nacho Cheese', slot: 'A2', color: '#d7262e', shape: 'bag' },
  { id: 'takis-fuego', name: 'Takis Fuego', slot: 'A3', color: '#6b2fa3', shape: 'bag' },
  { id: 'pringles-original', name: 'Pringles Original', slot: 'A4', color: '#c8102e', shape: 'box' },

  { id: 'planters-salted-peanuts', name: 'Planters Salted Peanuts', slot: 'B1', color: '#1f4fa8', shape: 'bag' }, // ★
  { id: 'wonderful-pistachios', name: 'Wonderful Pistachios', slot: 'B2', color: '#3a8f3a', shape: 'bag' }, // ★
  { id: 'funyuns', name: 'Funyuns', slot: 'B3', color: '#2f9e44', shape: 'bag' },
  { id: 'bugles', name: 'Bugles', slot: 'B4', color: '#e8731a', shape: 'bag' },

  { id: 'calbee-shrimp-chips', name: 'Calbee Shrimp Chips', slot: 'C1', color: '#e94f64', shape: 'bag' },
  { id: 'pork-rinds', name: 'Pork Rinds', slot: 'C2', color: '#b5651d', shape: 'bag' },
  { id: 'haribo-goldbears', name: 'Haribo Goldbears', slot: 'C3', color: '#f2c200', shape: 'bag' },
  { id: 'circus-peanuts', name: 'Circus Peanuts', slot: 'C4', color: '#f28c28', shape: 'bag' },

  { id: 'werthers-original', name: "Werther's Original", slot: 'D1', color: '#c9a227', shape: 'bar' },
  { id: 'reeses-cups', name: "Reese's Peanut Butter Cups", slot: 'D2', color: '#f26a1b', shape: 'bar' },
  { id: 'kit-kat-matcha', name: 'Kit Kat Matcha', slot: 'D3', color: '#5f9e4f', shape: 'bar' },
  { id: 'slim-jim', name: 'Slim Jim', slot: 'D4', color: '#8c1d18', shape: 'bar' },
  { id: 'clif-bar', name: 'Clif Bar', slot: 'D5', color: '#d9a441', shape: 'bar' }, // ★
  { id: 'pocky-chocolate', name: 'Pocky Chocolate', slot: 'D6', color: '#c4161c', shape: 'box' },
  { id: 'hi-chew', name: 'Hi-Chew', slot: 'D7', color: '#e5397f', shape: 'bar' },

  { id: 'fluffy-stuff-cotton-candy', name: 'Fluffy Stuff Cotton Candy', slot: 'E1', color: '#ff8fc8', shape: 'bag' }, // ★
  { id: 'cheez-it', name: 'Cheez-It', slot: 'E2', color: '#e03a1e', shape: 'box' },
  { id: 'twinkies', name: 'Twinkies', slot: 'E3', color: '#2a6fdb', shape: 'box' },
  { id: 'moon-pie', name: 'Moon Pie', slot: 'E4', color: '#7a4a2b', shape: 'box' },
]

export const SHAPES = ['bag', 'box', 'bar']
