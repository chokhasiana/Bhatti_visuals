import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Send, Loader2 } from 'lucide-react';
import { submitToGoogleSheet } from '../utils/api';
import { useEditor } from '../context/EditorContext';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  planName: string;
}

export default function BookingModal({ isOpen, onClose, planName }: BookingModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectType: 'Textile-Export',
    details: '',
    gdpr: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await submitToGoogleSheet({
        ...formData,
        plan: planName
      });
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 3000);
    } catch (error) {
      alert('Error sending inquiry. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-luxury-black/80 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-xl bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
          >
            {/* Header with Gradient */}
            <div className="bg-gradient-to-r from-gold/20 to-transparent p-8 border-b border-white/5">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] tracking-[0.3em] text-gold uppercase block mb-2 font-display">
                    {'Booking Inquiry'}
                  </span>
                  <h2 className="text-3xl font-serif italic font-light tracking-tight">
                    {`Inquiry for ${planName}`}
                  </h2>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-8">
              {isSuccess ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-12 text-center"
                >
                  <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check className="text-gold" size={32} />
                  </div>
                  <h3 className="text-xl font-light mb-2">{'Inquiry Sent'}</h3>
                  <p className="text-sm text-white/40">
                    {'Thank you! We will get back to you shortly.'}
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-2">
                        {'Name & Company'}
                      </label>
                      <input
                        required
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-gold outline-none transition-colors"
                        placeholder={'Your Name / Company'}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-2">
                        {'Email Address'}
                      </label>
                      <input
                        required
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-gold outline-none transition-colors"
                        placeholder="name@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-2">
                      {'Project Type'}
                    </label>
                    <select
                      value={formData.projectType}
                      onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-gold outline-none transition-colors appearance-none"
                    >
                      <option value="Textile-Export">{'Textile Export'}</option>
                      <option value="Fashion-Start-up">{'Fashion Start-up'}</option>
                      <option value="Home-Textiles">{'Home Textiles'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-2">
                      {'Fabric Specifications'}
                    </label>
                    <textarea
                      value={formData.details}
                      onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                      rows={4}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-gold outline-none transition-colors resize-none"
                      placeholder={'Details about materials, textures or virtual models...'}
                    />
                  </div>

                  <div className="flex items-start gap-3">
                    <input
                      required
                      type="checkbox"
                      id="gdpr"
                      checked={formData.gdpr}
                      onChange={(e) => setFormData({ ...formData, gdpr: e.target.checked })}
                      className="mt-1 accent-gold"
                    />
                    <label htmlFor="gdpr" className="text-[10px] text-white/40 leading-relaxed">
                      I agree that my data will be stored for processing this inquiry. Further information can be found in the privacy policy.
                    </label>
                  </div>

                  <button
                    disabled={isSubmitting}
                    type="submit"
                    className="w-full bg-gradient-to-r from-gold to-gold/70 text-luxury-black py-4 rounded-xl font-display text-[10px] tracking-[0.3em] uppercase font-bold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {isSubmitting ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={14} />
                    )}
                    {'Request Consultation'}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
