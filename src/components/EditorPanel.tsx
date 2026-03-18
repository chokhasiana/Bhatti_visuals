import React, { useState, useRef } from 'react';
import { useEditor } from '../context/EditorContext';
import { Settings, X, Image, Type, Palette, Save, Plus, Trash2, Instagram, Twitter, Linkedin, Globe, Languages, Sparkles, MessageCircle, LogOut, CreditCard, GitMerge, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { compressImage } from '../utils/image';
import { db, doc, onSnapshot, collection, addDoc, serverTimestamp, query, orderBy, setDoc } from '../firebase';

export default function EditorPanel() {
  const { 
    data, isEditing, setIsEditing, updateHero, updatePortfolio, updateData, 
    updateProject, updateService, updateServicesHeader, addProject, removeProject, 
    addService, removeService, updateSocialLinks, updateBranding,
    updatePhilosophy, updateContact, updateDigiMuse, updateAmbassador, addAmbassador, removeAmbassador,
    updatePricingPlan, updatePricingHeader,
    updateWorkflow, updateWorkflowStep, updatePaymentPolicy,
    updateChatConfig, resetData, logout, isDemo, isAdmin, login
  } = useEditor();

  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chats, setChats] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Listen for active chats
  React.useEffect(() => {
    if (!isAdmin || isDemo) return;
    const q = query(collection(db, 'chats'), orderBy('lastMessageAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChats(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [isAdmin, isDemo]);

  // Listen for messages in active chat
  React.useEffect(() => {
    if (!activeChatId) return;
    const q = query(collection(db, 'chats', activeChatId, 'messages'), orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChatMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [activeChatId]);

  React.useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeChatId) return;
    const text = chatInput;
    setChatInput('');
    try {
      await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
        senderType: 'admin',
        text,
        createdAt: serverTimestamp()
      });
      await setDoc(doc(db, 'chats', activeChatId), {
        lastMessageAt: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.error('Error sending reply:', error);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    const success = await login(password);
    if (!success) {
      setError(true);
      setPassword('');
    } else {
      setError(false);
    }
    setIsLoggingIn(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const compressed = await compressImage(reader.result as string);
          callback(compressed);
        } catch (error) {
          console.error('Compression failed:', error);
          callback(reader.result as string); // Fallback to original
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsEditing(!isEditing)}
        className="fixed bottom-6 right-6 z-[100] bg-gold text-luxury-black p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center gap-2 font-display text-xs tracking-widest group"
      >
        <div className="relative">
          {isEditing ? <X size={20} /> : <Settings size={20} />}
          {!isEditing && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-pulse border-2 border-gold"></span>
          )}
        </div>
        {isEditing ? 'CLOSE' : 'LIVE EDIT'}
      </button>

      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-[22rem] bg-luxury-black/80 border-l border-white/10 z-[90] p-6 overflow-y-auto backdrop-blur-2xl shadow-2xl custom-scrollbar"
          >
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.3)]">
                  <Settings size={18} className="text-luxury-black" />
                </div>
                <div>
                  <h2 className="font-display text-xs tracking-[0.3em] text-white uppercase">Studio Editor</h2>
                  {isDemo && <span className="text-[8px] text-gold tracking-widest uppercase font-bold">Demo Mode</span>}
                </div>
              </div>
              <button onClick={() => setIsEditing(false)} className="text-white/40 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {!isAdmin ? (
              <div className="h-[60vh] flex flex-col items-center justify-center">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
                  <Settings size={20} className="text-gold" />
                </div>
                <h3 className="text-[10px] tracking-[0.3em] text-white uppercase mb-8">Authentication Required</h3>
                <form onSubmit={handlePasswordSubmit} className="w-full space-y-4">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="ENTER PASSWORD"
                    className={`w-full bg-white/5 border ${error ? 'border-red-500' : 'border-white/10'} rounded-lg px-4 py-3 text-xs text-white text-center focus:border-gold outline-none transition-all tracking-[0.3em]`}
                    autoFocus
                    disabled={isLoggingIn}
                  />
                  {error && <p className="text-[8px] text-red-500 text-center tracking-widest uppercase">Incorrect Password</p>}
                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full bg-gold text-luxury-black py-3 rounded-lg text-[9px] tracking-[0.3em] font-bold hover:bg-white transition-colors disabled:opacity-50"
                  >
                    {isLoggingIn ? 'AUTHENTICATING...' : 'UNLOCK EDITOR'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-12">

              {/* Branding */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-gold/80">
                  <Globe size={14} />
                  <h3 className="text-[10px] tracking-[0.3em] uppercase">Branding & Heritage</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Studio Name</label>
                    <input
                      type="text"
                      value={data?.branding?.studioName || ''}
                      onChange={(e) => updateBranding({ studioName: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Since Year</label>
                    <input
                      type="text"
                      value={data?.branding?.sinceYear || ''}
                      onChange={(e) => updateBranding({ sinceYear: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                </div>
              </section>

              {/* Hero Section */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-gold/80">
                  <Type size={14} />
                  <h3 className="text-[10px] tracking-[0.3em] uppercase">Hero Management</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Main Title</label>
                    <input
                      type="text"
                      value={data.hero.title}
                      onChange={(e) => updateHero({ title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Subtitle</label>
                    <input
                      type="text"
                      value={data.hero.subtitle}
                      onChange={(e) => updateHero({ subtitle: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Description</label>
                    <textarea
                      value={data.hero.description}
                      onChange={(e) => updateHero({ description: e.target.value })}
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Button Text</label>
                    <input
                      type="text"
                      value={data.hero.ctaText}
                      onChange={(e) => updateHero({ ctaText: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Background Photo</label>
                    <div className="relative group mb-2">
                      <div className="w-full h-24 rounded-lg overflow-hidden border border-white/10">
                        <img src={data.hero.backgroundImage} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                      </div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      id="hero-bg-edit"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, (url) => updateHero({ backgroundImage: url }))}
                    />
                    <label htmlFor="hero-bg-edit" className="flex items-center justify-center gap-2 w-full bg-white/5 hover:bg-white/10 text-[9px] text-white py-2 rounded-lg cursor-pointer transition-colors border border-white/5">
                      <Image size={12} /> REPLACE IMAGE
                    </label>
                  </div>
                </div>
              </section>

              {/* Development */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-gold/80">
                    <Image size={14} />
                    <h3 className="text-[10px] tracking-[0.3em] uppercase">Development</h3>
                  </div>
                  <button onClick={addProject} className="text-gold hover:text-white transition-colors">
                    <Plus size={16} />
                  </button>
                </div>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Section Title</label>
                    <input
                      type="text"
                      value={data.portfolio.title}
                      onChange={(e) => updatePortfolio({ title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Section Subtitle</label>
                    <input
                      type="text"
                      value={data.portfolio.subtitle}
                      onChange={(e) => updatePortfolio({ subtitle: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Section Description</label>
                    <textarea
                      value={data.portfolio.description}
                      onChange={(e) => updatePortfolio({ description: e.target.value })}
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors resize-none"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  {data.projects.map((project) => (
                    <div key={project.id} className="p-4 bg-white/5 rounded-xl border border-white/10 group relative">
                      <button 
                        onClick={() => removeProject(project.id)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500/80 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      >
                        <Trash2 size={12} />
                      </button>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded overflow-hidden border border-white/10">
                          <img src={project.imageUrl} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <input
                            type="text"
                            value={project.title}
                            onChange={(e) => updateProject(project.id, { title: e.target.value })}
                            className="bg-transparent text-[11px] text-white font-medium outline-none w-full border-b border-white/5 focus:border-gold/30"
                            placeholder="Title"
                          />
                          <input
                            type="text"
                            value={project.category}
                            onChange={(e) => updateProject(project.id, { category: e.target.value })}
                            className="bg-transparent text-[9px] text-gold/60 uppercase tracking-widest outline-none w-full"
                            placeholder="Category"
                          />
                        </div>
                      </div>
                      <textarea
                        value={project.description}
                        onChange={(e) => updateProject(project.id, { description: e.target.value })}
                        rows={2}
                        className="w-full bg-transparent text-[10px] text-white/40 outline-none resize-none mb-2"
                        placeholder="Description"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        id={`proj-${project.id}`}
                        className="hidden"
                        onChange={(e) => handleImageUpload(e, (url) => updateProject(project.id, { imageUrl: url }))}
                      />
                      <label htmlFor={`proj-${project.id}`} className="block text-center text-[8px] text-white/40 hover:text-white py-1 border border-white/5 rounded cursor-pointer transition-colors">
                        CHANGE PHOTO
                      </label>
                    </div>
                  ))}
                </div>
              </section>

              {/* Digital Muses */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-gold/80">
                    <Sparkles size={14} />
                    <h3 className="text-[10px] tracking-[0.3em] uppercase">Digital Muses</h3>
                  </div>
                  <button onClick={addAmbassador} className="text-gold hover:text-white transition-colors">
                    <Plus size={16} />
                  </button>
                </div>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Section Title</label>
                    <input
                      type="text"
                      value={data.digiMuse.title}
                      onChange={(e) => updateDigiMuse({ title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Section Subtitle</label>
                    <input
                      type="text"
                      value={data.digiMuse.subtitle}
                      onChange={(e) => updateDigiMuse({ subtitle: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Section Description</label>
                    <textarea
                      value={data.digiMuse.description}
                      onChange={(e) => updateDigiMuse({ description: e.target.value })}
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors resize-none"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  {data.digiMuse.ambassadors.map((ambassador) => (
                    <div key={ambassador.id} className="p-4 bg-white/5 rounded-xl border border-white/10 group relative">
                      <button 
                        onClick={() => removeAmbassador(ambassador.id)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500/80 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      >
                        <Trash2 size={12} />
                      </button>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded overflow-hidden border border-white/10">
                          <img src={ambassador.imageUrl} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <input
                            type="text"
                            value={ambassador.name}
                            onChange={(e) => updateAmbassador(ambassador.id, { name: e.target.value })}
                            className="bg-transparent text-[11px] text-white font-medium outline-none w-full border-b border-white/5 focus:border-gold/30"
                            placeholder="Name"
                          />
                          <input
                            type="text"
                            value={ambassador.role}
                            onChange={(e) => updateAmbassador(ambassador.id, { role: e.target.value })}
                            className="bg-transparent text-[9px] text-gold/60 uppercase tracking-widest outline-none w-full"
                            placeholder="Role"
                          />
                        </div>
                      </div>
                      <textarea
                        value={ambassador.description}
                        onChange={(e) => updateAmbassador(ambassador.id, { description: e.target.value })}
                        rows={2}
                        className="w-full bg-transparent text-[10px] text-white/40 outline-none resize-none mb-2"
                        placeholder="Description"
                      />
                      <input
                        type="text"
                        value={ambassador.pricing || ''}
                        onChange={(e) => updateAmbassador(ambassador.id, { pricing: e.target.value })}
                        className="w-full bg-transparent text-[9px] text-gold/60 uppercase tracking-widest outline-none mb-3 border-b border-white/5 focus:border-gold/30"
                        placeholder="Pricing (e.g. €11,000 / BESPOKE ...)"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        id={`amb-${ambassador.id}`}
                        className="hidden"
                        onChange={(e) => handleImageUpload(e, (url) => updateAmbassador(ambassador.id, { imageUrl: url }))}
                      />
                      <label htmlFor={`amb-${ambassador.id}`} className="block text-center text-[8px] text-white/40 hover:text-white py-1 border border-white/5 rounded cursor-pointer transition-colors">
                        CHANGE PHOTO
                      </label>
                    </div>
                  ))}
                </div>
              </section>

              {/* Services */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-gold/80">
                    <Palette size={14} />
                    <h3 className="text-[10px] tracking-[0.3em] uppercase">Services</h3>
                  </div>
                  <button onClick={addService} className="text-gold hover:text-white transition-colors">
                    <Plus size={16} />
                  </button>
                </div>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Section Title</label>
                    <input
                      type="text"
                      value={data.servicesHeader.title}
                      onChange={(e) => updateServicesHeader({ title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Section Subtitle</label>
                    <input
                      type="text"
                      value={data.servicesHeader.subtitle}
                      onChange={(e) => updateServicesHeader({ subtitle: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  {data.services.map((service) => (
                    <div key={service.id} className="p-4 bg-white/5 rounded-xl border border-white/10 group relative">
                      <button 
                        onClick={() => removeService(service.id)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500/80 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      >
                        <Trash2 size={12} />
                      </button>
                      <input
                        type="text"
                        value={service.title}
                        onChange={(e) => updateService(service.id, { title: e.target.value })}
                        className="bg-transparent text-[11px] text-white font-medium outline-none w-full mb-2"
                      />
                      <textarea
                        value={service.description}
                        onChange={(e) => updateService(service.id, { description: e.target.value })}
                        rows={2}
                        className="w-full bg-transparent text-[10px] text-white/50 outline-none resize-none"
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Philosophy */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-gold/80">
                  <Sparkles size={14} />
                  <h3 className="text-[10px] tracking-[0.3em] uppercase">Philosophy</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Section Title</label>
                    <input
                      type="text"
                      value={data.philosophy.title}
                      onChange={(e) => updatePhilosophy({ title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Quote</label>
                    <textarea
                      value={data.philosophy.quote}
                      onChange={(e) => updatePhilosophy({ quote: e.target.value })}
                      rows={4}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors resize-none"
                    />
                  </div>
                </div>
              </section>

              {/* Contact */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-gold/80">
                  <Globe size={14} />
                  <h3 className="text-[10px] tracking-[0.3em] uppercase">Contact Details</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Headline</label>
                    <input
                      type="text"
                      value={data.contact.title}
                      onChange={(e) => updateContact({ title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Description</label>
                    <textarea
                      value={data.contact.description}
                      onChange={(e) => updateContact({ description: e.target.value })}
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Email</label>
                    <input
                      type="text"
                      value={data.contact.email}
                      onChange={(e) => updateContact({ email: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Phone</label>
                    <input
                      type="text"
                      value={data.contact.phone}
                      onChange={(e) => updateContact({ phone: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Address</label>
                    <input
                      type="text"
                      value={data.contact.address}
                      onChange={(e) => updateContact({ address: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                </div>
              </section>

              {/* Pricing */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-gold/80">
                  <Palette size={14} />
                  <h3 className="text-[10px] tracking-[0.3em] uppercase">Pricing</h3>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Title</label>
                    <input
                      type="text"
                      value={data.pricing.title}
                      onChange={(e) => updatePricingHeader({ title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Subtitle</label>
                    <input
                      type="text"
                      value={data.pricing.subtitle}
                      onChange={(e) => updatePricingHeader({ subtitle: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Description</label>
                    <textarea
                      value={data.pricing.description}
                      onChange={(e) => updatePricingHeader({ description: e.target.value })}
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors resize-none"
                    />
                  </div>
                  <div className="space-y-4">
                    {data.pricing.plans.map((plan) => (
                      <div key={plan.id} className="p-4 bg-white/5 rounded-xl border border-white/10">
                        <input
                          type="text"
                          value={plan.name}
                          onChange={(e) => updatePricingPlan(plan.id, { name: e.target.value })}
                          className="bg-transparent text-[11px] text-white font-medium outline-none w-full mb-2"
                        />
                        <input
                          type="text"
                          value={plan.price}
                          onChange={(e) => updatePricingPlan(plan.id, { price: e.target.value })}
                          className="bg-transparent text-[10px] text-gold outline-none w-full mb-2"
                        />
                        <textarea
                          value={plan.description}
                          onChange={(e) => updatePricingPlan(plan.id, { description: e.target.value })}
                          rows={2}
                          className="w-full bg-transparent text-[10px] text-white/50 outline-none resize-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Workflow */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-gold/80">
                  <GitMerge size={14} />
                  <h3 className="text-[10px] tracking-[0.3em] uppercase">Project Workflow</h3>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Title</label>
                    <input
                      type="text"
                      value={data.workflow.title}
                      onChange={(e) => updateWorkflow({ title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Subtitle</label>
                    <input
                      type="text"
                      value={data.workflow.subtitle}
                      onChange={(e) => updateWorkflow({ subtitle: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-4">
                    {data.workflow.steps.map((step) => (
                      <div key={step.id} className="p-4 bg-white/5 rounded-xl border border-white/10">
                        <input
                          type="text"
                          value={step.title}
                          onChange={(e) => updateWorkflowStep(step.id, { title: e.target.value })}
                          className="bg-transparent text-[11px] text-white font-medium outline-none w-full mb-2"
                        />
                        <textarea
                          value={step.description}
                          onChange={(e) => updateWorkflowStep(step.id, { description: e.target.value })}
                          rows={3}
                          className="w-full bg-transparent text-[10px] text-white/50 outline-none resize-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Payment Policy */}
              <section className="p-4 bg-white/5 border border-white/10 rounded-xl">
                <div className="flex items-center gap-2 text-gold mb-6">
                  <CreditCard size={14} />
                  <h3 className="text-[10px] tracking-[0.3em] uppercase font-semibold">Payment Policy</h3>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Title</label>
                    <input
                      type="text"
                      value={data.paymentPolicy.title}
                      onChange={(e) => updatePaymentPolicy({ title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Subtitle</label>
                    <input
                      type="text"
                      value={data.paymentPolicy.subtitle}
                      onChange={(e) => updatePaymentPolicy({ subtitle: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Content (Markdown)</label>
                    <textarea
                      value={data.paymentPolicy.content}
                      onChange={(e) => updatePaymentPolicy({ content: e.target.value })}
                      rows={10}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-[10px] text-white/70 focus:border-gold outline-none transition-colors resize-none font-mono"
                    />
                  </div>
                </div>
              </section>

              {/* Live Chat */}
              <section className="p-4 bg-gold/5 border border-gold/20 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-gold">
                    <MessageCircle size={14} />
                    <h3 className="text-[10px] tracking-[0.3em] uppercase font-semibold">Live Chat</h3>
                  </div>
                  <button 
                    onClick={() => updateChatConfig({ enabled: !data.chatConfig.enabled })}
                    className={`w-10 h-5 rounded-full relative transition-colors ${data.chatConfig.enabled ? 'bg-gold' : 'bg-white/10'}`}
                  >
                    <div className={`absolute top-1 w-3 h-3 rounded-full bg-luxury-black transition-all ${data.chatConfig.enabled ? 'left-6' : 'left-1'}`}></div>
                  </button>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-white/40 uppercase tracking-widest">Status</span>
                    <button 
                      onClick={() => updateChatConfig({ isOnline: !data.chatConfig.isOnline })}
                      className={`text-[9px] px-3 py-1 rounded-full border ${data.chatConfig.isOnline ? 'border-green-500 text-green-500' : 'border-white/10 text-white/40'}`}
                    >
                      {data.chatConfig.isOnline ? 'ONLINE' : 'OFFLINE'}
                    </button>
                  </div>
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest mb-2">Welcome Message</label>
                    <textarea
                      value={data.chatConfig.welcomeMessage}
                      onChange={(e) => updateChatConfig({ welcomeMessage: e.target.value })}
                      rows={2}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-white focus:border-gold outline-none transition-colors resize-none"
                    />
                  </div>
                </div>
              </section>

              {/* Chat Management */}
              {data.chatConfig.enabled && (
                <section className="p-4 bg-white/5 border border-white/10 rounded-xl">
                  <div className="flex items-center gap-2 text-gold mb-6">
                    <MessageCircle size={14} />
                    <h3 className="text-[10px] tracking-[0.3em] uppercase font-semibold">Active Chats</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[400px]">
                    {/* Chat List */}
                    <div className="border-r border-white/5 pr-4 overflow-y-auto custom-scrollbar">
                      {chats.length === 0 ? (
                        <p className="text-[10px] text-white/20 text-center py-8">No active chats</p>
                      ) : (
                        <div className="space-y-2">
                          {chats.map(chat => (
                            <button
                              key={chat.id}
                              onClick={() => setActiveChatId(chat.id)}
                              className={`w-full p-3 rounded-lg text-left transition-colors ${activeChatId === chat.id ? 'bg-gold/10 border border-gold/30' : 'bg-white/5 border border-transparent hover:bg-white/10'}`}
                            >
                              <div className="flex justify-between items-start mb-1">
                                <span className="text-[10px] text-white font-bold tracking-wider uppercase">{chat.visitorInfo?.name || 'Visitor'}</span>
                                <span className="text-[8px] text-white/30">{chat.lastMessageAt?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <p className="text-[9px] text-white/40 truncate">{chat.visitorInfo?.email || chat.visitorInfo?.phone || 'No contact info'}</p>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Chat Window */}
                    <div className="flex flex-col h-full">
                      {activeChatId ? (
                        <>
                          <div className="flex-grow overflow-y-auto p-2 space-y-3 custom-scrollbar" ref={chatScrollRef}>
                            {chatMessages.map(msg => (
                              <div key={msg.id} className={`flex flex-col ${msg.senderType === 'admin' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[90%] p-2 rounded-lg text-[10px] ${msg.senderType === 'admin' ? 'bg-gold text-luxury-black' : 'bg-white/10 text-white'}`}>
                                  {msg.text}
                                </div>
                              </div>
                            ))}
                          </div>
                          <form onSubmit={handleSendReply} className="mt-4 flex gap-2">
                            <input
                              type="text"
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              placeholder="Type a reply..."
                              className="flex-grow bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-[10px] text-white focus:border-gold outline-none"
                            />
                            <button type="submit" className="p-2 bg-gold text-luxury-black rounded-lg hover:bg-white transition-colors">
                              <Send size={14} />
                            </button>
                          </form>
                        </>
                      ) : (
                        <div className="h-full flex items-center justify-center text-[10px] text-white/20 uppercase tracking-widest">
                          Select a chat to reply
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* Social Links */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-gold/80">
                  <Globe size={14} />
                  <h3 className="text-[10px] tracking-[0.3em] uppercase">Social Media</h3>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/10">
                    <Instagram size={14} className="text-white/40" />
                    <input
                      type="text"
                      value={data.socialLinks.instagram}
                      onChange={(e) => updateSocialLinks({ instagram: e.target.value })}
                      className="bg-transparent text-[10px] text-white outline-none w-full"
                      placeholder="Instagram URL"
                    />
                  </div>
                  <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/10">
                    <Twitter size={14} className="text-white/40" />
                    <input
                      type="text"
                      value={data.socialLinks.twitter}
                      onChange={(e) => updateSocialLinks({ twitter: e.target.value })}
                      className="bg-transparent text-[10px] text-white outline-none w-full"
                      placeholder="Twitter URL"
                    />
                  </div>
                  <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/10">
                    <Linkedin size={14} className="text-white/40" />
                    <input
                      type="text"
                      value={data.socialLinks.linkedin}
                      onChange={(e) => updateSocialLinks({ linkedin: e.target.value })}
                      className="bg-transparent text-[10px] text-white outline-none w-full"
                      placeholder="LinkedIn URL"
                    />
                  </div>
                </div>
              </section>

              <div className="pt-10 pb-6 border-t border-white/10 space-y-4">
                <button
                  onClick={() => setIsEditing(false)}
                  className="w-full bg-gold text-luxury-black py-4 rounded-xl font-display text-[10px] tracking-[0.3em] hover:bg-white transition-all duration-500 flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(212,175,55,0.2)]"
                >
                  <Save size={14} /> SAVE & PUBLISH
                </button>
                <button
                  onClick={resetData}
                  className="w-full bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-500 py-3 rounded-xl font-display text-[9px] tracking-[0.3em] transition-all duration-300 flex items-center justify-center gap-2 border border-white/5"
                >
                  <Trash2 size={12} /> RESET ALL DATA
                </button>
                <button
                  onClick={async () => {
                    await logout();
                    setIsEditing(false);
                  }}
                  className="w-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-white py-3 rounded-xl font-display text-9px tracking-[0.3em] transition-all duration-300 flex items-center justify-center gap-2 border border-white/5"
                >
                  <LogOut size={12} /> EXIT ADMIN MODE
                </button>
              </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
