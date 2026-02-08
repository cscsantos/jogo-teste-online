const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

let players = [];

io.on("connection", socket => {
  if (players.length >= 2) {
    socket.emit("roomFull");
    socket.disconnect();
    return;
  }

  players.push(socket.id);
  console.log("Jogador conectado:", socket.id);

  io.emit("playersUpdate", players.length);

  socket.on("click", () => {
    socket.broadcast.emit("enemyClick");
  });

  socket.on("disconnect", () => {
    players = players.filter(id => id !== socket.id);
    console.log("Jogador saiu:", socket.id);

    io.emit("playersUpdate", players.length);
  });
});

/**
 * 🔑 AJUSTE OBRIGATÓRIO PARA ONLINE
 * Render define a porta automaticamente
 * Local continua funcionando em 3000
 */
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Servidor rodando na porta", PORT);
});