'use client';
import { usePortfolio } from './PortfolioData';

import { animate } from 'framer-motion';
import { useEffect, useState } from 'react';
import { RevealBlock, useReveal } from './ScrollReveal';

function AnimatedNumber({ count, index }: { count: number; index: number }) {
    const { visible, reduced, duration, stagger } = useReveal();
    const [value, setValue] = useState(0);

    useEffect(() => {
        if (!visible) {
            setValue(0);
            return;
        }
        if (reduced || !count) return;
        const animation = animate(0, count, {
            duration,
            delay: index * stagger,
            ease: 'easeOut',
            onUpdate: (current) => setValue(Math.round(current)),
        });
        return () => animation.stop();
    }, [visible, reduced, count, index, duration, stagger]);

    return reduced ? count : value;
}

export default function Achievements() {
    const { projects, certifications, categories: skillCategories } = usePortfolio();
    const skillCount = new Set(skillCategories.flatMap((category) => category.skills.map((s) => s.name))).size;
    const achievements = [
        { label: 'Projects', count: projects.length, href: '#section3' },
        { label: 'Skills & tools', count: skillCount, href: '#skills' },
        { label: 'Certifications', count: certifications.length, href: '#certifications' },
    ];

    return (
        <section
            aria-label="Portfolio highlights"
            className="relative page-gutter md:pt-2 md:mt-[calc(var(--role-icon-gap)-var(--social-bottom))]"
        >
            <RevealBlock
                glass
                effect="scale"
                className="glass-card achievement-card mx-auto grid w-full max-w-6xl grid-cols-3 divide-x divide-sky-300/20 rounded-2xl bg-zinc-900/80 py-5 text-center"
            >
                {achievements.map(({ label, count, href }, index) => (
                    <a
                        key={href}
                        href={href}
                        aria-label={`${count} ${label}`}
                        className="flex min-w-0 flex-col items-center gap-1 px-0.5 text-xs text-slate-200 hover:text-sky-300 sm:px-6 sm:text-sm"
                    >
                        <span
                            aria-hidden="true"
                            className="font-black-ops-one text-3xl tabular-nums text-[#DCC88C] sm:text-4xl"
                        >
                            <AnimatedNumber count={count} index={index} />
                        </span>
                        {label}
                    </a>
                ))}
            </RevealBlock>
        </section>
    );
}
