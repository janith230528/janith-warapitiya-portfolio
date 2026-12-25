'use client';
import { usePortfolio } from './PortfolioData';

import { useReveal } from './ScrollReveal';
import { BookOpen, GraduationCap, School } from 'lucide-react';
import styles from './EducationTimeline.module.css';

export default function EducationTimeline() {
    const { visible } = useReveal();
    const icons: Record<string, typeof School> = { School, GraduationCap, BookOpen };
    const education = usePortfolio().education.map((e) => ({ ...e, icon: icons[e.icon] || GraduationCap }));

    return (
        <ol className={styles.timeline} data-visible={visible}>
            {education.map(({ icon: Icon, date, current, title, institution, badges }) => (
                <li data-reveal-row="" key={date} className={styles.entry} aria-current={current ? 'step' : undefined}>
                    <span aria-hidden="true" data-magnetic className={styles.node + ' spotlight-card'}>
                        <Icon size={18} strokeWidth={1.7} />
                    </span>
                    <div className={styles.content}>
                        <p className={styles.date}>{date}</p>
                        <h4 className="mt-1 text-[0.95em] font-semibold leading-snug text-white">{title}</h4>
                        <p className={styles.institution}>{institution}</p>
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                            {badges.map((badge) => (
                                <li key={badge} className={styles.badge}>
                                    {badge}
                                </li>
                            ))}
                        </ul>
                    </div>
                </li>
            ))}
        </ol>
    );
}
