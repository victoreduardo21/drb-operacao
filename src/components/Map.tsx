import React from 'react';
import { LogisticsData } from '../types';

interface MapProps {
  data: LogisticsData;
}

export default function Map({ data }: MapProps) {
  // O usuário solicitou especificamente o uso deste mapa via iframe do Google Maps
  return (
    <div className="h-full w-full rounded-3xl overflow-hidden border border-slate-200 shadow-sm relative bg-slate-100">
      <iframe 
        src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d29170.331770955672!2d-46.333952!3d-23.9501312!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1spt-BR!2sbr!4v1771849986791!5m2!1spt-BR!2sbr" 
        width="100%" 
        height="100%" 
        style={{ border: 0 }} 
        allowFullScreen={true} 
        loading="lazy" 
        referrerPolicy="no-referrer-when-downgrade"
        title="Google Maps Operacional"
      />
      
      {/* Overlay de Status para manter a identidade visual */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/90 backdrop-blur px-4 py-2 rounded-2xl shadow-lg border border-slate-200">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Monitoramento Google Maps</span>
        </div>
      </div>
    </div>
  );
}
