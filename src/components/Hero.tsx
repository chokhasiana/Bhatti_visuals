import { motion } from 'motion/react';
import { useEditor } from '../context/EditorContext';

export default function Hero() {
  const { data } = useEditor();
  const { hero } = data;
  const translatedTitle = String(hero.title || '');
  
  // Dynamically adjust title size based on length to prevent layout breakage
  const isLongTitle = translatedTitle.length > 25;
  const titleSizeClass = isLongTitle ? 'text-2xl md:text-3xl lg:text-4xl' : 'text-4xl md:text-6xl lg:text-7xl';

  return (
    <section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden py-32">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <motion.img 
          key={hero.backgroundImage}
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.6 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          src={hero.backgroundImage} 
          className="w-full h-full object-cover"
          alt="Luxury Fashion Background"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-luxury-black/60 via-transparent to-luxury-black"></div>
      </div>

      <div className="relative z-10 text-center px-6 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.span 
            initial={{ opacity: 0, letterSpacing: "0.2em" }}
            animate={{ opacity: 1, letterSpacing: "0.5em" }}
            transition={{ duration: 1.5, delay: 0.5 }}
            className="text-[10px] md:text-xs font-display uppercase text-gold mb-8 block"
          >
            {hero.subtitle}
          </motion.span>
          <h1 className={`${titleSizeClass} ${hero.titleFont} font-light tracking-tighter leading-none mb-10 transition-all duration-700 flex flex-wrap justify-center gap-x-[0.25em] gap-y-[0.1em]`}>
            {translatedTitle.split(' ').map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.8 + (i * 0.1) }}
                className="inline-block"
              >
                {word}
              </motion.span>
            ))}
          </h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.5 }}
            className="text-base md:text-xl font-light tracking-wide max-w-2xl mx-auto text-luxury-white/60 leading-relaxed"
          >
            {hero.description}
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2, duration: 1, ease: "easeOut" }}
          className="mt-16"
        >
          <a 
            href="#contact" 
            className="group relative inline-block px-12 py-5 text-[10px] tracking-[0.4em] overflow-hidden rounded-full border border-white/10 transition-all duration-500 hover:border-gold/50"
          >
            <span className="relative z-10 group-hover:text-luxury-black transition-colors duration-500">{hero.ctaText}</span>
            <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out"></div>
          </a>
        </motion.div>
      </div>

      {/* Floating Decorative Elements */}
      <motion.div
        animate={{ 
          y: [0, -30, 0],
          x: [0, 20, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 -left-20 w-96 h-96 bg-gold/5 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div
        animate={{ 
          y: [0, 40, 0],
          x: [0, -30, 0]
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-1/4 -right-20 w-[30rem] h-[30rem] bg-white/5 rounded-full blur-[150px] pointer-events-none"
      />

      {/* Scroll Indicator */}
      <motion.div 
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center"
      >
        <div className="w-[1px] h-12 bg-gradient-to-b from-gold to-transparent"></div>
      </motion.div>
    </section>
  );
}
