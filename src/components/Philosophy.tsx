import { motion } from 'motion/react';
import { useEditor } from '../context/EditorContext';

export default function Philosophy() {
  const { data } = useEditor();
  const { branding, philosophy } = data;
  const translatedQuote = philosophy.quote;
  const isLongQuote = translatedQuote.length > 100;
  const quoteSizeClass = isLongQuote ? 'text-lg md:text-xl' : 'text-xl md:text-2xl';

  return (
    <section id="about" className="py-40 px-6 relative overflow-hidden">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="text-[10px] tracking-[0.6em] text-gold uppercase block mb-16 font-display">{philosophy.title}</span>
          <div className={`${quoteSizeClass} font-serif font-light leading-relaxed mb-16 tracking-tight whitespace-pre-wrap text-luxury-white/90`}>
            {translatedQuote}
          </div>
          <div className="w-16 h-[1px] bg-gold/30 mx-auto mb-16"></div>
          <p className="text-luxury-white/40 font-display tracking-[0.4em] text-[10px] uppercase">
            {branding?.studioName} &mdash; {'SINCE'} {branding?.sinceYear}
          </p>
        </motion.div>
      </div>
      
      {/* Decorative floating element */}
      <motion.div 
        animate={{ 
          y: [0, -20, 0],
          rotate: [0, 5, 0]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-20 -left-20 w-80 h-80 bg-gold/5 rounded-full blur-[100px] pointer-events-none"
      />
    </section>
  );
}
