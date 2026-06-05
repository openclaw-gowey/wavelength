import { useEffect, useRef, useState } from 'react';
import { createPeerLink } from '../game/PeerLink.js';
import { createHostState, createGuestState } from '../game/RoundState.js';
import { Dial } from '../game/Dial.jsx';

function signalingUrl() {
  return location.protocol === 'https:'
    ? `wss://${location.host}`
    : `ws://${location.host}`;
}

const S_MSGS = ['Raté ! 😅', 'Presque... 👍', 'Bien joué ! 🎯', 'Excellent ! ⭐', 'PARFAIT ! 🎉'];
const S_COLS  = ['#C0B8A8','#54D4FF','#FFD43B','#FF7C40','#FF3B72'];

function confettiBurst() {
  const colors = ['#FF3B72','#FFD43B','#54D4FF','#B2F235','#FF7C40','#A855F7'];
  for (let i = 0; i < 22; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-dot';
    el.style.cssText = `
      left:${35 + Math.random() * 30}%;
      top:${30 + Math.random() * 20}%;
      background:${colors[i % colors.length]};
      border:2px solid #160840;
      animation-duration:${0.8 + Math.random() * 0.8}s;
      animation-delay:${Math.random() * 0.15}s;
      width:${7 + Math.random() * 7}px;
      height:${7 + Math.random() * 7}px;
    `;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

export function Room({ roomId }) {
  const [status, setStatus] = useState('connecting');
  const [role, setRole] = useState(null);
  const [state, setState] = useState(null);
  const [dialValue, setDialValue] = useState(90);
  const hostRef = useRef(null);
  const guestRef = useRef(null);
  const peerRef = useRef(null);
  const hasGuestRef = useRef(false);

  useEffect(() => {
    hasGuestRef.current = false;

    const peer = createPeerLink({
      roomId,
      signalingUrl: signalingUrl(),
      onState: (s) => {
        setStatus(s.status);
        if (s.role) setRole(s.role);

        if (s.status === 'connected' && s.role && !hostRef.current && !guestRef.current) {
          if (s.role === 'host') {
            hostRef.current = createHostState({ peer, onUpdate: setState });
            if (hasGuestRef.current) hostRef.current.start();
          } else {
            guestRef.current = createGuestState({ peer, onUpdate: setState });
          }
        } else if (s.status === 'peer-joined') {
          hasGuestRef.current = true;
          if (hostRef.current) hostRef.current.start();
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

  // --- Error / full room screens ---

  if (status === 'full') {
    return (
      <main className="room">
        <div className="waiting-screen">
          <h2>Room {roomId}</h2>
          <p>Room pleine (2 joueurs max).</p>
        </div>
      </main>
    );
  }
  if (status === 'peer-left' || status === 'error') {
    return (
      <main className="room">
        <div className="waiting-screen">
          <h2>Room {roomId}</h2>
          <p>Adversaire déconnecté.</p>
        </div>
      </main>
    );
  }

  // --- Waiting / loading screens (before game state) ---

  if (!state) {
    let text = 'Connexion au serveur…';
    if (role === 'host') {
      text = hasGuestRef.current ? 'Démarrage…' : 'Tu es host. En attente du guest…';
    } else if (status === 'joined' || status === 'connected') {
      text = 'En attente du host…';
    }
    return (
      <main className="room">
        <div className="waiting-screen">
          <h2>Room {roomId}</h2>
          <p>{text}</p>
        </div>
      </main>
    );
  }

  // --- Game UI ---

  const isHostView = role === 'host';
  const isReveal = state.phase === 'reveal';

  // Normalize state keys
  const guessAngle = state.guess ?? state.reveal?.guess;
  const targetAngle = state.target ?? state.reveal?.target;
  const revealPoints = state.points ?? state.reveal?.points;
  const hostScore = state.scores?.host ?? 0;
  const guestScore = state.scores?.guest ?? 0;

  // What the dial needle shows
  let dialNeedle = 90;
  if (isHostView && !isReveal) {
    dialNeedle = state.target ?? 90;
  } else if (isReveal) {
    dialNeedle = guessAngle ?? 90;
  } else {
    dialNeedle = dialValue;
  }

  // Concept
  const poleL = state.prompt?.left ?? '';
  const poleR = state.prompt?.right ?? '';

  // Score calculation (matching design scoring)
  const calcScore = () => {
    if (!isReveal) return 0;
    const d = Math.abs(dialNeedle - (targetAngle ?? 90));
    if (d <= 22) return 4;
    if (d <= 42) return 3;
    if (d <= 62) return 2;
    if (d <= 80) return 1;
    return 0;
  };
  const score = revealPoints ?? calcScore();

  // Confetti on 4 pts
  if (isReveal && score === 4) {
    // Fire once
    if (!window._confettiFired) {
      window._confettiFired = true;
      confettiBurst();
    }
  } else {
    window._confettiFired = false;
  }

  const roleLabel = isHostView ? 'PSYCHIC' : 'GUESSER';
  const roleEmoji = isHostView ? '🔮' : '🎲';

  return (
    <main className="room" style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      gap: '11px', width: '100%', maxWidth: 700, margin: '0 auto',
    }}>
      {/* ── HEADER ── */}
      <header className="room-header">
        <div className="logo">🌊 WAVELENGTH</div>
        <div className="badges">
          <div className="badge b-host">🏠 Hôte : {hostScore}</div>
          <div className="badge b-guest">👤 Invité : {guestScore}</div>
          <div className="badge b-round">Manche {state.round}</div>
        </div>
      </header>

      {/* ── ROLE TAG ── */}
      <div className="role-tag">{roleEmoji} {roleLabel}</div>

      {/* ── CONCEPT CARD ── */}
      <div className="concept-card">
        <span className="pole pole-l">{poleL}</span>
        <span className="pole-arrow">↔</span>
        <span className="pole pole-r">{poleR}</span>
      </div>

      {/* ── DIAL ── */}
      <div className="dial-wrap">
        <Dial
          value={dialNeedle}
          onChange={state.phase !== 'reveal' && !isHostView ? setDialValue : undefined}
          target={targetAngle}
          showZones={isHostView && !isReveal}
          showReveal={isReveal}
          poleL={poleL}
          poleR={poleR}
          disabled={state.phase === 'reveal' || isHostView}
        />
      </div>

      {/* ── HINT / RESULT ── */}
      {!isReveal && (
        <p className="hint">
          {isHostView
            ? `🎯 Cible : ${Math.round(targetAngle ?? 90)}° — Ne montre pas l'écran au guest !`
            : '✋ Faites glisser l\'aiguille, puis validez votre réponse'
          }
        </p>
      )}

      {isReveal && (
        <div className="result-card">
          <div className="r-angles">
            Aiguille : <b>{Math.round(guessAngle ?? 90)}°</b> &nbsp;|&nbsp; Cible : <b>{Math.round(targetAngle ?? 90)}°</b>
          </div>
          <div className="r-pts">
            <span style={{ color: S_COLS[score] }}>{score} pt{score !== 1 ? 's' : ''}</span>
          </div>
          <div className="r-msg">{S_MSGS[score]}</div>
        </div>
      )}

      {/* ── BUTTONS ── */}
      <div className="btn-row">
        {!isHostView && !isReveal && state.phase === 'guessing' && (
          <button className="btn btn-validate" onClick={() => guestRef.current?.submitGuess(dialValue)}>
            ✅ VALIDER MA RÉPONSE
          </button>
        )}

        {isReveal && (
          <button className="btn btn-next" onClick={() => {
            window._confettiFired = false;
            if (isHostView) hostRef.current?.start();
            else guestRef.current?.ackNext();
          }}>
            MANCHE SUIVANTE →
          </button>
        )}

        {!isHostView && state.phase === 'submitted' && (
          <button className="btn" disabled>En attente du résultat…</button>
        )}
      </div>
    </main>
  );
}
