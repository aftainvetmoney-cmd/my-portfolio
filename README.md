# WhatsApp Chat Board

A real-time, WhatsApp-styled group chat board built with **Flask** and
**Socket.IO**. Messages are broadcast instantly to every connected browser,
recent history is replayed to new joiners, and you get live "typing…" and
online-presence indicators.

## Features

- 💬 WhatsApp-like UI (chat bubbles, teal theme, message timestamps)
- ⚡ Real-time messaging over WebSockets (Flask-SocketIO)
- 👥 Online presence list + join/leave system notices
- ✍️ Live "is typing…" indicator
- 🕘 In-memory history replay (last 50 messages) for new users
- 🛡️ Server-side HTML escaping to prevent XSS

## Project structure

```
my-portfolio/
├── app.py                 # Flask + Socket.IO server
├── requirements.txt
├── templates/
│   └── index.html         # Single-page chat UI
└── static/
    ├── style.css          # WhatsApp-style theme
    └── chat.js            # Client-side Socket.IO logic
```

## Setup

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Run

```bash
python app.py
```

Then open <http://localhost:5000> in two or more browser tabs (or different
devices on the same network), pick a name, and start chatting.

## Notes

- History and presence are stored **in memory**, so they reset when the
  server restarts. For production, back them with a database (e.g. SQLite /
  Redis) and replace the dev secret key in `app.py`.
- The dev server runs on `0.0.0.0:5000` so other devices on your LAN can
  connect using your machine's IP address.
