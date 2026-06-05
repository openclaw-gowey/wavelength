import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT) || 8090;
const wss = new WebSocketServer({ port: PORT });

wss.on('connection', (socket, req) => {
  const id = Math.random().toString(36).slice(2, 8);
  console.log(`[+] client ${id} connected from ${req.socket.remoteAddress}`);

  socket.on('message', (data) => {
    console.log(`[${id}] recv:`, data.toString());
    socket.send(JSON.stringify({ type: 'echo', from: id, payload: data.toString() }));
  });

  socket.on('close', () => console.log(`[-] client ${id} disconnected`));
});

console.log(`Signaling server listening on :${PORT}`);
