'use client';

import { useReveal } from './ScrollReveal';
import { BookOpen, GraduationCap, School } from 'lucide-react';
import styles from './EducationTimeline.module.css';

export default function EducationTimeline({ school }: { school: string }) {
    const { visible } = useReveal();
    const education = [
        {
            icon: GraduationCap,
            date: '2024 – Present',
            current: true,
            title: 'BSc Honours in Software Engineering',
            institution: 'Sabaragamuwa University of Sri Lanka',
            badges: ['3rd Year', 'Expected graduation 2028'],
        },
        {
            icon: BookOpen,
            date: '2022',
            title: 'G.C.E. Advanced Level',
            institution: school,
            badges: ['Physical Science', '2 Bs', '1 C'],
        },
        {
            icon: School,
            date: '2019',
            title: 'G.C.E. Ordinary Level',
            institution: school,
            badges: ['9 As'],
        },
    ];

    return (
        <ol className={styles.timeline} data-visible={visible}>
            {education.map(({ icon: Icon, date, current, title, institution, badges }) => (
                <li key={date} className={styles.entry} aria-current={current ? 'step' : undefined}>
                    <span aria-hidden="true" data-magnetic className={styles.node + " spotlight-card"}>
                        <Icon size={18} strokeWidth={1.7} />
                    </span>
                    <div className={styles.content}>
                        <p className={styles.date}>{date}</p>
                        <h4 className="mt-1 text-[0.95em] font-semibold leading-snug text-white">
                            {title}
                        </h4>
                        <p className={styles.institution}>{institution}</p>
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                            {badges.map(badge => <li key={badge} className={styles.badge}>{badge}</li>)}
                        </ul>
                    </div>
                </li>
            ))}
        </ol>
    );
}
