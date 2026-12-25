import { useState } from 'react';
import Auth from './Auth.jsx';
import Readings from './Readings.jsx';
import Reports from './Reports.jsx';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [tab, setTab] = useState('readings');

  function login({ token, user }) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  }

  function logout() {
    localStorage.clear();
    setUser(null);
    setTab('readings');
  }

  if (!user) return <Auth onLogin={login} />;

  return (
    <main>
      <header>
        <h1>Sweety</h1>
        <span>{user.name}</span>
        <button className="quiet" onClick={logout}>Log out</button>
      </header>
      <nav>
        {['readings', 'reports'].map((name) => (
          <button key={name} className={tab === name ? '' : 'quiet'} onClick={() => setTab(name)}>
            {name === 'readings' ? 'Readings' : 'Reports'}
          </button>
        ))}
      </nav>
      {tab === 'readings' ? <Readings /> : <Reports />}
    </main>
  );
}
