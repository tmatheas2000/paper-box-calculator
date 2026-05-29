import { bootstrapApplication } from '@angular/platform-browser';

import { applyThemeBeforeBootstrap } from './application/theme/theme.service';
import { appConfig } from './app/app.config';
import { App } from './app/app';

applyThemeBeforeBootstrap();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
