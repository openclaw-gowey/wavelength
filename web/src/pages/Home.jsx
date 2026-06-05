import { useState } from 'react';
import { nanoid } from 'nanoid';

export function Home({ onJoin }) {
  const [joinId, setJoinId] = useState('');

  const create = () => onJoin(nanoid(6));
  const join = () => {
    const id = joinId.trim();
    if (id) onJoin(id);
  };

  return (
    <main className="home">
      <h1>Wavelength P2P</h1>
      <section>
        <button onClick={create}>Créer une partie</button>
      </section>
      <section>
        <input
          placeholder="Code de room"
          value={joinId}
          onChange={(e) => setJoinId(e.target.value)}
        />
        <button onClick={join} disabled={!joinId.trim()}>Rejoindre</button>
      </section>
    </main>
  );
}
