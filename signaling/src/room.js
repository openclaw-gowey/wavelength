export class Room {
  constructor(id) {
    this.id = id;
    this.peers = new Map(); // peerId -> { socket, role }
  }

  add(peerId, socket) {
    if (this.peers.size >= 2) throw new Error('room is full');
    const role = this.peers.size === 0 ? 'host' : 'guest';
    this.peers.set(peerId, { socket, role });
    return { role };
  }

  remove(peerId) {
    this.peers.delete(peerId);
    for (const [id, p] of this.peers) {
      p.socket.send(JSON.stringify({ type: 'peer-left', peerId }));
    }
  }

  relay(fromPeerId, rawData) {
    const from = this.peers.get(fromPeerId);
    if (!from) throw new Error('peer not found');
    for (const [id, p] of this.peers) {
      if (id !== fromPeerId) p.socket.send(rawData);
    }
  }
}
