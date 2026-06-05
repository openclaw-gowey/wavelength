import SimplePeer from 'simple-peer';

// Creates a WebRTC data-channel peer and a WebSocket connection to the
// signaling server. Returns a handle with send/close.
export function createPeerLink({ roomId, signalingUrl, isHost, onMessage, onState }) {
  const ws = new WebSocket(`${signalingUrl}/ws/${roomId}`);
  let peer = null;
  let myId = null;
  let role = null;

  function sendOverChannel(type, payload = {}) {
    if (peer && !peer.destroyed) peer.send(JSON.stringify({ type, ...payload }));
  }

  function createPeer(initiator) {
    const p = new SimplePeer({ initiator, trickle: true });
    p.on('signal', (data) => {
      if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'signal', data }));
    });
    p.on('connect', () => onState?.({ status: 'connected', role, myId }));
    p.on('data', (raw) => {
      try { onMessage?.(JSON.parse(raw.toString())); } catch { /* ignore */ }
    });
    p.on('close', () => onState?.({ status: 'disconnected', role, myId }));
    p.on('error', (err) => onState?.({ status: 'error', error: err.message, role, myId }));
    return p;
  }

  ws.addEventListener('open', () => onState?.({ status: 'signaling-open' }));
  ws.addEventListener('message', (ev) => {
    let msg;
    try { msg = JSON.parse(ev.data); } catch { return; }

    if (msg.type === 'joined') {
      myId = msg.peerId; role = msg.role;
      onState?.({ status: 'joined', role, myId });
    } else if (msg.type === 'peer-joined') {
      // The other side has joined. If I'm host, I'm initiator.
      if (!peer) peer = createPeer(isHost);
    } else if (msg.type === 'full') {
      onState?.({ status: 'full' });
    } else if (msg.type === 'signal') {
      if (!peer) peer = createPeer(false);
      peer.signal(msg.data);
    } else if (msg.type === 'peer-left') {
      onState?.({ status: 'peer-left' });
    }
  });

  return {
    send: sendOverChannel,
    close: () => { try { peer?.destroy(); } catch { /* ignore */ } ws.close(); },
  };
}
