import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { environment } from './environments/environment';

import { AppModule } from './app/app.module';
import { enableProdMode } from '@angular/core';


// // platformBrowserDynamic().bootstrapModule(AppModule)
// //   .catch(err => console.error(err));
// fetch('runtime-config.json')
//   .then((response) => response.json())
//   .then((config) => {
//     // Set the environment dynamically based on runtime-config.json
//     environment.currentEnv = config.environment;

//     if (environment.production) {
//       enableProdMode();
//     }

//     platformBrowserDynamic()
//       .bootstrapModule(AppModule)
//       .catch((err) => console.error(err));
//   })
//   .catch((error) => {
//     console.error('Could not load runtime configuration:', error);
//   });
fetch('runtime-config.json')
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Failed to load runtime-config.json: ${response.statusText}`);
    }
    return response.json();
  })
  .then((config) => {
    environment.currentEnv = config.environment;

    if (environment.production) {
      enableProdMode();
    }

    platformBrowserDynamic()
      .bootstrapModule(AppModule)
      .catch((err) => console.error(err));
  })
  .catch((error) => {
    console.error('Could not load runtime configuration. Defaulting to dev environment.', error);
    environment.currentEnv = 'dev'; // Default fallback
    platformBrowserDynamic()
      .bootstrapModule(AppModule)
      .catch((err) => console.error(err));
  });
