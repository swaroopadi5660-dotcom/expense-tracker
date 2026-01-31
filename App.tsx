import React, { useState, useEffect } from 'react';
import { Tab, Expense, UserProfile, Theme } from './types';
import ExpenseTab from './components/ExpenseTab';
import OverviewTab from './components/OverviewTab';
import ProfileTab from './components/ProfileTab';

const STORAGE_KEY_EXPENSES = 'noir_expenses';
const STORAGE_KEY_PROFILE = 'noir_profile';
const STORAGE_KEY_THEME = 'noir_theme';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.EXPENSE);
  const [theme, setTheme] = useState<Theme>(Theme.DARK);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Alex Sterling',
    avatarUrl: 'https://picsum.photos/200',
    monthlyBudget: 50000,
    currency: 'INR'
  });

  // Load initial data
  useEffect(() => {
    const savedExpenses = localStorage.getItem(STORAGE_KEY_EXPENSES);
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }
    const savedProfile = localStorage.getItem(STORAGE_KEY_PROFILE);
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
    if (savedTheme) {
      setTheme(savedTheme as Theme);
    }
  }, []);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_THEME, theme);
  }, [theme]);

  const addExpense = (expense: Expense) => {
    setExpenses(prev => [expense, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const toggleTheme = () => {
    setTheme(prev => prev === Theme.DARK ? Theme.LIGHT : Theme.DARK);
  };

  const isDark = theme === Theme.DARK;

  return (
    <div className={`h-[100dvh] w-full flex flex-col md:flex-row overflow-hidden transition-colors duration-500 ${isDark ? 'bg-black text-white' : 'bg-zinc-50 text-black'}`}>
      {/* Navigation: Fixed bottom on mobile, side on desktop */}
      <nav className={`fixed bottom-0 left-0 right-0 md:relative md:w-24 md:h-full border-t md:border-t-0 md:border-r flex md:flex-col items-center justify-around md:justify-center gap-8 py-4 z-50 transition-colors duration-500 ${isDark ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'}`}>
        <button 
          onClick={() => setActiveTab(Tab.EXPENSE)}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === Tab.EXPENSE ? (isDark ? 'text-white' : 'text-black') + ' scale-110' : 'text-zinc-400 hover:text-zinc-600'}`}
        >
          <i className="fa-solid fa-receipt text-xl"></i>
          <span className="text-[10px] font-medium uppercase tracking-widest">Entry</span>
        </button>
        <button 
          onClick={() => setActiveTab(Tab.OVERVIEW)}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === Tab.OVERVIEW ? (isDark ? 'text-white' : 'text-black') + ' scale-110' : 'text-zinc-400 hover:text-zinc-600'}`}
        >
          <i className="fa-solid fa-chart-pie text-xl"></i>
          <span className="text-[10px] font-medium uppercase tracking-widest">View</span>
        </button>
        <button 
          onClick={() => setActiveTab(Tab.PROFILE)}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === Tab.PROFILE ? (isDark ? 'text-white' : 'text-black') + ' scale-110' : 'text-zinc-400 hover:text-zinc-600'}`}
        >
          <i className="fa-solid fa-user-ninja text-xl"></i>
          <span className="text-[10px] font-medium uppercase tracking-widest">Me</span>
        </button>
      </nav>

      {/* Main Content Area: Independently scrollable container */}
      <main className="flex-1 h-full overflow-y-auto overflow-x-hidden scroll-smooth -webkit-overflow-scrolling-touch">
        <div className="max-w-4xl mx-auto px-6 py-12 pb-32 md:pb-12">
          {activeTab === Tab.EXPENSE && (
            <ExpenseTab 
              onAddExpense={addExpense} 
              onDeleteExpense={deleteExpense}
              expenses={expenses} 
              theme={theme}
            />
          )}
          {activeTab === Tab.OVERVIEW && (
            <OverviewTab expenses={expenses} theme={theme} />
          )}
          {activeTab === Tab.PROFILE && (
            <ProfileTab 
              profile={profile} 
              onUpdateProfile={setProfile}
              expensesCount={expenses.length}
              expenses={expenses}
              theme={theme}
              onToggleTheme={toggleTheme}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;