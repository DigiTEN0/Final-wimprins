
import React, { useState } from 'react';
import { UserData } from '../types';

interface LeadFormProps {
  onSubmit: (data: UserData) => void;
}

const LeadForm: React.FC<LeadFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.email) {
      setIsSubmitting(true);
      // Simuleer een kleine vertraging voor "processing" gevoel
      setTimeout(() => onSubmit(formData), 800);
    }
  };

  return (
    <div className="bg-zinc-900/90 backdrop-blur-md border border-zinc-800 rounded-[32px] p-8 shadow-2xl max-w-[360px] mr-auto">
      <div className="mb-6 text-left">
        <div className="w-10 h-10 bg-[#c9a96e]/10 rounded-full flex items-center justify-center mb-4">
          <svg className="w-5 h-5 text-[#c9a96e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h3 className="font-heading text-[18px] font-bold text-white tracking-tight">Persoonlijk Advies</h3>
        <p className="text-[12px] text-zinc-500 mt-2 leading-relaxed">Stel uw profiel in om direct toegang te krijgen tot onze volledige expertise en collectiegegevens.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest ml-1">Naam</label>
          <input 
            required
            type="text" 
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full bg-black/40 border border-zinc-800 rounded-2xl px-5 py-3.5 text-[14px] text-white focus:outline-none focus:border-[#c9a96e] focus:ring-1 focus:ring-[#c9a96e]/20 transition-all placeholder:text-zinc-800"
            placeholder="Uw volledige naam"
          />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest ml-1">E-mail</label>
          <input 
            required
            type="email" 
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            className="w-full bg-black/40 border border-zinc-800 rounded-2xl px-5 py-3.5 text-[14px] text-white focus:outline-none focus:border-[#c9a96e] focus:ring-1 focus:ring-[#c9a96e]/20 transition-all placeholder:text-zinc-800"
            placeholder="e-mailadres"
          />
        </div>

        <button 
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-[#c9a96e] text-black font-bold text-[11px] uppercase tracking-[0.2em] rounded-2xl hover:bg-[#d4b984] transition-all active:scale-[0.97] mt-3 shadow-xl shadow-[#c9a96e]/10 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
          ) : (
            "Configureer Adviseur"
          )}
        </button>
        
        <p className="text-[9px] text-center text-zinc-600 px-4">Door verder te gaan gaat u akkoord met onze exclusieve servicevoorwaarden.</p>
      </form>
    </div>
  );
};

export default LeadForm;
