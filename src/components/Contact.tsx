import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useEditor } from '../context/EditorContext';
import { MapPin, ExternalLink } from 'lucide-react';

export default function Contact() {
  const { data } = useEditor();
  const { contact } = data;
  const translatedTitle = contact.title;
  const isLongTitle = translatedTitle.length > 25;
  const titleSizeClass = isLongTitle ? 'text-xl md:text-2xl' : 'text-3xl md:text-5xl';

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`;

  const [formState, setFormState] = useState({ name: '', brand: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState)
      });
      if (response.ok) {
        setSubmitted(true);
        setFormState({ name: '', brand: '', email: '', message: '' });
      }
    } catch (error) {
      console.error('Failed to submit inquiry:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-32 px-6 bg-zinc-950/20 relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-white/[0.01] -skew-x-12 translate-x-1/4 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-[10px] tracking-[0.5em] text-gold uppercase block mb-6 font-display">
              {'INQUIRIES'}
            </span>
            <h2 className={`${titleSizeClass} font-light tracking-tighter mb-10 leading-[0.9]`}>{translatedTitle}</h2>
            <p className="text-lg text-luxury-white/40 mb-16 font-light leading-relaxed max-w-md">
              {contact.description}
            </p>

            <div className="space-y-10">
              <div className="group cursor-pointer">
                <span className="text-[9px] tracking-[0.3em] text-gold/50 uppercase block mb-3 font-display group-hover:text-gold transition-colors duration-500">EMAIL</span>
                <a href={`mailto:${contact.email}`} className="text-2xl md:text-3xl font-light hover:text-gold transition-all duration-500 tracking-tight">{contact.email}</a>
              </div>
              <div>
                <span className="text-[9px] tracking-[0.3em] text-gold/50 uppercase block mb-3 font-display">{'PHONE'}</span>
                <a href={`tel:${contact.phone}`} className="text-2xl md:text-3xl font-light hover:text-gold transition-all duration-500 tracking-tight">{contact.phone}</a>
              </div>
              <div>
                <span className="text-[9px] tracking-[0.3em] text-gold/50 uppercase block mb-3 font-display">{'ADDRESS'}</span>
                <p className="text-2xl md:text-3xl font-light tracking-tight mb-4">{contact.address}</p>
                <a 
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[10px] tracking-[0.2em] text-gold hover:text-white transition-colors duration-300 uppercase font-display"
                >
                  <MapPin size={12} />
                  {'View on Google Maps'}
                  <ExternalLink size={10} />
                </a>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-panel p-10 rounded-sm"
          >
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-20">
                <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mb-6">
                  <ExternalLink size={32} className="text-gold" />
                </div>
                <h3 className="text-2xl font-light mb-4">{'Thank You!'}</h3>
                <p className="text-luxury-white/40 font-light">
                  We have received your inquiry and will get back to you shortly.
                </p>
                <button onClick={() => setSubmitted(false)} className="mt-10 text-gold text-[10px] tracking-widest uppercase font-display">
                  {'Send New Inquiry'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-[0.2em] text-luxury-white/40 uppercase">{'Name'}</label>
                    <input 
                      required
                      type="text" 
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full bg-transparent border-b border-white/10 py-2 focus:border-gold outline-none transition-colors" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-[0.2em] text-luxury-white/40 uppercase">{'Brand'}</label>
                    <input 
                      type="text" 
                      value={formState.brand}
                      onChange={(e) => setFormState({ ...formState, brand: e.target.value })}
                      className="w-full bg-transparent border-b border-white/10 py-2 focus:border-gold outline-none transition-colors" 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.2em] text-luxury-white/40 uppercase">Email</label>
                  <input 
                    required
                    type="email" 
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    className="w-full bg-transparent border-b border-white/10 py-2 focus:border-gold outline-none transition-colors" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.2em] text-luxury-white/40 uppercase">{'Message'}</label>
                  <textarea 
                    required
                    rows={4} 
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    className="w-full bg-transparent border-b border-white/10 py-2 focus:border-gold outline-none transition-colors resize-none"
                  ></textarea>
                </div>
                <button 
                  disabled={isSubmitting}
                  className="w-full bg-luxury-white text-luxury-black py-4 text-xs tracking-[0.3em] font-medium hover:bg-gold hover:text-white transition-all duration-500 uppercase disabled:opacity-50"
                >
                  {isSubmitting 
                    ? ('Sending...') 
                    : ('Send Inquiry')}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
