import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      onLogin(await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body: form }));
    } catch (e) {
      setError(e.message);
    }
  }

  const field = (key, label, type) => (
    <label>
      {label}
      <input type={type} value={form[key]} required onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <main>
      <h1>Sweety</h1>
      <p>Track your blood glucose, four readings a day.</p>
      <form onSubmit={submit}>
        {isNew && field('name', 'Name', 'text')}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', 'password')}
        <button>{isNew ? 'Create account' : 'Log in'}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="quiet" onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </main>
  );
}
