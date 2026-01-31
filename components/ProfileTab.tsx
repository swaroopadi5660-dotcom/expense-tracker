
import React, { useState, useMemo } from 'react';
import { UserProfile, Expense, Theme } from '../types';
import ImageStudio from './ImageStudio';

interface ProfileTabProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  expensesCount: number;
  expenses: Expense[];
  theme: Theme;
  onToggleTheme: () => void;
}

const ProfileTab: React.FC<ProfileTabProps> = ({ profile, onUpdateProfile, expensesCount, expenses, theme, onToggleTheme }) => {
  const [showAIStudio, setShowAIStudio] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(profile);
  const [exportMonth, setExportMonth] = useState(new Date().toISOString().substring(0, 7));

  const isDark = theme === Theme.DARK;

  const handleSave = () => {
    onUpdateProfile(editedProfile);
    setIsEditing(false);
  };

  const monthsList = useMemo(() => {
    const list = [];
    const now = new Date();
    for (let i = 0; i < 24; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      list.push({
        label: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        value: d.toISOString().substring(0, 7)
      });
    }
    return list;
  }, []);

  const isMonthCompleted = useMemo(() => {
    const parts = exportMonth.split('-');
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    const lastDay = new Date(year, month, 0, 23, 59, 59);
    return new Date() > lastDay;
  }, [exportMonth]);

  const handleExport = () => {
    if (!isMonthCompleted) return;

    const filtered = expenses.filter(e => e.date.startsWith(exportMonth));
    
    // Aggregation logic for Export
    const map: Record<string, { category: string, subCategory: string, amount: number }> = {};
    filtered.forEach(e => {
      const key = `${e.category.toLowerCase()}|${e.subCategory.toLowerCase()}`;
      if (!map[key]) map[key] = { category: e.category, subCategory: e.subCategory, amount: 0 };
      map[key].amount += e.amount;
    });

    // Create CSV content
    const headers = ['Category', 'Sub-Category', 'Amount', 'Date', 'Comments'];
    const rows = filtered.map(e => [
      `"${e.category}"`,
      `"${e.subCategory}"`,
      e.amount,
      e.date,
      `"${e.comments || ''}"`
    ]);

    // Add aggregated section
    const summaryRows = [
      [],
      ['AGGREGATED SUMMARY'],
      ['Category', 'Sub-Category', 'Total Amount'],
      ...Object.values(map).map(r => [`"${r.category}"`, `"${r.subCategory}"`, r.amount])
    ];

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(',')),
      ...summaryRows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `noir_expenses_${exportMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getCurrencySymbol = (code: string) => {
    switch (code) {
      case 'INR': return '₹';
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'GBP': return '£';
      default: return code;
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter mb-2">IDENTITY</h1>
          <p className={`text-sm tracking-widest uppercase ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>Member clearance level: Elite</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={onToggleTheme}
            className={`text-[10px] font-black uppercase tracking-widest px-6 py-2 rounded-full transition-colors border ${isDark ? 'bg-zinc-900 border-zinc-800 text-white hover:bg-zinc-800' : 'bg-white border-zinc-200 text-black hover:bg-zinc-50'}`}
          >
            <i className={`fa-solid ${isDark ? 'fa-sun' : 'fa-moon'} mr-2`}></i>
            {isDark ? 'Light Vision' : 'Noir Mode'}
          </button>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={`text-[10px] font-black uppercase tracking-widest px-6 py-2 rounded-full transition-colors border ${isDark ? 'bg-zinc-900 border-zinc-800 text-white hover:bg-zinc-800' : 'bg-white border-zinc-200 text-black hover:bg-zinc-50'}`}
          >
            {isEditing ? 'Cancel' : 'Edit Bio'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className={`md:col-span-2 border rounded-3xl p-10 flex flex-col md:flex-row items-center gap-10 transition-colors ${isDark ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'}`}>
          <div className="relative group">
            <img 
              src={profile.avatarUrl} 
              alt="Avatar" 
              className={`w-32 h-32 rounded-full border-2 grayscale object-cover transition-colors ${isDark ? 'border-zinc-800' : 'border-zinc-100'}`} 
            />
            <button 
              onClick={() => setShowAIStudio(true)}
              className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[10px] font-black uppercase tracking-tighter text-white"
            >
              <i className="fa-solid fa-wand-magic-sparkles text-xl mb-1"></i>
              AI Magic
            </button>
          </div>
          <div className="flex-1 space-y-4 text-center md:text-left">
            {isEditing ? (
              <div className="space-y-4">
                <input 
                  type="text" 
                  value={editedProfile.name}
                  onChange={(e) => setEditedProfile({...editedProfile, name: e.target.value})}
                  className={`w-full border rounded-lg px-4 py-2 focus:ring-1 outline-none transition-colors ${isDark ? 'bg-black border-zinc-800 text-white focus:ring-white' : 'bg-zinc-50 border-zinc-200 text-black focus:ring-black'}`}
                  placeholder="Full Name"
                />
                <div className="flex gap-4">
                  <input 
                    type="number" 
                    value={editedProfile.monthlyBudget}
                    onChange={(e) => setEditedProfile({...editedProfile, monthlyBudget: parseInt(e.target.value)})}
                    className={`flex-1 border rounded-lg px-4 py-2 focus:ring-1 outline-none transition-colors ${isDark ? 'bg-black border-zinc-800 text-white focus:ring-white' : 'bg-zinc-50 border-zinc-200 text-black focus:ring-black'}`}
                    placeholder="Monthly Budget"
                  />
                  <select 
                    value={editedProfile.currency}
                    onChange={(e) => setEditedProfile({...editedProfile, currency: e.target.value})}
                    className={`w-24 border rounded-lg px-4 py-2 focus:ring-1 outline-none transition-colors text-xs ${isDark ? 'bg-black border-zinc-800 text-white focus:ring-white' : 'bg-zinc-50 border-zinc-200 text-black focus:ring-black'}`}
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                </div>
                <button onClick={handleSave} className={`w-full text-[10px] font-black uppercase tracking-[0.2em] py-3 rounded-full transition-all ${isDark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'}`}>Commit Changes</button>
              </div>
            ) : (
              <>
                <div>
                  <h2 className="text-3xl font-black tracking-tight">{profile.name}</h2>
                  <p className="text-zinc-400 font-mono text-xs uppercase tracking-widest">Active Operative &bull; Noir Sector</p>
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                  <div className={`border px-4 py-2 rounded-lg ${isDark ? 'bg-black border-zinc-900' : 'bg-zinc-50 border-zinc-100'}`}>
                    <p className="text-[9px] uppercase font-black text-zinc-400 tracking-widest">Total Entries</p>
                    <p className="text-xl font-bold">{expensesCount}</p>
                  </div>
                  <div className={`border px-4 py-2 rounded-lg ${isDark ? 'bg-black border-zinc-900' : 'bg-zinc-50 border-zinc-100'}`}>
                    <p className="text-[9px] uppercase font-black text-zinc-400 tracking-widest">Budget Goal</p>
                    <p className="text-xl font-bold">{getCurrencySymbol(profile.currency)} {profile.monthlyBudget.toLocaleString()}</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className={`rounded-3xl p-10 flex flex-col justify-between overflow-hidden relative transition-colors ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>
          <i className={`fa-solid fa-bolt absolute -right-8 -bottom-8 text-9xl ${isDark ? 'text-black/5' : 'text-white/5'}`}></i>
          <h3 className={`text-[10px] font-black tracking-[0.2em] uppercase ${isDark ? 'text-black/40' : 'text-white/40'}`}>Security Level</h3>
          <div className="relative z-10">
            <p className="text-4xl font-black italic tracking-tighter leading-none mb-1">ULTRA</p>
            <p className={`text-[10px] font-bold tracking-widest uppercase opacity-60`}>Verified & Encrypted</p>
          </div>
          <div className={`h-2 rounded-full mt-8 relative overflow-hidden ${isDark ? 'bg-black/10' : 'bg-white/10'}`}>
            <div className={`absolute inset-0 w-3/4 rounded-full ${isDark ? 'bg-black' : 'bg-white'}`}></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <section>
          <h2 className="text-lg font-bold tracking-widest uppercase mb-6 flex items-center gap-2">
            <span className={`w-8 h-px ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}></span>
            Export Ledger
          </h2>
          <div className={`border p-8 rounded-3xl transition-colors ${isDark ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'}`}>
            <p className="text-xs text-zinc-400 uppercase font-black tracking-widest mb-6">Select completed month to download</p>
            <div className="flex flex-col gap-4">
              <select 
                value={exportMonth}
                onChange={(e) => setExportMonth(e.target.value)}
                className={`w-full border rounded-xl px-5 py-3 text-sm font-bold tracking-widest uppercase outline-none transition-colors ${isDark ? 'bg-black border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200 text-black'}`}
              >
                {monthsList.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
              <button 
                onClick={handleExport}
                disabled={!isMonthCompleted}
                className={`flex items-center justify-center gap-3 font-bold uppercase tracking-widest text-xs px-8 py-4 rounded-full transition-all ${!isMonthCompleted ? 'opacity-20 cursor-not-allowed' : ''} ${isDark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'}`}
              >
                <i className="fa-solid fa-file-excel"></i>
                Export to CSV
              </button>
              {!isMonthCompleted && (
                <p className="text-[10px] text-red-500 font-bold uppercase tracking-tighter text-center mt-2 animate-pulse">
                  Month is not yet complete. Export unavailable.
                </p>
              )}
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold tracking-widest uppercase mb-6 flex items-center gap-2">
            <span className={`w-8 h-px ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}></span>
            Nano Banana
          </h2>
          <button 
            onClick={() => setShowAIStudio(true)}
            className={`group w-full flex items-center gap-6 p-8 border rounded-3xl transition-all text-left ${isDark ? 'bg-zinc-950 border-zinc-900 hover:border-zinc-500' : 'bg-white border-zinc-200 hover:border-zinc-400'}`}
          >
            <div className={`w-16 h-16 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>
              <i className="fa-solid fa-wand-magic-sparkles text-2xl"></i>
            </div>
            <div>
              <h3 className="font-bold uppercase tracking-widest text-sm">Asset Studio</h3>
              <p className="text-zinc-400 text-xs mt-1">Generate AI profile elements</p>
            </div>
          </button>
        </section>
      </div>

      {showAIStudio && (
        <ImageStudio 
          onClose={() => setShowAIStudio(false)} 
          onUpdateAvatar={(url) => onUpdateProfile({ ...profile, avatarUrl: url })}
        />
      )}
    </div>
  );
};

export default ProfileTab;
