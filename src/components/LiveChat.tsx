import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useEditor } from '../context/EditorContext';
import { MessageCircle, X, Send, User, Mail, Phone } from 'lucide-react';
import { db, doc, onSnapshot, collection, addDoc, serverTimestamp, query, orderBy, setDoc, getDoc } from '../firebase';

interface Message {
  id: string;
  senderType: 'admin' | 'visitor';
  text: string;
  createdAt: any;
}

export default function LiveChat() {
  const { data, isAdmin } = useEditor();
  const { chatConfig } = data;
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'info' | 'chat'>('info');
  const [visitorInfo, setVisitorInfo] = useState({ name: '', email: '', phone: '' });
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(localStorage.getItem('chat-session-id'));
  const [isAdminOnline, setIsAdminOnline] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Check Admin Presence
  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'presence', 'admin'), (snapshot) => {
      if (snapshot.exists()) {
        const presenceData = snapshot.data();
        const lastSeen = new Date(presenceData.lastSeen).getTime();
        const now = new Date().getTime();
        // If last seen within 1 minute, consider online
        setIsAdminOnline(now - lastSeen < 60000);
      } else {
        setIsAdminOnline(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Listen for messages if session exists
  useEffect(() => {
    if (!sessionId) return;

    const messagesQuery = query(
      collection(db, 'chats', sessionId, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const newMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(newMessages);
      setStep('chat'); // If we have a session and messages, go to chat step
    });

    return () => unsubscribe();
  }, [sessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (visitorInfo.name && (visitorInfo.email || visitorInfo.phone)) {
      try {
        const newSessionRef = doc(collection(db, 'chats'));
        const newSessionId = newSessionRef.id;
        const visitorId = localStorage.getItem('visitor-id') || Math.random().toString(36).substring(7);
        localStorage.setItem('visitor-id', visitorId);
        
        await setDoc(newSessionRef, {
          id: newSessionId,
          visitorId,
          visitorInfo,
          createdAt: serverTimestamp(),
          lastMessageAt: serverTimestamp(),
          status: 'active'
        });

        localStorage.setItem('chat-session-id', newSessionId);
        setSessionId(newSessionId);
        setStep('chat');
      } catch (error) {
        console.error('Error starting chat:', error);
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !sessionId) return;

    const text = inputText;
    setInputText('');

    try {
      await addDoc(collection(db, 'chats', sessionId, 'messages'), {
        senderType: 'visitor',
        text,
        createdAt: serverTimestamp()
      });

      await setDoc(doc(db, 'chats', sessionId), {
        lastMessageAt: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  if (!chatConfig.enabled || !chatConfig.isOnline) return null;
  // Only show if admin is online (per user request)
  if (!isAdminOnline && !isAdmin) return null;

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-6 z-[80] bg-gold text-luxury-black p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
        {isAdminOnline && !isOpen && (
          <span className="absolute top-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-luxury-black"></span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 left-6 w-[22rem] h-[32rem] bg-luxury-black border border-white/10 rounded-2xl shadow-2xl z-[80] flex flex-col overflow-hidden backdrop-blur-xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 bg-gold/5 flex items-center justify-between">
              <div>
                <h3 className="text-xs tracking-[0.2em] font-display uppercase text-gold">Live Chat</h3>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${isAdminOnline ? 'bg-green-500' : 'bg-gray-500'}`}></div>
                  <span className="text-[10px] text-white/40 uppercase tracking-widest">
                    {isAdminOnline ? 'Online' : 'Abwesend'}
                  </span>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-grow overflow-y-auto p-6 custom-scrollbar" ref={scrollRef}>
              {step === 'info' ? (
                <div className="h-full flex flex-col justify-center">
                  <p className="text-xs text-white/60 mb-8 text-center leading-relaxed">
                    {chatConfig.welcomeMessage}
                  </p>
                  <form onSubmit={handleStartChat} className="space-y-4">
                    <div className="relative">
                      <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                      <input
                        required
                        type="text"
                        placeholder="Ihr Name"
                        value={visitorInfo.name}
                        onChange={(e) => setVisitorInfo({ ...visitorInfo, name: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-xs text-white focus:border-gold outline-none transition-colors"
                      />
                    </div>
                    <div className="relative">
                      <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                      <input
                        type="email"
                        placeholder="E-Mail Adresse"
                        value={visitorInfo.email}
                        onChange={(e) => setVisitorInfo({ ...visitorInfo, email: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-xs text-white focus:border-gold outline-none transition-colors"
                      />
                    </div>
                    <div className="relative">
                      <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                      <input
                        type="tel"
                        placeholder="Telefonnummer (optional)"
                        value={visitorInfo.phone}
                        onChange={(e) => setVisitorInfo({ ...visitorInfo, phone: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-xs text-white focus:border-gold outline-none transition-colors"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-gold text-luxury-black py-3 rounded-lg text-[10px] tracking-[0.2em] font-display uppercase font-bold hover:bg-white transition-colors"
                    >
                      Chat Starten
                    </button>
                  </form>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.senderType === 'visitor' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-xl text-xs leading-relaxed ${
                          msg.senderType === 'visitor'
                            ? 'bg-gold text-luxury-black rounded-tr-none'
                            : 'bg-white/5 text-white rounded-tl-none border border-white/10'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[8px] text-white/20 mt-1 uppercase tracking-widest">
                        {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            {step === 'chat' && (
              <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10 bg-white/5 flex gap-2">
                <input
                  type="text"
                  placeholder="Nachricht schreiben..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-grow bg-transparent text-xs text-white outline-none"
                />
                <button type="submit" className="text-gold hover:text-white transition-colors">
                  <Send size={18} />
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
