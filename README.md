# CodeRoom

**A shared room for writing code together.**

CodeRoom is a browser-based collaborative coding workspace. Create a room, share the link, and work on the same files with others in real time. It’s useful for pair programming, learning together, and exploring ideas.

![CodeRoom workspace preview]<img width="1905" height="949" alt="image" src="https://github.com/user-attachments/assets/ed983930-269b-4b4a-85e7-505c6e86bf48" />



## What you can do

- **Code together:** Edit synchronized files and see collaborators in the room.
- **Organize your work:** Create, rename, move, and delete files and folders.
- **Run code:** Execute JavaScript or Python in the browser and see the output.
- **Make space:** Resize the file explorer and output panel to fit your workflow.
- **Work with GitHub:** When configured, sign in, import selected repositories, review changes, and publish a new branch and pull request. Repository access requires separate authorization.

## How it works

1. Create a room and copy its link.
2. Share the link with the people you want to work with.
3. Open files, edit together, and run your code.

Guests can join using a room link. Anyone with the link can join and edit, so share it only with people you trust.

## Built with

- **Frontend:** React, Vite, Tailwind CSS, and CodeMirror
- **Real-time collaboration:** Yjs and Liveblocks
- **Backend:** Node.js and Express
- **Python execution:** Pyodide

## Run locally

You’ll need Node.js 20 or newer, npm, and a Liveblocks secret key for the backend.

### 1. Start the backend

In a terminal:

```bash
git clone https://github.com/Rohitt0/coderoom-server.git
cd coderoom-server
npm ci
```

Copy `.env.example` to `.env` and set `LIVEBLOCKS_SECRET_KEY`. Leave GitHub authentication disabled until its credentials and MongoDB are configured.

Then start the server:

```bash
npm start
```

### 2. Start the frontend

In another terminal:

```bash
git clone https://github.com/Rohitt0/coderoom.git
cd coderoom
npm ci
```

Create a `.env.local` file containing:

```dotenv
VITE_SERVER_URL=/room-api
VITE_DEV_SERVER_URL=/room-api
CODEROOM_DEV_SERVER_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local address printed by Vite. Keep both servers running while using a room.

> Keep Liveblocks and GitHub secrets on the backend. Never put them in frontend `VITE_` variables or commit your `.env` files.

## GitHub integration

GitHub sign-in and repository access are optional. They require backend configuration, MongoDB, and GitHub application credentials. Signing in does not automatically grant access to repositories.

See the [GitHub setup guide](https://github.com/Rohitt0/coderoom-server/blob/main/GITHUB-SETUP.md) for callback URLs, permissions, and deployment instructions.

Imported files are shared with everyone in the room. Changes remain in CodeRoom until a user with repository permission reviews and publishes them.

## Useful commands

Run these from the frontend folder:

```bash
npm run dev      # Start the development server
npm run lint     # Check the code
npm run build    # Build for production
npm run preview  # Preview the production build
```

## Project repositories

- [CodeRoom frontend](https://github.com/Rohitt0/coderoom)
- [CodeRoom server](https://github.com/Rohitt0/coderoom-server)

The project is under development. Deployment and optional integrations require the appropriate environment configuration.
