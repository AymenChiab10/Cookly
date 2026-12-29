export const palette = {
  forest: '#344E41',
  sage: '#588157',
  leaf: '#A3B18A',
  sand: '#DAD7CD',
  cream: '#F5F3ED',
  white: '#FFFFFF',
  ink: '#1F2A23',
  muted: '#66736A',
  border: '#E1E5DC',
  danger: '#B5473D',
};

export type AppTheme = {
  mode: 'light' | 'dark';
  colors: {
    background: string;
    surface: string;
    text: string;
    muted: string;
    primary: string;
    accent: string;
    border: string;
    danger: string;
  };
};

export const lightTheme: AppTheme = {
  mode: 'light',
  colors: {
    background: palette.cream,
    surface: palette.white,
    text: palette.ink,
    muted: palette.muted,
    primary: palette.forest,
    accent: palette.sage,
    border: palette.border,
    danger: palette.danger,
  },
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  colors: {
    background: '#17211B',
    surface: '#223027',
    text: '#F2F4EE',
    muted: '#B2BDB2',
    primary: '#A3B18A',
    accent: '#91B48A',
    border: '#3B4B3E',
    danger: '#F08B7E',
  },
};
