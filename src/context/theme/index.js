export { default as lightTheme } from './lightTheme';
export { default as darkTheme } from './darkTheme';

// Registry theme — untuk mendukung dynamic theme di masa depan
//export const themes = {
//  light: require('./lightTheme').default,
//  dark:  require('./darkTheme').default,
//};

import lightTheme from './lightTheme';
import darkTheme from './darkTheme';

export const themes = {
  light: lightTheme,
  dark: darkTheme,
};