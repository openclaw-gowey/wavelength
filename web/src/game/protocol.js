// Message types exchanged over the WebRTC data channel.
// Host is the source of truth for game state.

export const MSG = {
  HELLO: 'hello',             // (informational; not sent in MVP)
  ROUND_START: 'round-start', // { prompt, round, scores }  (host -> guest)
  GUESS: 'guess',             // { angle }                  (guest -> host)
  REVEAL: 'reveal',           // { target, guess, points }  (host -> guest)
  NEXT_ROUND: 'next-round',   // {}                         (guest -> host)
  CHAT: 'chat',               // { text }                   (optional)
};
