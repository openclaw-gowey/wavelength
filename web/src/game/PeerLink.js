// WebSocket-only peer connection.
// All game messages flow through the signaling server (relay mode).
// No WebRTC, no ICE, no STUN — works everywhere.
export function createPeerLink({ roomId, signalingUrl, onMessage, onState }) {
  const ws = new WebSocket(`${signalingUrl}/ws/${roomId}`);
  let myId = null;
  let role = null;

  function send(type, payload = {}) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, ...payload }));
    }
  }

  ws.addEventListener('open', () => {
    onState?.({ status: 'signaling-open' });
  });

  ws.addEventListener('message', (ev) => {
    let msg;
    try { msg = JSON.parse(ev.data); } catch { return; }

    if (msg.type === 'joined') {
      myId = msg.peerId;
      role = msg.role;
      onState?.({ status: 'joined', role, myId });
      // Connection is ready — no WebRTC wait
      onState?.({ status: 'connected', role, myId });
    } else if (msg.type === 'peer-joined') {
      onState?.({ status: 'peer-joined' });
    } else if (msg.type === 'full') {
      onState?.({ status: 'full' });
    } else if (msg.type === 'peer-left') {
      onState?.({ status: 'peer-left' });
    } else {
      // All other messages = game messages
      onMessage?.(msg);
    }
  });

  ws.addEventListener('error', () => {
    onState?.({ status: 'error', error: 'WebSocket error' });
  });

  return {
    send,
    close: () => ws.close(),
  };
}
