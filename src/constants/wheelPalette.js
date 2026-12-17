/**
 * Curated high-contrast palette for wheel slices.
 * Each entry pairs a background fill with an accessible text color.
 */
export const WHEEL_PALETTE = [
  { bg: '#FF595E', text: '#FFFFFF' },
  { bg: '#FF924C', text: '#1E1B18' },
  { bg: '#FFCA3A', text: '#1E1B18' },
  { bg: '#8AC926', text: '#1E1B18' },
  { bg: '#1982C4', text: '#FFFFFF' },
  { bg: '#6A4C93', text: '#FFFFFF' },
  { bg: '#2EC4B6', text: '#102A2E' },
  { bg: '#E71D36', text: '#FFFFFF' },
  { bg: '#3A86FF', text: '#FFFFFF' },
  { bg: '#FB5607', text: '#FFFFFF' },
  { bg: '#8338EC', text: '#FFFFFF' },
  { bg: '#06D6A0', text: '#102A2E' },
];

export const DEFAULT_NAMES = [
  'Minh Anh',
  'Hoàng Nam',
  'Thảo Vy',
  'Đức Anh',
  'Khánh Linh',
  'Quốc Bảo',
  'Ngọc Hân',
  'Gia Huy',
];

export function getSliceColor(index) {
  return WHEEL_PALETTE[index % WHEEL_PALETTE.length];
}
