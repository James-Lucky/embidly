# Flotchat dashboard

The dashboard belongs to the Flotchat website. The published React widget and CLI have no dashboard code or tracking dependencies.

## Open it locally

Use Node 24 and run the following from the project folder. The site needs the development dependencies, including Express. A fresh checkout needs `npm ci`.

1. Run `npm run build:app` and then `npm run start:site`. Open [the local dashboard](http://127.0.0.1:5080/admin).
2. If you see **Local testing**, type any digits, such as **1234**, and press Enter. Otherwise, in another terminal in the same folder, run `npm run admin:login`. Paste the printed code into the sign-in form. Keep the code private.
3. A generated code works once for ten minutes. Generating a new code invalidates the previous unused one. Each session lasts up to 12 hours. Sign out on shared devices.

The same `/admin` route is also available during `npm run dev` and `npm run preview` at the URL printed by Vite. Local runs in the same folder use the same database unless you specify separate directories. Visits to the local landing page count too. The admin page itself does not count as a website visit.

### Local testing

To accept any 1–64 digits on your computer, set `FLOTCHAT_LOCAL_TEST_LOGIN=1` in the untracked `.env.local` file and restart your local server. Anyone on this computer can then open the dashboard. Set it to `0` or remove it and restart to require a generated code again.

Numeric sign-in requires a direct loopback connection with no public origin and a development or unset `NODE_ENV`. Production mode and public deployments always require generated codes. Test sessions stop working when the process restarts.

## Put it on a server

The dashboard needs a running Node process with a persistent, writable SQLite directory. Hosting only `dist/` cannot collect events, process webhooks or serve `/admin`.

- Run `npm ci` with dev dependencies, build the site, then run `npm run start:site` from the project root. Only the site process needs Node 24. The widget keeps its existing requirements.
- Serve the site and dashboard on the same HTTPS origin. Set `FLOTCHAT_ORIGIN` to that origin, for example `https://flotchat.example`. Forward the original Host header through your reverse proxy. Redirect HTTP to HTTPS at the proxy. Keep the Node listener private. It defaults to `127.0.0.1` and port `5080`. Set `HOST` and `PORT` to change these.
- Set `FLOTCHAT_DATA_DIR` to a private, persistent directory outside the served files, for example `/var/lib/flotchat`. Use one instance and local storage. By default it uses `.flotchat-private/` in the project. Keep the database and its journal files out of source control, static hosting and public backups.
- Run `npm run admin:login` on that server with the same data directory to sign in. Grant terminal and database access only to administrators.
- Keep production secrets in server environment variables. Restart after changing them. Never prefix a secret with `VITE_`. Local development can read `.env.local`. Prefer separate production and development databases.
- This server handles the landing page and analytics. If the chat demo uses an API proxy, continue routing its endpoint to your chat service.

## Connect tips

1. Set `VITE_BUY_ME_A_COFFEE_URL` to your public creator profile before building the site. Without a valid profile, the buttons stay hidden.
2. In [Buy Me a Coffee's webhook settings](https://help.buymeacoffee.com/en/articles/15743173-how-to-setup-and-use-buy-me-a-coffee-webhooks), subscribe to `donation.created` and `donation.refunded` at `https://YOUR-DOMAIN/api/webhooks/buymeacoffee`.
3. Put the signing secret in `BMC_WEBHOOK_SECRET` on the server and restart the process. Send a test and check **Connections** for the timestamp. Signed test events are excluded from revenue.
4. The dashboard verifies the signature over the original request and uses the [donation event fields](https://cdn.buymeacoffee.com/assets/integrations/bmc-webhooks-openapi.json) to count a payment once. Only confirmed one-time donations received through the webhook appear. Refunds are deducted on the refund date and currencies remain separate. Figures are before fees. There is no historical import, payout tracking or match between a click and a payer. A shared creator account can receive tips from other sites too.

## Read the reports

- The 7, 30 and 90 day filters use UTC. Website and tip periods include today. The [npm download API](https://github.com/npm/registry/blob/main/docs/download-counts.md) reports complete days through yesterday. The version breakdown always covers the registry's last week. Reports use a 15-minute in-memory cache. A failed refresh keeps the last available result marked as cached.
- The current name comes from `package.json`. The original package defaults to the repository name. To change that lookup, set `FLOTCHAT_LEGACY_PACKAGE`. Set it to an empty string to show only the current package.
- Downloads include repeat and automated traffic. A package link click, an install command copy and an npm download are separate observations. npm reports aggregate counts. The site cannot identify individual installers or infer which stack an installer actually uses.
- Visitor estimates use a random ID per browser. Sessions use a random tab ID that renews after 30 minutes of inactivity. Page views count landing page loads. Framework interest counts explicit setup guide selections. People using Global Privacy Control, Do Not Track or the opt-out on the privacy page are excluded. The site stores action names and coarse device and referral categories. It does not store chat text, raw IP addresses, donor details or full referral URLs in analytics.
- **Activity review** flags browser automation signatures, 40 actions in a minute or 10 combined npm clicks, tip clicks and install copies in a minute. Signals can be false positives. Review and reopen sessions without blocking visitors. Counts include flagged traffic. These client events can be imitated and cannot prove fraud.
- Website events, review records and payment records expire after 90 days, measured from the refund for refunded payments. Cleanup runs at startup and hourly. **Export CSV** includes daily actions, package figures, grouped traffic sources and currency totals for the selected period.

Run `npm run test:admin` for isolated database, session, analytics, registry and payment tests.
