
import React, { useState } from 'react';
import { Expense, Theme } from '../types';
import { parseExpenseString } from '../geminiService';

interface ExpenseTabProps {
  onAddExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
  expenses: Expense[];
  theme: Theme;
}

const ExpenseTab: React.FC<ExpenseTabProps> = ({ onAddExpense, onDeleteExpense, expenses, theme }) => {
  const [input, setInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDark = theme === Theme.DARK;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsParsing(true);
    setError(null);

    try {
      const parsed = await parseExpenseString(input);
      
      // Mandatory checks
      if (!parsed || !parsed.category || parsed.amount === undefined || isNaN(Number(parsed.amount))) {
        setError('Invalid Input: Category and Amount are mandatory.');
        setIsParsing(false);
        return;
      }

      const newExpense: Expense = {
        id: crypto.randomUUID(),
        date: parsed.date || new Date().toISOString().split('T')[0], // Default to current date
        category: parsed.category,
        subCategory: parsed.subCategory || 'General',
        amount: Number(parsed.amount),
        comments: parsed.comments,
        timestamp: Date.now(),
      };
      
      onAddExpense(newExpense);
      setInput('');
    } catch (err) {
      setError('An error occurred while parsing. Please check your syntax.');
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tighter mb-2">ADD EXPENSE</h1>
        <p className={`text-sm tracking-widest uppercase ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>Input your daily spending flow</p>
      </header>

      <div className={`border p-8 rounded-2xl mb-12 shadow-2xl transition-colors duration-500 ${isDark ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'}`}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-[10px] font-bold uppercase tracking-widest mb-3 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Natural Language Input
            </label>
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='e.g. "Food, Office, 30" (Category, Sub-Cat, Amount)'
                className={`w-full border rounded-xl px-5 py-4 transition-all outline-none text-lg placeholder:opacity-30 ${isDark ? 'bg-black border-zinc-800 text-white focus:ring-1 focus:ring-white focus:border-white' : 'bg-zinc-50 border-zinc-200 text-black focus:ring-1 focus:ring-black focus:border-black'}`}
                disabled={isParsing}
              />
              {isParsing && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-zinc-400">
                  <i className="fa-solid fa-spinner animate-spin"></i>
                  <span className="text-xs uppercase font-bold tracking-tighter">Parsing...</span>
                </div>
              )}
            </div>
            {error && <p className="mt-3 text-red-500 text-xs font-bold uppercase tracking-widest">{error}</p>}
          </div>
          
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isParsing || !input.trim()}
              className={`font-bold uppercase tracking-widest text-xs px-8 py-3 rounded-full transition-all ${isDark ? 'bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500' : 'bg-black text-white hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400'}`}
            >
              Record Entry
            </button>
          </div>
        </form>

        <div className={`mt-8 pt-8 border-t grid grid-cols-2 md:grid-cols-4 gap-4 text-center ${isDark ? 'border-zinc-900' : 'border-zinc-100'}`}>
          <div>
            <p className="text-zinc-600 text-[9px] uppercase font-black tracking-widest mb-1">Date (Optional)</p>
            <p className="text-zinc-400 text-xs italic">Default: Today</p>
          </div>
          <div>
            <p className="text-zinc-600 text-[9px] uppercase font-black tracking-widest mb-1">Category*</p>
            <p className="text-zinc-400 text-xs italic">e.g. Food</p>
          </div>
          <div>
            <p className="text-zinc-600 text-[9px] uppercase font-black tracking-widest mb-1">Sub-Cat</p>
            <p className="text-zinc-400 text-xs italic">e.g. Office</p>
          </div>
          <div>
            <p className="text-zinc-600 text-[9px] uppercase font-black tracking-widest mb-1">Amount*</p>
            <p className="text-zinc-400 text-xs italic">e.g. 30</p>
          </div>
        </div>
      </div>

      <section>
        <h2 className="text-lg font-bold tracking-widest uppercase mb-6 flex items-center gap-2">
          <span className={`w-8 h-px ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}></span>
          Recent History
        </h2>
        
        <div className="space-y-3">
          {expenses.slice(0, 5).length === 0 ? (
            <div className={`text-center py-12 border border-dashed rounded-xl text-zinc-400 ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
              <i className="fa-solid fa-ghost text-3xl mb-4 opacity-20"></i>
              <p className="text-sm">No expenses recorded yet.</p>
            </div>
          ) : (
            expenses.slice(0, 5).map(expense => (
              <div key={expense.id} className={`group border transition-colors p-5 rounded-xl flex items-center justify-between ${isDark ? 'bg-zinc-950 border-zinc-900 hover:border-zinc-700' : 'bg-white border-zinc-200 hover:border-zinc-400'}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 border rounded-lg flex items-center justify-center ${isDark ? 'bg-black border-zinc-800' : 'bg-zinc-50 border-zinc-100'}`}>
                    <span className="text-xs font-black text-zinc-500">{expense.category[0].toUpperCase()}</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight">{expense.subCategory}</h3>
                    <p className="text-zinc-400 text-[10px] uppercase font-bold tracking-widest">{expense.category} &bull; {expense.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <span className="text-lg font-mono font-bold">-{expense.amount.toLocaleString()}</span>
                  <button 
                    onClick={() => onDeleteExpense(expense.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-zinc-400 hover:text-red-500 transition-all"
                  >
                    <i className="fa-solid fa-trash-can text-sm"></i>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default ExpenseTab;
