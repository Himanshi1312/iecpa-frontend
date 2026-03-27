import { reqHandler } from './dist/iecpa-frontend/server/server.mjs';

const port = process.env.PORT || 3000;

reqHandler.listen(port, () => {
  console.log(`cPanel SSR server listening on port ${port}`);
});
