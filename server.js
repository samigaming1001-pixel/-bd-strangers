const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const path = require("path");
app.use(express.static(__dirname));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});


const waiting = [];
const partnerOf = new Map();
const messageTimes = new Map();

function removeFromQueue(socketId) {
  const index = waiting.indexOf(socketId);
  if (index !== -1) waiting.splice(index, 1);
}

function endChat(socket, notice = "Chat ended.") {
  removeFromQueue(socket.id);
  const partnerId = partnerOf.get(socket.id);
  if (partnerId) {
    partnerOf.delete(socket.id);
    partnerOf.delete(partnerId);
    const partner = io.sockets.sockets.get(partnerId);
    if (partner) partner.emit("partner-left", notice);
  }
  socket.emit("chat-ended", notice);
}

function findPartner(socket) {
  removeFromQueue(socket.id);

  while (waiting.length) {
    const otherId = waiting.shift();
    const other = io.sockets.sockets.get(otherId);
    if (!other || otherId === socket.id || partnerOf.has(otherId)) continue;

    partnerOf.set(socket.id, otherId);
    partnerOf.set(otherId, socket.id);
    socket.emit("matched");
    other.emit("matched");
    return;
  }

  waiting.push(socket.id);
  socket.emit("waiting");
}

io.on("connection", (socket) => {
  socket.on("find-stranger", () => {
    if (partnerOf.has(socket.id)) return;
    findPartner(socket);
  });

  socket.on("next-stranger", () => {
    endChat(socket, "The other person moved to the next chat.");
    findPartner(socket);
  });

  socket.on("leave-chat", () => {
    endChat(socket, "The other person ended the chat.");
  });

  socket.on("send-message", (raw) => {
    const partnerId = partnerOf.get(socket.id);
    if (!partnerId || typeof raw !== "string") return;

    const message = raw.trim();
    if (!message || message.length > 500) return;

    const now = Date.now();
    const recent = (messageTimes.get(socket.id) || []).filter(t => now - t < 5000);
    if (recent.length >= 6) {
      socket.emit("rate-limited");
      return;
    }
    recent.push(now);
    messageTimes.set(socket.id, recent);

    const partner = io.sockets.sockets.get(partnerId);
    if (partner) partner.emit("new-message", message);
  });

  socket.on("report-stranger", () => {
    // Starter version: reports are not stored. Add a secure moderation/report service before public launch.
    console.log("A stranger chat was reported.");
    endChat(socket, "Chat ended after a report.");
  });

  socket.on("disconnect", () => {
    endChat(socket, "The other person disconnected.");
    messageTimes.delete(socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`BD Strangers running on port ${PORT}`);
});
