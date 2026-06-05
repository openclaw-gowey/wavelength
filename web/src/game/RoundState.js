import { MSG } from './protocol.js';
import { score } from './scoring.js';
import { dealPrompt } from './prompts.js';

// Host is the source of truth: picks the prompt, the target angle, scores the
// guest's guess, drives the round state.
export function createHostState({ peer, onUpdate }) {
  let scores = { host: 0, guest: 0 };
  let round = 0;
  let currentPrompt = null;
  let currentTarget = null;
  let guess = null;

  function emit() { onUpdate?.(snapshot()); }
  function snapshot() {
    return {
      phase: guess == null ? 'guessing' : 'reveal',
      round,
      prompt: currentPrompt,
      target: currentTarget,
      guess,
      points: guess != null ? score(guess, currentTarget) : null,
      scores,
    };
  }

  function startRound() {
    round += 1;
    currentPrompt = dealPrompt();
    currentTarget = Math.random() * 180;
    guess = null;
    peer.send(MSG.ROUND_START, { prompt: currentPrompt, round, scores });
    emit();
  }

  function onMessage(msg) {
    if (msg.type === MSG.GUESS) {
      guess = msg.angle;
      const points = score(guess, currentTarget);
      peer.send(MSG.REVEAL, { target: currentTarget, guess, points });
      scores.guest += points;
      emit();
    } else if (msg.type === MSG.NEXT_ROUND) {
      startRound();
    }
  }

  return { start: startRound, onMessage, snapshot };
}

// Guest receives ROUND_START, shows the prompt, lets the user drag the dial,
// sends GUESS, waits for REVEAL. On NEXT_ROUND, signals the host to start a
// new round (and prepares to be the new host for the next one — but role
// flip is handled implicitly by the host's start).
export function createGuestState({ peer, onUpdate }) {
  let scores = { host: 0, guest: 0 };
  let round = 0;
  let currentPrompt = null;
  let pendingGuess = null;
  let reveal = null;

  function emit() { onUpdate?.(snapshot()); }
  function snapshot() {
    return {
      phase: reveal ? 'reveal' : (currentPrompt ? (pendingGuess != null ? 'submitted' : 'guessing') : 'idle'),
      round,
      prompt: currentPrompt,
      pendingGuess,
      reveal,
      scores,
    };
  }

  function submitGuess(angle) {
    pendingGuess = angle;
    peer.send(MSG.GUESS, { angle });
    emit();
  }
  function ackNext() {
    reveal = null;
    pendingGuess = null;
    peer.send(MSG.NEXT_ROUND);
  }

  function onMessage(msg) {
    if (msg.type === MSG.ROUND_START) {
      currentPrompt = msg.prompt;
      round = msg.round;
      scores = msg.scores;
      pendingGuess = null;
      reveal = null;
      emit();
    } else if (msg.type === MSG.REVEAL) {
      reveal = { target: msg.target, guess: msg.guess, points: msg.points };
      emit();
    }
  }

  return { submitGuess, ackNext, onMessage, snapshot };
}
