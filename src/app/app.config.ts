import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { Chat } from './components/chat/chat';
import { Home } from './components/home/home';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter([
      { path: '', component: Home, pathMatch: 'full' },
      { path: 'variante-a', component: Chat, data: { variant: 'A' } },
      { path: 'variante-b', component: Chat, data: { variant: 'B' } },
      { path: '**', redirectTo: '' },
    ]),
  ]
};
