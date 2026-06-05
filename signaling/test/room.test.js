import test from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../src/room.js';

const fakeSocket = () => {
  const sent = [];
  let closed = false;
  return {
    sent,
    send: (data) => sent.push(data),
    close: () => { closed = true; },
    get closed() { return closed; },
  };
};

test('Room rejects a third peer', () => {
  const room = new Room('R1');
  const a = fakeSocket(), b = fakeSocket(), c = fakeSocket();
  assert.deepEqual(room.add('alice', a), { role: 'host' });
  assert.deepEqual(room.add('bob', b), { role: 'guest' });
  assert.throws(() => room.add('eve', c), /full/);
});

test('Room routes messages from host to guest and vice versa', () => {
  const room = new Room('R1');
  const a = fakeSocket(), b = fakeSocket();
  room.add('alice', a);
  room.add('bob', b);
  room.relay('alice', '{"x":1}');
  assert.deepEqual(b.sent, ['{"x":1}']);
  room.relay('bob', '{"x":2}');
  assert.deepEqual(a.sent, ['{"x":2}']);
});

test('Room removing one peer leaves the other', () => {
  const room = new Room('R1');
  const a = fakeSocket(), b = fakeSocket();
  room.add('alice', a);
  room.add('bob', b);
  room.remove('alice');
  assert.equal(room.peers.size, 1);
  assert.equal(b.sent.at(-1), JSON.stringify({ type: 'peer-left', peerId: 'alice' }));
});

test('Room rejects relay from unknown peer', () => {
  const room = new Room('R1');
  assert.throws(() => room.relay('nobody', 'x'), /not found/);
});
