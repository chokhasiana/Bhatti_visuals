import React from 'react';
import { motion } from 'motion/react';
import { useEditor } from '../context/EditorContext';
import { Ambassador } from '../types';

export default function DigiMuse() {
  const { data, isAdmin, updateAmbassador, updateDigiMuse, isEditing } = useEditor();
  const { digiMuse } = data;

  return (
    <section id="digimuse" className="py-24 bg-black text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-gold tracking-[0.3em] text-xs font-medium uppercase mb-4 block"
          >
            {isEditing ? (
              <input
                type="text"
                value={digiMuse.subtitle}
                onChange={(e) => updateDigiMuse({ subtitle: e.target.value })}
                className="bg-transparent border-b border-gold/30 text-center focus:outline-none w-full max-w-xs"
              />
            ) : (
              digiMuse.subtitle
            )}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-serif mb-6"
          >
            {isEditing ? (
              <input
                type="text"
                value={digiMuse.title}
                onChange={(e) => updateDigiMuse({ title: e.target.value })}
                className="bg-transparent border-b border-gold/30 text-center focus:outline-none w-full max-w-md"
              />
            ) : (
              digiMuse.title
            )}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-white/60 max-w-2xl mx-auto text-lg leading-relaxed"
          >
            {isEditing ? (
              <textarea
                value={digiMuse.description}
                onChange={(e) => updateDigiMuse({ description: e.target.value })}
                className="bg-transparent border border-gold/30 p-2 focus:outline-none w-full h-24"
              />
            ) : (
              digiMuse.description
            )}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {digiMuse.ambassadors.map((ambassador, index) => (
            <AmbassadorCard
              key={ambassador.id}
              ambassador={ambassador}
              index={index}
              isEditing={isEditing}
              updateAmbassador={updateAmbassador}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function AmbassadorCard({ 
  ambassador, 
  index, 
  isEditing, 
  updateAmbassador 
}: { 
  ambassador: Ambassador; 
  index: number; 
  isEditing: boolean;
  updateAmbassador: (id: string, a: Partial<Ambassador>) => void;
  key?: string | number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.8 }}
      className="group relative"
    >
      <div className="aspect-[3/4] overflow-hidden rounded-sm bg-zinc-900 relative">
        <img
          src={ambassador.imageUrl}
          alt={ambassador.name}
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 grayscale group-hover:grayscale-0"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
          <div className="flex flex-col gap-1">
            <span className="text-gold/80 text-[9px] md:text-[10px] tracking-[0.3em] uppercase font-bold mb-1 block">
              {isEditing ? (
                <input
                  type="text"
                  value={ambassador.role}
                  onChange={(e) => updateAmbassador(ambassador.id, { role: e.target.value })}
                  className="bg-transparent border-b border-gold/30 focus:outline-none w-full"
                />
              ) : (
                ambassador.role
              )}
            </span>
            <h3 className="text-3xl md:text-4xl font-serif text-white tracking-tight">
              {isEditing ? (
                <input
                  type="text"
                  value={ambassador.name}
                  onChange={(e) => updateAmbassador(ambassador.id, { name: e.target.value })}
                  className="bg-transparent border-b border-gold/30 focus:outline-none w-full"
                />
              ) : (
                ambassador.name
              )}
            </h3>
          </div>
        </div>
      </div>
      
      <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 space-y-4">
        <p className="text-white text-sm leading-relaxed font-light">
          {isEditing ? (
            <textarea
              value={ambassador.description}
              onChange={(e) => updateAmbassador(ambassador.id, { description: e.target.value })}
              className="bg-transparent border border-gold/30 p-2 focus:outline-none w-full h-20 text-xs text-white"
            />
          ) : (
            ambassador.description
          )}
        </p>
        
        <div className="pt-4 border-t border-white/10">
          {isEditing ? (
            <input
              type="text"
              value={ambassador.pricing || ''}
              onChange={(e) => updateAmbassador(ambassador.id, { pricing: e.target.value })}
              placeholder="Pricing Info"
              className="bg-transparent border-b border-gold/30 text-[10px] text-white focus:outline-none w-full"
            />
          ) : (
            <p className="text-white text-[10px] tracking-wider font-medium uppercase">
              {ambassador.pricing}
            </p>
          )}
        </div>
      </div>

      {isEditing && (
        <div className="mt-2">
          <input
            type="text"
            placeholder="Image URL"
            value={ambassador.imageUrl}
            onChange={(e) => updateAmbassador(ambassador.id, { imageUrl: e.target.value })}
            className="w-full bg-zinc-900 border border-white/10 text-[10px] p-1 focus:outline-none text-white/40"
          />
        </div>
      )}
    </motion.div>
  );
}
