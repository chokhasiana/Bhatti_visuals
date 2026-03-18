import { motion } from 'motion/react';
import { Menu, X, Globe } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useEditor } from '../context/EditorContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { data } = useEditor();
  const { branding } = data;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'ABOUT', href: '#about' },
    { 
      name: 'SERVICES', 
      href: '#services',
      subLinks: [{ name: 'DEVELOPMENT', href: '#portfolio' }]
    },
    { name: 'WORKFLOW', href: '#workflow' },
    { name: 'DIGITAL MUSES', href: '#digimuse' },
    { name: 'PRICING', href: '#pricing' },
    { name: 'CONTACT', href: '#contact' },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        scrolled ? 'bg-luxury-black/90 backdrop-blur-md py-4' : 'bg-transparent py-8'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-2xl font-display tracking-[0.3em] font-light"
        >
          BHATTI / VISUALS
        </motion.div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-12">
          {navLinks.map((link, i) => (
            <div key={link.name} className="relative group">
              <motion.a
                href={link.href}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-xs tracking-[0.2em] font-medium luxury-underline"
              >
                {link.name}
              </motion.a>
              {link.subLinks && (
                <div className="absolute top-full left-0 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                  <div className="bg-luxury-black/95 border border-white/10 p-4 min-w-[150px] backdrop-blur-xl rounded-lg">
                    {link.subLinks.map((sub) => (
                      <a
                        key={sub.name}
                        href={sub.href}
                        className="block text-[10px] tracking-[0.2em] text-white/60 hover:text-gold transition-colors py-2"
                      >
                        {sub.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-6">
          <button onClick={() => setIsOpen(!isOpen)} className="text-luxury-white">
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full left-0 w-full bg-luxury-black border-t border-white/10 py-8 px-6 md:hidden"
        >
          <div className="flex flex-col space-y-6">
            {navLinks.map((link) => (
              <div key={link.name} className="flex flex-col space-y-4">
                <a
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="text-lg tracking-[0.2em] font-light"
                >
                  {link.name}
                </a>
                {link.subLinks && (
                  <div className="flex flex-col space-y-3 pl-4 border-l border-gold/30">
                    {link.subLinks.map((sub) => (
                      <a
                        key={sub.name}
                        href={sub.href}
                        onClick={() => setIsOpen(false)}
                        className="text-sm tracking-[0.2em] text-white/50 font-light"
                      >
                        {sub.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </nav>
  );
}
