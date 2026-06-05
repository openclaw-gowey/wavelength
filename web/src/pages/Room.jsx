import { useEffect, useRef, useState } from 'react';
import { createPeerLink } from '../game/PeerLink.js';
import { createHostState, createGuestState } from '../game/RoundState.js';
import { Dial } from '../game/Dial.jsx';

function signalingUrl() {
  return location.protocol === 'https:'
    ? `wss://${location.host}`
    : `ws://${location.host}`;
}

export function Room({ roomId }) {
  const [status, setStatus] = useState('connecting');
  const [role, setRole] = useState(null); // 'host' | 'guest' | null
  const [state, setState] = useState(null);
  const [dialValue, setDialValue] = useState(90);
  const hostRef = useRef(null);
  const guestRef = useRef(null);
  const peerRef = useRef(null);

  useEffect(() => {
    const peer = createPeerLink({
      roomId,
      signalingUrl: signalingUrl(),
      isHost: true, // unused — server decides
      onState: (s) => {
        setStatus(s.status);
        if (s.role) setRole(s.role);
        if (s.status === 'connected' && s.role && !hostRef.current && !guestRef.current) {
          // First time: build the state machine. We need a peer handle that
          // exposes send(). The peer returned by createPeerLink does.
          if (s.role === 'host') {
            hostRef.current = createHostState({ peer, onUpdate: setState });
            hostRef.current.start();
          } else {
            guestRef.current = createGuestState({ peer, onUpdate: setState });
          }
        }
      },
      onMessage: (msg) => {
        hostRef.current?.onMessage(msg);
        guestRef.current?.onMessage(msg);
      },
    });
    peerRef.current = peer;
    return () => peer.close();
  }, [roomId]);

  if (status === 'full') {
    return <main className="room"><h2>Room {roomId}</h2><p>Room pleine (2 joueurs max).</p></main>;
  }
  if (status === 'peer-left' || status === 'disconnected' || status === 'error') {
    return <main className="room"><h2>Room {roomId}</h2><p>Adversaire déconnecté.</p></main>;
  }
  if (status !== 'connected' || !state) {
    return (
      <main className="room">
        <h2>Room {roomId}</h2>
        <p>
          {status === 'connecting' && 'Connexion au signaling…'}
          {status === 'signaling-open' && 'En attente d’un adversaire…'}
          {status === 'joined' && (role === 'host' ? 'Tu es host. En attente du guest…' : 'Tu es guest. Connexion P2P…')}
        </p>
      </main>
    );
  }

  const isHostView = role === 'host';
  const isReveal = state.phase === 'reveal';

  return (
    <main className="room">
      <header>
        <h2>{isHostView ? '🎯 Host view' : '🎲 Guesser view'}</h2>
        <div>Scores — Host: {state.scores.host} | Guest: {state.scores.guest}</div>
        <div>Round {state.round}</div>
      </header>

      <section className="prompt">
        <span>{state.prompt?.left}</span>
        <span style={{ margin: '0 1rem' }}>↔</span>
        <span>{state.prompt?.right}</span>
        {isHostView && isReveal && <strong> — Target: {Math.round(state.target)}°</strong>}
      </section>

      <Dial
        value={isHostView ? state.target : dialValue}
        onChange={isHostView ? undefined : setDialValue}
        disabled={isHostView || isReveal}
        revealTarget={isReveal ? state.target : null}
      />

      <section className="actions">
        {!isHostView && !isReveal && (
          <button onClick={() => guestRef.current?.submitGuess(dialValue)}>
            Valider ({Math.round(dialValue)}°)
          </button>
        )}
        {isReveal && (
          <div>
            <p>
              Guess: {Math.round(state.guess ?? state.reveal?.guess)}° —{' '}
              <strong>{state.points ?? state.reveal?.points} pts</strong>
            </p>
            <button onClick={() => {
              if (isHostView) hostRef.current?.start();
              else guestRef.current?.ackNext();
            }}>Manche suivante</button>
          </div>
        )}
      </section>
    </main>
  );
}
