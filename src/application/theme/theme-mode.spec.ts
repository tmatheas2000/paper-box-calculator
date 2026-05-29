import { describe, expect, it } from 'vitest';

import { isThemeMode, resolveInitialThemeMode } from './theme-mode';

describe('theme-mode', () => {
  it('test_isThemeMode_accepts_valid_values', () => {
    expect(isThemeMode('light')).toBe(true);
    expect(isThemeMode('dark')).toBe(true);
    expect(isThemeMode('system')).toBe(false);
    expect(isThemeMode(null)).toBe(false);
  });

  it('test_resolveInitialThemeMode_returns_light_or_dark', () => {
    const theme = resolveInitialThemeMode();

    expect(theme === 'light' || theme === 'dark').toBe(true);
  });
});
