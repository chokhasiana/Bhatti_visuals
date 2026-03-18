import React from 'react';
import { motion } from 'motion/react';
import { useEditor } from '../context/EditorContext';
import * as Icons from 'lucide-react';
import Markdown from 'react-markdown';

const Workflow = () => {
  const { data } = useEditor();
  const { title, subtitle, steps } = data.workflow;
  const { paymentPolicy } = data;

  return (
    <section id="workflow" className="py-24 bg-black relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-gold tracking-[0.3em] text-sm font-medium"
          >
            {subtitle}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-serif text-white mt-4"
          >
            {title}
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const IconComponent = (Icons as any)[step.icon] || Icons.HelpCircle;
            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative p-8 rounded-2xl bg-zinc-900/50 border border-white/5 hover:border-gold/30 transition-all duration-500 group"
              >
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-gold text-black rounded-full flex items-center justify-center font-serif text-xl font-bold shadow-xl">
                  {index + 1}
                </div>
                <div className="mb-6 text-gold group-hover:scale-110 transition-transform duration-500">
                  <IconComponent size={40} strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-serif text-white mb-4">{step.title}</h3>
                <p className="text-zinc-400 leading-relaxed text-sm">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Payment Policy Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-32 max-w-5xl mx-auto"
        >
          <div className="relative p-8 md:p-12 rounded-3xl bg-zinc-900/30 border border-gold/20 backdrop-blur-sm overflow-hidden">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full -mr-32 -mt-32 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-gold/5 rounded-full -ml-32 -mb-32 blur-3xl" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-[1px] bg-gold/50" />
                <span className="text-gold tracking-[0.4em] text-[10px] font-bold uppercase">
                  {paymentPolicy.subtitle}
                </span>
              </div>
              
              <h3 className="text-2xl md:text-3xl font-serif text-white mb-10 tracking-tight">
                {paymentPolicy.title}
              </h3>
              
              <div className="prose prose-invert prose-gold max-w-none">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-0 text-zinc-300 leading-relaxed text-[11px] md:text-[12px]">
                  {/* Column 1: Points 1 & 2 */}
                  <div className="space-y-8">
                    {paymentPolicy.content.split('### ').filter(Boolean).slice(0, 2).map((section, idx) => (
                      <div key={idx}>
                        <Markdown
                          components={{
                            h3: ({ children }) => <h4 className="text-sm font-serif text-gold mb-2 uppercase tracking-widest">{children}</h4>,
                            p: ({ children }) => <p className="mb-3">{children}</p>,
                            ul: ({ children }) => <ul className="mb-4 space-y-2">{children}</ul>,
                            li: ({ children }) => <li className="ml-4 list-disc marker:text-gold/50">{children}</li>,
                            strong: ({ children }) => <strong className="text-white font-bold">{children}</strong>,
                            em: ({ children }) => <em className="text-zinc-400 italic">{children}</em>,
                          }}
                        >
                          {`### ${section}`}
                        </Markdown>
                      </div>
                    ))}
                  </div>

                  {/* Column 2: Points 3, 4 & 5 */}
                  <div className="space-y-8">
                    {paymentPolicy.content.split('### ').filter(Boolean).slice(2).map((section, idx) => (
                      <div key={idx}>
                        <Markdown
                          components={{
                            h3: ({ children }) => <h4 className="text-sm font-serif text-gold mb-2 uppercase tracking-widest">{children}</h4>,
                            p: ({ children }) => <p className="mb-3">{children}</p>,
                            ul: ({ children }) => <ul className="mb-4 space-y-2">{children}</ul>,
                            li: ({ children }) => <li className="ml-4 list-disc marker:text-gold/50">{children}</li>,
                            strong: ({ children }) => <strong className="text-white font-bold">{children}</strong>,
                            em: ({ children }) => <em className="text-zinc-400 italic">{children}</em>,
                          }}
                        >
                          {`### ${section}`}
                        </Markdown>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-20 text-center"
        >
          <div className="p-12 rounded-3xl bg-gradient-to-b from-zinc-900 to-black border border-white/5 max-w-3xl mx-auto">
            <h3 className="text-2xl font-serif text-white mb-6">Ready to Start?</h3>
            <p className="text-zinc-400 mb-8">
              This is a premium, specialized service designed for brands that value precision and digital excellence. 
              Let's engineer your digital future.
            </p>
            <a
              href="#contact"
              className="inline-block px-10 py-4 bg-gold text-black font-medium tracking-widest hover:bg-white transition-colors duration-300 rounded-full"
            >
              APPLY FOR PROJECT
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Workflow;
