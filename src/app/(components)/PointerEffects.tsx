'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function PointerEffects() {
    const cursor = useRef<HTMLDivElement>(null);
    const spotlight = useRef<HTMLDivElement>(null);
    const ripple = useRef<HTMLDivElement>(null);
    const pathname = usePathname();

    useEffect(() => {
        const motionAllowed = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
        const pointer = cursor.current!;
        const light = spotlight.current!;
        const hero = document.getElementById('section1');
        // Only measure nearby controls and the visible part of the technology strip.
        const magnetSelector = '[data-magnetic], .blue-glow-button';
        const panelSelector = '.glass-card, .blue-glow-card, .spotlight-card';
        const cards = new Set<HTMLElement>();
        const buttonsInView = new Set<HTMLElement>();
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                const el = entry.target as HTMLElement;
                if (entry.isIntersecting) {
                    if (el.matches(panelSelector)) cards.add(el);
                    if (el.matches(magnetSelector)) buttonsInView.add(el);
                } else {
                    cards.delete(el);
                    buttonsInView.delete(el);
                    el.removeAttribute('data-lit');
                    el.style.removeProperty('translate');
                }
            }
        }, { rootMargin: '80px' });
        document.querySelectorAll(panelSelector + ', ' + magnetSelector).forEach(el => {
            if (!el.closest('.glass-nav')) observer.observe(el);
        });
        // The mobile menu mounts only while open.
        const magnets = () => Array.from(buttonsInView).concat(
            Array.from(document.querySelectorAll<HTMLElement>('.glass-nav [data-magnetic]'))
        );
        const particles = document.querySelectorAll<HTMLElement>('[data-particle]');
        let x = 0, y = 0, frame = 0;
        let active: 'mouse' | 'touch' | null = null;
        let releaseTimer = 0;
        let wave: Animation | undefined;

        function showRipple(event: MouseEvent) {
            // Native clicks cover taps without firing for a scroll gesture.
            if (!motionAllowed.matches || event.detail === 0 || event.button !== 0) return;
            const ring = ripple.current!;
            wave?.cancel();
            ring.style.left = `${event.clientX}px`;
            ring.style.top = `${event.clientY}px`;
            wave = ring.animate([
                { transform: 'scale(0.1)', opacity: 1 },
                { transform: 'scale(1)', opacity: 0 },
            ], { duration: 500, easing: 'ease-out' });
        }

        function reset() {
            cancelAnimationFrame(frame);
            frame = 0;
            clearTimeout(releaseTimer);
            active = null;
            document.body.classList.remove('mouse-active', 'touch-active');
            pointer.classList.remove('interactive');
            hero?.style.removeProperty('--x');
            hero?.style.removeProperty('--y');
            magnets().forEach(el => el.style.removeProperty('translate'));
            particles.forEach(el => el.style.removeProperty('--push'));
            cards.forEach(el => el.removeAttribute('data-lit'));
        }

        function render() {
            frame = 0;
            const mouse = active === 'mouse';
            const target = mouse ? document.elementFromPoint(x, y) : null;
            const bounds = hero?.getBoundingClientRect();
            const overHero = bounds && y >= bounds.top && y < bounds.bottom;
            // Read layout before writing transforms. Particle anchors keep drifting independently.
            const buttons = Array.from(magnets(), el => [el, el.getBoundingClientRect()] as const);
            const panels = Array.from(cards, el => [el, el.getBoundingClientRect()] as const);
            const dots = Array.from(particles, el => [el, el.getBoundingClientRect()] as const);

            pointer.style.transform = light.style.transform = `translate3d(${x}px,${y}px,0)`;
            const control = target?.closest('a[href],button,[role="button"],[role="link"],summary,input[type="submit"]');
            pointer.classList.toggle('interactive', !!control && !control.matches(':disabled,[aria-disabled="true"]'));
            document.body.classList.add(mouse ? 'mouse-active' : 'touch-active');
            if (hero && bounds) {
                hero.style.setProperty('--x', String(overHero ? (x - bounds.left) / bounds.width - 0.5 : 0));
                hero.style.setProperty('--y', String(overHero ? (y - bounds.top) / bounds.height - 0.5 : 0));
            }

            for (const [el, rect] of buttons) {
                if (!rect.width || !rect.height) continue;
                const dx = x - rect.left - rect.width / 2;
                const dy = y - rect.top - rect.height / 2;
                const distance = Math.hypot(Math.max(0, Math.abs(dx) - rect.width / 2), Math.max(0, Math.abs(dy) - rect.height / 2));
                const proximity = Math.max(0, 1 - distance / (mouse ? 36 : 28));
                const pull = proximity * Math.min(mouse ? 0.18 : 0.12, (mouse ? 6 : 3) / Math.max(1, Math.hypot(dx, dy)));
                el.style.translate = pull ? `${dx * pull}px ${dy * pull}px` : '';
            }
            for (const [el, rect] of panels) {
                const near = x > rect.left - 60 && x < rect.right + 60 && y > rect.top - 60 && y < rect.bottom + 60;
                el.toggleAttribute('data-lit', near);
                if (near) el.style.setProperty('--edge', `${x - rect.left}px ${y - rect.top}px`);
            }
            for (const [el, rect] of dots) {
                const dx = rect.left - x, dy = rect.top - y;
                const distance = Math.max(1, Math.hypot(dx, dy));
                const push = Math.max(0, 1 - distance / (mouse ? 130 : 95)) * (mouse ? 40 : 26) / distance;
                el.style.setProperty('--push', `${dx * push}px ${dy * push}px`);
            }
        }

        function schedule() {
            if (active && !frame) frame = requestAnimationFrame(render);
        }
        function move(event: PointerEvent) {
            if (!motionAllowed.matches || event.pointerType !== 'mouse') return;
            if (active === 'touch') reset();
            x = event.clientX;
            y = event.clientY;
            active = 'mouse';
            schedule();
        }

        // Passive touch events keep following the finger during native scrolling.
        function touch(event: TouchEvent) {
            if (!motionAllowed.matches || event.touches.length !== 1) return reset();
            if (active === 'mouse') reset();
            clearTimeout(releaseTimer);
            x = event.touches[0].clientX;
            y = event.touches[0].clientY;
            active = 'touch';
            schedule();
        }
        function release() {
            if (active === 'touch') releaseTimer = window.setTimeout(reset, 250);
        }

        const events = new AbortController();
        const options = { signal: events.signal, passive: true };
        window.addEventListener('click', showRipple, { ...options, capture: true });
        window.addEventListener('pointermove', move, options);
        window.addEventListener('pointerdown', move, options);
        window.addEventListener('pointerup', move, options);
        window.addEventListener('touchstart', touch, options);
        window.addEventListener('touchmove', touch, options);
        window.addEventListener('touchend', release, options);
        window.addEventListener('touchcancel', reset, options);
        window.addEventListener('scroll', schedule, options);
        window.addEventListener('resize', schedule, options);
        window.addEventListener('blur', reset, options);
        document.documentElement.addEventListener('pointerleave', event => {
            if (event.pointerType === 'mouse') reset();
        }, options);
        motionAllowed.addEventListener('change', () => {
            wave?.cancel();
            reset();
        }, options);
        return () => {
            observer.disconnect();
            events.abort();
            wave?.cancel();
            reset();
        };
    }, [pathname]);

    return (
        <>
            <div ref={spotlight} aria-hidden="true" className="pointer-light" />
            <div ref={ripple} aria-hidden="true" className="click-ripple" />
            <div ref={cursor} aria-hidden="true" className="pointer-cursor">
                <svg width="22" height="26" viewBox="0 0 22 26" focusable="false">
                    <defs>
                        <linearGradient id="cursor-glass" x1="0" y1="0" x2="0.8" y2="1">
                            <stop stopColor="#fff" stopOpacity=".95" />
                            <stop offset=".4" stopColor="currentColor" stopOpacity=".72" />
                            <stop offset=".45" stopColor="#04001A" stopOpacity=".55" />
                            <stop offset="1" stopColor="currentColor" stopOpacity=".88" />
                        </linearGradient>
                    </defs>
                    <g className="cursor-arrow">
                        <path d="M2 2 19 14 11.5 15 16 23 12 25 7.7 16.6 2 22Z"
                            fill="url(#cursor-glass)" stroke="#E5F7FF" strokeWidth="1.4" strokeLinejoin="round" />
                        <path d="M4 6 4 16 7 12Z" fill="white" opacity=".45" />
                    </g>
                    <g className="cursor-hand" transform="translate(-7 0)">
                        <path
                            d="M7 15V4a2 2 0 0 1 4 0v7a2 2 0 0 1 4 0v1.5a2 2 0 0 1 4 0v1.6a2 2 0 0 1 4 0V17c0 3-1 5-2.5 8H9l-7-10a2 2 0 0 1 3-2.6Z"
                            fill="url(#cursor-glass)" stroke="#E5F7FF" strokeWidth="1.4" strokeLinejoin="round"
                        />
                        <path d="M11 10v4m4-3v4m4-2v3" stroke="#E5F7FF" strokeWidth="1.2" strokeLinecap="round" />
                        <path d="M8.5 4.5v7" stroke="white" strokeLinecap="round" opacity=".6" />
                    </g>
                </svg>
            </div>
        </>
    );
}
