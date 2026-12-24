'use client';
import { createContext, useContext } from 'react';
type Profile = {
    firstName: string;
    lastName: string;
    fullName: string;
    bio: string;
    city: string;
    country: string;
    timeZone: string;
    languages: string[];
    workPreferences: string[];
    contactTags: string[];
    email: string;
    contactIntro: string;
    whatsapp: string | null;
    portrait: string | null;
    logo: string | null;
    background: string | null;
    availability: string | null;
    cvUrl: string | null;
};
type Portfolio = {
    profile: Profile;
    roles: { title: string }[];
    socialLinks: { name: string; href: string; color: string | null }[];
    categories: { title: string; skills: { name: string; src: string | null; color: string | null }[] }[];
    certifications: {
        id: string;
        title: string;
        issuer: string;
        preview: string;
        pdf: string | null;
        credential: string | null;
    }[];
    volunteering: {
        organization: string;
        role: string;
        icon: string;
        linkedin: string | null;
        images: { src: string; caption: string | null }[];
    }[];
    education: {
        title: string;
        institution: string;
        date: string;
        icon: string;
        current: boolean;
        badges: string[];
    }[];
    interests: { name: string; icon: string; color: string; kind: string }[];
    projects: { title: string; description?: string; url?: string; image?: string }[];
    blogs: { id: string; title: string; body: string; excerpt: string | null; image: string | null }[];
};
const Context = createContext<Portfolio | null>(null);
export function PortfolioProvider({ data, children }: { data: Portfolio; children: React.ReactNode }) {
    return <Context.Provider value={data}>{children}</Context.Provider>;
}
export function usePortfolio() {
    const data = useContext(Context);
    if (!data) throw Error('Missing portfolio data');
    return data;
}
