'use client';
import { usePortfolio } from './PortfolioData';

import { useEffect, useState } from 'react';
import { Check, Download, LoaderCircle, AlertCircle } from 'lucide-react';
import styles from './Mainpage.module.css';

const states = {
    idle: [Download, 'Download My CV'],
    loading: [LoaderCircle, 'Preparing…'],
    started: [Check, 'Download started'],
    unavailable: [AlertCircle, 'CV unavailable'],
};

export default function DownloadCV() {
    const {
        profile: { cvUrl },
    } = usePortfolio();
    const [state, setState] = useState('idle');
    const [Icon, label] = states[state];

    useEffect(() => {
        if (state !== 'started' && state !== 'unavailable') return;
        const timer = setTimeout(() => setState('idle'), 2500);
        return () => clearTimeout(timer);
    }, [state]);

    async function download() {
        if (state !== 'idle') return;
        setState('loading');
        try {
            if (!cvUrl) throw Error('CV unavailable');
            const response = await fetch(cvUrl, { cache: 'no-cache' });
            if (!response.ok) throw new Error('CV unavailable');
            const pdf = await response.blob();
            const header = await pdf.slice(0, 1024).text();
            // Avoid serving the original one-line template PDF.
            if (!header.startsWith('%PDF-') || header.includes('Randika Dilshan - CV')) {
                throw new Error('Missing portfolio CV');
            }
            const link = document.createElement('a');
            link.href = URL.createObjectURL(pdf);
            link.download = 'Janith-Warapitiya-CV.pdf';
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 30000);
            setState('started');
        } catch {
            setState('unavailable');
        }
    }

    return (
        <button
            type="button"
            onClick={download}
            aria-disabled={state !== 'idle'}
            data-state={state}
            className={`blue-glow-button spotlight-card rounded-full font-semibold ${styles.download}`}
        >
            <Icon size={18} aria-hidden="true" />
            <span role="status">{label}</span>
        </button>
    );
}
