'use client';
import { useMode } from './PortfolioMode';
import { usePortfolio } from './PortfolioData';

import Image from 'next/image';
import { useRef, useState, type CSSProperties } from 'react';
import {
    Braces,
    ChevronLeft,
    ChevronRight,
    Database,
    Monitor,
    Palette,
    RotateCw,
    Server,
    Terminal,
} from 'lucide-react';
import { useCarouselAutoplay } from './useCarouselAutoplay';
import { technologyIcons } from './TechnologyIcons';
import { RevealBlock, useReveal } from './ScrollReveal';
import { card, PortfolioSection } from './PortfolioSection';
import styles from './Skills.module.css';

const categoryIcons: Record<string, typeof Braces> = {
    'Programming Languages': Braces,
    Frontend: Monitor,
    Backend: Server,
    Database,
    'Design Tools': Palette,
    'Dev Tools & IDEs': Terminal,
};

const formatNumber = (n: number) => String(n).padStart(2, '0');
const compactNames: Record<string, string> = {
    'Adobe Illustrator': 'Illustrator',
    'Adobe Photoshop': 'Photoshop',
    'IntelliJ IDEA': 'IntelliJ',
    'Tailwind CSS': 'Tailwind',
};

function Ring() {
    return (
        <div className={styles.ring} aria-hidden="true">
            <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="49.8" pathLength="1" />
            </svg>
            <span>
                <i />
                <i />
                <i />
            </span>
        </div>
    );
}

function setOrbitSpeed(orbit: HTMLElement, speed: number) {
    orbit.querySelectorAll('li').forEach((item) => {
        item.getAnimations().forEach((animation) => {
            if (animation instanceof CSSAnimation) animation.updatePlaybackRate(speed);
        });
    });
}

function Orbit({ skills, active, category }: { skills: string[]; active: boolean; category: string }) {
    const { creative } = useMode();
    const icons = usePortfolio().categories.find((c) => c.title === category)?.skills ?? [];
    return (
        <div
            className={styles.orbit}
            data-active={active}
            data-dense={skills.length > 5}
            aria-hidden={!active}
            onPointerEnter={creative ? (event) => setOrbitSpeed(event.currentTarget, 0.25) : undefined}
            onPointerLeave={creative ? (event) => setOrbitSpeed(event.currentTarget, 1) : undefined}
            onPointerCancel={creative ? (event) => setOrbitSpeed(event.currentTarget, 1) : undefined}
        >
            <Ring />
            <ul>
                {skills.map((name, i) => {
                    const skill = icons.find((s) => s.name === name);
                    const logo = skill?.src
                        ? { src: skill.src, color: skill.color || '#fff' }
                        : technologyIcons.get(name);
                    return (
                        <li
                            key={name}
                            style={
                                {
                                    '--angle': (360 * i) / skills.length + 'deg',
                                    '--order': i + 5,
                                } as CSSProperties
                            }
                        >
                            <div className={styles.node}>
                                <span
                                    className={styles.logo + ' spotlight-card'}
                                    data-magnetic
                                    style={{ color: logo?.color }}
                                    aria-hidden="true"
                                >
                                    {logo && 'src' in logo ? (
                                        <Image
                                            unoptimized
                                            src={logo.src}
                                            width={40}
                                            height={40}
                                            alt=""
                                            draggable={false}
                                        />
                                    ) : (
                                        (logo?.svg ?? <Braces />)
                                    )}
                                </span>
                                <span className={styles.name} title={name}>
                                    <span className={styles.full}>{name}</span>
                                    {compactNames[name] && (
                                        <span className={styles.short}>{compactNames[name]}</span>
                                    )}
                                </span>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

function SkillExplorer() {
    const skillCategories = usePortfolio().categories.map((c) => ({ ...c, skills: c.skills.map((s) => s.name) }));
    const total = skillCategories.length;
    const { visible, stagger } = useReveal();
    const [current, setCurrent] = useState(0);
    const autoplay = useCarouselAutoplay('orbit and skill category', 5, () => move(1), styles.control);
    const touch = useRef<{ x: number; y: number } | null>(null);
    if (!total) return null;
    const title = skillCategories[current].title;
    const Icon = categoryIcons[title] ?? Braces;

    function move(step: number) {
        setCurrent((index) => (index + step + total) % total);
    }

    return (
        <div
            ref={autoplay.ref}
            className={styles.explorer}
            role="region"
            aria-roledescription="carousel"
            style={{ '--step': stagger + 's' } as CSSProperties}
            aria-label="Skill categories"
            data-visible={visible}
            data-paused={autoplay.paused}
            onKeyDown={(event) => {
                if (event.key === 'ArrowLeft') move(-1);
                if (event.key === 'ArrowRight') move(1);
            }}
        >
            <div className={styles.top}>
                {autoplay.control}
                <span className={styles.count} aria-hidden="true">
                    <strong key={title}>{formatNumber(current + 1)}</strong> / {formatNumber(total)}
                </span>
            </div>
            <div
                className={styles.stage}
                onTouchStart={(event) => {
                    const point = event.touches[0];
                    touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
                }}
                onTouchCancel={() => {
                    touch.current = null;
                }}
                onTouchEnd={(event) => {
                    if (!touch.current) return;
                    const point = event.changedTouches[0];
                    const dx = point.clientX - touch.current.x;
                    const dy = point.clientY - touch.current.y;
                    touch.current = null;
                    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
                }}
            >
                {skillCategories.map((group, index) => (
                    <Orbit
                        category={group.title}
                        key={group.title}
                        skills={group.skills}
                        active={index === current}
                    />
                ))}
                <button
                    type="button"
                    className={styles.center + ' spotlight-card'}
                    aria-label={title + '. Show next category'}
                    onClick={() => move(1)}
                >
                    <span className={styles.category} key={title}>
                        <Icon size="1.6em" strokeWidth={1.7} aria-hidden="true" />
                        <span>{title}</span>
                        <RotateCw size="1em" aria-hidden="true" />
                    </span>
                </button>
            </div>
            <span className="sr-only" aria-live={autoplay.running ? 'off' : 'polite'} aria-atomic="true">
                {title}, {current + 1} of {total}. {skillCategories[current].skills.join(', ')}
            </span>
            <div className={styles.controls}>
                <button
                    className={styles.control + ' spotlight-card'}
                    data-magnetic
                    type="button"
                    aria-label="Previous skill category"
                    onClick={() => move(-1)}
                >
                    <ChevronLeft aria-hidden="true" />
                </button>
                <div className={styles.dots}>
                    {skillCategories.map((item, index) => (
                        <button
                            type="button"
                            key={item.title}
                            aria-label={'Show ' + item.title}
                            aria-current={index === current ? 'true' : undefined}
                            onClick={() => (index === current ? autoplay.restart() : setCurrent(index))}
                        >
                            {index === current && autoplay.progress}
                        </button>
                    ))}
                </div>
                <button
                    className={styles.control + ' spotlight-card'}
                    data-magnetic
                    type="button"
                    aria-label="Next skill category"
                    onClick={() => move(1)}
                >
                    <ChevronRight aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

export default function Skills() {
    return (
        <PortfolioSection
            id="skills"
            title={
                <>
                    Skills &amp; <span className="text-gold">Technologies</span>
                </>
            }
        >
            <RevealBlock glass effect="scale" className={card + ' ' + styles.card}>
                <SkillExplorer />
            </RevealBlock>
        </PortfolioSection>
    );
}
