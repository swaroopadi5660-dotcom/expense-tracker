
import React, { useState, useMemo } from 'react';
import { Expense, Theme } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

interface OverviewTabProps {
  expenses: Expense[];
  theme: Theme;
}

const COLORS = ['#FFFFFF', '#3F3F46', '#71717A', '#A1A1AA', '#D4D4D8', '#E4E4E7'];
const COLORS_LIGHT = ['#000000', '#27272A', '#52525B', '#71717A', '#A1A1AA', '#D4D4D8'];

const OverviewTab: React.FC<OverviewTabProps> = ({ expenses, theme }) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().substring(0, 7) // YYYY-MM
  );

  const isDark = theme === Theme.DARK;

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => e.date.startsWith(selectedMonth));
  }, [expenses, selectedMonth]);

  // Aggregate by category (case-insensitive)
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredExpenses.forEach(e => {
      const key = e.category.toLowerCase().trim();
      // Store the first version of the name found for display
      const displayKey = Object.keys(map).find(k => k.toLowerCase() === key) || e.category;
      map[displayKey] = (map[displayKey] || 0) + e.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredExpenses]);

  // Aggregate by Category AND Sub-Category (case-insensitive)
  const aggregatedLedger = useMemo(() => {
    const map: Record<string, { category: string, subCategory: string, amount: number, dates: Set<string> }> = {};
    
    filteredExpenses.forEach(e => {
      const catKey = e.category.toLowerCase().trim();
      const subKey = e.subCategory.toLowerCase().trim();
      const uniqueKey = `${catKey}|${subKey}`;
      
      if (!map[uniqueKey]) {
        map[uniqueKey] = {
          category: e.category,
          subCategory: e.subCategory,
          amount: 0,
          dates: new Set()
        };
      }
      map[uniqueKey].amount += e.amount;
      map[uniqueKey].dates.add(e.date);
    });

    return Object.values(map).sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses]);

  const totalSpent = useMemo(() => {
    return categoryData.reduce((acc, curr) => acc + curr.value, 0);
  }, [categoryData]);

  const topDrain = useMemo(() => {
    if (categoryData.length === 0) return 'N/A';
    const sorted = [...categoryData].sort((a, b) => b.value - a.value);
    return sorted[0].name;
  }, [categoryData]);

  const calendarDays = useMemo(() => {
    const parts = selectedMonth.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const date = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstDayIndex = date.getDay();

    const days = [];
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const dayStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const amount = filteredExpenses
        .filter(e => e.date === dayStr)
        .reduce((sum, curr) => sum + curr.amount, 0);
      days.push({ day: i, date: dayStr, amount });
    }
    return days;
  }, [selectedMonth, filteredExpenses]);

  const monthsList = useMemo(() => {
    const list = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      list.push({
        label: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        value: d.toISOString().substring(0, 7)
      });
    }
    return list;
  }, []);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter mb-2">OVERVIEW</h1>
          <p className={`text-sm tracking-widest uppercase ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>Aggregated financial forensics</p>
        </div>
        <div className="relative">
          <select 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className={`appearance-none border text-sm font-bold tracking-widest uppercase py-3 px-6 pr-12 rounded-full focus:ring-1 outline-none cursor-pointer transition-colors ${isDark ? 'bg-zinc-950 border-zinc-800 text-zinc-300 focus:ring-white' : 'bg-white border-zinc-200 text-black focus:ring-black'}`}
          >
            {monthsList.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          <i className="fa-solid fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none text-xs"></i>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div className={`border rounded-2xl p-8 flex flex-col items-center justify-center min-h-[300px] transition-colors ${isDark ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'}`}>
          <h3 className="text-zinc-400 text-[10px] font-black tracking-[0.2em] uppercase mb-6">Distribution</h3>
          {categoryData.length > 0 ? (
            <div className="w-full h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={isDark ? COLORS[index % COLORS.length] : COLORS_LIGHT[index % COLORS_LIGHT.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: isDark ? '#000' : '#fff', border: isDark ? '1px solid #333' : '1px solid #eee', borderRadius: '8px' }}
                    itemStyle={{ color: isDark ? '#fff' : '#000' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-zinc-400 text-sm italic">No data for this period</p>
          )}
        </div>

        <div className={`rounded-2xl p-8 flex flex-col justify-between transition-colors ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>
          <h3 className={`text-[10px] font-black tracking-[0.2em] uppercase ${isDark ? 'text-black/40' : 'text-white/40'}`}>Current Total</h3>
          <div>
            <p className="text-5xl font-black tracking-tight">₹{totalSpent.toLocaleString()}</p>
            <p className={`text-xs mt-2 uppercase tracking-widest font-bold ${isDark ? 'text-black/60' : 'text-white/60'}`}>Spent in {monthsList.find(m => m.value === selectedMonth)?.label}</p>
          </div>
          <div className={`pt-4 border-t ${isDark ? 'border-black/10' : 'border-white/10'}`}>
            <p className="text-[10px] uppercase font-black tracking-widest mb-1">Top Drain</p>
            <p className="text-sm font-bold">{topDrain}</p>
          </div>
        </div>
      </div>

      <section className="mb-12">
        <h2 className="text-lg font-bold tracking-widest uppercase mb-6 flex items-center gap-2">
          <span className={`w-8 h-px ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}></span>
          Activity Calendar
        </h2>
        <div className={`border rounded-2xl p-6 transition-colors ${isDark ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'}`}>
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-[10px] font-black text-zinc-400 uppercase tracking-widest">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((day, idx) => (
              <div 
                key={idx} 
                className={`aspect-square rounded-lg border flex flex-col items-center justify-center p-1 transition-all
                  ${day ? (isDark ? 'bg-black border-zinc-900' : 'bg-zinc-50 border-zinc-100') : 'opacity-10'} 
                  ${day && day.amount > 0 ? (isDark ? 'border-zinc-700 ring-1 ring-zinc-800' : 'border-zinc-300 ring-1 ring-zinc-200') : ''}`}
              >
                {day && (
                  <>
                    <span className="text-[10px] text-zinc-400 font-bold mb-1">{day.day}</span>
                    {day.amount > 0 && <span className="text-[9px] font-mono font-black">₹{day.amount}</span>}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold tracking-widest uppercase mb-6 flex items-center gap-2">
          <span className={`w-8 h-px ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}></span>
          Aggregated Ledger
        </h2>
        <div className={`overflow-hidden border rounded-2xl transition-colors ${isDark ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'}`}>
          <table className="w-full text-left text-sm">
            <thead className={`border-b text-zinc-500 uppercase text-[10px] font-black tracking-widest ${isDark ? 'bg-black border-zinc-900' : 'bg-zinc-50 border-zinc-100'}`}>
              <tr>
                <th className="px-6 py-4">Context</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4 text-right">Total Debit</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-zinc-900' : 'divide-zinc-100'}`}>
              {aggregatedLedger.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-zinc-400 italic">No ledger entries for this month.</td>
                </tr>
              ) : (
                aggregatedLedger.map((row, idx) => (
                  <tr key={idx} className={`transition-colors ${isDark ? 'hover:bg-zinc-900/50' : 'hover:bg-zinc-50'}`}>
                    <td className="px-6 py-4 font-bold">{row.subCategory}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 border rounded text-[10px] uppercase font-black tracking-widest ${isDark ? 'bg-black border-zinc-800 text-zinc-500' : 'bg-zinc-100 border-zinc-200 text-zinc-600'}`}>
                        {row.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-bold">₹{row.amount.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default OverviewTab;
