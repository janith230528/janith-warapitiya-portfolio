'use client';
import { useMode } from './PortfolioMode';

import { motion, useInView } from 'framer-motion';
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import styles from './ScrollReveal.module.css';

type Effect = 'rise' | 'heading' | 'scale' | 'left' | 'right' | 'flip' | 'spring' | 'project';
type RevealProps = {
    children: ReactNode;
    className: string;
    effect?: Effect;
    index?: number;
    glass?: boolean;
};

const query = '(max-width: 767.98px)';
function subscribe(update: () => void) {
    const media = window.matchMedia(query);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
}

const RevealContext = createContext({ visible: false, reduced: false, stagger: 0.12, duration: 0.8 });
export const useReveal = () => useContext(RevealContext);

export function RevealBlock({ children, className, effect = 'rise', index = 0, glass = false }: RevealProps) {
    const mobile = useSyncExternalStore(
        subscribe,
        () => window.matchMedia(query).matches,
        () => false,
    );
    const { creative, reduced } = useMode();
    const ref = useRef<HTMLDivElement>(null);
    const amount = mobile ? 0.1 : 0.15;

    const inactive = useRef<HTMLDivElement>(null);
    const creativeVisible = useInView(creative ? ref : inactive, { amount });
    const [readingVisible, setReadingVisible] = useState(false);
    const visible = reduced || (creative ? creativeVisible : readingVisible);

    useEffect(() => {
        const block = ref.current;
        if (creative || reduced || !block) return;
        // Enter at the threshold, but keep partially visible content readable on exit.
        const observer = new IntersectionObserver((entries) => {
            let order = 0;
            for (const entry of entries) {
                const target = entry.target as HTMLElement;
                const entering = entry.intersectionRatio >= amount ||
                    entry.intersectionRect.height >= window.innerHeight * 0.8;
                if (!entering && entry.isIntersecting && entry.intersectionRect.height > 0) continue;
                if (target === block) {
                    setReadingVisible(entering);
                } else if (!entering) {
                    target.dataset.revealed = 'false';
                } else if (target.dataset.revealed !== 'true') {
                    target.style.setProperty('--row-index', String(++order));
                    target.dataset.revealed = 'true';
                }
            }
        }, { threshold: [0, amount] });
        observer.observe(block);
        // Carousel slides can be replaced or hidden while their card stays on screen.
        const rows = new Set<HTMLElement>();
        function syncRows() {
            rows.forEach((row) => {
                if (!block?.contains(row) || row.closest('[aria-hidden="true"]')) {
                    observer.unobserve(row);
                    rows.delete(row);
                    delete row.dataset.revealed;
                }
            });
            block?.querySelectorAll<HTMLElement>('[data-reveal-row]').forEach((row) => {
                if (rows.has(row) || row.closest('[aria-hidden="true"]')) return;
                row.dataset.revealed = 'false';
                rows.add(row);
                observer.observe(row);
            });
        }
        syncRows();
        const slides = new MutationObserver(syncRows);
        if (block.querySelector('article')) {
            slides.observe(block, { subtree: true, childList: true, attributeFilter: ['aria-hidden'] });
        }
        return () => {
            slides.disconnect();
            observer.disconnect();
            rows.forEach((row) => {
                delete row.dataset.revealed;
                row.style.removeProperty('--row-index');
            });
        };
    }, [amount, creative, reduced]);
    const distance = mobile ? 20 : 40;
    const duration = creative ? (mobile ? 0.6 : 0.8) : mobile ? 0.45 : 0.6;
    const stagger = creative ? (mobile ? 0.08 : 0.12) : mobile ? 0.07 : 0.1;
    const delay = index * stagger;
    const blur = 'blur(' + (mobile ? 4 : 8) + 'px)';
    const creativeHidden = {
        heading: { y: distance * 0.6, filter: blur },
        // Keep horizontal reveals within the smallest page gutter at each breakpoint.
        left: { x: mobile ? -16 : -32, filter: blur },
        right: { x: mobile ? 16 : 32, filter: blur },
        scale: { scale: 0.95 },
        flip: { rotateX: 12, y: distance / 2 },
        rise: { y: distance },
        spring: { y: distance, scale: 0.85 },
        project: { y: distance / 2 },
    }[effect];
    const hidden = creative ? creativeHidden : { y: mobile ? 10 : 16, scale: glass ? 0.98 : 1 };

    return (
        <RevealContext.Provider value={{ visible, reduced, stagger, duration }}>
            <motion.div
                ref={ref}
                className={className + (glass ? ' ' + styles.glass : '')}
                data-visible={visible}
                data-effect={effect}
                initial={reduced ? false : { opacity: 0, ...hidden }}
                animate={
                    visible
                        ? { opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0, filter: 'none' }
                        : { opacity: 0, ...hidden }
                }
                transition={
                    reduced || !visible
                        ? { duration: 0 }
                        : creative && effect === 'spring'
                          ? { type: 'spring', duration, bounce: 0.3, delay }
                          : { duration, delay, ease: 'easeOut' }
                }
                style={creative && effect === 'flip' && !reduced ? { transformPerspective: 900 } : undefined}
            >
                {children}
            </motion.div>
        </RevealContext.Provider>
    );
}

export function SectionHeading({ children, id }: { children: ReactNode; id?: string }) {
    return (
        <RevealBlock effect="heading" className={'text-center ' + styles.heading}>
            <h2 id={id} className="font-black-ops-one section-title uppercase tracking-wider text-white">
                {children}
            </h2>
            <div className="mx-auto mt-2 h-1 w-14 rounded-full bg-[#DCC88C] opacity-80 sm:w-20" />
        </RevealBlock>
    );
}
