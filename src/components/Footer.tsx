import { Instagram, Twitter, Linkedin, LogOut } from 'lucide-react';
import { useEditor } from '../context/EditorContext';
import { useState } from 'react';

export default function Footer() {
  const { data, isAdmin, logout, resetData } = useEditor();
  const { socialLinks, branding } = data;
  const [clickCount, setClickCount] = useState(0);

  const handleResetClick = () => {
    setClickCount(prev => {
      const next = prev + 1;
      if (next >= 5) {
        if (confirm('Are you sure you want to reset all site data to default? This cannot be undone.')) {
          resetData();
        }
        return 0;
      }
      return next;
    });
  };

  return (
    <footer className="py-16 px-6 border-t border-white/5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
        <div className="text-2xl font-display tracking-[0.4em] font-light">
          {branding?.studioName || 'B H A T T I - V I S U A L S'}
        </div>

        <div className="flex space-x-10">
          <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-luxury-white/40 hover:text-gold transition-all duration-300 hover:scale-110">
            <Instagram size={20} strokeWidth={1} />
          </a>
          <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-luxury-white/40 hover:text-gold transition-all duration-300 hover:scale-110">
            <Linkedin size={20} strokeWidth={1} />
          </a>
        </div>

        <div className="flex flex-col items-center md:items-end gap-4">
          <div className="flex items-center gap-6">
            <div className="flex space-x-6 text-[9px] tracking-[0.2em] text-luxury-white/20 uppercase font-display">
              <a href="#" className="hover:text-gold transition-colors">{'Privacy'}</a>
              <a href="#" className="hover:text-gold transition-colors">{'Imprint'}</a>
            </div>
            
            {isAdmin && (
              <button 
                onClick={logout}
                className="flex items-center gap-2 text-[9px] tracking-[0.2em] text-gold uppercase font-display hover:text-white transition-colors"
              >
                <LogOut size={10} />
                {'Logout'}
              </button>
            )}
          </div>
          <div 
            onClick={handleResetClick}
            className="text-[9px] tracking-[0.3em] text-luxury-white/20 uppercase font-display cursor-default select-none"
          >
            &copy; {new Date().getFullYear()} {branding?.studioName}. {'SINCE'} {branding?.sinceYear}.
          </div>
        </div>
      </div>

    </footer>
  );
}
