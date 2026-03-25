import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircle2, AlertCircle, Vote as VoteIcon, Loader2 } from 'lucide-react';

interface Candidate {
  id: number;
  name: string;
  party: string;
  symbol: string;
}

export default function VotingPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.has_voted) {
      setSuccess(true);
      setIsLoading(false);
      return;
    }

    fetchCandidates();
  }, [user, navigate]);

  const fetchCandidates = async () => {
    try {
      const res = await fetch('/api/candidates', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCandidates(data);
      } else if (res.status === 401) {
        logout();
        navigate('/login');
      }
    } catch (err) {
      setError('Failed to load candidates');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVote = async () => {
    if (!selectedId) return;
    
    setIsSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ candidateId: selectedId }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        // Update local user state if needed, but usually we just show success
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to cast vote. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-zinc-50 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-zinc-200 p-10 text-center"
        >
          <div className="inline-flex items-center justify-center p-4 bg-emerald-100 rounded-full mb-6">
            <CheckCircle2 className="w-12 h-12 text-emerald-600" />
          </div>
          <h2 className="text-3xl font-bold text-zinc-900 mb-4">Vote Cast Successfully!</h2>
          <p className="text-zinc-600 mb-8 leading-relaxed">
            Thank you for participating in the democratic process. Your vote has been securely recorded and anonymized.
          </p>
          <button
            onClick={() => navigate('/results')}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            View Live Results
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-zinc-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-zinc-900 mb-4">Telangana State Assembly Elections</h1>
          <p className="text-zinc-600 max-w-2xl mx-auto">
            Select your candidate for the Telangana Legislative Assembly. 
            Your vote is encrypted and stored securely using blockchain-inspired technology.
          </p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {candidates.map((candidate) => (
            <motion.div
              key={candidate.id}
              whileHover={{ y: -4 }}
              onClick={() => setSelectedId(candidate.id)}
              className={`cursor-pointer p-6 rounded-2xl border-2 transition-all flex items-center gap-6 ${
                selectedId === candidate.id
                  ? 'bg-indigo-50 border-indigo-600 shadow-md'
                  : 'bg-white border-zinc-200 hover:border-zinc-300'
              }`}
            >
              <div className="w-16 h-16 bg-zinc-100 rounded-xl flex items-center justify-center text-3xl">
                {candidate.symbol}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-zinc-900">{candidate.name}</h3>
                <p className="text-zinc-500 font-medium">{candidate.party}</p>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                selectedId === candidate.id ? 'border-indigo-600 bg-indigo-600' : 'border-zinc-300'
              }`}>
                {selectedId === candidate.id && <div className="w-2 h-2 bg-white rounded-full" />}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleVote}
            disabled={!selectedId || isSubmitting}
            className="px-12 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing Vote...
              </>
            ) : (
              <>
                <VoteIcon className="w-6 h-6" />
                Confirm and Cast Vote
              </>
            )}
          </button>
        </div>
        
        <p className="text-center text-zinc-400 text-sm mt-8">
          By clicking confirm, you agree that this action is final and cannot be undone.
        </p>
      </div>
    </div>
  );
}
