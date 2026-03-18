import React, { createContext, useContext, useState, useEffect } from 'react';
import { PROJECTS, SERVICES, PRICING_PLANS } from '../constants';
import { Project, Service, Ambassador } from '../types';
import { db, auth, onSnapshot, doc, setDoc, signInWithPopup, googleProvider, signOut } from '../firebase';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface EditorData {
  hero: {
    title: string;
    subtitle: string;
    description: string;
    backgroundImage: string;
    titleSize: string;
    titleFont: string;
    ctaText: string;
  };
  projects: Project[];
  portfolio: {
    title: string;
    subtitle: string;
    description: string;
  };
  services: Service[];
  servicesHeader: {
    title: string;
    subtitle: string;
  };
  socialLinks: {
    instagram: string;
    twitter: string;
    linkedin: string;
  };
  branding: {
    sinceYear: string;
    studioName: string;
  };
  styles: {
    backgroundColor: string;
    accentColor: string;
  };
  philosophy: {
    title: string;
    quote: string;
  };
  contact: {
    title: string;
    description: string;
    email: string;
    address: string;
    phone: string;
  };
  digiMuse: {
    title: string;
    subtitle: string;
    description: string;
    ambassadors: Ambassador[];
  };
  pricing: {
    title: string;
    subtitle: string;
    description?: string;
    plans: {
      id: string;
      name: string;
      price: string;
      description: string;
      features: string[];
      isFeatured?: boolean;
    }[];
  };
  chatConfig: {
    enabled: boolean;
    isOnline: boolean;
    welcomeMessage: string;
  };
  workflow: {
    title: string;
    subtitle: string;
    steps: {
      id: string;
      title: string;
      description: string;
      icon: string;
    }[];
  };
  paymentPolicy: {
    title: string;
    subtitle: string;
    content: string;
  };
}

interface EditorContextType {
  data: EditorData;
  isEditing: boolean;
  setIsEditing: (val: boolean) => void;
  isAdmin: boolean;
  isDemo: boolean;
  login: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  enterDemo: () => void;
  updateData: (newData: Partial<EditorData>) => void;
  updateHero: (newHero: Partial<EditorData['hero']>) => void;
  updatePortfolio: (newPortfolio: Partial<EditorData['portfolio']>) => void;
  updateProject: (id: string, newProject: Partial<Project>) => void;
  updateService: (id: string, newService: Partial<Service>) => void;
  updateServicesHeader: (newHeader: Partial<EditorData['servicesHeader']>) => void;
  addProject: () => void;
  removeProject: (id: string) => void;
  addService: () => void;
  removeService: (id: string) => void;
  updateSocialLinks: (links: Partial<EditorData['socialLinks']>) => void;
  updateBranding: (branding: Partial<EditorData['branding']>) => void;
  updatePhilosophy: (philosophy: Partial<EditorData['philosophy']>) => void;
  updateContact: (contact: Partial<EditorData['contact']>) => void;
  updateDigiMuse: (digiMuse: Partial<Omit<EditorData['digiMuse'], 'ambassadors'>>) => void;
  updateAmbassador: (id: string, ambassador: Partial<Ambassador>) => void;
  addAmbassador: () => void;
  removeAmbassador: (id: string) => void;
  updatePricingPlan: (id: string, plan: Partial<EditorData['pricing']['plans'][0]>) => void;
  updatePricingHeader: (header: Partial<Omit<EditorData['pricing'], 'plans'>>) => void;
  updateChatConfig: (config: Partial<EditorData['chatConfig']>) => void;
  updateWorkflow: (workflow: Partial<Omit<EditorData['workflow'], 'steps'>>) => void;
  updateWorkflowStep: (id: string, step: Partial<EditorData['workflow']['steps'][0]>) => void;
  updatePaymentPolicy: (policy: Partial<EditorData['paymentPolicy']>) => void;
  resetData: () => void;
}

const defaultData: EditorData = {
  hero: {
    title: 'B H A T T I - V I S U A L S',
    subtitle: 'AESTHETIC EXCELLENCE',
    description: 'Crafting the digital future of the textile industry. Where high-end software development meets textile heritage.',
    backgroundImage: 'https://i.postimg.cc/vZx1GxHM/TA_2026_03_06_11_14_06_Editorial_C_817151004.png',
    titleSize: 'text-6xl md:text-8xl lg:text-9xl',
    titleFont: 'font-serif',
    ctaText: 'INQUIRE NOW',
  },
  projects: PROJECTS,
  portfolio: {
    title: 'Cinematic, Editorial, and Magazine-Quality Visuals.',
    subtitle: 'SELECTED WORK',
    description: "We don't just generate images; we engineer visual experiences that respect the craftsmanship of the fashion and Textile industry while leveraging the limitless potential of your Brand.",
  },
  services: SERVICES,
  servicesHeader: {
    title: 'Comprehensive Digital Solutions for Fashion Brands',
    subtitle: 'OUR EXPERTISE',
  },
  socialLinks: {
    instagram: 'https://www.instagram.com/derya.dresh/',
    twitter: '',
    linkedin: 'https://www.linkedin.com/in/mudassir-tufail-bhatti-105947152/',
  },
  branding: {
    sinceYear: '2026',
    studioName: 'B H A T T I - V I S U A L S',
  },
  styles: {
    backgroundColor: '#0A0A0A',
    accentColor: '#D4AF37',
  },
  philosophy: {
    title: "FOUNDER'S VISION",
    quote: 'Bridging Textile Heritage with Digital Innovation.\n\nFounded by Mudassir Tufail Bhatti in Viersen, Germany, Bhatti Visuals is built on a rare convergence of disciplines. With a foundational background in Computer Science and Information Technology, followed by a Bachelor of Science in Textile and Clothing Management, Mudassir possesses a unique dual-lens through which he views the industry.\n\nHe doesn’t just see an image; he understands the algorithmic logic of software and the physical reality of fiber, drape, and garment construction.\n\nThis hybrid expertise allows us to translate physical textiles into flawless digital replicas with mathematical precision. We don’t just generate visuals; we engineer experiences that respect the deep-rooted craftsmanship of the textile industry while leveraging the limitless, high-tech potential of the digital future.',
  },
  contact: {
    title: "We partner with brands that value aesthetic precision and textile storytelling.",
    description: 'Contact us to discuss your next project.',
    email: 'hello@bhatti-visuals.com',
    address: 'Zweitorstr. 11, 41748 Viersen, Germany',
    phone: '+491759042527',
  },
  digiMuse: {
    title: 'DIGITAL MUSES',
    subtitle: 'DIGITAL BRAND AMBASSADORS',
    description: 'Our digital brand ambassadors represent the pinnacle of fabric aesthetics and digital craftsmanship. Each muse is a unique expression of our vision for luxury interiors.',
    ambassadors: [
      {
        id: '1',
        name: 'HARTWERK',
        role: 'THE ARCHITECT',
        imageUrl: 'https://i.postimg.cc/GpKwTzXG/TA-2026-02-26-17-14-32-Adistingui-45808945.png',
        description: 'A master of structure and geometry. Hartwerk blends algorithmic precision with bespoke tailoring.',
        pricing: '€11,000 / BESPOKE CAMPAIGN | €14,000 / FULL IP BUYOUT'
      },
      {
        id: '2',
        name: 'DIANA',
        role: 'THE SYMMETRY OF ELEGANCE',
        imageUrl: 'https://i.postimg.cc/wTvybbC1/Celin3.png',
        description: 'Classical beauty refined through procedural symmetry. Diana embodies algorithmic luxury and perfect composition.',
        pricing: '€14,000 / BESPOKE CAMPAIGN | €16,000 / FULL IP BUYOUT'
      },
      {
        id: '3',
        name: 'DERYA',
        role: 'THE ALGORITHM OF TEXTURE',
        imageUrl: 'https://i.postimg.cc/nzpfSgPF/Whats_App_Image_2026_01_05_at_16_19_54.jpg',
        description: 'A synthesis of fabric, flow, and digital code. Derya manifests complex texture through high-end procedural algorithms.',
        pricing: '€12,500 / BESPOKE CAMPAIGN | €16,000 / FULL IP BUYOUT'
      },
      {
        id: '4',
        name: 'SELIN',
        role: 'THE LUMINANCE OF DATA',
        imageUrl: 'https://i.postimg.cc/J0Tyzbkp/silkdream.png',
        description: 'The interaction of light, material, and mathematical precision. Selin captures the intangible spirit of digital heritage.',
        pricing: '€16,000 / BESPOKE CAMPAIGN | €18,000 / FULL IP BUYOUT'
      }
    ]
  },
  pricing: {
    title: 'PRICING',
    subtitle: 'Visuals & Development Tiers.',
    description: 'Our collaboration is an enduring commitment to excellence. From high-end digital twins and brand ambassadors to custom software ecosystems, we provide the technical and visual foundation for your brand.',
    plans: PRICING_PLANS
  },
  chatConfig: {
    enabled: true,
    isOnline: true,
    welcomeMessage: 'Welcome to Bhatti Media. How can we help you today?',
  },
  workflow: {
    title: 'PROJECT WORKFLOW',
    subtitle: 'OUR PROCESS',
    steps: [
      {
        id: '1',
        title: 'Digital Intake',
        description: 'Submit a detailed project brief. This initial filter ensures we align on vision, budget, and technical requirements before moving forward.',
        icon: 'ClipboardList'
      },
      {
        id: '2',
        title: '3D Prototyping',
        description: 'We translate your physical patterns or sketches into high-precision digital twins. Focus is on speed, material accuracy, and structural integrity.',
        icon: 'Box'
      },
      {
        id: '3',
        title: 'Virtual Review',
        description: 'Review progress through our asynchronous digital portal. Provide feedback at your convenience, minimizing the need for synchronous meetings.',
        icon: 'Eye'
      },
      {
        id: '4',
        title: 'High-Fidelity Delivery',
        description: 'Final 4K renders, cinematic animations, and technical files are delivered. Ready for marketing, B2B catalogs, or production.',
        icon: 'CheckCircle'
      }
    ]
  },
  paymentPolicy: {
    title: 'TERMS OF ENGAGEMENT',
    subtitle: 'STUDIO POLICIES',
    content: `### 1. PAYMENT STRUCTURE & INITIALIZATION
To maintain our rigorous standards of digital craftsmanship and project priority, BHATTI VISUALS operates on a strict pre-allocation model:
* **Agile Projects (< €1,000):** 100% Upfront Payment. This triggers immediate resource allocation and a streamlined production burst.
* **Strategic & Large Projects (≥ €1,000):** A 50% Non-Refundable Commitment Fee is required to secure a slot in our production calendar. This reserves the high-performance compute power and creative hours exclusively for your brand.
* **Final Delivery:** The remaining 50% Balance is due upon approval of the final draft. Technical assets and high-resolution master files are released only after the final payment has cleared.

### 2. THE CREATIVE PROCESS: REVISIONS & REFINEMENT
Luxury is found in the details, but precision requires boundaries:
* **Standard Inclusion:** Each project includes two (2) rounds of refinement during the draft phase.
* **Out of Scope:** Any structural changes to the project brief after production has commenced, or additional revision rounds, will be billed at a Digital Craftsmanship Rate of €150/hour.
* **Inactivity:** If a project is stalled by the client for more than 14 days, a Re-initialization Fee (10% of total project value) may apply to re-sync the digital workflow.

### 3. COMPUTE & TECHNICAL OVERHEADS
Due to the high-intensity nature of rendering digital brand ambassadors and complex fabric simulations:
* **Rendering Fees:** Standard projects include one master render. Extreme-resolution requests (e.g., for large-scale physical billboards) may incur a Compute Surcharge based on GPU hours required.
* **Third-Party Assets:** Any specific software licenses or rare digital textures requested outside of our proprietary library will be invoiced as "Pass-Through Costs" with a 10% handling fee.

### 4. INTELLECTUAL PROPERTY & USAGE
* **The Digital Muse:** Upon final payment, the client is granted a perpetual, exclusive license to use the generated Visual Ambassador for brand marketing.
* **Proprietary Code:** BHATTI VISUALS retains ownership of the underlying software scripts, custom shaders, and raw development files unless a Full IP Buyout is negotiated separately.
* **Showcase Rights:** BHATTI VISUALS reserves the right to feature the work in our "Digital Heritage" portfolio, unless a Non-Disclosure Agreement (NDA) is requested (fees may apply for permanent exclusivity).

### 5. NON-NEGOTIABILITY
All terms are final. By initiating a deposit, the client acknowledges that BHATTI VISUALS is a high-performance studio and these terms ensure the Aesthetic Excellence promised.`
  }
};

const EditorContext = createContext<EditorContextType | undefined>(undefined);

export const EditorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<EditorData>(defaultData);
  const [isEditing, setIsEditing] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isAdmin || isDemo) return;

    const updatePresence = async () => {
      try {
        await setDoc(doc(db, 'presence', 'admin'), {
          lastSeen: new Date().toISOString(),
          status: 'online',
          email: 'mr.bekleidungstechniker@gmail.com'
        });
      } catch (error) {
        console.error('Error updating presence:', error);
      }
    };

    updatePresence();
    const interval = setInterval(updatePresence, 30000); // Every 30 seconds

    return () => {
      clearInterval(interval);
      // Optionally set to offline on logout, but the timestamp check is more robust
    };
  }, [isAdmin, isDemo]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user && user.email === 'mr.bekleidungstechniker@gmail.com') {
        setIsAdmin(true);
        localStorage.setItem('is-admin', 'true');
      } else {
        // Only logout if not in demo mode
        if (!isDemo) {
          setIsAdmin(localStorage.getItem('is-admin') === 'true');
        }
      }
    });
    return () => unsubscribe();
  }, [isDemo]);

  useEffect(() => {
    const path = 'site/data';
    const unsubscribe = onSnapshot(doc(db, path), (snapshot) => {
      if (snapshot.exists()) {
        const remoteData = snapshot.data() as EditorData;
        setData(prev => ({
          ...prev,
          ...remoteData,
          hero: { ...prev.hero, ...(remoteData.hero || {}) },
          socialLinks: { ...prev.socialLinks, ...(remoteData.socialLinks || {}) },
          branding: { ...prev.branding, ...(remoteData.branding || {}) },
          styles: { ...prev.styles, ...(remoteData.styles || {}) },
          philosophy: { ...prev.philosophy, ...(remoteData.philosophy || {}) },
          contact: { ...prev.contact, ...(remoteData.contact || {}) },
          digiMuse: { ...prev.digiMuse, ...(remoteData.digiMuse || {}) },
          pricing: { ...prev.pricing, ...(remoteData.pricing || {}) },
          chatConfig: { ...prev.chatConfig, ...(remoteData.chatConfig || {}) },
          workflow: { ...prev.workflow, ...(remoteData.workflow || {}) },
          paymentPolicy: { ...prev.paymentPolicy, ...(remoteData.paymentPolicy || {}) },
        }));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (data.branding.studioName) {
      document.title = data.branding.studioName;
    }
  }, [data.branding.studioName]);

  const saveToFirestore = async (newData: EditorData) => {
    if (isDemo || !isAdmin) return;
    const path = 'site/data';
    try {
      await setDoc(doc(db, path), newData);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const login = async (password: string) => {
    if (password === 'ali') {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        if (result.user.email === 'mr.bekleidungstechniker@gmail.com') {
          setIsAdmin(true);
          setIsDemo(false);
          localStorage.setItem('is-admin', 'true');
          return true;
        } else {
          await signOut(auth);
          alert('Unauthorized account. Please sign in with the admin email.');
          return false;
        }
      } catch (error) {
        console.error('Login failed:', error);
        alert('Authentication failed. Please try again.');
        return false;
      }
    }
    return false;
  };

  const enterDemo = () => {
    setIsAdmin(true);
    setIsDemo(true);
  };

  const logout = async () => {
    await signOut(auth);
    setIsAdmin(false);
    setIsDemo(false);
    setIsEditing(false);
    localStorage.removeItem('is-admin');
  };

  const resetData = async () => {
    setData(defaultData);
    await saveToFirestore(defaultData);
    localStorage.removeItem('site-editor-data-v8');
    window.location.reload();
  };

  const updateData = (newData: Partial<EditorData>) => {
    const updated = { ...data, ...newData };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateHero = (newHero: Partial<EditorData['hero']>) => {
    const updated = { ...data, hero: { ...data.hero, ...newHero } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updatePortfolio = (newPortfolio: Partial<EditorData['portfolio']>) => {
    const updated = { ...data, portfolio: { ...data.portfolio, ...newPortfolio } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateProject = (id: string, newProject: Partial<Project>) => {
    const updated = {
      ...data,
      projects: data.projects.map(p => p.id === id ? { ...p, ...newProject } : p)
    };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateService = (id: string, newService: Partial<Service>) => {
    const updated = {
      ...data,
      services: data.services.map(s => s.id === id ? { ...s, ...newService } : s)
    };
    setData(updated);
    saveToFirestore(updated);
  };

  const addProject = () => {
    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Project',
      category: 'Category',
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200',
      description: 'Project description goes here.'
    };
    const updated = { ...data, projects: [...data.projects, newProject] };
    setData(updated);
    saveToFirestore(updated);
  };

  const removeProject = (id: string) => {
    const updated = { ...data, projects: data.projects.filter(p => p.id !== id) };
    setData(updated);
    saveToFirestore(updated);
  };

  const addService = () => {
    const newService: Service = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Service',
      description: 'Service description goes here.',
      icon: 'Camera'
    };
    const updated = { ...data, services: [...data.services, newService] };
    setData(updated);
    saveToFirestore(updated);
  };

  const removeService = (id: string) => {
    const updated = { ...data, services: data.services.filter(s => s.id !== id) };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateServicesHeader = (newHeader: Partial<EditorData['servicesHeader']>) => {
    const updated = { ...data, servicesHeader: { ...data.servicesHeader, ...newHeader } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateSocialLinks = (links: Partial<EditorData['socialLinks']>) => {
    const updated = { ...data, socialLinks: { ...data.socialLinks, ...links } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateBranding = (branding: Partial<EditorData['branding']>) => {
    const updated = { ...data, branding: { ...data.branding, ...branding } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updatePhilosophy = (philosophy: Partial<EditorData['philosophy']>) => {
    const updated = { ...data, philosophy: { ...data.philosophy, ...philosophy } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateContact = (contact: Partial<EditorData['contact']>) => {
    const updated = { ...data, contact: { ...data.contact, ...contact } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateDigiMuse = (digiMuse: Partial<Omit<EditorData['digiMuse'], 'ambassadors'>>) => {
    const updated = { ...data, digiMuse: { ...data.digiMuse, ...digiMuse } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateAmbassador = (id: string, ambassador: Partial<Ambassador>) => {
    const updated = {
      ...data,
      digiMuse: {
        ...data.digiMuse,
        ambassadors: data.digiMuse.ambassadors.map(a => a.id === id ? { ...a, ...ambassador } : a)
      }
    };
    setData(updated);
    saveToFirestore(updated);
  };

  const addAmbassador = () => {
    const newAmbassador: Ambassador = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Ambassador',
      role: 'Role',
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800',
      description: 'Description goes here.'
    };
    const updated = {
      ...data,
      digiMuse: {
        ...data.digiMuse,
        ambassadors: [...data.digiMuse.ambassadors, newAmbassador]
      }
    };
    setData(updated);
    saveToFirestore(updated);
  };

  const removeAmbassador = (id: string) => {
    const updated = {
      ...data,
      digiMuse: {
        ...data.digiMuse,
        ambassadors: data.digiMuse.ambassadors.filter(a => a.id !== id)
      }
    };
    setData(updated);
    saveToFirestore(updated);
  };

  const updatePricingPlan = (id: string, plan: Partial<EditorData['pricing']['plans'][0]>) => {
    const updated = {
      ...data,
      pricing: {
        ...data.pricing,
        plans: data.pricing.plans.map(p => p.id === id ? { ...p, ...plan } : p)
      }
    };
    setData(updated);
    saveToFirestore(updated);
  };

  const updatePricingHeader = (header: Partial<Omit<EditorData['pricing'], 'plans'>>) => {
    const updated = {
      ...data,
      pricing: {
        ...data.pricing,
        ...header
      }
    };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateChatConfig = (config: Partial<EditorData['chatConfig']>) => {
    const updated = { ...data, chatConfig: { ...data.chatConfig, ...config } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateWorkflow = (workflow: Partial<Omit<EditorData['workflow'], 'steps'>>) => {
    const updated = { ...data, workflow: { ...data.workflow, ...workflow } };
    setData(updated);
    saveToFirestore(updated);
  };

  const updateWorkflowStep = (id: string, step: Partial<EditorData['workflow']['steps'][0]>) => {
    const updated = {
      ...data,
      workflow: {
        ...data.workflow,
        steps: data.workflow.steps.map(s => s.id === id ? { ...s, ...step } : s)
      }
    };
    setData(updated);
    saveToFirestore(updated);
  };

  const updatePaymentPolicy = (policy: Partial<EditorData['paymentPolicy']>) => {
    const updated = { ...data, paymentPolicy: { ...data.paymentPolicy, ...policy } };
    setData(updated);
    saveToFirestore(updated);
  };

  return (
    <EditorContext.Provider value={{
      data,
      isEditing,
      setIsEditing,
      isAdmin,
      isDemo,
      login,
      logout,
      enterDemo,
      updateData,
      updateHero,
      updatePortfolio,
      updateProject,
      updateService,
      updateServicesHeader,
      addProject,
      removeProject,
      addService,
      removeService,
      updateSocialLinks,
      updateBranding,
      updatePhilosophy,
      updateContact,
      updateDigiMuse,
      updateAmbassador,
      addAmbassador,
      removeAmbassador,
      updatePricingPlan,
      updatePricingHeader,
      updateChatConfig,
      updateWorkflow,
      updateWorkflowStep,
      updatePaymentPolicy,
      resetData
    }}>
      {children}
    </EditorContext.Provider>
  );
};

export const useEditor = () => {
  const context = useContext(EditorContext);
  if (context === undefined) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
};
