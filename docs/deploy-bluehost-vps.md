# Deploying to the Bluehost VPS

This app is a **TanStack Start** server built with Nitro's `node-server` preset. The
production build (`npm run build`) emits a **self‑contained `.output/` folder (~7 MB)**
that runs as a plain Node process:

```bash
node .output/server/index.mjs     # listens on $PORT (default 3000)
```

Supabase holds the data, so this process stays small — your VPS does very little work.

There are two ways to deploy. **Option A keeps the VPS lightest** (nothing but the 7 MB
output and Node) and is recommended. Option B builds on the server itself.

---

## Prerequisites (once)

1. **Node.js 20+ on the VPS.** Check with `node -v`. If missing, install via `nvm`:
   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
   source ~/.bashrc
   nvm install 22
   ```
2. **A subdomain** pointing at the VPS, e.g. `book.bluekarmasecrets.com`.
   In Bluehost → Domains, add an **A record** for `book` → your VPS IP (`129.121.74.170`).
3. **SSH access** to the VPS (Bluehost → VPS → terminal/SSH, or the Recovery Console).

---

## Option A — Build here, upload the output (recommended, lightest)

You build on your computer (or in CI); the VPS only ever holds the ~7 MB `.output/`.

**1. Build locally**
```bash
npm install          # first time only
npm run build        # creates .output/
```

**2. Upload `.output/` to the VPS** (into e.g. `/home/USER/booking/`)
```bash
rsync -avz --delete .output/ USER@129.121.74.170:/home/USER/booking/output/
```

**3. On the VPS, run it with PM2** (a process manager that restarts it on crash/reboot)
```bash
npm install -g pm2
cd /home/USER/booking
PORT=3000 pm2 start output/server/index.mjs --name bk-booking
pm2 save
pm2 startup      # run the command it prints, so it survives a reboot
```

The app is now live on `http://127.0.0.1:3000`. Next, put it behind your domain + SSL
(see **Reverse proxy** below).

**To update later:** rebuild locally, re‑run the `rsync`, then `pm2 reload bk-booking`.

---

## Option B — Build on the VPS

Use this if you prefer to `git pull` and build on the server.

```bash
git clone https://github.com/balibluekarmawebsite-max/RestaurantBookingEngine.git
cd RestaurantBookingEngine
npm install          # .npmrc sets legacy-peer-deps so this just works
npm run build
PORT=3000 pm2 start .output/server/index.mjs --name bk-booking
pm2 save && pm2 startup
```

> Building needs the full dependency tree (~500 MB in `node_modules`) *during the build*.
> You can delete `node_modules` afterwards — the running app only needs `.output/`.
> **To update:** `git pull && npm install && npm run build && pm2 reload bk-booking`.

---

## Reverse proxy + SSL (serve it on your subdomain)

The Node app listens on port 3000 internally. Your web server (Apache on cPanel, or
nginx) forwards `https://book.bluekarmasecrets.com` to it.

### cPanel / Apache
cPanel servers run Apache with LiteSpeed. The simplest route on cPanel is **Setup Node.js
App** (MultiPHP/Application Manager) — point it at `.output/server/index.mjs`, set the
Application URL to your subdomain, and set the port. cPanel then wires the proxy and
AutoSSL for you.

If you manage Apache directly, add a proxy vhost for the subdomain:
```apache
<VirtualHost *:443>
    ServerName book.bluekarmasecrets.com
    ProxyPreserveHost On
    ProxyPass        /  http://127.0.0.1:3000/
    ProxyPassReverse /  http://127.0.0.1:3000/
    # SSLCertificateFile / SSLCertificateKeyFile from AutoSSL or Let's Encrypt
</VirtualHost>
```
Enable SSL via cPanel **AutoSSL** (or `certbot`) for the subdomain.

### nginx (if you use it instead)
```nginx
server {
    server_name book.bluekarmasecrets.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    # listen 443 ssl; + certs from certbot
}
```
Then `sudo certbot --nginx -d book.bluekarmasecrets.com` for free SSL.

> **Don't double‑compress:** if your proxy already gzips responses (most do), leave the
> Node app's output uncompressed — it already is.

---

## Environment variables

Set these where you start the app (PM2 ecosystem file, or cPanel's env UI):

| Variable | Purpose | Added in |
|----------|---------|----------|
| `PORT`   | Port the Node app listens on (e.g. 3000) | now |
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` | Supabase connection | Phase 2 |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase key (never in client code) | Phase 3 |

A convenient PM2 pattern is an `ecosystem.config.cjs` so env + name live in one file:
```js
module.exports = {
  apps: [{
    name: "bk-booking",
    script: ".output/server/index.mjs",
    env: { PORT: 3000 /*, SUPABASE_URL: "...", ... */ },
  }],
};
```
Then: `pm2 start ecosystem.config.cjs && pm2 save`.

---

## Health check

```bash
curl -I http://127.0.0.1:3000/            # 307 -> redirects to the booking page (expected)
curl -sL http://127.0.0.1:3000/ | head    # the rendered HTML
pm2 logs bk-booking                        # live logs
```
