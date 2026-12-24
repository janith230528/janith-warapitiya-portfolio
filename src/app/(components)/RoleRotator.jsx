'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import styles from './Mainpage.module.css';

const roles = [
    'Aspiring Full-stack Developer',
    'Aspiring Mobile App Developer',
    'Software Engineering Undergraduate',
    'Graphic Designer',
];

const transitionMs = 600;
const holdMs = 2500;

export default function RoleRotator() {
    const [index, setIndex] = useState(0);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        if (reducedMotion) return;
        const timer = setInterval(() => {
            setIndex(current => (current + 1) % roles.length);
        }, holdMs + transitionMs);
        return () => clearInterval(timer);
    }, [reducedMotion]);

    return (
        <p className={`${styles.roles} font-lexend-deca font-semibold text-[#e5f7ff]`}>
            <span className="sr-only">{roles.join(', ')}</span>
            <AnimatePresence mode="wait">
                <motion.span
                    aria-hidden="true"
                    className="col-start-1 row-start-1"
                    key={index}
                    initial={reducedMotion ? false : { y: 25, opacity: 0, filter: 'blur(8px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: -25, opacity: 0, filter: 'blur(8px)' }}
                    transition={{ duration: reducedMotion ? 0 : transitionMs / 2000, ease: 'easeInOut' }}
                >
                    {roles[index]}
                </motion.span>
            </AnimatePresence>
        </p>
    );
}
