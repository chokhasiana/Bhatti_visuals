import { motion } from 'motion/react';
import { useEditor } from '../context/EditorContext';
import * as Icons from 'lucide-react';

export default function Services() {
  const { data } = useEditor();
  const { services, servicesHeader } = data;
  const translatedTitle = servicesHeader.title;
  const isLongTitle = translatedTitle.length > 25;
  const titleSizeClass = isLongTitle ? 'text-xl md:text-2xl' : 'text-3xl md:text-5xl';

  return (
    <section id="services" className="py-32 px-6 bg-zinc-950/30">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="mb-24"
        >
          <span className="text-[10px] tracking-[0.5em] text-gold uppercase block mb-6 font-display">
            {servicesHeader.subtitle}
          </span>
          <h2 className={`${titleSizeClass} font-light tracking-tighter mb-8`}>
            {translatedTitle}
          </h2>
          <div className="w-20 h-[1px] bg-gold/30"></div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-20">
          {services.map((service, index) => {
            const IconComponent = (Icons as any)[service.icon];
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="group"
              >
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-12 h-12 rounded-full border border-white/5 flex items-center justify-center group-hover:border-gold/30 group-hover:bg-gold/5 transition-all duration-700">
                    {IconComponent && <IconComponent size={18} strokeWidth={1} className="text-gold/50 group-hover:text-gold transition-colors duration-700" />}
                  </div>
                  <h3 className="text-lg md:text-xl font-light tracking-tight group-hover:text-gold transition-colors duration-500">{service.title}</h3>
                </div>
                <p className="text-luxury-white/40 leading-relaxed font-light text-base pl-12 border-l border-white/5 group-hover:border-gold/30 transition-colors duration-500">
                  {service.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
