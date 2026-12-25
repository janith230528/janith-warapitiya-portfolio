'use client';
import { usePortfolio } from './PortfolioData';

import WhatsAppIcon from './WhatsAppIcon';
import DownloadCV from './DownloadCV';
import { useState } from 'react';
import { Check, Copy, Mail, MessagesSquare, Send } from 'lucide-react';
import { card, cardGrid, CardTitle, PortfolioSection } from './PortfolioSection';
import { RevealBlock } from './ScrollReveal';
import { SocialIcon } from './SocialLinks';
import home from './Mainpage.module.css';
import profile from './PersonalDetails.module.css';
import styles from './Contact.module.css';

function ContactDetails() {
    const { profile: person, socialLinks: socialProfiles } = usePortfolio();
    const { email: contactEmail, whatsapp } = person;
    const details = [
        {
            label: 'Email',
            icon: Mail,
            color: '#7dd3fc',
            value: contactEmail,
            href: 'mailto:' + contactEmail,
            copy: contactEmail,
        },
        ...(whatsapp
            ? [
                  {
                      label: 'WhatsApp',
                      icon: WhatsAppIcon,
                      color: '#6ee7b7',
                      value: whatsapp,
                      href: 'https://wa.me/' + whatsapp.slice(1),
                      copy: whatsapp,
                  },
              ]
            : []),
        ...socialProfiles.map(({ name, href, color }) => ({
            label: name,
            color,
            href,
            copy: href,
            value: href.replace(/^https:\/\/(www\.|web\.)?/, '').replace(/\/$/, ''),
        })),
    ];

    const [feedback, setFeedback] = useState('');
    async function copyDetail({ label, copy }) {
        try {
            await navigator.clipboard.writeText(copy);
            setFeedback(label + ' copied');
        } catch {
            setFeedback('Select the text to copy it manually.');
        }
    }

    return (
        <RevealBlock glass effect="scale" className={card + ' ' + styles.panel}>
            <CardTitle title="Let&rsquo;s Connect" icon={MessagesSquare} />
            <dl className={profile.profile + ' ' + styles.details}>
                {details.map(({ label, icon: Icon, color, value, href, copy }, index) => (
                    <div key={label} data-reveal-row="" className={profile.row} style={{ '--order': index + 1 }}>
                        <dt>
                            <span
                                data-magnetic
                                className={profile.icon + ' spotlight-card'}
                                style={{ color }}
                                aria-hidden="true"
                            >
                                {Icon ? <Icon size={18} /> : <SocialIcon name={label} className="size-[18px]" />}
                            </span>
                            {label}
                        </dt>
                        <dd>
                            {href ? (
                                <a
                                    href={href}
                                    target={href.startsWith('https:') ? '_blank' : undefined}
                                    rel="noopener noreferrer"
                                >
                                    {value}
                                </a>
                            ) : (
                                value
                            )}
                            {copy && (
                                <button
                                    type="button"
                                    className={styles.copy}
                                    aria-label={'Copy ' + label}
                                    title={'Copy ' + label}
                                    onClick={() => copyDetail(details[index])}
                                    onBlur={() => setFeedback('')}
                                >
                                    {feedback === label + ' copied' ? <Check size={16} /> : <Copy size={16} />}
                                </button>
                            )}
                        </dd>
                    </div>
                ))}
            </dl>
            <p role="status" className="min-h-5 text-center text-xs text-sky-200">
                {feedback}
            </p>
            <div data-reveal-row="" className={styles.availability} style={{ '--order': details.length + 1 }}>
                <div className={styles.divider} aria-hidden="true" />
                <p className={home.status + ' justify-center font-medium text-gold'}>
                    <span className={home.statusDot} aria-hidden="true" /> {person.availability}
                </p>
                <ul className={styles.badges}>
                    {person.contactTags.map((tag) => (
                        <li key={tag}>{tag}</li>
                    ))}
                </ul>
            </div>
            <div data-reveal-row="" className={home.actions + ' ' + styles.cvAction} style={{ '--order': details.length + 2 }}>
                <DownloadCV />
            </div>
        </RevealBlock>
    );
}

const fields = [
    { name: 'name', label: 'Full Name', autoComplete: 'name', maxLength: 100 },
    { name: 'email', label: 'Email Address', autoComplete: 'email', type: 'email', maxLength: 254 },
    { name: 'subject', label: 'Subject', maxLength: 150 },
    { name: 'message', label: 'Message', maxLength: 1500 },
];

function ContactForm() {
    const {
        profile: { email: contactEmail },
    } = usePortfolio();
    const [draft, setDraft] = useState(false);

    function compose(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        for (const { name } of fields) {
            if (!data.get(name).trim()) {
                const field = form.elements.namedItem(name);
                field.setCustomValidity('Please enter more than spaces.');
                field.reportValidity();
                return;
            }
        }
        const body = [data.get('message').trim(), '', data.get('name').trim(), data.get('email').trim()].join(
            '\r\n',
        );
        setDraft(true);
        window.location.href =
            'mailto:' +
            contactEmail +
            '?subject=' +
            encodeURIComponent(data.get('subject').trim()) +
            '&body=' +
            encodeURIComponent(body);
    }

    return (
        <RevealBlock glass effect="scale" className={card + ' ' + styles.panel}>
            <CardTitle title="Send a Message" icon={Send} />
            <form
                className={styles.form}
                onSubmit={compose}
                onInput={(event) => {
                    event.target.setCustomValidity('');
                    setDraft(false);
                }}
            >
                {fields.map(({ label, ...props }, index) => {
                    const Field = props.name === 'message' ? 'textarea' : 'input';
                    return (
                        <label key={props.name} data-reveal-row="" className={styles.field} style={{ '--order': index + 1 }}>
                            <Field {...props} placeholder=" " required />
                            <span>{label}</span>
                        </label>
                    );
                })}
                <div data-reveal-row="" className={home.actions + ' ' + styles.submit}>
                    <button
                        type="submit"
                        data-magnetic
                        className={home.download + ' blue-glow-button spotlight-card rounded-full font-semibold'}
                    >
                        Open Email Draft <Send size={16} aria-hidden="true" />
                    </button>
                    <p role="status" className="text-center text-xs leading-relaxed text-slate-300">
                        {draft ? (
                            <>
                                Send the draft in your email app. If it didn&rsquo;t open, email{' '}
                                <a href={'mailto:' + contactEmail}>{contactEmail}</a> directly.
                            </>
                        ) : (
                            'Your email app will open so you can review and send your message.'
                        )}
                    </p>
                </div>
            </form>
        </RevealBlock>
    );
}

export default function Contact() {
    const { profile: person } = usePortfolio();
    return (
        <PortfolioSection
            id="contact"
            title={
                <>
                    Get in <span className="text-gold">Touch</span>
                </>
            }
        >
            <p className={styles.intro}>{person.contactIntro}</p>
            <div className={cardGrid}>
                <ContactDetails />
                <ContactForm />
            </div>
        </PortfolioSection>
    );
}
