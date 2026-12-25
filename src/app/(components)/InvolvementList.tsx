'use client';
import { useStaticMotion } from './PortfolioMode';
import { usePortfolio } from './PortfolioData';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, HandHeart, Palette, X } from 'lucide-react';
import styles from './InvolvementList.module.css';
import { useCarouselAutoplay } from './useCarouselAutoplay';

function VolunteerImage({ src, caption }: { src: string; caption: string | null }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [open, setOpen] = useState(false);

    return (
        <figure data-reveal-row="" className={styles.figure}>
            <button
                type="button"
                className={styles.thumbnail}
                aria-haspopup="dialog"
                aria-label={`Enlarge image: ${caption}`}
                onClick={() => {
                    setOpen(true);
                    dialog.current?.showModal();
                }}
            >
                <Image
                    unoptimized
                    width={960}
                    height={720}
                    src={src}
                    sizes="(max-width: 600px) 44vw, 280px"
                    alt={caption || 'Volunteer activity'}
                />
            </button>
            <dialog
                ref={dialog}
                className={styles.preview}
                aria-label="Volunteering image"
                onClose={() => setOpen(false)}
                onClick={(event) => {
                    if (event.target === event.currentTarget) event.currentTarget.close();
                }}
            >
                <button type="button" aria-label="Close image" onClick={() => dialog.current?.close()}>
                    <X size={22} aria-hidden="true" />
                </button>
                {open && (
                    <Image
                        unoptimized
                        width={960}
                        height={720}
                        src={src}
                        alt={caption || 'Volunteer activity'}
                        sizes="94vw"
                        loading="eager"
                    />
                )}
            </dialog>
            <figcaption>{caption}</figcaption>
        </figure>
    );
}

const formatNumber = (value: number) => String(value).padStart(2, '0');

export default function InvolvementList({ children }: { children: ReactNode }) {
    const [slide, setSlide] = useState({ current: 0, previous: -1, direction: 1 });
    const touch = useRef<{ x: number; y: number } | null>(null);
    const reduced = useStaticMotion();
    const { current, previous, direction } = slide;
    const entries = usePortfolio().volunteering.map((v) => ({
        ...v,
        icon: v.icon === 'HandHeart' ? HandHeart : Palette,
    }));
    const total = entries.length;
    const stage = useRef<HTMLDivElement>(null);
    const autoplay = useCarouselAutoplay('volunteering', 3, () => move(1));

    useEffect(() => {
        stage.current?.querySelectorAll('article').forEach((slide, index) => {
            slide.inert = index !== current;
        });
    }, [current]);

    if (!total) return null;
    function move(step: number) {
        if (!step) return;
        setSlide(({ current }) => ({
            current: (current + step + total) % total,
            previous: current,
            direction: Math.sign(step),
        }));
    }

    return (
        <div
            ref={autoplay.ref}
            className={styles.list}
            role="region"
            aria-label="Volunteering"
            aria-roledescription="carousel"
        >
            {autoplay.control}
            <div className={styles.header}>
                {children}
                <span className={styles.count} aria-hidden="true">
                    <motion.strong
                        key={current}
                        initial={reduced ? false : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduced ? 0 : 0.25 }}
                    >
                        {formatNumber(current + 1)}
                    </motion.strong>{' '}
                    / {formatNumber(total)}
                </span>
            </div>
            <span className="sr-only" aria-live={autoplay.running ? 'off' : 'polite'} aria-atomic="true">
                {current + 1} of {total}. {entries[current].role}, {entries[current].organization}
            </span>
            <div className={styles.carousel}>
                <button
                    type="button"
                    className={styles.arrow + ' spotlight-card'}
                    data-magnetic
                    aria-label="Previous volunteering experience"
                    onClick={() => move(-1)}
                >
                    <ChevronLeft aria-hidden="true" />
                </button>
                <div
                    ref={stage}
                    className={styles.stage}
                    onTouchStart={(event) => {
                        const point = event.touches[0];
                        touch.current =
                            event.touches.length === 1 && !(event.target as Element).closest('dialog')
                                ? { x: point.clientX, y: point.clientY }
                                : null;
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
                    {entries.map(({ organization, role, icon: Icon, images, linkedin }, index) => {
                        const active = index === current;
                        const outgoing = index === previous;
                        return (
                            <motion.article
                                key={organization}
                                className={styles.row}
                                aria-hidden={!active}
                                initial={false}
                                animate={{
                                    opacity: active ? 1 : 0,
                                    x: reduced ? 0 : active ? [direction * 72, 0] : -direction * 72,
                                    filter: reduced || active ? 'blur(0px)' : 'blur(5px)',
                                }}
                                transition={{
                                    duration: reduced || (!active && !outgoing) ? 0 : active ? 0.38 : 0.18,
                                    delay: active && !reduced ? 0.18 : 0,
                                    ease: 'easeOut',
                                }}
                            >
                                <div data-reveal-row="" className={styles.role}>
                                    <span
                                        data-magnetic
                                        className={styles.icon + ' spotlight-card'}
                                        aria-hidden="true"
                                    >
                                        <Icon size="1em" strokeWidth={1.7} />
                                    </span>
                                    {role}
                                </div>
                                <h4 data-reveal-row="" className="font-semibold leading-snug">{organization}</h4>
                                <div className={styles.gallery}>
                                    {images.map(({ src, caption }) => (
                                        <VolunteerImage key={src} src={src} caption={caption} />
                                    ))}
                                </div>
                                {linkedin && (
                                    <a
                                        data-reveal-row="" className={styles.linkedin}
                                        href={linkedin}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        View more details on
                                        <span className="sr-only">
                                            {' '}
                                            LinkedIn for {organization} (opens in a new tab)
                                        </span>
                                        <span data-magnetic className="spotlight-card inline-flex rounded">
                                            <svg
                                                width="1.5em"
                                                height="1.5em"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                                aria-hidden="true"
                                            >
                                                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0 0-3.28 1.64 1.64 0 0 0 0 3.28m1.39 9.74v-8.37H5.07v8.37h2.78z" />
                                            </svg>
                                        </span>
                                    </a>
                                )}
                            </motion.article>
                        );
                    })}
                </div>
                <div className={styles.dots}>
                    {entries.map(({ organization }, index) => (
                        <button
                            type="button"
                            key={organization}
                            aria-label={`Show ${organization}`}
                            aria-current={index === current ? 'true' : undefined}
                            onClick={() => (index === current ? autoplay.restart() : move(index - current))}
                        >
                            {index === current && autoplay.progress}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    className={styles.arrow + ' spotlight-card'}
                    data-magnetic
                    aria-label="Next volunteering experience"
                    onClick={() => move(1)}
                >
                    <ChevronRight aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
