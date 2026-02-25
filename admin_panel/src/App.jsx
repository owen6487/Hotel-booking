import React, { useMemo, useState } from 'react';
import axios from 'axios';
import Booking from '../component/Booking';
import { backendurl } from './config';

function App() {
  const [authToken, setAuthToken] = useState(localStorage.getItem('authToken') || '');
  const [authAccount, setAuthAccount] = useState(() => {
    try {
      const saved = localStorage.getItem('authAccount');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAuthenticated = useMemo(() => !!authToken, [authToken]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${backendurl}/api/accounts/login`, {
        email: form.email,
        password: form.password,
      });

      const { token, account } = response.data;
      localStorage.setItem('authToken', token);
      localStorage.setItem('authAccount', JSON.stringify(account));
      setAuthToken(token);
      setAuthAccount(account);
      setForm({ email: '', password: '' });
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authAccount');
    setAuthToken('');
    setAuthAccount(null);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <form className="bg-white p-6 rounded-lg shadow-md w-full max-w-md" onSubmit={handleLogin}>
          <h1 className="text-2xl font-bold mb-4">Admin/Reception Login</h1>

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            className="w-full border p-2 rounded mb-3"
            required
          />
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password"
            className="w-full border p-2 rounded mb-3"
            required
          />

          {error ? <p className="text-red-600 text-sm mb-2">{error}</p> : null}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
          <p className="text-xs text-gray-500 mt-3">
            First setup only: create first admin via API <code>/api/accounts/bootstrap-admin</code>.
          </p>
        </form>
      </div>
    );
  }

  return <Booking token={authToken} account={authAccount} onLogout={handleLogout} />;
}

export default App;
