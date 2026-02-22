import React, { useState } from 'react';
import { Terminal } from '../types';
import { 
  Building2, 
  MapPin, 
  Save, 
  Trash2, 
  Search, 
  Hash, 
  Navigation
} from 'lucide-react';
import { motion } from 'motion/react';
import { sendSheetPost } from '../services/backend';

interface TerminalListProps {
  terminals: Terminal[];
  refreshData: () => Promise<void>;
}

export default function TerminalList({ terminals, refreshData }: TerminalListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    cnpj: '',
    lat: '',
    lng: ''
  });

  const filteredTerminals = terminals.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    const payload = {
      type: 'terminais',
      action: 'create',
      data: {
        ...formData,
        lat: parseFloat(formData.lat),
        lng: parseFloat(formData.lng),
        radius: 0.1,
        capacity: 100
      }
    };

    try {
      const result = await sendSheetPost('terminais', payload);
      if (result.status === 'success') {
        alert('Terminal salvo com sucesso!');
        setFormData({ name: '', city: '', cnpj: '', lat: '', lng: '' });
        await refreshData();
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert('Erro ao salvar terminal. Verifique sua conexão.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-900">Cadastro Operacional</h2>
        <div className="bg-blue-50 text-blue-600 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border border-blue-100">
          {terminals.length} TERMINAIS ATIVOS
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Left Side: Form */}
        <div className="w-[400px] flex flex-col gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="bg-blue-50/50 p-3 border-b border-slate-100 flex items-center gap-2 text-blue-600">
              <Save size={16} />
              <span className="text-[10px] font-bold uppercase tracking-widest">NOVO REGISTRO</span>
            </div>
            
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">NOME COMERCIAL</label>
                <input
                  type="text"
                  placeholder="Ex: PÁTIO LOG"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">CIDADE</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={e => setFormData({...formData, city: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">CNPJ</label>
                  <input
                    type="text"
                    value={formData.cnpj}
                    onChange={e => setFormData({...formData, cnpj: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">LATITUDE</label>
                  <input
                    type="text"
                    placeholder="-23,55"
                    value={formData.lat}
                    onChange={e => setFormData({...formData, lat: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">LONGITUDE</label>
                  <input
                    type="text"
                    placeholder="-46,63"
                    value={formData.lng}
                    onChange={e => setFormData({...formData, lng: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 text-xs uppercase tracking-widest"
              >
                <Save size={16} />
                {isSaving ? 'SALVANDO...' : 'SALVAR NA BASE'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: List */}
        <div className="flex-1 flex flex-col gap-3 overflow-hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Pesquisar terminais..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
            {filteredTerminals.map((terminal, idx) => (
              <motion.div
                key={terminal.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-slate-900">{terminal.name}</h3>
                      <span className="text-[9px] font-bold text-slate-400 uppercase">ID: {terminal.id}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <MapPin size={12} className="text-slate-400" />
                        <span>{terminal.city || 'S/D'}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <Hash size={12} className="text-slate-400" />
                        <span>{terminal.cnpj || 'S/D'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">
                    RAIO: {terminal.radius}km
                  </div>
                  <button className="text-slate-300 hover:text-red-500 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
