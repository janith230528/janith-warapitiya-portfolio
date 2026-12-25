'use client';
import { usePortfolio } from './PortfolioData';

import { useReveal } from './ScrollReveal';
import { BriefcaseBusiness, Languages, MapPin, UserRound } from 'lucide-react';
import styles from './PersonalDetails.module.css';

function makeDetails(p: ReturnType<typeof usePortfolio>['profile']) {
    return [
        { icon: UserRound, label: 'Full name', value: p.fullName, color: '#dcc88c' },
        { icon: MapPin, label: 'Location', value: p.city + ', ' + p.country, color: '#67e8f9' },
        { icon: Languages, label: 'Languages', value: p.languages.join(', '), color: '#7dd3fc' },
        {
            icon: BriefcaseBusiness,
            label: 'Work preferences',
            value: p.workPreferences.join(', '),
            color: '#6ee7b7',
        },
    ];
}

export default function PersonalDetails() {
    const { profile } = usePortfolio();
    const details = makeDetails(profile);
    const { visible } = useReveal();

    return (
        <div className={styles.profile} data-visible={visible}>
            <p data-reveal-row="" className={styles.greeting}>
                Hello, I’m{' '}
                <strong>
                    {profile.firstName} {profile.lastName}
                </strong>{' '}
                <span aria-hidden="true">👋</span>
            </p>
            <p data-reveal-row="" className={styles.intro}>{profile.bio}</p>
            <div className={styles.divider} aria-hidden="true" />
            <dl>
                {details.map(({ icon: Icon, label, value, color }, index) => (
                    <div key={label} data-reveal-row="" className={styles.row} style={{ animationDelay: `${500 + index * 150}ms` }}>
                        <dt>
                            <span
                                data-magnetic
                                className={styles.icon + ' spotlight-card'}
                                style={{ color }}
                                aria-hidden="true"
                            >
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
