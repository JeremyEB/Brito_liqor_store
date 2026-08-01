import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideToastr } from 'ngx-toastr';

export const testProviders = [
  provideRouter([]),
  provideHttpClient(),
  provideHttpClientTesting(),
  provideAnimations(),
  provideToastr(),
];
