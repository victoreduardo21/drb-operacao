import React, { useState } from 'react';
import { Truck, Clock, BarChart3, BrainCircuit, AlertCircle, CheckCircle2 } from 'lucide-react';
import { LogisticsData } from '../types';
import { analyzeOperations } from '../services/geminiService';
import { motion } from 'motion/react';

interface DashboardProps {
  data: LogisticsData;
}

export default function Dashboard({ data }: DashboardProps) {
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const activeTrips = data.trips.filter(t => t.status !== 'Finalizado' && t.status !== 'Pendente').length;
  const pendingRequests = data.trips.filter(t => t.status === 'Pendente').length;
  const totalVolume = data.trips.length;

  const handleAiAnalysis = async () => {
    setIsAnalyzing(true);
    const insight = await analyzeOperations(data);
    setAiInsight(insight);
    setIsAnalyzing(false);
  };

  const stats = [
    { label: 'Em Viagem (Andamento)', value: activeTrips, sub: 'Total na aba CO', icon: Truck, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Chamadas (Solicitações)', value: pendingRequests, sub: 'Aguardando aprovação', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Volume Total', value: totalVolume, sub: 'Fluxo Operacional', icon: BarChart3, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard Operacional</h2>
          <p className="text-slate-500">Visão geral da operação em tempo real</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          Sincronizado via CPF/Placa
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <stat.icon className={stat.color} size={20} />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-0.5">{stat.value}</h3>
            <p className="text-xs font-semibold text-slate-900">{stat.label}</p>
            <p className="text-[10px] text-slate-500">{stat.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 text-white p-6 rounded-2xl relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-emerald-500 rounded-lg">
                <BrainCircuit size={18} />
              </div>
              <h3 className="text-base font-bold">Analista Operacional IA</h3>
            </div>
            
            <div className="min-h-[100px] mb-4">
              {isAnalyzing ? (
                <div className="flex flex-col gap-1.5">
                  <div className="h-3 bg-slate-800 rounded w-3/4 animate-pulse" />
                  <div className="h-3 bg-slate-800 rounded w-1/2 animate-pulse" />
                  <div className="h-3 bg-slate-800 rounded w-2/3 animate-pulse" />
                </div>
              ) : (
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                  {aiInsight || "Clique para processar os dados atuais vindos da planilha e gerar um relatório tático."}
                </p>
              )}
            </div>

            <button
              onClick={handleAiAnalysis}
              disabled={isAnalyzing}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2"
            >
              {isAnalyzing ? "Processando..." : "Gerar Insight Tático"}
            </button>
          </div>
          
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl" />
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4">Monitor de Capacidade</h3>
          <div className="space-y-4">
            {data.terminals.slice(0, 3).map((terminal, idx) => {
              const occupancy = Math.floor(Math.random() * 80) + 10; // Mock occupancy
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{terminal.name}</span>
                    <span className="text-slate-500">{occupancy}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${occupancy}%` }}
                      className={`h-full rounded-full ${
                        occupancy > 80 ? 'bg-red-500' : occupancy > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
