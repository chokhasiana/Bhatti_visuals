import { AppContent, Project, Service } from './types';

export const PROJECTS: Project[] = [
  {
    id: '1',
    title: 'AI Fashion Models',
    category: 'AI FASHION MODELS',
    imageUrl: 'https://i.postimg.cc/tgP9MhRn/TA_2026_03_09_20_15_55_Ahigh_res_1507661303_0.png',
    description: 'Photorealistic AI fashion models, digital lookbooks, and textile product rendering.'
  },
  {
    id: '2',
    title: 'Digital Fabric Showcase',
    category: 'TEXTILE VISUALIZATION',
    imageUrl: 'https://i.postimg.cc/P5mxH6Ld/TA-2026-03-18-01-19-35-TEXTILEVIS-3155259371-0.png',
    description: 'High-end digital twins of physical fabrics with accurate draping and texture.'
  },
  {
    id: '3',
    title: 'Brand Campaign',
    category: 'EDITORIAL',
    imageUrl: 'https://i.postimg.cc/wBK1Mx7W/Gemini_Generated_Image_rhms8grhms8grhms.png',
    description: 'Cinematic visual storytelling for high-end fashion and home textile brands.'
  }
];

export const SERVICES: Service[] = [
  {
    id: '1',
    title: 'AI Fashion & Textile Visuals',
    description: 'Photorealistic AI fashion models and high-fidelity digital fabric twins. Replace expensive traditional photoshoots and reduce production costs by up to 90% while maintaining textile precision.',
    icon: 'Sparkles'
  },
  {
    id: '2',
    title: 'Web & B2B E-Commerce',
    description: 'High-end fashion brand websites and global B2B textile marketplaces. Mobile-optimized, conversion-focused platforms connecting suppliers with global brands.',
    icon: 'Globe'
  },
  {
    id: '3',
    title: 'Textile ERP & Production Apps',
    description: 'Bespoke enterprise resource planning and real-time mobile tracking for manufacturing. Bridging traditional textile production with modern digital management.',
    icon: 'Database'
  },
  {
    id: '4',
    title: 'Brand Identity & Digital Muses',
    description: 'Bespoke visual identities and unique digital brand ambassadors. We curate the atmosphere of desire through consistent, premium branding and digital personalities.',
    icon: 'Palette'
  },
  {
    id: '5',
    title: 'Digital Marketing & Strategy',
    description: 'Instagram visuals, promotional graphics, and digital campaign assets specifically engineered for the fashion and textile industry.',
    icon: 'MessageCircle'
  }
];

export const PRICING_PLANS = [
  {
    id: 'starter',
    name: 'Starter Visuals',
    price: '2.500 €',
    description: 'Ideal for single luxury product visualizations and high-end digital twins.',
    features: ['1 High-End 4K Render', 'Physically accurate materials', 'Technical modeling', '1 Revision'],
  },
  {
    id: 'identity',
    name: 'Identity & Muses',
    price: '5.500 €',
    description: 'A comprehensive 3D brand kit including digital brand ambassadors.',
    features: ['3 High-End Renders', 'Digital material library', 'Brand-specific lighting', '2 Revisions'],
    isFeatured: true,
  },
  {
    id: 'digital-solutions',
    name: 'Digital Solutions',
    price: 'from 1,000 €',
    description: 'Custom web and mobile platforms tailored for the textile industry. Scalable solutions that grow with your business.',
    features: ['Web & App Development', 'B2B Catalog Integration', 'Real-time Data Sync', 'Custom UI/UX Design'],
    isFeatured: true,
  },
  {
    id: 'legacy',
    name: 'Legacy Ecosystem',
    price: '12.500 €',
    description: 'Complete digital ecosystem. From technical twins to immersive brand worlds.',
    features: ['10+ High-End Assets', 'Interactive 3D experience', 'Full technical documentation', 'Priority support'],
  }
];

export const INITIAL_CONTENT: AppContent = {
  hero: {
    title: 'B H A T T I / V I S U A L S',
    backgroundImage: 'https://i.postimg.cc/vZx1GxHM/TA_2026_03_06_11_14_06_Editorial_C_817151004.png',
    subtitle: 'AESTHETIC EXCELLENCE',
    description: 'Crafting the digital future of the textile industry. Where high-end software development meets textile heritage.'
  },
  projects: PROJECTS,
  services: SERVICES,
  philosophy: '"We do not just capture images; we curate the atmosphere of desire. In the world of luxury, the unspoken is often more powerful than the seen."',
  sinceYear: '2018',
  socialLinks: {
    instagram: 'https://instagram.com',
    twitter: 'https://twitter.com',
    linkedin: 'https://linkedin.com'
  },
  address: 'Paris & London & Milan'
};
