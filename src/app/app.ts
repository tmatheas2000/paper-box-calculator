import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { AppUpdateService } from '../application/pwa/app-update.service';
import { PaperBoxCalculatorComponent } from '../presentation/paper-box-calculator/paper-box-calculator.component';

@Component({
  selector: 'app-root',
  imports: [PaperBoxCalculatorComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly appUpdateService = inject(AppUpdateService);

  protected async onApplyUpdate(): Promise<void> {
    await this.appUpdateService.applyUpdate();
  }

  protected onDismissUpdate(): void {
    this.appUpdateService.dismissUpdate();
  }
}
