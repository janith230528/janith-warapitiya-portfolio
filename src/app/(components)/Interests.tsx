'use client';
import { useMode } from './PortfolioMode';
import { usePortfolio } from './PortfolioData';

import { useRef, useState } from 'react';
import {
    Brain,
    BrainCircuit,
    Clock,
    Cloud,
    CodeXml,
    Crown,
    GitFork,
    Layers,
    Lightbulb,
    MessageCircle,
    Monitor,
    Palette,
    Pause,
    Play,
    RefreshCw,
    Smartphone,
    Sparkles,
    UsersRound,
    type LucideIcon,
} from 'lucide-react';
import { useReveal } from './ScrollReveal';
import styles from './Interests.module.css';

type Item = [label: string, icon: LucideIcon, color: string];

const icons: Record<string, LucideIcon> = {
    Brain,
    BrainCircuit,
    Clock,
    Cloud,
    CodeXml,
    Crown,
    GitFork,
    Layers,
    Lightbulb,
    MessageCircle,
    Monitor,
    Palette,
    RefreshCw,
    Smartphone,
    Sparkles,
    UsersRound,
};
function Badges({ items, copy = false }: { items: Item[]; copy?: boolean }) {
    return (
        <ul data-reveal-row="" className={styles.group} aria-hidden={copy || undefined}>
            {items.map(([label, Icon, color]) => (
                <li key={label}>
                    <span data-magnetic className={styles.badge + ' spotlight-card'} style={{ color }}>
                        <Icon aria-hidden="true" strokeWidth={1.7} />
                        <span>{label}</span>
                    </span>
                </li>
            ))}
        </ul>
    );
}

function MovingRow({ title, items, reverse = false }: { title: string; items: Item[]; reverse?: boolean }) {
    const [paused, setPaused] = useState(false);
    const track = useRef<HTMLDivElement>(null);
    const dragX = useRef<number | null>(null);
    const { creative } = useMode();
    if (!creative)
        return (
            <div className="interest-row">
                <h4 data-reveal-row="">{title}</h4>
                <Badges items={items} />
            </div>
        );
    const Control = paused ? Play : Pause;

    // Seek within the CSS loop so swiping and resuming share the same position.
    function shift(pixels: number) {
        const el = track.current;
        const animation = el?.getAnimations()[0];
        if (!el || !animation) return;
        const timing = animation.effect?.getTiming();
        if (!timing) return;
        const duration = Number(timing.duration);
        const delay = timing.delay ?? 0;
        const delta = (pixels * duration) / (el.offsetWidth / 2);
        const time = Math.max(0, Number(animation.currentTime) - delay) + (reverse ? delta : -delta);
        animation.currentTime = delay + (((time % duration) + duration) % duration);
    }

    return (
        <div className={styles.row} data-reverse={reverse}>
            <div className={styles.header}>
                <h4>{title}</h4>
                <button
                    type="button"
                    aria-label={(paused ? 'Play ' : 'Pause ') + title}
                    onClick={() => setPaused(!paused)}
                    onKeyDown={(event) => {
                        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                        event.preventDefault();
                        setPaused(true);
                        shift(event.key === 'ArrowRight' ? -120 : 120);
                    }}
                >
                    <Control size={15} aria-hidden="true" />
                </button>
            </div>
            <div
                className={styles.window}
                onPointerDown={(event) => {
                    if (!event.isPrimary || event.button !== 0) return;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    dragX.current = event.clientX;
                    event.currentTarget.dataset.dragging = 'true';
                }}
                onPointerMove={(event) => {
                    if (!event.isPrimary || dragX.current === null) return;
                    shift(event.clientX - dragX.current);
                    dragX.current = event.clientX;
                }}
                onLostPointerCapture={(event) => {
                    dragX.current = null;
                    delete event.currentTarget.dataset.dragging;
                }}
            >
                <div className={styles.track} data-paused={paused} ref={track}>
                    <Badges items={items} />
                    <Badges items={items} copy />
                </div>
            </div>
        </div>
    );
}

export default function Interests() {
    const data = usePortfolio().interests;
    const group = (kind: string): Item[] =>
        data.filter((r) => r.kind === kind).map((r) => [r.name, icons[r.icon] || Sparkles, r.color || '#7dd3fc']);
    const learning = group('LEARNING'),
        interests = group('INTEREST'),
        skills = group('SOFT_SKILL');
    const { visible } = useReveal();
    return (
        <div className={styles.content} data-visible={visible}>
            <div className={styles.learning}>
                <h4 data-reveal-row="">Currently Learning</h4>
                <Badges items={learning} />
            </div>
            <MovingRow title="Areas of Interest" items={interests} />
            <MovingRow title="Soft Skills" items={skills} reverse />
        </div>
    );
}
