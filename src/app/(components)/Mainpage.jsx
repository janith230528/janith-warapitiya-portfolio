'use client';
import { useMode } from './PortfolioMode';
import { usePortfolio } from './PortfolioData';

import Image from 'next/image';
import SocialLinks from './SocialLinks';
import stylecss from './Mainpage.module.css';
import DownloadCV from './DownloadCV';
import RoleRotator from './RoleRotator';

import { MapPin } from 'lucide-react';

import LocalTime from './LocalTime';

function HeroName({ children, id, gold = false }) {
    const { creative } = useMode();
    function illuminate(event) {
        if (!creative) return;
        const heading = event.currentTarget;
        const bounds = heading.getBoundingClientRect();
        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;
        const letters = Array.from(heading.children);
        const positions = letters.map((letter) => [letter.offsetLeft, letter.offsetWidth]);
        letters.forEach((letter, index) => {
            const [left, width] = positions[index];
            const strength = Math.max(0, 1 - Math.abs(x - left - width / 2) / bounds.height);
            letter.style.setProperty('--light-x', x - left + 'px');
            letter.style.setProperty('--light-y', y + 'px');
            letter.style.setProperty('--strength', strength);
        });
    }

    function clearLight(event) {
        for (const letter of event.currentTarget.children) {
            letter.style.removeProperty('--strength');
        }
    }

    return (
        <h1
            id={id}
            aria-label={children}
            data-gold={gold}
            className={`${stylecss.heroName} font-black-ops-one text-[5.8vw] md:text-[min(5.8vw,4.5rem)] md:tracking-widest tracking-wider select-none`}
            onPointerDown={illuminate}
            onPointerMove={illuminate}
            onPointerLeave={clearLight}
            onPointerCancel={clearLight}
            onPointerUp={(event) => {
                if (event.pointerType !== 'mouse') clearLight(event);
            }}
        >
            {Array.from(children, (letter, index) => (
                <span key={index} aria-hidden="true" data-letter={letter} style={{ '--index': index }}>
                    {letter}
                </span>
            ))}
        </h1>
    );
}

function Mainpage() {
    const { creative } = useMode();
    const { profile } = usePortfolio();
    return (
        <>
            <section id="section1" className={`${stylecss.hero} relative w-full overflow-hidden bg-transparent`}>
                <div className={`${stylecss.details} ${stylecss.fadein_up} ${stylecss.delay_3}`}>
                    <span
                        className={stylecss.status}
                        style={{ display: profile.availability ? undefined : 'none' }}
                    >
                        <span aria-hidden="true" className={stylecss.statusDot} />
                        {profile.availability}
                    </span>
                    <div className="ml-auto flex items-center gap-1.5">
                        <MapPin aria-hidden="true" size={14} /> {profile.country} <LocalTime />
                    </div>
                </div>
                <div className={stylecss.portraitStage}>
                    {/* Smooth Neon Blue Glow Effect behind the person */}
                    {creative ? (
                        <div
                            className="absolute inset-0 flex justify-center pointer-events-none"
                            style={{ zIndex: 10 }}
                        >
                            <div className="relative w-full h-full flex justify-center">
                                {/* Glow halo anchored behind the head and upper body */}
                                <div
                                    className={`absolute top-[38%] flex items-center justify-center -translate-y-1/2 ${stylecss.neon_glow_entrance}`}
                                >
                                    {/* Deep wide atmospheric neon blur */}
                                    <div className={stylecss.neon_ambient_glow}></div>

                                    {/* Saturated diffuse neon blue blur */}
                                    <div className={stylecss.neon_diffuse_glow}></div>

                                    {/* Vibrant electric core neon glow */}
                                    <div className={stylecss.neon_core_glow}></div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="portrait-wash" aria-hidden="true" />
                    )}

                    {/* LAYER 1 — JANITH: sits BEHIND the person image */}
                    <div
                        className={`absolute md:top-[28%] left-0 flex justify-end pr-1 pointer-events-none ${stylecss.firstName}`}
                        style={{ zIndex: 15 }}
                    >
                        <HeroName id="mainimageonpage1" gold>
                            {profile.firstName}
                        </HeroName>
                    </div>

                    {/* Portrait */}
                    <div
                        className={`${stylecss.portraitGroup} absolute inset-x-0 bottom-0 h-full md:bottom-[var(--role-bottom)] md:h-[calc(100%-2rem)] flex justify-center items-end pointer-events-none`}
                        style={{ zIndex: 20 }}
                    >
                        <div
                            className={`relative flex h-full md:h-[95%] items-end ${stylecss.fadein_up} ${stylecss.delay_3}`}
                        >
                            <Image
                                unoptimized
                                width={960}
                                height={1080}
                                src={profile.portrait || '/favicon.png'}
                                alt={profile.firstName + ' ' + profile.lastName}
                                priority
                                className={`${stylecss.portrait} h-full w-auto object-contain object-bottom`}
                            />
                        </div>
                        <div className={`absolute inset-x-0 bottom-0 ${stylecss.caption}`}>
                            <RoleRotator />
                        </div>
                    </div>

                    {/* Foreground name */}
                    <div
                        className="absolute top-[49%] md:top-[45%] right-0 w-[45%] flex justify-start pl-2 pointer-events-none"
                        style={{ zIndex: 35 }}
                    >
                        <HeroName id="mainimageonpage2">{profile.lastName}</HeroName>
                    </div>
                </div>
                <div
                    className={
                        stylecss.controlArea +
                        ' pointer-events-none flex grow w-full md:absolute md:inset-x-0 md:bottom-[var(--social-bottom)] page-gutter'
                    }
                    style={{ zIndex: 50 }}
                >
                    <div
                        className={`${stylecss.controls} mx-auto flex w-full max-w-6xl flex-col items-center justify-evenly pt-10 md:flex-row md:items-end md:justify-between md:gap-5 md:py-0`}
                    >
                        {/* Download CV */}
                        <div
                            className={`pointer-events-auto md:order-last ${stylecss.actions} ${stylecss.fadein_up} ${stylecss.delay_3}`}
                        >
                            <DownloadCV />
                        </div>

                        {/* Social links */}
                        <div
                            className={`pointer-events-auto flex flex-col items-center gap-2 ${stylecss.fadein_up} ${stylecss.delay_3}`}
                        >
                            <p className={`hero-label-glow ${stylecss.socialLabel}`}>Reach Me On</p>

                            <SocialLinks />
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

export default Mainpage;
