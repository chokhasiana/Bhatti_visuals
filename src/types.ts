export interface Project {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  description: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export type ThemeType = 'luxury' | 'brutalist' | 'minimalist';

export interface SocialLinks {
  instagram: string;
  twitter: string;
  linkedin: string;
}

export interface Ambassador {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
  description: string;
  pricing?: string;
}

export interface AppContent {
  projects: Project[];
  services: Service[];
  address: string;
  philosophy: string;
  sinceYear: string;
  socialLinks: SocialLinks;
  hero: {
    title: string;
    subtitle: string;
    description: string;
    backgroundImage: string;
  };
}
