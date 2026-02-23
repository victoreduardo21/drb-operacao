import React from 'react';
import { Trip, TripStatus } from '../types';
import { Clock, MapPin, CheckCircle2, ArrowRight, User, Package } from 'lucide-react';
import { motion } from 'motion/react';

interface TripTimelineProps {
  trips: Trip[];
}

export default function TripTimeline({ trips }: TripTimelineProps) {
  const getStatusColor = (status: TripStatus) => {
    switch (status) {
      case TripStatus.PENDING: return 'bg-slate-100 text-slate-500 border-slate-200';
      case TripStatus.COMPLETED: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Monitor de Viagens</h2>
          <p className="text-xs text-slate-500">Acompanhamento em tempo real do fluxo operacional</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {trips.map((trip, idx) => (
          <motion.div
            key={trip.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600 font-bold text-sm">
                    {trip.id.split('-')[1]}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{trip.customerName}</h3>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                      <Package size={10} />
                      <span>{trip.cargoType}</span>
                    </div>
                  </div>
                </div>
                
                <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusColor(trip.status)}`}>
                  {trip.status}
                </div>
              </div>

              <div className="flex items-center gap-6 mb-6">
                <div className="flex-1">
                  <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold mb-0.5">Origem</p>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-slate-400" />
                    <span className="text-xs font-medium text-slate-700">{trip.originTerminalId}</span>
                  </div>
                </div>
                <ArrowRight className="text-slate-300" size={16} />
                <div className="flex-1">
                  <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold mb-0.5">Destino</p>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-slate-400" />
                    <span className="text-xs font-medium text-slate-700">{trip.destinationTerminalId}</span>
                  </div>
                </div>
              </div>

              <div className="relative px-2 mt-2">
                <div className="absolute top-3 left-0 w-full h-0.5 bg-slate-100" />
                <div className="flex justify-between relative z-10">
                  {['Início', 'Origem', 'Em Rota', 'Destino', 'Fim'].map((step, sIdx) => {
                    const event = trip.timeline[sIdx];
                    const isActive = sIdx < trip.timeline.length;
                    const isCurrent = sIdx === trip.timeline.length - 1;
                    
                    return (
                      <div key={step} className="flex flex-col items-center gap-1 flex-1">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                          isActive 
                            ? isCurrent ? 'bg-blue-600 border-blue-600 text-white animate-pulse' : 'bg-emerald-500 border-emerald-500 text-white' 
                            : 'bg-white border-slate-200 text-slate-300'
                        }`}>
                          {isActive ? <CheckCircle2 size={12} /> : <span className="text-[8px] font-bold">{sIdx + 1}</span>}
                        </div>
                        <div className="flex flex-col items-center">
                          <span className={`text-[8px] font-bold text-center leading-tight ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                            {step}
                          </span>
                          {isActive && event && (
                            <div className="flex flex-col items-center mt-0.5 leading-none">
                              <span className="text-[6px] font-medium text-slate-400">
                                {new Date(event.timestamp).toLocaleDateString([], { day: '2-digit', month: '2-digit' })}
                              </span>
                              <span className="text-[7px] font-bold text-blue-600">
                                {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            
            <div className="bg-slate-50 px-4 py-2 border-t border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                <User size={12} />
                <span>Motorista: {trip.driverId || 'Aguardando atribuição'}</span>
              </div>
              <div className="text-[9px] text-slate-400 font-medium">
                {new Date(trip.createdAt).toLocaleDateString()}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
