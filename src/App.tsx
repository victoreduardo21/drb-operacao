import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Map from './components/Map';
import TripTimeline from './components/TripTimeline';
import TerminalList from './components/TerminalList';
import CallsMonitor from './components/CallsMonitor';
import { INITIAL_DATA } from './constants';
import { LogisticsData, User } from './types';
import { fetchTerminalsFromSheet, GOOGLE_SCRIPT_URL, findValue } from './services/backend';
import { LogIn, ShieldCheck, Truck, ArrowRight, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState<LogisticsData>(INITIAL_DATA);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Simple login simulation
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const loadData = async () => {
    const terminals = await fetchTerminalsFromSheet();
    if (terminals.length > 0) {
      setData(prev => ({ ...prev, terminals }));
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();

    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);

    try {
      const response = await fetch(`${GOOGLE_SCRIPT_URL}?type=usuarios&nocache=${Date.now()}`);
      const users = await response.json();

      if (!Array.isArray(users)) {
        throw new Error("Erro ao carregar usuários do banco de dados.");
      }

      const foundUser = users.find(u => {
        const email = findValue(u, ['EMAIL', 'E-MAIL', 'USUARIO', 'USER']);
        const pass = findValue(u, ['SENHA', 'PASSWORD', 'PASS']);
        const status = findValue(u, ['STATUS', 'ATIVO']);
        
        const isStatusActive = status === true || status === 1 || status === "1" || 
                             (typeof status === 'string' && ['ATIVO', 'TRUE', 'SIM'].includes(status.toUpperCase()));

        return email?.toString().toLowerCase() === loginEmail.toLowerCase() && 
               pass?.toString() === loginPass &&
               isStatusActive;
      });

      if (foundUser) {
        setUser({
          id: (findValue(foundUser, ['ID', 'CODIGO']) || Math.random().toString()).toString(),
          name: (findValue(foundUser, ['NOME', 'NOME COMPLETO', 'USER_NAME']) || 'Usuário').toString(),
          email: loginEmail,
          role: (findValue(foundUser, ['ROLE', 'CARGO', 'NIVEL']) || 'Operador').toString()
        });
      } else {
        // Contingency login
        if (loginEmail === 'admin@drb.com' && loginPass === 'drb123') {
          setUser({
            id: 'contingency-1',
            name: 'Administrador (Contingência)',
            email: 'admin@drb.com',
            role: 'Gerente Operacional'
          });
        } else {
          alert('Credenciais inválidas ou usuário inativo.');
        }
      }
    } catch (error) {
      console.error("Erro no login:", error);
      // Fallback to contingency login on network error
      if (loginEmail === 'admin@drb.com' && loginPass === 'drb123') {
        setUser({
          id: 'contingency-1',
          name: 'Administrador (Offline)',
          email: 'admin@drb.com',
          role: 'Gerente Operacional'
        });
      } else {
        alert('Erro de conexão com o banco de dados. Tente novamente.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setLoginEmail('');
    setLoginPass('');
    setActiveTab('dashboard');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex font-sans">
        {/* Left Side - Brand/Hero */}
        <div className="hidden lg:flex w-1/2 bg-[#020617] p-16 flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-24">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Truck className="text-white" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight">DRB Logistica operação</h1>
            </div>

            <div className="max-w-md">
              <h2 className="text-6xl font-bold text-white leading-tight mb-4">
                Sistema <span className="text-white">Operacional</span>
                <br />
                <span className="text-blue-500">Inteligente</span>
              </h2>
              <p className="text-slate-400 text-lg leading-relaxed">
                Controle total de frotas, terminais e gestão operacional da DRB Logistica operação. 
                Otimize sua logística com dados em tempo real.
              </p>
            </div>
          </div>

          <div className="relative z-10">
            <p className="text-slate-500 text-xs">
              © 2026 GTS - Global Tech Software. Todos os direitos reservados.
            </p>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl" />
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-8">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full max-w-[380px]"
          >
            <div className="mb-8">
              <h3 className="text-3xl font-bold text-slate-900 mb-2">Bem-vindo</h3>
              <p className="text-slate-500 text-sm">Insira suas credenciais para acessar o painel.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Corporativo</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <LogIn size={18} />
                  </div>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="nome@drblogistica.com"
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Senha</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <ShieldCheck size={18} />
                  </div>
                  <input
                    type="password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 text-sm"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                  <span className="text-xs text-slate-600 group-hover:text-slate-900 transition-colors">Lembrar-me</span>
                </label>
                <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-500 transition-colors">Esqueceu a senha?</a>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 group text-sm"
              >
                {isLoggingIn ? "Verificando..." : "Acessar Painel"}
                {!isLoggingIn && (
                  <motion.div
                    animate={{ x: [0, 4, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    <ArrowRight size={18} />
                  </motion.div>
                )}
              </button>
            </form>

            <div className="mt-10 text-center">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                Acesso restrito a colaboradores autorizados.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout} 
      />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 bg-white border-b border-slate-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{activeTab}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-bold text-slate-900">{user.name}</p>
              <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-tighter">{user.role}</p>
            </div>
            <div className="w-8 h-8 bg-slate-100 rounded-full border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-600">
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden p-5">
          {activeTab === 'map' ? (
            <div className="h-full w-full">
              <Map data={data} />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full flex flex-col overflow-y-auto custom-scrollbar"
              >
                {activeTab === 'dashboard' && <Dashboard data={data} />}
                {activeTab === 'calls' && <CallsMonitor refreshData={loadData} />}
                {activeTab === 'trips' && <TripTimeline trips={data.trips} />}
                {activeTab === 'terminals' && <TerminalList terminals={data.terminals} refreshData={loadData} />}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </main>
    </div>
  );
}
