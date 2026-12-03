# GitHub login setup

**Updated integration:** See the complete [GitHub setup guide](../server/GITHUB-SETUP.md)
in the sibling backend checkout for login plus repository import, diff review, publishing,
permissions, limits, tests and deployment. Set `GITHUB_AUTH_ENABLED=true` on the backend
to add GitHub without switching away from existing Base44 options. `/login` is now always
available. The older GitHub-only configuration below remains an explicit opt-in.

The frontend supports opt-in GitHub login through the sibling `../server` backend.
Existing Base44 login remains the default until `VITE_AUTH_PROVIDER=github` is set.
No existing accounts are automatically linked or migrated.

## GitHub configuration

Create a GitHub App with no repository permissions, using its Client ID and client
secret for sign-in. Disable webhooks if unused. Leave installation separate from
sign-in. The backend uses the authorization-code flow with state and PKCE.
Alternatively, a dedicated OAuth App with no scopes supports identity-only login.
Do not reuse an OAuth App previously granted repository scopes.

Local callback URL:
`http://localhost:5173/room-api/api/auth/github/callback`

Production callback URL:
`https://YOUR-FRONTEND-DOMAIN/room-api/api/auth/github/callback`

Use separate GitHub registrations for development and production.

## Backend configuration

In `../server/.env` or your backend hosting environment set:

```dotenv
AUTH_PROVIDER=github
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
GITHUB_CALLBACK_URL=http://localhost:5173/room-api/api/auth/github/callback
FRONTEND_URL=http://localhost:5173
FRONTEND_ORIGINS=http://localhost:5173
SESSION_SECRET=replace-with-at-least-32-random-characters
MONGO_URI=your-mongodb-connection-string
LIVEBLOCKS_SECRET_KEY=your-existing-liveblocks-secret
```

Install backend dependencies with `npm ci`, then `npm start`. MongoDB persists
sessions across restarts. Do not put secrets in VITE variables. For production,
set `NODE_ENV=production`, update the URLs to HTTPS, and run behind one trusted
reverse proxy (or adjust Express's trust-proxy setting to the deployment).

## Frontend configuration

```dotenv
VITE_AUTH_PROVIDER=github
VITE_SERVER_URL=/room-api
VITE_DEV_SERVER_URL=/room-api
CODEROOM_DEV_SERVER_URL=http://localhost:5000
```

Restart Vite. The existing Vite proxy forwards `/room-api/*` to your backend.
On Vercel, add this rewrite **before** the existing SPA rewrite, replacing the
backend hostname with your actual deployment:

```json
{ "source": "/room-api/:path*", "destination": "https://YOUR-BACKEND-DOMAIN/:path*" }
```

The callback must use the frontend proxy URL too. The HttpOnly, SameSite=Lax
session cookie is then first-party; production cookies are Secure. Direct calls
from a Vercel domain to an unrelated backend domain will not carry this cookie.
Preserve the request Origin header through your proxy for logout validation.

## Verify after configuration

1. Open Log in, complete GitHub consent, and confirm the header offers Log out.
2. Refresh: the session should persist. Join a room and check your GitHub name.
3. Cancel consent and retry. Visit `/login?returnTo=/room/ROOM_ID` and confirm
   successful login resumes that room.
4. Log out, refresh, and confirm the session is gone.
5. Open an incognito window and confirm guest room joining still works.

## Scope

This now implements login, collaborator identity, and separate repository import and
reviewed branch/PR publishing. It does not implement room owner/editor/viewer permissions.
Rooms retain the existing share-by-room-ID access model; knowing a room ID
allows editing. Login alone does not make rooms private. Existing legacy storage
routes are unchanged. Repository publishing should be a separate GitHub App
installation flow with selected-repository permissions and a reviewed commit/PR.

Automated checks: backend `node --test github-auth.test.js cors-options.test.js`;
frontend `npm run lint`, `npm run build`, and
`node --test src/lib/roomAuth.test.js tests/fileTree.test.mjs`.
