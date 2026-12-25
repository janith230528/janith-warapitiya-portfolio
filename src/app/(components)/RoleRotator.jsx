'use client';
import { useMode } from './PortfolioMode';
import { usePortfolio } from './PortfolioData';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import styles from './Mainpage.module.css';

const roleClass = styles.roles + " font-lexend-deca font-semibold text-[#e5f7ff]";
const transitionMs = 600;
const holdMs = 2500;
// Match the portrait's 950ms delay and 950ms fade-in.
const portraitEntranceMs = 1900;

export default function RoleRotator() {
    const roles = usePortfolio().roles.map((r) => r.title);
    const { creative, reduced: reducedMotion } = useMode();
    const [portraitReady, setPortraitReady] = useState(false);

    useEffect(() => {
        if (!creative || reducedMotion) {
            setPortraitReady(false);
            return;
        }
        const timer = window.setTimeout(() => setPortraitReady(true), portraitEntranceMs);
        return () => window.clearTimeout(timer);
    }, [creative, reducedMotion]);

    if (!roles.length) return null;
    if (reducedMotion)
        return <p className={roleClass + " primary-role"}>{roles.find((role) => /undergraduate/i.test(role)) ?? roles[0]}</p>;
    if (creative && !portraitReady) return null;
    return <Rotation key={String(creative)} roles={roles} creative={creative} />;
}

function Rotation({ roles, creative }) {
    const first = creative ? 0 : Math.max(0, roles.findIndex((role) => /undergraduate/i.test(role)));
    const [index, setIndex] = useState(first);

    useEffect(() => {
        if (roles.length < 2) return;
        const timer = setInterval(() => {
            setIndex((current) => (current + 1) % roles.length);
        }, creative ? holdMs + transitionMs : 4000);
        return () => clearInterval(timer);
    }, [creative, roles.length]);

    if (!creative) {
        return (
            <p className={roleClass + " primary-role"}>
                <span className="sr-only">{roles.join(', ')}</span>
                {roles.map((role, i) => (
                    <span key={i} aria-hidden="true" data-active={i === index}>
                        {role}
                    </span>
                ))}
            </p>
        );
    }

    return (
        <p className={roleClass}>
            <span className="sr-only">{roles.join(', ')}</span>
            <AnimatePresence mode="wait">
                <motion.span
                    aria-hidden="true"
                    className="col-start-1 row-start-1"
                    key={index}
                    initial={{ y: 25, opacity: 0, filter: 'blur(8px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: -25, opacity: 0, filter: 'blur(8px)' }}
                    transition={{ duration: transitionMs / 2000, ease: 'easeInOut' }}
                >
                    {roles[index]}
                </motion.span>
            </AnimatePresence>
        </p>
    );
}
