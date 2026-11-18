import calendar from '../assets/icons/calendar.png';
import chevronLeft from '../assets/icons/angle-left.png';
import chevronRight from '../assets/icons/angle-right.png';
import chat from '../assets/icons/messages.png';
import home from '../assets/icons/house-blank.png';
import darkMode from '../assets/icons/moon.png';
import lightMode from '../assets/icons/brightness.png';
import user from '../assets/icons/user.png';
import settings from '../assets/icons/settings.png';

export const icons = {
  calendar,
  chevronLeft,
  chevronRight,
  chat,
  home,
  darkMode,
  lightMode,
  user,
  settings,
} as const;

export type IconKey = keyof typeof icons;