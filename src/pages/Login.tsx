import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, ArrowRight, ShieldCheck, Phone } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Login, 2: Select Method, 3: OTP
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [maskedTarget, setMaskedTarget] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setStep(2);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Connection failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestOtp = async (selectedMethod: 'email' | 'phone') => {
    setIsLoading(true);
    setError('');
    setMethod(selectedMethod);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, method: selectedMethod }),
      });
      const data = await res.json();
      if (res.ok) {
        setMaskedTarget(data.target);
        setSimulatedOtp(data.simulatedOtp);
        setStep(3);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
        navigate(data.user.role === 'admin' ? '/admin' : '/vote');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-zinc-50 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-zinc-200 p-8"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-xl mb-4">
            <ShieldCheck className="w-8 h-8 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-bold text-zinc-900">
            {step === 1 ? 'Welcome Back' : step === 2 ? 'Choose Verification' : 'Verify Identity'}
          </h2>
          <p className="text-zinc-500 mt-2">
            {step === 1 
              ? 'Sign in to your secure voting account' 
              : step === 2 
                ? 'Select how you want to receive your security code'
                : `Enter the 6-digit code sent to ${maskedTarget}`}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg">
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                  placeholder="name@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? 'Processing...' : 'Continue'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        ) : step === 2 ? (
          <div className="space-y-4">
            <button
              onClick={() => handleRequestOtp('email')}
              disabled={isLoading}
              className="w-full p-4 border border-zinc-200 rounded-xl flex items-center gap-4 hover:bg-indigo-50 hover:border-indigo-200 transition-all group"
            >
              <div className="p-2 bg-indigo-100 rounded-lg group-hover:bg-indigo-200 transition-colors">
                <Mail className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="text-left">
                <p className="font-bold text-zinc-900">Email Verification</p>
                <p className="text-xs text-zinc-500">Send code to your registered email</p>
              </div>
            </button>
            <button
              onClick={() => handleRequestOtp('phone')}
              disabled={isLoading}
              className="w-full p-4 border border-zinc-200 rounded-xl flex items-center gap-4 hover:bg-indigo-50 hover:border-indigo-200 transition-all group"
            >
              <div className="p-2 bg-indigo-100 rounded-lg group-hover:bg-indigo-200 transition-colors">
                <Phone className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="text-left">
                <p className="font-bold text-zinc-900">Phone Verification</p>
                <p className="text-xs text-zinc-500">Send code via SMS to your phone</p>
              </div>
            </button>
            <button
              onClick={() => setStep(1)}
              className="w-full text-sm text-zinc-500 hover:text-zinc-700 font-medium mt-4"
            >
              Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            {simulatedOtp && (
              <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl mb-4">
                <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Simulated OTP (Real Delivery Failed):</p>
                <p className="text-2xl font-mono font-bold text-amber-900 tracking-widest">{simulatedOtp}</p>
                <div className="text-[10px] text-amber-600 mt-2 leading-tight space-y-1">
                  <p>The real {method} service failed to authenticate.</p>
                  {method === 'email' ? (
                    <p>Check your <b>GMAIL_USER</b> and 16-character <b>App Password</b> in Settings.</p>
                  ) : (
                    <>
                      <p>Check your <b>Twilio SID</b>, <b>Auth Token</b>, and <b>Phone Number</b> in Settings.</p>
                      <p className="font-medium">Note: Ensure your Twilio account has permissions to send SMS to India (+91).</p>
                    </>
                  )}
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">OTP Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-4 py-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-center text-2xl tracking-[0.5em] font-bold"
                placeholder="000000"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
            >
              {isLoading ? 'Verifying...' : 'Verify & Login'}
            </button>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleRequestOtp(method)}
                disabled={isLoading}
                className="w-full text-sm text-indigo-600 hover:text-indigo-700 font-semibold py-2"
              >
                Regenerate OTP
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full text-sm text-zinc-500 hover:text-zinc-700 font-medium"
              >
                Change Verification Method
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-zinc-100 text-center">
          <p className="text-sm text-zinc-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-600 font-semibold hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
