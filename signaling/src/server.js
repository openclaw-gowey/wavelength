import { WebSocketServer } from 'ws';
import { Room } from './room.js';
import { nanoid } from 'nanoid';

const PORT = Number(process.env.PORT) || 8090;
const wss = new WebSocketServer({ port: PORT });
const rooms = new Map(); // roomId -> Room

function getOrCreateRoom(id) {
  if (!rooms.has(id)) rooms.set(id, new Room(id));
  return rooms.get(id);
}

wss.on('connection', (socket, req) => {
  const url = new URL(req.url, 'http://localhost');
  const roomId = url.pathname.replace(/^\/ws\//, '') || 'default';
  const peerId = nanoid(8);
  const room = getOrCreateRoom(roomId);

  let role;
  try {
    ({ role } = room.add(peerId, socket));
  } catch (err) {
    socket.send(JSON.stringify({ type: 'full' }));
    socket.close();
    return;
  }

  socket.send(JSON.stringify({ type: 'joined', peerId, role }));

  // Tell the other peer we joined (only the guest triggers this path; for the
  // host it's a no-op since no one is in the room yet).
  room.peers.forEach((p, id) => {
    if (id !== peerId) p.socket.send(JSON.stringify({ type: 'peer-joined', peerId, role }));
  });

  socket.on('message', (data) => {
    try { room.relay(peerId, data.toString()); }
    catch (err) { console.error('relay error', err); }
  });

  socket.on('close', () => {
    room.remove(peerId);
    if (room.peers.size === 0) rooms.delete(roomId);
  });
});

console.log(`Signaling server listening on :${PORT}`);
