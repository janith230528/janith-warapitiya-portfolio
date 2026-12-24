import { card, cardGrid } from './PortfolioSection';
import Image from "next/image";
import type { PortfolioEntry } from './portfolioEntries';
import { RevealBlock } from './ScrollReveal';

export default function EntryGrid({ entries, effect = 'project' }: { entries: PortfolioEntry[]; effect?: 'project' | 'flip' }) {
    if (!entries.length) return null;

    return (
        <div className={cardGrid}>
            {entries.map(({ title, description, url, image }, index) => (
                <RevealBlock glass effect={effect} index={index % 2} key={url || title} className={card}>
                    {image && (
                        <div className="relative mb-4 aspect-video overflow-hidden rounded-xl">
                            <Image unoptimized src={image} alt={title} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                        </div>
                    )}
                    <h3 className="text-center text-base font-semibold text-gold sm:text-[1.0625rem] lg:text-lg">
                        {url ? <a href={url} className="hover:underline">{title} ↗</a> : title}
                    </h3>
                    {description && <p className="mt-2 text-[0.95em] text-slate-300">{description}</p>}
                </RevealBlock>
            ))}
        </div>
    );
}
