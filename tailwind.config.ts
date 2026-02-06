import type { Config } from 'tailwindcss';

/* cspell:disable */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    fontSize: {
      display: [
        '80px',
        {
          fontWeight: 700,
          lineHeight: '96px',
          letterSpacing: '-0.01em',
        },
      ],
      'body-l-regular': [
        '26px',
        {
          fontWeight: 400,
          lineHeight: '32px',
          letterSpacing: 'normal',
        },
      ],
      'body-l-semibold': [
        '26px',
        {
          fontWeight: 600,
          lineHeight: '32x',
          letterSpacing: 'normal',
        },
      ],
      'body-l-bold': [
        '26px',
        {
          fontWeight: 700,
          lineHeight: '32px',
          letterSpacing: 'normal',
        },
      ],
      'body-m-regular': [
        '22px',
        {
          fontWeight: 400,
          lineHeight: '32px',
          letterSpacing: 'normal',
        },
      ],
      'body-m-semibold': [
        '22px',
        {
          fontWeight: 600,
          lineHeight: '32px',
          letterSpacing: 'normal',
        },
      ],
      'body-m-bold': [
        '22px',
        {
          fontWeight: 700,
          lineHeight: '32px',
          letterSpacing: 'normal',
        },
      ],
      'body-s-regular': [
        '18px',
        {
          fontWeight: 400,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'body-s-semibold': [
        '18px',
        {
          fontWeight: 600,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'body-s-bold': [
        '18px',
        {
          fontWeight: 700,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'body-xs-regular': [
        '16px',
        {
          fontWeight: 400,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'body-xs-semibold': [
        '16px',
        {
          fontWeight: 600,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'body-xs-bold': [
        '16px',
        {
          fontWeight: 700,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'body-xl-semibold': [
        '14px',
        {
          fontWeight: 600,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'body-xxs-regular': [
        '12px',
        {
          fontWeight: 400,
          lineHeight: '16px',
          letterSpacing: 'normal',
        },
      ],
      'body-xxxs-regular': [
        '10px',
        {
          fontWeight: 400,
          lineHeight: '16px',
          letterSpacing: 'normal',
        },
      ],
      'body-xxxs-bold': [
        '10px',
        {
          fontWeight: 700,
          lineHeight: '14px',
          letterSpacing: 'normal',
        },
      ],
      'button-large': [
        '20px',
        {
          fontWeight: 600,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'button-small': [
        '18px',
        {
          fontWeight: 600,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'button-x-small': [
        '16px',
        {
          fontWeight: 600,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'button-link': [
        '18px',
        {
          fontWeight: 600,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'caption-regular': [
        '14px',
        {
          fontWeight: 400,
          lineHeight: '16px',
          letterSpacing: 'normal',
        },
      ],
      'caption-semibold': [
        '14px',
        {
          fontWeight: 600,
          lineHeight: '16px',
          letterSpacing: 'normal',
        },
      ],
      'caption-bold': [
        '14px',
        {
          fontWeight: 700,
          lineHeight: '16px',
          letterSpacing: 'normal',
        },
      ],
      'heading-h1': [
        '50px',
        {
          fontWeight: 700,
          lineHeight: '56px',
          letterSpacing: '-0.01em',
        },
      ],
      'heading-h2': [
        '42px',
        {
          fontWeight: 600,
          lineHeight: '56px',
          letterSpacing: '-0.01em',
        },
      ],
      'heading-h3': [
        '36px',
        {
          fontWeight: 600,
          lineHeight: '48px',
          letterSpacing: '-0.01em',
        },
      ],
      'heading-h4': [
        '28px',
        {
          fontWeight: 600,
          lineHeight: '32px',
          letterSpacing: '-0.01em',
        },
      ],
      'heading-h5': [
        '24px',
        {
          fontWeight: 600,
          lineHeight: '32px',
          letterSpacing: '-0.01em',
        },
      ],
      'subheading-1': [
        '30px',
        {
          fontWeight: 600,
          lineHeight: '40px',
          letterSpacing: 'normal',
        },
      ],
      'subheading-2': [
        '22px',
        {
          fontWeight: 600,
          lineHeight: '24px',
          letterSpacing: 'normal',
        },
      ],
      'subheading-3': [
        '18px',
        {
          fontWeight: 600,
          lineHeight: '16px',
          letterSpacing: 'normal',
        },
      ],
    },
    extend: {
      borderRadius: {
        notification: '10px',
      },
      boxShadow: {
        // TODO: Wait to shadows page in the design system
        'm3-elevation-light-1': '0px 1px 3px 1px #00000026, 0px 1px 2px 0px #0000004D',
        'table-border': '0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A',
        'table-cell-bottom-border': 'inset 0px -1px 0px 0px #EAECF0',
        notification: '0px 4px 4px 0px #00000014',
        'below-elevation-10': '0px 2px 4px 0px #11182729',
        'below-elevation-20': '0px 4px 8px 0px #00000014',
        'below-elevation-30': '0px 8px 16px 0px #11182714',
        'below-elevation-40': '0px 16px 32px 0px #11182726',
      },
      colors: {
        cardinal: {
          50: '#FFF0F0',
          100: '#FEE5E5',
          200: '#FBD0D1',
          300: '#F8A9AB',
          400: '#F4787E',
          500: '#EA4954',
          600: '#CA2539',
          700: '#B51B32',
          800: '#981930',
          900: '#82192F',
          950: '#480915',
        },
        gray: {
          50: '#F8F6F6',
          100: '#F3F3F3',
          200: '#D3D3D3',
          300: '#AFB0B1',
          400: '#878889',
          500: '#6D6E70',
          600: '#5C5D5E',
          800: '#444446',
          900: '#3C3C3D',
          950: '#262626',
        },
        neutral: {
          100: '#FDFDFE',
          200: '#F5F7FD',
          250: '#F0F3FD',
          300: '#E0E5F1',
          400: '#C0C6D2',
          500: '#808AA0',
          600: '#697185',
          700: '#545A69',
          800: '#303745',
          900: '#14171D',
          950: '#000000',
        },
        negative: {
          400: '#FF6464',
          500: '#FF4949',
          600: '#ED1515',
          700: '#C80D0D',
          800: '#A50F0F',
        },
        warning: {
          300: '#FFE949',
          400: '#FFDA1F',
          500: '#FABB09',
          600: '#DD8F02',
          700: '#B86705',
        },
        success: {
          50: '#EEFFF4',
          100: '#D8FFE9',
          200: '#B3FFD4',
          400: '#36F289',
          500: '#0CDB67',
          600: '#03AF4F',
          700: '#078E43',
          800: '#0B7038',
        },
        info: {
          500: '#14AFFF',
          700: '#0077FF',
          800: '#0067DD',
          900: '#0852A0',
          950: '#0A3261',
        },
      },
      spacing: {
        'navbar-collapse-width': '7.5rem',
        'navbar-expanded-width': '20rem',
        xxxxs: '1px',
        xxxs: '2px',
        xxs: '4px',
        xs: '8px',
        sm: '12px',
        m: '14px',
        lg: '16px',
        xl: '20px',
        xxl: '24px',
        xxxl: '32px',
        xxxxl: '40px',
        xxxxxl: '80px',
      },
    },
  },
  plugins: [],
};

export default config;
