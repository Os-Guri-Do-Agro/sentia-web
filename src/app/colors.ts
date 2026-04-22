export const colors = {
  white: '#ffffff',
  black: '#000000',
  purple: '#652051',
  pink: '#E9448D',
  pinkLight: '#FCEEFA',
  pinkBg: '#fce7f3',
  pinkText: '#db2777',
  gray: '#666666',
  grayLight: '#e5e7eb',
  grayText: '#4b5563',
  grayMuted: '#9ca3af',
  grayBackground: '#CCCCCC',
  grayPlaceholder: '#d1d5db',
  blue: '#306ED0',
  blueLight: '#84D8FC',
  blueButton: "#1DA1F2"
} as const;

export type ColorKey = keyof typeof colors;
