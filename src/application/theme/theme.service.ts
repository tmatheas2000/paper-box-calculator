import { Injectable, computed, signal } from '@angular/core';

import {
  THEME_STORAGE_KEY,
  ThemeMode,
  readStoredThemeMode,
  resolveInitialThemeMode,
} from './theme-mode';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly themeSignal = signal<ThemeMode>(resolveInitialThemeMode());

  readonly theme = this.themeSignal.asReadonly();
  readonly isDark = computed(() => this.themeSignal() === 'dark');
  readonly toggleLabel = computed(() =>
    this.isDark() ? 'Switch to light mode' : 'Switch to dark mode',
  );

  constructor() {
    this.applyToDocument(this.themeSignal());
  }

  toggle(): void {
    this.setTheme(this.isDark() ? 'light' : 'dark');
  }

  setTheme(theme: ThemeMode): void {
    this.themeSignal.set(theme);
    this.applyToDocument(theme);
    this.persistTheme(theme);
  }

  syncFromDocument(): void {
    const documentTheme = document.documentElement.getAttribute('data-theme');
    if (documentTheme === 'light' || documentTheme === 'dark') {
      this.themeSignal.set(documentTheme);
      return;
    }

    this.setTheme(resolveInitialThemeMode());
  }

  private applyToDocument(theme: ThemeMode): void {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
  }

  private persistTheme(theme: ThemeMode): void {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage may be unavailable in private mode; theme still applies for session.
    }
  }
}

export function applyThemeBeforeBootstrap(): ThemeMode {
  const theme = readStoredThemeMode() ?? resolveInitialThemeMode();
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;
  return theme;
}
