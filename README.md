# Corrugated Box Rate Calculator

A browser-based calculator for corrugated packaging teams to estimate box weights, reel requirements, ply composition, and manufacturing rates from box dimensions and material specifications.

## Context

| Item | Detail |
|------|--------|
| Framework | Angular 21 |
| Language | TypeScript 5.9 |
| Styling | SCSS with CSS theme variables |
| Unit tests | Vitest via `@angular/build:unit-test` |
| PDF export | jsPDF (MIT) |
| Hosting | Firebase Hosting |
| PWA | Angular Service Worker (`@angular/pwa`) |

## Prerequisites

- **Node.js** 20.19+ or 22.12+ (required by Angular 21)
- **npm** 11.x (project uses `packageManager: npm@11.8.0`)
- **Firebase CLI** (optional, for deployment): `npm install -g firebase-tools`
- **macOS only (optional):** `sips` is used by `npm run icons:generate` to resize PWA icons from the source logo

## Quick Start

Clone the repository, install dependencies, and run the development server:

```bash
git clone https://github.com/tmatheas2000/paper-box-calculator.git
cd paper-box-calculator
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200) in your browser.

### Production build

```bash
npm run build:pwa
```

Output is written to `dist/paper-box-calculator/browser`.

### Test locally as a PWA

The service worker is disabled during `ng serve`. Use a production build and a static server:

```bash
npm run build:pwa
npm run serve:pwa
```

Open [http://localhost:8080](http://localhost:8080), then use the browser **Install app** option (or Add to Home Screen on mobile).

### Run tests

```bash
npm test
```

## Features

- **Dimension inputs** — Length, breadth, and height in inches
- **Material selection** — Ply (3, 5, 7) and GSM (100, 120, 150, 180) with lookup-based total GSM
- **Live metrics** — Reel size, cutting size, box type, ply composition, and order totals update as you type
- **Double joint detection** — Automatic when length + breadth is at least 33 inches (weight multiplier ×2)
- **Calculation results** — Single-box weight, total reel weight, and formula result
- **Export** — Download results as PDF or CSV after a successful calculation
- **Light and dark themes** — Toggle in the header; preference stored in `localStorage`
- **Progressive Web App** — Installable, offline-capable app shell, update prompt when a new version is deployed
- **Accessibility** — Semantic HTML, labels, ARIA attributes, and keyboard focus management

## How Calculations Work

### Box type

| Condition | Box type | Weight multiplier |
|-----------|----------|-------------------|
| Length + breadth &lt; 33 in | Single joint | ×1 |
| Length + breadth ≥ 33 in | Double joint | ×2 |

### Derived dimensions

- **Reel size (in)** = breadth + height + 1
- **Cutting size (in)** = length + breadth + 2.5

### Weight (kg)

Base weight per box:

```
(reel size × cutting size × total GSM) / 1500 / 1000
```

Double joint boxes multiply this base by 2. Reel weight multiplies the per-box weight by quantity.

### Formula result

```
(reel size × cutting size × total GSM / 1550 / 1000) × joint multiplier × manufacturing cost
```

### GSM lookup

Total GSM is resolved from ply and base GSM using fixed tables in `src/domain/paper-box/paper-box.constants.ts` (not user-editable in the UI).

## Architecture

The application follows a layered structure: presentation depends on application services, which depend on domain logic.

```mermaid
flowchart TB
  subgraph presentation [Presentation]
    UI[PaperBoxCalculatorComponent]
  end

  subgraph application [Application]
    CalcSvc[PaperBoxCalculatorService]
    ExportSvc[PaperBoxReportExportService]
    ThemeSvc[ThemeService]
    UpdateSvc[AppUpdateService]
  end

  subgraph domain [Domain]
    Engine[paper-box-calculator.ts]
    Constants[paper-box.constants.ts]
  end

  UI --> CalcSvc
  UI --> ExportSvc
  UI --> ThemeSvc
  App[App root] --> UpdateSvc
  CalcSvc --> Engine
  Engine --> Constants
  ExportSvc --> Engine
```

### Source layout

| Path | Responsibility |
|------|----------------|
| `src/domain/paper-box/` | Pure calculation logic, constants, types |
| `src/application/paper-box/` | Input validation, report building, PDF/CSV export |
| `src/application/theme/` | Light/dark theme persistence |
| `src/application/pwa/` | Service worker update notifications |
| `src/presentation/paper-box-calculator/` | UI, reactive form, live previews |
| `public/` | PWA manifest, favicons, install icons |
| `src/assets/icons/logo.png` | Source logo for header and icon generation |

## Configuration

### Theme preference

Stored in browser `localStorage` under the key `paper-box-calculator-theme` (`light` or `dark`). If unset, the app follows the system `prefers-color-scheme` setting.

### Firebase Hosting

Deploy target is configured in `.firebaserc` and `firebase.json`. The hosted site name is `paper-box-calculator`; build output directory is `dist/paper-box-calculator/browser`.

Deploy after a production build:

```bash
npm run build:pwa
firebase login
firebase deploy --only hosting
```

PWA features require **HTTPS** in production (provided by Firebase Hosting).

### Regenerating icons

After replacing `src/assets/icons/logo.png`:

```bash
npm run icons:generate
```

This updates `public/icons/`, favicons, and `public/logo-header.png`.

## npm Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Development server (`ng serve`) |
| `npm run build` | Production build |
| `npm run build:pwa` | Production build with service worker |
| `npm run serve:pwa` | Serve production build on port 8080 |
| `npm test` | Run unit tests (Vitest) |
| `npm run icons:generate` | Regenerate PWA and favicon assets from logo |

## Troubleshooting

### Calculate shows no results

The service worker is not active in development mode. If testing offline or install behavior, use `npm run build:pwa` and `npm run serve:pwa`, not `ng serve`.

### PWA does not update after deploy

Firebase is configured to send `Cache-Control: no-cache` for `ngsw-worker.js` and `ngsw.json`. Users may need to reload once; the in-app update banner appears when a new version is detected.

### `git push` returns 403

Ensure GitHub CLI and Git credentials use the account that owns the repository (`tmatheas2000`):

```bash
gh auth switch -h github.com -u tmatheas2000
gh auth setup-git
git push
```

### Icons look outdated after a logo change

Run `npm run icons:generate`, rebuild, and redeploy. Reinstall the PWA on devices that cached the previous icons.

### Port 4200 or 8080 already in use

Stop the conflicting process or change the port:

```bash
ng serve --port 4300
npx http-server dist/paper-box-calculator/browser -p 8081 -c-1
```

## Definition of Done

When changing build commands, deployment paths, or environment-related behavior, update this README and any affected scripts in `package.json` in the same change.
