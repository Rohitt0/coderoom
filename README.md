
# CodeRoom

CodeRoom is a real-time collaborative coding environment built for working on code together in shared rooms.

GitHub sign-in is available as an opt-in integration. See [GitHub login setup](GITHUB-LOGIN.md) for backend credentials, local setup, and deployment routing.

<img width="1919" height="956" alt="image" src="https://github.com/user-attachments/assets/9b279f4f-4b99-4a0a-8ace-c3831fc8e0ee" />

Try here: https://coderoom-m7fl.vercel.app

The project combines a browser-based code editor with real-time synchronization, allowing multiple users to work in the same coding space while keeping the interface focused on the development workflow.

## Features

- Real-time collaborative editing
- Shared coding rooms
- CodeMirror-based editor
- Yjs-powered document synchronization
- Liveblocks integration for collaboration
- JavaScript editing support
- Python execution support
- File creation and management inside a room
- Responsive interface
- Dark developer-focused UI

## Tech Stack

- React
- Vite
- TypeScript
- CodeMirror
- Yjs
- Liveblocks
- Tailwind CSS
- Lucide
- Framer Motion

## Project Structure

```text
coderoom/
├── src/
│   ├── components/
│   ├── pages/
│   ├── lib/
│   └── ...
├── public/
├── index.html
├── package.json
└── vite.config.*
````

## Getting Started

### Prerequisites

* Node.js
* npm

### Installation

Clone the repository:

```bash
git clone https://github.com/Rohitt0/coderoom.git
cd coderoom
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The application will be available at the local URL shown by Vite.

## Build

Create a production build with:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Development

CodeRoom is currently under active development. The project is focused on building a lightweight collaborative coding experience around shared rooms, synchronized editing, and browser-based execution.

## Roadmap

Planned improvements include:

* Improved room and editor UX
* More language support
* Better collaboration presence and cursor indicators
* Improved file management
* More robust code execution
* Deployment and production hardening

## License

This project is currently available for personal and educational use.


