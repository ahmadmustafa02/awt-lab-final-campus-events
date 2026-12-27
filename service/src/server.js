import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 4000);
createApp({ jwtSecret: process.env.JWT_SECRET ?? 'local-development-only' })
  .listen(port, () => console.log(`API listening on http://localhost:${port}/api/v1`));
