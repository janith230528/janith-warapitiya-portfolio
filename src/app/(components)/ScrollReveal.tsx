'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { createContext, useContext, useRef, useSyncExternalStore, type ReactNode } from 'react';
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
    const mobile = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
    const reduced = !!useReducedMotion();
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { amount: mobile ? 0.1 : 0.15, once: false });
    const visible = reduced || inView;
    const distance = mobile ? 20 : 40;
    const duration = mobile ? 0.6 : 0.8;
    const stagger = mobile ? 0.08 : 0.12;
    const delay = index * stagger;
    const blur = 'blur(' + (mobile ? 4 : 8) + 'px)';
    const hidden = {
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

    return (
        <RevealContext.Provider value={{ visible, reduced, stagger, duration }}>
            <motion.div
                ref={ref}
                className={className + (glass ? ' ' + styles.glass : '')}
                data-visible={visible}
                data-effect={effect}
                initial={reduced ? false : { opacity: 0, ...hidden }}
                animate={visible
                    ? { opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0, filter: 'none' }
                    : { opacity: 0, ...hidden }}
                transition={reduced || !visible ? { duration: 0 } : effect === 'spring'
                    ? { type: 'spring', duration, bounce: 0.3, delay }
                    : { duration, delay, ease: 'easeOut' }}
                style={effect === 'flip' && !reduced ? { transformPerspective: 900 } : undefined}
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
