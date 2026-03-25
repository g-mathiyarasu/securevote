import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { Users, Vote, Plus, Trash2, Loader2, ShieldAlert } from 'lucide-react';

interface Stats {
  totalUsers: number;
  totalVotes: number;
  candidates: {
    id: number;
    name: string;
    party: string;
    votes: number;
  }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchStats();
  }, [user, navigate]);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else if (res.status === 401) {
        logout();
        navigate('/login');
      }
    } catch (err) {
      console.error('Failed to fetch stats');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-zinc-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">Admin Dashboard</h1>
            <p className="text-zinc-500">Manage election settings and monitor activity.</p>
          </div>
          <div className="flex items-center gap-3">
             <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full flex items-center gap-1">
               <ShieldAlert className="w-3 h-3" />
               ADMIN ACCESS
             </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <AdminStatCard
            icon={<Users className="w-6 h-6 text-indigo-600" />}
            label="Registered Voters"
            value={stats?.totalUsers.toString() || '0'}
          />
          <AdminStatCard
            icon={<Vote className="w-6 h-6 text-emerald-600" />}
            label="Total Votes Cast"
            value={stats?.totalVotes.toString() || '0'}
          />
          <AdminStatCard
            icon={<Plus className="w-6 h-6 text-amber-600" />}
            label="Active Candidates"
            value={stats?.candidates.length.toString() || '0'}
          />
          <AdminStatCard
            icon={<ShieldAlert className="w-6 h-6 text-red-600" />}
            label="Security Status"
            value="Active"
          />
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-zinc-900">Candidate Management</h3>
            <button className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-all">
              Add Candidate
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50">
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Candidate</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Party</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Votes</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {stats?.candidates.map((candidate) => (
                  <tr key={candidate.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-zinc-900">{candidate.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 text-xs font-medium rounded-full">
                        {candidate.party}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-zinc-900">{candidate.votes}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-zinc-400 hover:text-red-600 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminStatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
      <div className="flex items-center gap-4 mb-3">
        <div className="p-2 bg-zinc-50 rounded-lg">{icon}</div>
        <span className="text-sm font-medium text-zinc-500">{label}</span>
      </div>
      <h4 className="text-2xl font-bold text-zinc-900">{value}</h4>
    </div>
  );
}
