'use client';
import { usePortfolio } from './PortfolioData';

import { useEffect, useState } from 'react';

export default function LocalTime() {
    const {
        profile: { timeZone },
    } = usePortfolio();
    const [time, setTime] = useState('');
    useEffect(() => {
        const clock = new Intl.DateTimeFormat('en-US', {
            timeZone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
        const update = () => setTime(clock.format(new Date()));
        update();
        const timer = setInterval(update, 1000);
        return () => clearInterval(timer);
    }, [timeZone]);
    const [digits, period] = time.split(/\s+/);
    return (
        <span className="inline-flex whitespace-nowrap text-[#DCC88C]">
            <span className="sr-only">{time}</span>
            <span aria-hidden="true" className="inline-flex text-center">
                {(digits || '  :  :  ').split('').map((character, index) => (
                    <span key={index} className={character === ':' ? 'w-[0.3em]' : 'w-[0.65em]'}>
                        {time && character}
                    </span>
                ))}
                <span className="w-[2em] text-right">{period}</span>
            </span>
        </span>
    );
}
