import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Users, Vote, TrendingUp, Award } from 'lucide-react';

interface Result {
  id: number;
  name: string;
  party: string;
  votes: number;
}

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Results() {
  const [results, setResults] = useState<Result[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);

  useEffect(() => {
    const socket = io();

    socket.on('initial_results', (data: Result[]) => {
      setResults(data);
      setTotalVotes(data.reduce((acc, curr) => acc + curr.votes, 0));
    });

    socket.on('results_update', (data: Result[]) => {
      setResults(data);
      setTotalVotes(data.reduce((acc, curr) => acc + curr.votes, 0));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const sortedResults = [...results].sort((a, b) => b.votes - a.votes);
  const winner = sortedResults[0];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-zinc-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-zinc-900 mb-4">Live Election Results</h1>
          <p className="text-zinc-600">Real-time updates directly from the secure voting blockchain.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <StatCard
            icon={<Users className="w-6 h-6 text-indigo-600" />}
            label="Total Votes Cast"
            value={totalVotes.toLocaleString()}
            trend="+12% from last hour"
          />
          <StatCard
            icon={<Award className="w-6 h-6 text-emerald-600" />}
            label="Current Leader"
            value={winner?.name || 'N/A'}
            subValue={winner ? `${winner.party}` : ''}
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6 text-amber-600" />}
            label="Voter Turnout"
            value="64.2%"
            trend="High participation"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Bar Chart */}
          <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm">
            <h3 className="text-xl font-bold text-zinc-900 mb-8 flex items-center gap-2">
              <Vote className="w-5 h-5 text-indigo-600" />
              Vote Distribution
            </h3>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={results}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                    {results.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Leaderboard Table */}
          <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm">
            <h3 className="text-xl font-bold text-zinc-900 mb-8">Detailed Standings</h3>
            <div className="space-y-6">
              {sortedResults.map((result, index) => (
                <div key={result.id} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center font-bold text-zinc-500 text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-end mb-2">
                      <div>
                        <h4 className="font-bold text-zinc-900">{result.name}</h4>
                        <p className="text-xs text-zinc-500">{result.party}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-zinc-900">{result.votes}</span>
                        <span className="text-xs text-zinc-400 ml-1">votes</span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${totalVotes > 0 ? (result.votes / totalVotes) * 100 : 0}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, trend }: { icon: React.ReactNode, label: string, value: string, subValue?: string, trend?: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
      <div className="flex items-center gap-4 mb-4">
        <div className="p-2 bg-zinc-50 rounded-lg">{icon}</div>
        <span className="text-sm font-medium text-zinc-500">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <h4 className="text-3xl font-bold text-zinc-900">{value}</h4>
        {subValue && <span className="text-sm text-zinc-400">{subValue}</span>}
      </div>
      {trend && <p className="text-xs text-emerald-600 font-medium mt-2">{trend}</p>}
    </div>
  );
}
