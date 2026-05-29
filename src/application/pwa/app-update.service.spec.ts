import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { AppUpdateService } from './app-update.service';

describe('AppUpdateService', () => {
  it('test_service_creates_without_service_worker_in_tests', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(AppUpdateService);

    expect(service).toBeTruthy();
    expect(service.updateAvailable()).toBe(false);
  });
});
