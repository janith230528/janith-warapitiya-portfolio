'use client';
import { useStaticMotion } from './PortfolioMode';

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import styles from './InvolvementList.module.css';

export function useCarouselAutoplay(
    label: string,
    seconds: number,
    next: () => void,
    controlClass = styles.arrow + ' ' + styles.playback,
) {
    const ref = useRef<HTMLDivElement>(null);
    const reduced = useStaticMotion();
    const inactive = useRef<HTMLDivElement>(null);
    const visible = useInView(reduced ? inactive : ref, { amount: 0.45 });
    const [paused, setPaused] = useState(false);
    const [background, setBackground] = useState(true);
    const [hovered, setHovered] = useState(false);
    const [touching, setTouching] = useState(false);
    const [reset, setReset] = useState(0);

    useEffect(() => {
        if (reduced) {
            setHovered(false);
            setTouching(false);
            return;
        }
        const card = ref.current?.closest('.portfolio-card');
        if (!card) return;
        const sync = () => setBackground(document.hidden);
        const enter = (event: Event) => {
            if ((event as PointerEvent).pointerType === 'mouse') setHovered(true);
        };
        const leave = () => setHovered(false);
        const start = () => setTouching(true);
        const end = () => setTouching(false);
        sync();
        document.addEventListener('visibilitychange', sync);
        card.addEventListener('pointerenter', enter);
        card.addEventListener('pointerleave', leave);
        card.addEventListener('touchstart', start, { passive: true });
        card.addEventListener('touchend', end);
        card.addEventListener('touchcancel', end);
        return () => {
            document.removeEventListener('visibilitychange', sync);
            card.removeEventListener('pointerenter', enter);
            card.removeEventListener('pointerleave', leave);
            card.removeEventListener('touchstart', start);
            card.removeEventListener('touchend', end);
            card.removeEventListener('touchcancel', end);
        };
    }, [reduced]);

    const running = visible && !paused && !background && !hovered && !touching && !reduced;
    const Icon = paused ? Play : Pause;
    return {
        ref,
        paused,
        running,
        restart: () => setReset((value) => value + 1),
        control: !reduced && (
            <button
                type="button"
                className={controlClass + ' spotlight-card'}
                data-magnetic
                aria-label={(paused ? 'Resume ' : 'Pause ') + label + ' autoplay'}
                onClick={() => setPaused((value) => !value)}
            >
                <Icon size={16} aria-hidden="true" />
            </button>
        ),
        // The progress fill doubles as the clock so pausing preserves the remaining time.
        progress: !reduced && (
            <span
                key={reset}
                className={styles.progress}
                aria-hidden="true"
                style={{ animationDuration: seconds + 's' }}
                data-running={running}
                onAnimationEnd={next}
            />
        ),
    };
}
