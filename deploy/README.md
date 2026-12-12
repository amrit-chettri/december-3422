# Deploy Himalayan Kitchen

Use one public HTTPS origin for the React SPA, `/api/*`, and Better Auth cookies. The API is `packages/web/src/api/index.ts` on every target. Vercel serves the Vite output and invokes a thin Node function; a Linux VPS runs the existing Bun server, with either Caddy or Cloudflare Tunnel in front. The app does not deploy directly to Workers or Pages Functions.

## Environment and data

Configure these privately in the hosting dashboard or service environment. Do not upload the local `.env`, add values to Git, or prefix secrets with `VITE_`. Confirm presence and scope by **name only**.

| Name | Where and when to set it |
| --- | --- |
| `HK_WEB_SURFACE` | `combined` at build **and** runtime. |
| `WEBSITE_URL` | The exact public HTTPS origin, e.g. `https://restaurant.example.com`, with no path. Never the internal Bun URL. |
| `BETTER_AUTH_SECRET` | Keep the existing server-side value for the existing deployment. Rotating it affects sessions and can make enrolled reviewer authenticators unreadable. |
| `DATABASE_BACKEND` | `turso` (default) or `mongodb` for a database already set up for this app. Do not change this merely to switch hosts. |
| `DATABASE_URL`, `DATABASE_AUTH_TOKEN` | For hosted Turso: existing remote database URL and app token. A local `file:` database is only suitable for local tests here, not Vercel or multiple replicas. |
| `MONGODB_URI`, `MONGODB_DATABASE` | Only for MongoDB: existing connection and initialized app database on a replica set or sharded cluster that supports transactions. Check network access from the new host. |
| `PUBLIC_RESTAURANT_ID` | Optional server-side public restaurant override. |
| `PORT` | Conventional origin only; the sample service and proxies use `3000`. Do not set this for the Vercel function. |

`HK_PLATFORM_AUTH_SECRET` is not required in `combined` mode. The adapter changes do not require migrations or credential changes. For an **empty** database, follow the root README's existing Turso migration or Mongo initialization procedure before serving traffic; never use `db:push` against the live database. Use a separate database, secret and matching public origin for preview/staging. Do not let a Preview deployment inherit Production database credentials. A domain change can require signing in again: cookies on the old origin do not transfer. Keep current public URLs if printed menu QR codes must remain valid.

## Vercel: static Vite output + Node function

1. Import this repository and select the branch that contains these changes. Set **Root Directory** to the repository root (leave it unset or `.`), **Framework Preset** to **Other**, and **Node.js Version** to **24.x**. Do not point the root at `packages/web`. Clear stale dashboard command/output overrides or set them to match [`vercel.json`](../vercel.json):

   | Setting | Value |
   | --- | --- |
   | Install | `bun install --frozen-lockfile` |
   | Build | `bun run build && bun run --cwd packages/web build:vercel-api` |
   | Output Directory | `packages/web/dist` |

2. Set the Production variables above and assign the canonical domain. For Preview, use isolated credentials and a stable preview alias matching `WEBSITE_URL`. Check the production branch and actual deployment commit. Redeploy after changing environment variables. Do not retain an old `api/[...path].ts` function or enable a Bun function runtime for this setup.
3. Run `node deploy/smoke.mjs https://restaurant.example.com` against the assigned domain. Sign in using a designated test account over HTTPS, reload a protected page, and verify the session cookie is Secure and remains on that origin. Confirm reviewer MFA with the existing enrollment if that role is in use.

### Build diagnostic vs. runtime exception

The reported built-in TypeScript 5.9.3 Node16/NodeNext check and the project's TypeScript 7 bundler-mode check are separate. The project type-checks `packages/web/src/vercel-handler.ts`; Bun then bundles the internal module graph into ESM. Vercel receives only `api/handler.mjs`, which loads the generated bundle. The native/database packages (`sharp`, `@libsql/client`, `mongodb`) remain explicit Node dependencies for packaging. This avoids rechecking unbundled TS with Vercel's different resolution rules; it does not suppress project diagnostics. API routes are handled before filesystem/SPA routing, and an unknown API path stays a non-SPA 404.

An earlier **locally executed Vercel package** threw `ERR_MODULE_NOT_FOUND` on an extensionless import of `packages/web/src/api/index`. That confirms an earlier startup failure, **not** the cause of the current live `FUNCTION_INVOCATION_FAILED`. Current hosted invocation logs were not accessible. To finish that diagnosis, reproduce `GET /api/health` on the affected deployment, then inspect **Project → Logs**, filtered by deployment and `/api/health`, or run:

```sh
vercel logs --deployment <deployment-id-or-url> --since 1h
```

Save the first exception and stack, timestamp, request ID, and deployment commit; redact credentials, URLs containing tokens, and request data. A successful SPA build does not establish that the function starts, and a generic function 500 does not establish which variables are missing. A successful health response does not establish database access; the smoke script tests both separately.

Official docs: [Node runtime](https://vercel.com/docs/functions/runtimes/node-js), [Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), [routing configuration](https://vercel.com/docs/project-configuration/vercel-json), [environment variables](https://vercel.com/docs/environment-variables), [runtime logs](https://vercel.com/docs/logs/runtime), [CLI logs](https://vercel.com/docs/cli/logs).

## Prabhu Host or a comparable Linux VPS: Bun + systemd + HTTPS

Use a VPS with SSH/root access, not an assumed shared-host setup. [Prabhu Host's VPS](https://www.prabhuhost.com/vps-hosting/) advertises root access; on a Linux VPS you manage Bun, the persistent service, its environment and port, and TLS. Its [Node.js plan](https://www.prabhuhost.com/nodejs-hosting/) advertises SSH, PM2 and SSL, and its [cPanel guide](https://portal.prabhuhost.com/knowledgebase/30/-Node.js-Application-Setup-Guide-on-Cpanel.html) describes Node app setup. Those are not proof that a specific shared plan supports a persistent **Bun** executable, an app-selected private port, private environment injection and same-origin reverse proxying. This repo does not provide a standalone conventional Node server. Choose a VPS unless the provider confirms all required capabilities on your plan.

1. Install Node.js 24 for build tooling and Bun (1.3.14 used for the clean Vercel build). Put Bun at `/usr/local/bin/bun` or adjust `ExecStart` in the sample unit. Create an unprivileged `himalayan` user/group and check out the repo at `/srv/himalayan-kitchen`, readable and buildable by that user. From that directory as the unprivileged user:

   ```sh
   bun install --frozen-lockfile
   HK_WEB_SURFACE=combined bun run build
   HK_WEB_SURFACE=combined bun run typecheck
   ```

2. Create a root-owned `/etc/himalayan-kitchen/app.env` with mode `0600` using a private server-side editor or your secret manager. Add the runtime names above using `NAME=value` lines, not shell `export` statements. The sample unit sets `NODE_ENV=production` and `PORT=3000`; keep any port override in sync with the proxy.

   ```sh
   sudo install -d -m 0700 /etc/himalayan-kitchen
   sudo install -m 0644 deploy/himalayan-kitchen.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now himalayan-kitchen
   sudo journalctl -u himalayan-kitchen -n 100 --no-pager
   curl --fail http://127.0.0.1:3000/api/health
   ```

3. For direct HTTPS, point the public DNS hostname at the VPS. Install Caddy and replace the example hostname in [`Caddyfile`](Caddyfile), then use the file as `/etc/caddy/Caddyfile`. Permit inbound TCP 80/443 for Caddy and block inbound access to the Bun port at the provider and OS firewalls; the server is not configured to bind loopback only. Verify and reload:

   ```sh
   sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
   sudo systemctl enable --now caddy
   sudo systemctl reload caddy
   node deploy/smoke.mjs https://restaurant.example.com
   ```

   For Cloudflare Tunnel, skip public Caddy/DNS setup and use the next section instead. To update the app, install with the frozen lockfile, rebuild with the same surface, and run `sudo systemctl restart himalayan-kitchen`; rerun the smoke check. The service runs `bun --no-env-file packages/web/src/server.ts`, without relying on the Runable preview process manager.

Official docs: [Caddy reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy), [Caddy automatic HTTPS](https://caddyserver.com/docs/automatic-https).

## Cloudflare: Tunnel to the same Bun origin

1. Start the Bun service using the VPS instructions above. Keep `WEBSITE_URL` set to the final public HTTPS hostname, not the loopback URL.
2. In [Cloudflare One](https://developers.cloudflare.com/tunnel/get-started/), create a named Tunnel and install its `cloudflared` connector as a service on the **same server** using the dashboard command. Keep the tunnel token out of Git and chat. In the tunnel's [published application routes](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/routing-to-tunnel/), map the public hostname (e.g. `restaurant.example.com`) to service `http://127.0.0.1:3000`. Route the entire hostname, including `/api/*`; leave [HTTP Host Header](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/origin-parameters/) unset. The named tunnel uses an outbound connection, so no public inbound Bun port is needed.
3. Bypass caching for `/api` and `/api/*`; don't cache authenticated responses or place a blanket Cloudflare Access login in front of the public restaurant site. Run `node deploy/smoke.mjs https://restaurant.example.com` against the actual edge hostname and verify sign-in/cookies there. An alternative is Cloudflare proxied DNS in front of Caddy with [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/) and a valid origin certificate. Do not use Flexible SSL for that setup.

### Why not run the API inside Workers?

| Dependency | Finding |
| --- | --- |
| `node:crypto` | [Workers Node compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/) covers the app's `createHmac`, `randomBytes`, `timingSafeEqual`, and `createHash`. Not the observed blocker. |
| `sharp` | Used by `bank-qr.ts`. Wrangler dry-run bundled the API, but local workerd failed at import with `Could not load the "sharp" module using the linuxnull-x64 runtime`. The [native `sharp` build](https://sharp.pixelplumbing.com/install/) is not a drop-in here. Replacing it would require preserving image-format and size/pixel limits, orientation, metadata removal, and PNG output; not part of a hosting adapter. |
| Better Auth | The vendor has a [Cloudflare guide](https://better-auth.com/docs/guides/cloudflare); that does not verify this app's storage adapters, phone sign-in, password/session behavior, or reviewer MFA in Workers. |
| Turso/libSQL | The app imports `@libsql/client`. [Turso's `@libsql/client/web`](https://docs.turso.tech/sdk/ts/reference) is an alternative for remote connections, not local `file:` URLs. It was not swapped into the shared app or verified end to end in Workers. |
| MongoDB | The [Node driver](https://www.mongodb.com/docs/drivers/compatibility/) and app require networking (including TLS and DNS) and transactions. The complete Worker connection and transaction path is unverified; `nodejs_compat` or a successful dry-run does not establish support. |

A Pages-only static deployment cannot serve the app API. Neither Workers nor Pages Functions is a supported backend for this checkout. Tunnel keeps the native dependencies on Bun and leaves the browser on one origin.

## Verification and rollout

| Target | Verified locally | Still requires provider access |
| --- | --- | --- |
| Vercel | `vercel build --prod --standalone` passed frozen install, TS checks, Vite and API bundle; Node 24 package invoked with emitted static assets and local route dispatch. | Verify project root, branch, Node version, variable scopes and canonical domain; inspect the original failed invocation; smoke-test the hosted rollout. |
| Prabhu Host / conventional VPS | Production Bun server and actual Caddy HTTPS reverse proxy passed smoke. | Confirm VPS access, provision private env and persistent service, set DNS/firewall/TLS, then test the public origin. No Prabhu account or plan was provisioned. |
| Cloudflare Tunnel | Same Bun origin tested behind local Caddy HTTPS. Direct local workerd failed on `sharp` despite successful dry-run bundling. | Install connector, assign hostname and cache bypass, and test through the public Tunnel. No Cloudflare edge request was tested. |

For the packaged Vercel function, Bun server and HTTPS proxy, the smoke passed: `/api/health` → 200 JSON; `/admin/login` → 200 SPA; unknown API route → 404, not the SPA; `/api/rpc/settings/public` → 200 with a disposable migrated SQLite/libSQL fixture; signed-out session → `null`; protected RPC → 401. The same read-only smoke also passed against the existing local preview database configuration. Separately, 28 surface and billing tests and 7 tests on a disposable MongoDB replica set passed. The MongoDB test verified the shared API, not hosted provider networking. No production credentials, databases, provider deployments, or Git remotes were changed.
