import { motion } from 'motion/react';
import { useEditor } from '../context/EditorContext';

export default function Portfolio() {
  const { data } = useEditor();
  const { projects, portfolio } = data;
  const translatedTitle = portfolio.title;
  const isLongTitle = translatedTitle.length > 25;
  const titleSizeClass = isLongTitle ? 'text-xl md:text-2xl' : 'text-3xl md:text-5xl';

  return (
    <section id="portfolio" className="py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8"
        >
          <div>
            <span className="text-[10px] tracking-[0.5em] text-gold uppercase block mb-6 font-display">
              {portfolio.subtitle}
            </span>
            <h2 className={`${titleSizeClass} font-light tracking-tighter`}>
              {translatedTitle}
            </h2>
          </div>
          <p className="max-w-md text-luxury-white/50 text-base font-light leading-relaxed">
            {portfolio.description}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {projects.map((project, index) => {
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ 
                  duration: 0.8, 
                  delay: index * 0.1,
                  ease: [0.22, 1, 0.36, 1] 
                }}
                className="group relative overflow-hidden rounded-2xl bg-zinc-900/50 border border-white/5 shadow-2xl aspect-[4/5]"
              >
                <img 
                  src={project.imageUrl} 
                  alt={project.title}
                  className="w-full h-full object-cover transition-all duration-[1.5s] ease-out group-hover:scale-110 grayscale group-hover:grayscale-0 opacity-70 group-hover:opacity-100"
                  referrerPolicy="no-referrer"
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-luxury-black via-luxury-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700 flex flex-col justify-end p-8 backdrop-blur-[2px]">
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    whileHover={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.4 }}
                  >
                    <span className="text-[9px] tracking-[0.3em] text-gold uppercase mb-3 block font-display">{project.category}</span>
                    <h3 className="text-lg md:text-xl font-light mb-3 tracking-tight">{project.title}</h3>
                    <p className="text-xs text-luxury-white/60 leading-relaxed max-w-xs font-light">
                      {project.description}
                    </p>
                  </motion.div>
                </div>

                {/* Corner Accent */}
                <div className="absolute top-4 right-4 w-8 h-8 border-t border-r border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
