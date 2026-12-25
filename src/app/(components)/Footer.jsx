'use client';
import { usePortfolio } from './PortfolioData';
import WhatsAppIcon from './WhatsAppIcon';
import Image from 'next/image';
import { ChevronRight, Clock3, MapPin } from 'lucide-react';
import LocalTime from './LocalTime';
import { RevealBlock } from './ScrollReveal';
import { SocialIcon } from './SocialLinks';
import styles from './Contact.module.css';

const navLinks = [
    { label: 'Home', href: '#section1' },
    { label: 'About', href: '#section2' },
    { label: 'Skills', href: '#skills' },
    { label: 'Certifications', href: '#certifications' },
    { label: 'Projects', href: '#section3' },
    { label: 'Blogs', href: '#blogs' },
    { label: 'Contact', href: '#contact' },
];

export default function Footer() {
    const { profile, socialLinks: socialProfiles } = usePortfolio();
    const { logo, email: contactEmail, whatsapp } = profile;
    return (
        <footer className={styles.footer + ' glass-card bg-zinc-900/80 pl-3.5 pr-[13px] md:px-8'}>
            <div className={styles.divider} aria-hidden="true" />
            <div className={styles.columns}>
                <RevealBlock className={styles.brand}>
                    <a data-reveal-row="" href="#section1" className={styles.logo} aria-label="Janith Warapitiya home">
                        <Image unoptimized height={110} src={logo || '/favicon.png'} width={236} alt="" />
                    </a>
                    <div className={styles.localInfo}>
                        <a data-reveal-row=""
                            href={
                                'https://www.google.com/maps/search/?api=1&query=' +
                                encodeURIComponent(profile.city + ', ' + profile.country)
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <span
                                data-magnetic
                                className={styles.contactIcon + ' spotlight-card text-gold'}
                                aria-hidden="true"
                            >
                                <MapPin />
                            </span>
                            {profile.city}, {profile.country}
                        </a>
                        <p data-reveal-row="">
                            <span
                                data-magnetic
                                className={styles.contactIcon + ' spotlight-card text-gold'}
                                aria-hidden="true"
                            >
                                <Clock3 />
                            </span>
                            <span className="sr-only">Local time in Sri Lanka </span>
                            <LocalTime />
                        </p>
                    </div>
                </RevealBlock>
                <RevealBlock className={styles.quick} index={1}>
                    <nav aria-label="Footer navigation">
                        <h2 data-reveal-row="">Quick Links</h2>
                        <ul>
                            {navLinks.map(({ label, href }, index) => (
                                <li key={href} style={{ '--order': index + 2 }}>
                                    <a data-reveal-row="" href={href}>
                                        <ChevronRight size={14} aria-hidden="true" />
                                        {label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </RevealBlock>
                <RevealBlock className={styles.connect} index={2}>
                    <h2 data-reveal-row="">Get in Touch</h2>
                    <a data-reveal-row="" href={'mailto:' + contactEmail}>
                        <span>
                            {contactEmail.split('@')[0]}
                            <wbr />@{contactEmail.split('@')[1]}
                        </span>
                        <span
                            data-magnetic
                            className={styles.contactIcon + ' spotlight-card text-[#ea4335]'}
                            aria-hidden="true"
                        >
                            <SocialIcon name="Gmail" />
                        </span>
                    </a>
                    {whatsapp && (
                        <a data-reveal-row="" href={'https://wa.me/' + whatsapp.slice(1)} target="_blank" rel="noopener noreferrer">
                            <span>
                                <span className="sr-only">WhatsApp </span>
                                {whatsapp}
                            </span>
                            <span
                                data-magnetic
                                className={styles.contactIcon + ' spotlight-card text-emerald-300'}
                                aria-hidden="true"
                            >
                                <WhatsAppIcon />
                            </span>
                        </a>
                    )}
                    {socialProfiles.map(({ name, href, color }, index) => (
                        <a data-reveal-row=""
                            key={name}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ '--order': index + 4 }}
                        >
                            <span>{href.replace(/^https:\/\/(www\.|web\.)?/, '').replace(/\/$/, '')}</span>
                            <span
                                data-magnetic
                                className={styles.contactIcon + ' spotlight-card'}
                                style={{ color }}
                                aria-hidden="true"
                            >
                                <SocialIcon name={name} />
                            </span>
                        </a>
                    ))}
                </RevealBlock>
            </div>
            <RevealBlock className={styles.credit} index={3}>
                <p data-reveal-row="">
                    &copy; {new Date().getFullYear()} {profile.firstName} {profile.lastName}. All rights reserved.
                </p>
                <p data-reveal-row="">
                    Designed &amp; developed by{' '}
                    <span className="text-gold">
                        {profile.firstName} {profile.lastName}
                    </span>
                </p>
            </RevealBlock>
        </footer>
    );
}
