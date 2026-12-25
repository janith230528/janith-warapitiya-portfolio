'use client';
import Image from 'next/image';
import { usePortfolio } from './PortfolioData';
import { card, PortfolioSection } from './PortfolioSection';
import { RevealBlock } from './ScrollReveal';

export default function Blogs() {
    const { blogs } = usePortfolio();
    return (
        <PortfolioSection id="blogs" title="Blogs">
            {blogs.length ? (
                blogs.map((blog, index) => (
                    <RevealBlock key={blog.id} index={index % 2} glass effect="rise" className={card}>
                        {blog.image && (
                            <Image
                                unoptimized
                                width={960}
                                height={540}
                                src={blog.image}
                                alt=""
                                className="max-h-80 mx-auto"
                            />
                        )}
                        <h3 className="text-gold">{blog.title}</h3>
                        <p>{blog.excerpt}</p>
                        <details>
                            <summary>Read post</summary>
                            <p className="whitespace-pre-wrap">{blog.body}</p>
                        </details>
                    </RevealBlock>
                ))
            ) : (
                <RevealBlock glass effect="rise" className={card + ' text-center'}>
                    <p className="text-[0.95em] text-slate-300">New posts coming soon.</p>
                </RevealBlock>
            )}
        </PortfolioSection>
    );
}
