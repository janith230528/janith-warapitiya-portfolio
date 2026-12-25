'use client';

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Eye, Sparkles, X, ArrowUpRight } from 'lucide-react';
import { flushSync } from 'react-dom';
import dynamic from 'next/dynamic';
import PortfolioBackground from './PortfolioBackground';
import './professional.css';

const PointerEffects = dynamic(() => import('./PointerEffects'), { ssr: false });
const preference = 'portfolio-mode';
type Mode = 'professional' | 'creative';
const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotion(update: () => void) {
    const media = window.matchMedia(motionQuery);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
}

const ModeContext = createContext<{ creative: boolean; reduced: boolean; choose: (mode: Mode) => void }>({
    creative: false,
    reduced: false,
    choose: () => {},
});
export const useMode = () => useContext(ModeContext);
export function useStaticMotion() {
    const { creative, reduced } = useMode();
    return !creative || reduced;
}
function saveMode(mode: Mode) {
    try {
        document.cookie = preference + '=' + mode + '; Path=/; Max-Age=31536000; SameSite=Lax';
    } catch {
        // Cookies may be disabled.
    }
    try {
        localStorage.setItem(preference, mode);
    } catch {
        // Switching still works in memory.
    }
}

export function PortfolioMode({ children, initialMode }: { children: ReactNode; initialMode?: Mode }) {
    // Keep the first browser render consistent with the server, then follow OS changes.
    const reduced = useSyncExternalStore(
        subscribeMotion,
        () => window.matchMedia(motionQuery).matches,
        () => false,
    );
    const [initialVisit, setInitialVisit] = useState(true);
    const [mode, setMode] = useState<Mode>(initialMode ?? 'professional');
    useEffect(() => {
        // Migrate preferences saved before the server could read the mode.
        if (initialMode) return;
        try {
            const saved = localStorage.getItem(preference);
            if (saved === 'creative' || saved === 'professional') {
                saveMode(saved);
                setMode(saved);
            }
        } catch {
            // No browser storage available.
        }
    }, [initialMode]);

    function choose(next: Mode) {
        if (next === mode) return;
        // Keep the section under the navbar in place when static interest badges wrap.
        const sections = Array.from(document.querySelectorAll<HTMLElement>('.portfolio-root .portfolio-section'));
        const anchor = sections.reverse().find((el) => el.getBoundingClientRect().top <= window.innerHeight / 2);
        const before = anchor?.getBoundingClientRect().top;
        saveMode(next);
        flushSync(() => {
            setInitialVisit(false);
            setMode(next);
        });
        if (anchor && before !== undefined)
            window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
    }
    const creative = mode === 'creative';
    return (
        <ModeContext.Provider value={{ creative, reduced, choose }}>
            <div data-mode={mode} data-page-entry={initialVisit} className="portfolio-root">
                <PortfolioBackground creative={creative} />
                {children}
                {creative && <PointerEffects />}
            </div>
        </ModeContext.Provider>
    );
}
const introKey = 'portfolio-mode-intro-seen';

export function ModeToggle() {
    const { creative, choose } = useMode();
    const [visible, setVisible] = useState(false);
    const [attention, setAttention] = useState(false);
    const anchor = useRef<HTMLDivElement>(null);
    const tip = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);

    function dismiss() {
        if (tip.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
        setVisible(false);
        setAttention(false);
    }

    useEffect(() => {
        if (creative) return;
        try {
            if (localStorage.getItem(preference) || localStorage.getItem(introKey)) return;
        } catch {
            // Avoid repeating the invitation when preferences cannot be saved.
            return;
        }
        const timer = window.setTimeout(() => {
            if (window.scrollY > 10 || document.hidden) return;
            try {
                localStorage.setItem(introKey, 'true');
            } catch {
                // The current visit can still show the invitation.
            }
            setVisible(true);
            setAttention(true);
        }, 2000);
        const cancel = () => window.clearTimeout(timer);
        document.addEventListener('click', cancel, { once: true });
        return () => {
            cancel();
            document.removeEventListener('click', cancel);
        };
    }, [creative]);

    useEffect(() => {
        if (!visible) return;
        const outside = (event: PointerEvent) => {
            if (!anchor.current?.contains(event.target as Node)) dismiss();
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') dismiss();
        };
        const timer = window.setTimeout(() => {
            if (!tip.current?.contains(document.activeElement)) setVisible(false);
        }, 10000);
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', escape);
        window.addEventListener('scroll', dismiss, { passive: true });
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('keydown', escape);
            window.removeEventListener('scroll', dismiss);
        };
    }, [visible]);

    const destination = creative ? 'professional' : 'creative';
    const label = creative ? 'Switch to Reading Mode' : 'Switch to Creative Mode';
    const Icon = creative ? Eye : Sparkles;

    function select(mode: Mode) {
        dismiss();
        choose(mode);
    }

    return (
        <div className="mode-anchor" ref={anchor}>
            <svg width="0" height="0" className="absolute" aria-hidden="true">
                <defs>
                    <linearGradient id="creative-spectrum" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop stopColor="#539aff" />
                        <stop offset=".3" stopColor="#57efff" />
                        <stop offset=".52" stopColor="#be94ff" />
                        <stop offset=".72" stopColor="#ff80c5" />
                        <stop offset="1" stopColor="#ffdd80" />
                    </linearGradient>
                </defs>
            </svg>
            <button
                type="button"
                ref={trigger}
                className={creative ? 'mode-switch' : 'mode-switch creative-trigger'}
                data-attention={attention && !creative ? true : undefined}
                aria-label={label}
                onClick={() => select(destination)}
            >
                <Icon size={20} aria-hidden="true" />
            </button>
            {!visible && <span className="mode-hint" aria-hidden="true">{label}</span>}
            {visible && (
                <div className="mode-invite" ref={tip} role="region" aria-label="Creative mode invitation">
                    <button
                        type="button"
                        className="invite-close"
                        aria-label="Dismiss invitation"
                        onClick={dismiss}
                    >
                        <X size={16} />
                    </button>
                    <strong>
                        <Sparkles size={16} aria-hidden="true" />
                        Try Creative Mode
                    </strong>
                    <p>Explore the same portfolio with interactive animations and visual effects.</p>
                    <button type="button" className="invite-action" onClick={() => select('creative')}>
                        Try it now <ArrowUpRight size={16} aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
}
