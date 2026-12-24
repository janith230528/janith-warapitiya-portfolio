import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { SectionHeading } from './ScrollReveal';
import styles from './CardTitle.module.css';

export const card = 'portfolio-card glass-card min-w-0 rounded-2xl bg-zinc-900/80 p-4 text-sm [overflow-wrap:anywhere] min-[375px]:p-5 sm:p-6 sm:text-[0.9375rem] lg:p-8 lg:text-base xl:p-10';
export const cardGrid = 'grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:gap-8';

export function CardTitle({ title, icon: Icon }: { title: ReactNode; icon: LucideIcon }) {
    return (
        <h3 className={`${styles.heading} mb-4 text-base font-semibold leading-snug sm:mb-5 sm:text-[1.0625rem] lg:mb-6 lg:text-lg`}>
            <span data-magnetic className={styles.icon + " spotlight-card"} aria-hidden="true">
                <Icon size="1.25em" strokeWidth={1.7} />
            </span>
            <span className={styles.label}>{title}</span>
        </h3>
    );
}

type SectionProps = { id: string; title: ReactNode; children: ReactNode };

export function PortfolioSection({ id, title, children }: SectionProps) {
    const headingId = id === 'section2' ? 'about-heading' : id + '-heading';
    return (
        <section id={id} aria-labelledby={headingId} className="portfolio-section">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 sm:gap-8 lg:gap-12">
                <SectionHeading id={headingId}>{title}</SectionHeading>
                {children}
            </div>
        </section>
    );
}
