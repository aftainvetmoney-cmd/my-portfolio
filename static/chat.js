(function () {
  "use strict";

  const login = document.getElementById("login");
  const app = document.getElementById("app");
  const nameInput = document.getElementById("nameInput");
  const joinBtn = document.getElementById("joinBtn");
  const messages = document.getElementById("messages");
  const presence = document.getElementById("presence");
  const typingEl = document.getElementById("typing");
  const composer = document.getElementById("composer");
  const msgInput = document.getElementById("msgInput");

  let socket = null;
  let myName = "";
  let typingTimer = null;

  function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
  }

  function renderChat(msg) {
    const mine = msg.name === myName;
    const bubble = document.createElement("div");
    bubble.className = "bubble " + (mine ? "out" : "in");

    if (!mine) {
      const sender = document.createElement("div");
      sender.className = "sender";
      sender.textContent = msg.name;
      bubble.appendChild(sender);
    }

    // Server already HTML-escapes text; assign via textContent to be safe.
    const text = document.createElement("span");
    text.textContent = msg.text;
    bubble.appendChild(text);

    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = msg.time;
    bubble.appendChild(meta);

    messages.appendChild(bubble);
  }

  function renderSystem(msg) {
    const note = document.createElement("div");
    note.className = "system-note";
    note.textContent = msg.text;
    messages.appendChild(note);
  }

  function render(msg) {
    if (msg.type === "system") renderSystem(msg);
    else renderChat(msg);
    scrollToBottom();
  }

  function join() {
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.focus();
      return;
    }
    myName = name;

    socket = io();

    socket.on("connect", () => socket.emit("join", { name: myName }));

    socket.on("history", (items) => {
      messages.innerHTML = "";
      items.forEach(render);
    });

    socket.on("message", render);

    socket.on("presence", (data) => {
      const count = data.online.length;
      presence.textContent =
        count + " online — " + data.online.join(", ");
    });

    socket.on("typing", (data) => {
      typingEl.textContent = data.isTyping ? data.name + " is typing…" : "";
    });

    login.classList.add("hidden");
    app.classList.remove("hidden");
    msgInput.focus();
  }

  joinBtn.addEventListener("click", join);
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") join();
  });

  composer.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = msgInput.value.trim();
    if (!text || !socket) return;
    socket.emit("chat", { text });
    socket.emit("typing", { isTyping: false });
    msgInput.value = "";
    msgInput.focus();
  });

  msgInput.addEventListener("input", () => {
    if (!socket) return;
    socket.emit("typing", { isTyping: true });
    clearTimeout(typingTimer);
    typingTimer = setTimeout(
      () => socket.emit("typing", { isTyping: false }),
      1200
    );
  });
})();
