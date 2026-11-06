# Free Video site

Node.js application for the freevideochatlive.com website.

## Local build

Requires Node.js 24 or newer.

```sh
npm ci
npm run build
npm start
```

Operational data is stored outside the application tree in `/var/lib/free-video`. Keep it backed up separately.

See [DEPLOYMENT.md](DEPLOYMENT.md) for the one-time GitHub Actions deployment setup.
