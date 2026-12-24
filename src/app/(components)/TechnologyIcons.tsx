import type { ReactNode } from 'react';

type Logo = { name: string; color: string } & ({ src: string } | { svg: ReactNode });

const logos: Logo[] = [
    { name: 'C', color: '#65aaff', src: '/free-c-icon-svg-download-png-1175247.png' },
    { name: 'Java', color: '#e76f00', src: '/java.png' },
    { name: 'Python', color: '#ffe052', src: '/python.png' },
    { name: 'JavaScript', color: '#f7df1e', src: '/javascript-logo-javascript-icon-transparent-free-png.png' },
    { name: 'HTML5', color: '#e44d26', src: '/html.png' },
    { name: 'CSS3', color: '#2699ee', src: '/css.png' },
    { name: 'React', color: '#61dafb', src: '/react.png' },
    { name: 'Tailwind CSS', color: '#38bdf8', src: '/tailwind_css.png' },
    { name: 'Bootstrap', color: '#a778ff', src: '/bootstrap.png' },
    { name: 'Node.js', color: '#83cd29', src: '/nodejs.png' },
    { name: 'PHP', color: '#a3ace8', src: '/php.png' },
    { name: 'Express.js', color: '#ffffff', src: '/express.svg' },
    { name: 'MongoDB', color: '#55b94b', src: '/moongodb.png' },
    { name: 'MySQL', color: '#f29111', src: '/mysql-logo.svg' },
    { name: 'Figma', color: '#a259ff', src: '/figma.png' },
    { name: 'Adobe Illustrator', color: '#ff9a00', src: '/illustrator.png' },
    { name: 'Adobe Photoshop', color: '#31a8ff', src: '/photoshop.png' },
    { name: 'Canva', color: '#00c4cc', src: '/canva.png' },
    { name: 'VS Code', color: '#23a9f2', src: '/vscode.png' },
    { name: 'IntelliJ IDEA', color: '#ff318c', src: '/intellij.png' },
    { name: 'PyCharm', color: '#21d789', src: '/pycharm.png' },
    { name: 'Git', color: '#f05033', src: '/git.png' },
    { name: 'GitHub', color: '#ffffff', src: '/github.png' },
    { name: 'Postman', color: '#ff6c37', src: '/postman.png' },
    { name: 'Docker', color: '#2496ed', src: '/docker.png' },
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
