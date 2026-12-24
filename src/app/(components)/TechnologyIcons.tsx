import type { ReactNode } from 'react';

type Logo = { name: string; color: string } & ({ src: string } | { svg: ReactNode });

const logos: Logo[] = [
    {
        color: '#fb7a24',
        name: 'XAMPP',
        svg: (
            <svg viewBox="0 0 128 128">
                <rect width="128" height="128" rx="28" fill="#FB7A24" />
                <path
                    d="M42 38c-4-4-10-4-14 0s-4 10 0 14l12 12-12 12c-4 4-4 10 0 14s10 4 14 0l12-12 12 12c4 4 10 4 14 0s4-10 0-14L68 64l12-12c4-4 4-10 0-14s-10-4-14 0L54 50 42 38z"
                    fill="#FFFFFF"
                />
            </svg>
        ),
    },
];

export const technologyIcons = new Map(logos.map(logo => [logo.name, logo]));
