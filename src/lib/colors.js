export const PALETTE = {
  sky: { name: 'Sky', bg: '#E3F2FB', accent: '#8EC6EF', text: '#2B6CB0' },
  lavender: { name: 'Lavender', bg: '#F0EAFB', accent: '#C4AAEF', text: '#6B46C1' },
  mint: { name: 'Mint', bg: '#E4F7EF', accent: '#8FE0BD', text: '#2F855A' },
  peach: { name: 'Peach', bg: '#FDECE3', accent: '#F5AC89', text: '#C05621' },
  rose: { name: 'Rose', bg: '#FBE7EE', accent: '#F0A0C0', text: '#B83280' },
  butter: { name: 'Butter', bg: '#FBF3D9', accent: '#EBCB63', text: '#8A6D0B' },
  teal: { name: 'Teal', bg: '#E1F3F1', accent: '#87CFC6', text: '#1F7A6C' },
  sand: { name: 'Sand', bg: '#F1EFEA', accent: '#D2CABA', text: '#7A7060' },
}

export const PALETTE_IDS = Object.keys(PALETTE)

export function colorFor(colorId) {
  return PALETTE[colorId] || PALETTE.sand
}

export const DEFAULT_GROUPS = [
  { id: 'group-work', name: 'Work', colorId: 'sky' },
  { id: 'group-university', name: 'University', colorId: 'lavender' },
  { id: 'group-home', name: 'Home', colorId: 'peach' },
  { id: 'group-general', name: 'General', colorId: 'sand' },
]
