import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Lock } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="admin-login-page" className="min-h-screen flex items-center justify-center bg-[#0A0A0A]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm px-6"
      >
        <div className="text-center mb-10">
          <div className="w-12 h-12 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center mx-auto mb-4">
            <Lock size={18} strokeWidth={1.5} className="text-neutral-400" />
          </div>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-2">
            Admin Panel
          </p>
          <h1 className="text-2xl font-light tracking-tight text-[#F5F5F5]">
            Sign In
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="email" className="text-xs text-neutral-500 mb-1.5 block">Email</Label>
            <Input
              id="email"
              type="email"
              data-testid="login-email-input"
              placeholder="admin@olabisi.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="bg-[#121212] border-white/10 text-white placeholder:text-neutral-600 focus:border-white/30"
              required
            />
          </div>
          <div>
            <Label htmlFor="password" className="text-xs text-neutral-500 mb-1.5 block">Password</Label>
            <Input
              id="password"
              type="password"
              data-testid="login-password-input"
              placeholder="Enter password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="bg-[#121212] border-white/10 text-white placeholder:text-neutral-600 focus:border-white/30"
              required
            />
          </div>

          {error && (
            <p data-testid="login-error" className="text-red-400 text-xs">{error}</p>
          )}

          <button
            type="submit"
            data-testid="login-submit-btn"
            disabled={loading}
            className="w-full bg-white text-black py-2.5 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
