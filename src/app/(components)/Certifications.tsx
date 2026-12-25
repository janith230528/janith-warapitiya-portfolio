'use client';
import { useStaticMotion } from './PortfolioMode';
import { usePortfolio } from './PortfolioData';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, ChevronLeft, ChevronRight, ExternalLink, FileText, X } from 'lucide-react';
import { card, PortfolioSection } from './PortfolioSection';
import { RevealBlock } from './ScrollReveal';
import styles from './InvolvementList.module.css';
import { useCarouselAutoplay } from './useCarouselAutoplay';
import css from './Certifications.module.css';

const format = (n: number) => String(n).padStart(2, '0');

function CertificateCarousel() {
    const { certifications } = usePortfolio();
    const total = certifications.length;
    const [{ current, direction }, setSlide] = useState({ current: 0, direction: 1 });
    const reduced = useStaticMotion();
    const dialog = useRef<HTMLDialogElement>(null);
    const touch = useRef<{ x: number; y: number } | null>(null);
    const item = certifications[current];
    const start = Math.max(0, Math.min(current - 2, total - 5));
    const autoplay = useCarouselAutoplay('certifications', 5, () => move(1));

    if (!total) return null;
    function move(step: number) {
        if (!step) return;
        setSlide(({ current }) => ({
            current: (current + step + total) % total,
            direction: Math.sign(step),
        }));
    }

    return (
        <div
            ref={autoplay.ref}
            className={styles.list}
            role="region"
            aria-label="Certificates"
            aria-roledescription="carousel"
            onKeyDown={(event) => {
                if (dialog.current?.open) return;
                if (event.key === 'ArrowRight') move(1);
                if (event.key === 'ArrowLeft') move(-1);
            }}
        >
            <div className={css.toolbar}>
                {autoplay.control}
                <span className={styles.count + ' ' + css.count} aria-hidden="true">
                    <motion.strong
                        key={current}
                        initial={reduced ? false : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduced ? 0 : 0.25 }}
                    >
                        {format(current + 1)}
                    </motion.strong>{' '}
                    / {format(total)}
                </span>
            </div>
            <span className="sr-only" aria-live={autoplay.running ? 'off' : 'polite'} aria-atomic="true">
                {current + 1} of {total}. {item.title}, {item.issuer}
            </span>
            <div className={styles.carousel}>
                <button
                    type="button"
                    className={styles.arrow + ' spotlight-card'}
                    data-magnetic
                    aria-label="Previous certificate"
                    onClick={() => move(-1)}
                >
                    <ChevronLeft aria-hidden="true" />
                </button>
                <div
                    className={styles.stage}
                    onTouchStart={(event) => {
                        const p = event.touches[0];
                        touch.current = event.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null;
                    }}
                    onTouchCancel={() => {
                        touch.current = null;
                    }}
                    onTouchEnd={(event) => {
                        if (!touch.current) return;
                        const p = event.changedTouches[0];
                        const dx = p.clientX - touch.current.x;
                        const dy = p.clientY - touch.current.y;
                        touch.current = null;
                        if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
                    }}
                >
                    <AnimatePresence initial={false} mode="wait" custom={direction}>
                        <motion.article
                            key={current}
                            className={styles.row}
                            aria-hidden={false}
                            initial={reduced ? false : { opacity: 0, x: direction * 72 }}
                            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                            variants={{
                                leave: (step: number) => ({
                                    opacity: 0,
                                    x: reduced ? 0 : -step * 72,
                                    filter: reduced ? 'none' : 'blur(5px)',
                                    transition: { duration: reduced ? 0 : 0.18, ease: 'easeOut' },
                                }),
                            }}
                            exit="leave"
                            transition={{ duration: reduced ? 0 : 0.38, ease: 'easeOut' }}
                        >
                            <h3 data-reveal-row="" className={styles.role + ' ' + css.title}>
                                <span className={styles.icon + ' spotlight-card'} data-magnetic aria-hidden="true">
                                    <BadgeCheck size="1em" strokeWidth={1.7} />
                                </span>
                                {item.title}
                            </h3>
                            <p data-reveal-row="" className={styles.issuer + ' text-slate-300'}>
                                Issued by <strong className="text-white">{item.issuer}</strong>
                            </p>
                            <button
                                type="button"
                                data-reveal-row="" className={styles.certificatePreview + ' ' + css.preview}
                                aria-haspopup="dialog"
                                aria-label={'Enlarge ' + item.title}
                                onClick={() => dialog.current?.showModal()}
                            >
                                {item.pdf ? (
                                    <Image
                                        src={item.preview}
                                        alt={item.title + ' certificate'}
                                        className={styles.certificateImage}
                                        width={0}
                                        height={0}
                                        unoptimized
                                    />
                                ) : (
                                    <Image
                                        src={item.preview}
                                        alt={item.title + ' badge'}
                                        className={css.badge}
                                        fill
                                        unoptimized
                                    />
                                )}
                            </button>
                            <div data-reveal-row="" className={css.links}>
                                {item.pdf && item.credential && (
                                    <a
                                        className={styles.linkedin}
                                        href={item.pdf}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <FileText size={15} aria-hidden="true" /> View PDF
                                    </a>
                                )}
                                <a
                                    className={styles.linkedin}
                                    href={item.credential ?? item.pdf ?? item.preview}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Show Credential{!item.credential && ' (PDF)'}{' '}
                                    <ExternalLink size={14} aria-hidden="true" />
                                </a>
                            </div>
                        </motion.article>
                    </AnimatePresence>
                </div>
                <div className={styles.dots + ' ' + css.dots}>
                    {certifications.slice(start, start + 5).map((cert, offset) => (
                        <button
                            key={cert.preview}
                            type="button"
                            aria-label={'Show ' + cert.title}
                            aria-current={start + offset === current ? 'true' : undefined}
                            onClick={() =>
                                start + offset === current ? autoplay.restart() : move(start + offset - current)
                            }
                        >
                            {start + offset === current && autoplay.progress}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    className={styles.arrow + ' spotlight-card'}
                    data-magnetic
                    aria-label="Next certificate"
                    onClick={() => move(1)}
                >
                    <ChevronRight aria-hidden="true" />
                </button>
            </div>
            <dialog
                ref={dialog}
                className={styles.preview}
                aria-label={item.title}
                onClick={(event) => {
                    if (event.target === event.currentTarget) event.currentTarget.close();
                }}
            >
                <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}>
                    <X size={22} aria-hidden="true" />
                </button>
                <Image src={item.preview} alt={item.title} width={0} height={0} unoptimized />
            </dialog>
        </div>
    );
}

export default function Certifications() {
    return (
        <PortfolioSection id="certifications" title="Certifications">
            <RevealBlock glass effect="scale" className={card + ' text-center'}>
                <CertificateCarousel />
            </RevealBlock>
        </PortfolioSection>
    );
}
