import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, afterEach } from 'vitest';

import { ThemeService } from './theme.service';
import { THEME_STORAGE_KEY } from './theme-mode';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
  });

  it('test_toggle_switches_from_dark_to_light', () => {
    service.setTheme('dark');

    service.toggle();

    expect(service.theme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('test_toggle_switches_from_light_to_dark', () => {
    service.setTheme('light');

    service.toggle();

    expect(service.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('test_setTheme_persists_valid_mode_only', () => {
    service.setTheme('light');

    expect(service.isDark()).toBe(false);
    expect(service.toggleLabel()).toBe('Switch to dark mode');
  });
});
