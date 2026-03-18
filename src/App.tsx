import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import DigiMuse from './components/DigiMuse';
import Portfolio from './components/Portfolio';
import Services from './components/Services';
import Workflow from './components/Workflow';
import Philosophy from './components/Philosophy';
import Contact from './components/Contact';
import Pricing from './components/Pricing';
import Footer from './components/Footer';
import { motion, useScroll, useSpring } from 'motion/react';
import { useEditor } from './context/EditorContext';
import LiveChat from './components/LiveChat';
import EditorPanel from './components/EditorPanel';

export default function App() {
  const { data, isAdmin } = useEditor();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div 
      className="relative transition-colors duration-700"
      style={{ 
        backgroundColor: data.styles.backgroundColor,
        '--color-gold': data.styles.accentColor 
      } as React.CSSProperties}
    >
      {/* Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-[2px] bg-gold z-[60] origin-left"
        style={{ scaleX, backgroundColor: data.styles.accentColor }}
      />

      <Navbar />
      
      <main>
        <Hero />
        <Philosophy />
        <Services />
        <Portfolio />
        <Workflow />
        <DigiMuse />
        <Pricing />
        <Contact />
      </main>

      <Footer />
      <LiveChat />
      <EditorPanel />
    </div>
  );
}
