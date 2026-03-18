import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useEditor } from '../context/EditorContext';
import { Check } from 'lucide-react';
import BookingModal from './BookingModal';

export default function Pricing() {
  const { data } = useEditor();
  const { pricing } = data;
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  return (
    <section id="pricing" className="py-32 px-6 bg-luxury-black relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[10px] tracking-[0.5em] text-gold uppercase block mb-6 font-display"
          >
            {pricing.title}
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-serif italic font-light tracking-tighter leading-tight mb-8"
          >
            {pricing.subtitle}
          </motion.h2>
          {pricing.description && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="max-w-2xl mx-auto text-sm text-luxury-white/40 font-light leading-relaxed italic"
            >
              {pricing.description}
            </motion.p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pricing.plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`relative p-10 rounded-2xl border ${
                plan.isFeatured 
                  ? 'bg-gold/5 border-gold shadow-[0_20px_50px_rgba(212,175,55,0.1)]' 
                  : 'bg-white/5 border-white/10'
              } flex flex-col h-full group hover:border-gold/50 transition-all duration-500`}
            >
              {plan.isFeatured && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gold text-luxury-black text-[9px] tracking-[0.2em] px-4 py-1 rounded-full font-display uppercase font-bold">
                  RECOMMENDED
                </div>
              )}
              
              <div className="mb-8">
                <h3 className="text-lg font-light mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-light tracking-tighter">{plan.price}</span>
                </div>
              </div>

              <p className="text-sm text-luxury-white/40 mb-8 font-light leading-relaxed">
                {plan.description}
              </p>

              <div className="space-y-4 mb-10 flex-grow">
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Check size={14} className="text-gold mt-1 shrink-0" />
                    <span className="text-xs text-luxury-white/60 font-light">{feature}</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => setSelectedPlan(plan.name)}
                className={`w-full py-4 rounded-xl text-[10px] tracking-[0.3em] font-display uppercase transition-all duration-500 ${
                  plan.isFeatured
                    ? 'bg-gold text-luxury-black hover:bg-white'
                    : 'bg-white/5 text-white hover:bg-gold hover:text-luxury-black border border-white/10'
                }`}
              >
                SELECT PLAN
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      <BookingModal 
        isOpen={!!selectedPlan} 
        onClose={() => setSelectedPlan(null)} 
        planName={selectedPlan || ''} 
      />
    </section>
  );
}
