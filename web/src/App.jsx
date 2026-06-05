import { useEffect, useState } from 'react';
import { Home } from './pages/Home.jsx';
import { Room } from './pages/Room.jsx';

function parseRoute() {
  const path = window.location.pathname;
  const m = path.match(/^\/r\/([A-Za-z0-9_-]+)$/);
  if (m) return { name: 'room', roomId: m[1] };
  return { name: 'home' };
}

export function App() {
  const [route, setRoute] = useState(parseRoute);

  useEffect(() => {
    const onPop = () => setRoute(parseRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (route.name === 'room') return <Room roomId={route.roomId} />;
  return <Home onJoin={(id) => {
    history.pushState({}, '', `/r/${id}`);
    setRoute({ name: 'room', roomId: id });
  }} />;
}
