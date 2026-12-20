const socket = io();
const intro = document.getElementById("intro");
const chat = document.getElementById("chat");
const ageCheck = document.getElementById("ageCheck");
const startBtn = document.getElementById("startBtn");
const statusEl = document.getElementById("status");
const messages = document.getElementById("messages");
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const form = document.getElementById("messageForm");

let connectedToStranger = false;

ageCheck.addEventListener("change", () => startBtn.disabled = !ageCheck.checked);

function addSystem(text) {
  const item = document.createElement("div");
  item.className = "system-message";
  item.textContent = text;
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}
function addMessage(text, mine) {
  const item = document.createElement("div");
  item.className = `bubble ${mine ? "mine" : "theirs"}`;
  item.textContent = text;
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}
function setMatched(isMatched) {
  connectedToStranger = isMatched;
  input.disabled = !isMatched;
  sendBtn.disabled = !isMatched;
  statusEl.textContent = isMatched ? "Connected to a stranger" : "Finding a stranger…";
  if (isMatched) input.focus();
}

startBtn.addEventListener("click", () => {
  if (!ageCheck.checked) return;
  intro.classList.add("hidden");
  chat.classList.remove("hidden");
  socket.emit("find-stranger");
});

socket.on("waiting", () => {
  setMatched(false);
  addSystem("Looking for someone to chat with… Please wait.");
});
socket.on("matched", () => {
  setMatched(true);
  addSystem("You're connected! Say hello.");
});
socket.on("new-message", (message) => addMessage(message, false));
socket.on("partner-left", (notice) => {
  setMatched(false);
  addSystem(notice || "The stranger left. Tap Next stranger to meet someone else.");
});
socket.on("chat-ended", () => setMatched(false));
socket.on("rate-limited", () => addSystem("Please slow down before sending another message."));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value || !connectedToStranger) return;
  socket.emit("send-message", value);
  addMessage(value, true);
  input.value = "";
});

document.getElementById("nextBtn").addEventListener("click", () => {
  messages.innerHTML = "";
  addSystem("Finding your next stranger…");
  setMatched(false);
  socket.emit("next-stranger");
});
document.getElementById("endBtn").addEventListener("click", () => {
  socket.emit("leave-chat");
  chat.classList.add("hidden");
  intro.classList.remove("hidden");
  messages.innerHTML = "";
  addSystem("Welcome to BD Strangers. Be kind and stay safe.");
});
document.getElementById("reportBtn").addEventListener("click", () => {
  if (!connectedToStranger) {
    addSystem("You can report after connecting to someone.");
    return;
  }
  socket.emit("report-stranger");
  setMatched(false);
  addSystem("Report received on this demo. The chat has ended.");
});
