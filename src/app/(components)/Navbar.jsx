'use client';
import { usePortfolio } from './PortfolioData';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import {
    BadgeCheck,
    BookOpenText,
    BriefcaseBusiness,
    CodeXml,
    House,
    Menu,
    Send,
    UserRound,
    X,
} from 'lucide-react';

const navLinks = [
    { label: 'Home', href: '#section1', icon: House },
    { label: 'About', href: '#section2', icon: UserRound },
    { label: 'Skills', href: '#skills', icon: CodeXml },
    { label: 'Certifications', href: '#certifications', icon: BadgeCheck },
    { label: 'Projects', href: '#section3', icon: BriefcaseBusiness },
    { label: 'Blogs', href: '#blogs', icon: BookOpenText },
    { label: 'Contact', href: '#contact', icon: Send },
];

const iconEffects = {
    Home: { y: [0, -4, 1, 0] },
    About: { scale: [1, 1.18, 1] },
    Skills: { scaleX: [1, 1.25, 1] },
    Certifications: { rotate: [0, -14, 10, 0] },
    Projects: { y: [0, -3, 0], rotate: [0, 6, 0] },
    Blogs: { rotateY: [0, 40, 0] },
    Contact: { x: [0, 3, 0], y: [0, -3, 0] },
};

function NavItem({ link: { label, href, icon: Icon }, active, onSelect }) {
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [pressed, setPressed] = useState(false);
    const reducedMotion = useReducedMotion();
    const [ready, setReady] = useState(false);
    const entranceDelay = onSelect ? 320 : 620;
    useEffect(() => {
        const timer = setTimeout(() => setReady(true), entranceDelay);
        return () => clearTimeout(timer);
    }, [entranceDelay]);
    const expanded = (active && (ready || reducedMotion)) || hovered || focused || pressed;

    return (
        <Link
            data-magnetic
            href={href}
            aria-label={label}
            aria-current={active ? 'location' : undefined}
            onPointerEnter={(event) => setHovered(event.pointerType === 'mouse')}
            onPointerLeave={() => {
                setHovered(false);
                setPressed(false);
            }}
            onPointerDown={() => setPressed(true)}
            onPointerUp={() => setPressed(false)}
            onPointerCancel={() => setPressed(false)}
            onFocus={(event) => setFocused(event.currentTarget.matches(':focus-visible'))}
            onBlur={() => setFocused(false)}
            onClick={onSelect}
            style={{ color: active ? '#DCC88C' : undefined }}
            className={`blue-glow-link relative isolate ${active ? 'blue-glow-link-active' : ''} inline-flex min-h-11 shrink-0 items-center text-sm font-lexend-deca font-semibold tracking-wide`}
        >
            {active && (
                <motion.span
                    aria-hidden="true"
                    className="nav-indicator absolute inset-0 -z-10 rounded-full pointer-events-none"
                    layoutId={reducedMotion ? undefined : onSelect ? 'mobile-active' : 'desktop-active'}
                    transition={{ type: 'spring', stiffness: 390, damping: 34 }}
                />
            )}
            <motion.span
                aria-hidden="true"
                animate={
                    !reducedMotion && (hovered || focused || pressed)
                        ? iconEffects[label]
                        : { x: 0, y: 0, scale: 1, scaleX: 1, rotate: 0, rotateY: 0 }
                }
                transition={{ duration: reducedMotion ? 0 : 0.35 }}
            >
                <Icon size={20} strokeWidth={1.7} />
            </motion.span>
            <motion.span
                aria-hidden="true"
                initial={false}
                animate={
                    expanded
                        ? { width: 'auto', opacity: 1, filter: 'blur(0px)' }
                        : { width: 0, opacity: 0, filter: reducedMotion ? 'none' : 'blur(5px)' }
                }
                transition={{ duration: reducedMotion ? 0 : 0.35, ease: 'easeInOut' }}
                className="overflow-hidden whitespace-nowrap"
            >
                <span className="pl-2">{label}</span>
            </motion.span>
        </Link>
    );
}

export default function Navbar() {
    const {
        profile: { logo, background },
    } = usePortfolio();
    useEffect(() => {
        if (background)
            document.body.style.setProperty('--portfolio-background', 'url(' + JSON.stringify(background) + ')');
        return () => {
            document.body.style.removeProperty('--portfolio-background');
        };
    }, [background]);
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeHref, setActiveHref] = useState('#section1');
    const nav = useRef(null);
    const toggle = useRef(null);
    const [compact, setCompact] = useState(false);
    const scrollProgress = useMotionValue(0);
    const shouldReduceMotion = useReducedMotion();
    const smoothProgress = useSpring(scrollProgress, {
        stiffness: 500,
        damping: 45,
        mass: 0.2,
        restDelta: 0.001,
        restSpeed: 0.01,
    });
    const progress = shouldReduceMotion ? scrollProgress : smoothProgress;

    const progressWidth = useTransform(progress, [0, 1], ['0%', '100%']);

    useEffect(() => {
        if (!menuOpen) return;
        const desktop = window.matchMedia('(min-width: 1024px)');
        const close = () => setMenuOpen(false);
        const outside = (event) => {
            if (!nav.current?.contains(event.target)) close();
        };
        const escape = (event) => {
            if (event.key === 'Escape') {
                close();
                toggle.current?.focus();
            }
        };
        document.addEventListener('pointerdown', outside);
        document.addEventListener('focusin', outside);
        document.addEventListener('keydown', escape);
        desktop.addEventListener('change', close);
        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('focusin', outside);
            document.removeEventListener('keydown', escape);
            desktop.removeEventListener('change', close);
        };
    }, [menuOpen]);

    useEffect(() => {
        const updateProgress = () => {
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            setCompact(window.scrollY > 48);
            const value = maxScroll > 0 ? window.scrollY / maxScroll : 0;
            scrollProgress.set(Math.min(1, Math.max(0, value)));

            const lastLink = navLinks[navLinks.length - 1];
            if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
                setActiveHref(lastLink.href);
                return;
            }

            const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
            const activationOffset = scrollPadding + 24;
            let currentHref = navLinks[0].href;

            for (const { href } of navLinks) {
                const section = document.getElementById(href.slice(1));
                if (section && section.getBoundingClientRect().top <= activationOffset) {
                    currentHref = href;
                }
            }

            setActiveHref(currentHref);
        };

        updateProgress();
        window.addEventListener('scroll', updateProgress, { passive: true });
        window.addEventListener('resize', updateProgress);

        const resizeObserver = new ResizeObserver(updateProgress);
        resizeObserver.observe(document.body);

        return () => {
            window.removeEventListener('scroll', updateProgress);
            window.removeEventListener('resize', updateProgress);
            resizeObserver.disconnect();
        };
    }, [scrollProgress]);

    return (
        <nav
            ref={nav}
            data-compact={compact}
            aria-label="Main navigation"
            className="glass-nav sticky top-0 w-full z-[100] px-5 md:px-8 flex items-center justify-between"
        >
            <svg aria-hidden="true" width="0" height="0" className="absolute">
                <defs>
                    <filter id="nav-refraction" colorInterpolationFilters="sRGB">
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.012 0.04"
                            numOctaves="2"
                            result="ripples"
                        />
                        <feDisplacementMap
                            in="SourceGraphic"
                            in2="ripples"
                            scale="8"
                            xChannelSelector="R"
                            yChannelSelector="G"
                        />
                    </filter>
                </defs>
            </svg>
            {/* ── Logo ── */}
            <a
                href="#section1"
                data-magnetic
                onClick={() => setMenuOpen(false)}
                aria-label="Janith Warapitiya home"
                className="nav-logo -ml-1.5 md:ml-0 flex-shrink-0"
                style={{ '--logo-mask': 'url(' + (logo || '/favicon.png') + ')' }}
            >
                <Image
                    unoptimized
                    src={logo || '/favicon.png'}
                    alt=""
                    height={80}
                    width={80}
                    className="h-12 sm:h-14 md:h-16 w-auto object-contain"
                    priority
                />
            </a>

            {/* ── Desktop nav ── */}
            <ul className="ml-auto hidden items-center lg:flex gap-1 xl:gap-3">
                {navLinks.map((link, index) => (
                    <li
                        key={link.href}
                        className="flex"
                        style={{ animationDelay: (navLinks.length - index) * 65 + 'ms' }}
                    >
                        <NavItem link={link} active={activeHref === link.href} />
                    </li>
                ))}
            </ul>

            <button
                ref={toggle}
                aria-controls={menuOpen ? 'mobile-navigation' : undefined}
                data-magnetic
                type="button"
                className="lg:hidden grid h-11 w-11 -mr-[17px] md:-mr-[11px] place-items-center rounded-full text-[#E5F7FF] hover:drop-shadow-[0_0_6px_#00a0ff99] focus-visible:drop-shadow-[0_0_6px_#00a0ff99] active:drop-shadow-[0_0_6px_#00a0ff99]"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
            >
                <Menu
                    aria-hidden="true"
                    size={24}
                    strokeWidth={1.7}
                    className={`col-start-1 row-start-1 transition duration-300 motion-reduce:transition-none ${menuOpen ? 'rotate-90 opacity-0' : 'opacity-100'}`}
                />
                <X
                    aria-hidden="true"
                    size={24}
                    strokeWidth={1.7}
                    className={`col-start-1 row-start-1 transition duration-300 motion-reduce:transition-none ${menuOpen ? 'opacity-100' : '-rotate-90 opacity-0'}`}
                />
            </button>

            {/* ── Mobile dropdown menu ── */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        id="mobile-navigation"
                        initial={shouldReduceMotion ? false : { clipPath: 'inset(0 0 100% 0)', opacity: 0 }}
                        animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
                        exit={{ clipPath: 'inset(0 0 100% 0)', opacity: 0, pointerEvents: 'none' }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.32, ease: 'easeInOut' }}
                        layoutScroll
                        className="glass-menu absolute top-full left-0 w-full rounded-b-3xl flex flex-col items-center gap-2 py-4 lg:hidden overflow-y-auto max-h-[calc(100dvh-7rem)]"
                    >
                        {navLinks.map((link, index) => (
                            <motion.div
                                key={link.href}
                                className="flex shrink-0"
                                initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{
                                    opacity: 0,
                                    y: -8,
                                    transition: { duration: shouldReduceMotion ? 0 : 0.16 },
                                }}
                                transition={{
                                    duration: shouldReduceMotion ? 0 : 0.24,
                                    delay: shouldReduceMotion ? 0 : index * 0.045,
                                }}
                            >
                                <NavItem
                                    link={link}
                                    active={activeHref === link.href}
                                    onSelect={() => setMenuOpen(false)}
                                />
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                aria-hidden="true"
                className="nav-progress absolute bottom-0 left-0 h-px pointer-events-none"
                style={{
                    width: progressWidth,
                    background: 'linear-gradient(90deg, #00A0FF, #8B5CF6, #FF2D95, #00E5FF)',
                }}
            />
        </nav>
    );
}
