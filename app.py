"""WhatsApp-style real-time chat board.

A small Flask + Socket.IO application that serves a single-page chat UI
styled after WhatsApp. Messages are broadcast to every connected client in
real time and a short in-memory history is replayed to anyone who joins.
"""

from __future__ import annotations

import html
from collections import deque
from datetime import datetime

from flask import Flask, render_template
from flask_socketio import SocketIO, emit

app = Flask(__name__)
app.config["SECRET_KEY"] = "change-me-in-production"
socketio = SocketIO(app, cors_allowed_origins="*")

# Recent messages kept in memory and replayed to new joiners.
MAX_HISTORY = 50
history: deque[dict] = deque(maxlen=MAX_HISTORY)

# Track connected users by their socket session id.
online: dict[str, str] = {}


def _timestamp() -> str:
    return datetime.now().strftime("%H:%M")


@app.route("/")
def index():
    return render_template("index.html")


@socketio.on("join")
def handle_join(data):
    """Register a user, send them history, and announce their arrival."""
    name = html.escape((data or {}).get("name", "").strip()) or "Anonymous"
    from flask import request

    online[request.sid] = name

    # Replay recent history only to the joining client.
    emit("history", list(history))

    notice = {
        "type": "system",
        "text": f"{name} joined the chat",
        "time": _timestamp(),
    }
    history.append(notice)
    emit("message", notice, broadcast=True)
    emit("presence", {"online": list(online.values())}, broadcast=True)


@socketio.on("chat")
def handle_chat(data):
    """Broadcast a chat message to everyone."""
    from flask import request

    name = online.get(request.sid, "Anonymous")
    text = html.escape((data or {}).get("text", "").strip())
    if not text:
        return

    message = {
        "type": "chat",
        "name": name,
        "text": text,
        "time": _timestamp(),
    }
    history.append(message)
    emit("message", message, broadcast=True)


@socketio.on("typing")
def handle_typing(data):
    from flask import request

    name = online.get(request.sid, "Anonymous")
    emit(
        "typing",
        {"name": name, "isTyping": bool((data or {}).get("isTyping"))},
        broadcast=True,
        include_self=False,
    )


@socketio.on("disconnect")
def handle_disconnect():
    from flask import request

    name = online.pop(request.sid, None)
    if not name:
        return

    notice = {
        "type": "system",
        "text": f"{name} left the chat",
        "time": _timestamp(),
    }
    history.append(notice)
    emit("message", notice, broadcast=True)
    emit("presence", {"online": list(online.values())}, broadcast=True)


if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5000, debug=True)
