import Link from 'next/link';
import styles from './Mainpage.module.css';
import { socialIconPaths } from './socialIconPaths';

export const contactEmail = 'warapitiyalakshan@gmail.com';
export const whatsapp = '+94703891153';

export const socialProfiles = [
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/janith-warapitiya/', color: '#0a66c2' },
    { name: 'GitHub', href: 'https://github.com/janith230528', color: '#fff' },
    { name: 'Facebook', href: 'https://web.facebook.com/janith.chamodya.warapitiya', color: '#1877f2' },
];

const links = [...socialProfiles, { name: 'Gmail', href: 'mailto:' + contactEmail }];

export function SocialIcon({ name, className }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d={socialIconPaths[name]} />
        </svg>
    );
}

export default function SocialLinks() {
    return (
        <div className="flex flex-row items-center gap-4 md:gap-5">
            {links.map(({ name, href }) => (
                <Link key={name} href={href} target="_blank" rel="noopener noreferrer"
                    aria-label={name} data-magnetic className={styles.social_icon_btn + ' spotlight-card'}>
                    <SocialIcon name={name} className="size-[18px] md:size-5" />
                </Link>
            ))}
        </div>
    );
}
