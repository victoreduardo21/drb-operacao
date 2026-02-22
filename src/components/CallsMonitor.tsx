import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  RefreshCw, 
  AlertTriangle, 
  Database, 
  Activity, 
  Truck, 
  Clock,
  User as UserIcon,
  MapPin,
  CheckCircle2,
  Package,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchRequestsFromSheet, fetchCOFromSheet, sendSheetPost } from '../services/backend';
import { INITIAL_DATA } from '../constants';

interface CallsMonitorProps {
  refreshData: () => Promise<void>;
}

export default function CallsMonitor({ refreshData }: CallsMonitorProps) {
  const [requests, setRequests] = useState<any[]>([]);
  const [coData, setCoData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [tripForms, setTripForms] = useState<{ [key: string]: any }>({});
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      await refreshData(); // Use the global refresh
      const [reqs, co] = await Promise.all([
        fetchRequestsFromSheet(),
        fetchCOFromSheet()
      ]);
      
      // Use real data if available, otherwise use mocks for demonstration
      setRequests(reqs.length > 0 ? reqs : (INITIAL_DATA.mockRequests || []));
      setCoData(co.length > 0 ? co : (INITIAL_DATA.mockCO || []));
    } catch (error) {
      console.error('Error fetching data:', error);
      setRequests(INITIAL_DATA.mockRequests || []);
      setCoData(INITIAL_DATA.mockCO || []);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (id: string, field: string, value: string) => {
    setTripForms(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || {}),
        [field]: value
      }
    }));
  };

  const handleApprove = async (request: any) => {
    const form = tripForms[request.id] || {};
    if (!form.containers || !form.lacre || !form.rota || !form.janela) {
      alert('Por favor, preencha todos os campos da viagem.');
      return;
    }

    setProcessingId(request.id);
    
    const payload = {
      action: 'approve_request',
      requestId: request.id,
      tripData: {
        ...request,
        containers: form.containers,
        lacre: form.lacre,
        rota: form.rota,
        janela: form.janela,
        status: 'EM VIAGEM',
        approvedAt: new Date().toISOString()
      }
    };

    try {
      const result = await sendSheetPost('solicitacoes', payload);
      if (result.status === 'success') {
        // Refresh data
        await loadData();
        // Clear form
        const newForms = { ...tripForms };
        delete newForms[request.id];
        setTripForms(newForms);
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert('Erro ao processar aprovação.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Header Card */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
            <ClipboardList size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight uppercase">Monitoramento de Chamadas</h2>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Interface de Operação em Tempo Real</p>
          </div>
        </div>
        <button 
          onClick={loadData}
          disabled={isLoading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20"
        >
          <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
          SINCRONIZAR
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Column: Pending Calls */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
          <div className="bg-[#E85D04] p-2.5 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <Clock size={14} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Chamadas Pendentes</span>
            </div>
            <span className="bg-white/20 px-2 py-0.5 rounded text-[9px] font-bold">{requests.length} AGUARDANDO</span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
            {requests.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-20">
                <Database size={40} className="mb-3" />
                <p className="text-[10px] font-bold uppercase tracking-widest">Sem solicitações no momento</p>
              </div>
            ) : (
              <AnimatePresence>
                {requests.map((req) => (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-white">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                          <UserIcon size={20} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{req.motorista || 'Motorista Desconhecido'}</p>
                          <p className="text-[10px] text-slate-500 font-medium">{req.placa || 'S/ PLACA'} • {req.celular || 'S/ CONTATO'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-bold text-slate-400 uppercase">Solicitado em</p>
                        <p className="text-[10px] font-bold text-slate-600">{req.data || 'Agora'}</p>
                      </div>
                    </div>

                    <div className="p-3 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                            <Package size={10} /> CONTAINERS
                          </label>
                          <input 
                            type="text"
                            placeholder="Ex: MSCU1234567"
                            value={tripForms[req.id]?.containers || ''}
                            onChange={(e) => handleInputChange(req.id, 'containers', e.target.value)}
                            className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                            <CheckCircle2 size={10} /> LACRE
                          </label>
                          <input 
                            type="text"
                            placeholder="Ex: 987654"
                            value={tripForms[req.id]?.lacre || ''}
                            onChange={(e) => handleInputChange(req.id, 'lacre', e.target.value)}
                            className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                            <MapPin size={10} /> ORIGEM / DESTINO
                          </label>
                          <input 
                            type="text"
                            placeholder="Ex: SANTOS / CUBATÃO"
                            value={tripForms[req.id]?.rota || ''}
                            onChange={(e) => handleInputChange(req.id, 'rota', e.target.value)}
                            className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                            <Calendar size={10} /> JANELA
                          </label>
                          <input 
                            type="text"
                            placeholder="Ex: 14:00 - 16:00"
                            value={tripForms[req.id]?.janela || ''}
                            onChange={(e) => handleInputChange(req.id, 'janela', e.target.value)}
                            className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => handleApprove(req)}
                        disabled={processingId === req.id}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-2 rounded-lg text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/10"
                      >
                        {processingId === req.id ? (
                          <RefreshCw size={12} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={12} />
                        )}
                        APROVAR E INICIAR VIAGEM
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Right Column: Active Operational Control */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
          <div className="bg-[#0D1B2A] p-2.5 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <Truck size={14} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Controle Operacional Ativo</span>
            </div>
            <span className="bg-white/10 px-2 py-0.5 rounded text-[9px] font-bold">{coData.length} EM ROTA</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
            {coData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-20">
                <Activity size={40} className="mb-3" />
                <p className="text-[10px] font-bold uppercase tracking-widest">Nenhuma viagem ativa</p>
              </div>
            ) : (
              coData.map((trip) => (
                <div key={trip.id} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between hover:border-blue-200 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600">
                      <Truck size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-slate-900">{trip.motorista}</p>
                        <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded uppercase">{trip.placa}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        <span className="font-bold text-slate-700">{trip.rota}</span> • Janela: {trip.janela}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Container</p>
                      <p className="text-[10px] font-bold text-slate-700">{trip.containers}</p>
                    </div>
                    <ChevronRight size={16} className="text-slate-300" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
