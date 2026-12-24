'use client';

import { useReveal } from './ScrollReveal';
import { BriefcaseBusiness, Languages, MapPin, UserRound } from 'lucide-react';
import styles from './PersonalDetails.module.css';

const details = [
    { icon: UserRound, label: 'Full name', value: 'Warapitiyage Lakshan Janith Chamodya Warapitiya', color: '#dcc88c' },
    { icon: MapPin, label: 'Location', value: 'Nochchiyagama, Sri Lanka', color: '#67e8f9' },
    { icon: Languages, label: 'Languages', value: 'English, Sinhala', color: '#7dd3fc' },
    { icon: BriefcaseBusiness, label: 'Work preferences', value: 'Remote, On-site, Hybrid', color: '#6ee7b7' },
];

export default function PersonalDetails() {
    const { visible } = useReveal();

    return (
        <div className={styles.profile} data-visible={visible}>
            <p className={styles.greeting}>
                Hello, I’m <strong>Janith Warapitiya</strong>{' '}
                <span aria-hidden="true">👋</span>
            </p>
            <p className={styles.intro}>
                I’m a third-year Software Engineering undergraduate at Sabaragamuwa University of
                Sri Lanka. My goal is to work as a software engineer building full-stack web
                applications and mobile apps.
            </p>
            <div className={styles.divider} aria-hidden="true" />
            <dl>
                {details.map(({ icon: Icon, label, value, color }, index) => (
                    <div key={label} className={styles.row} style={{ animationDelay: `${500 + index * 150}ms` }}>
                        <dt>
                            <span data-magnetic className={styles.icon + " spotlight-card"} style={{ color }} aria-hidden="true">
                                <Icon size={18} strokeWidth={1.7} />
                            </span>
                            {label}
                        </dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
