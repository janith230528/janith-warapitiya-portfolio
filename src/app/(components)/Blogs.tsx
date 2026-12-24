import { card, PortfolioSection } from './PortfolioSection';
import { RevealBlock } from './ScrollReveal';

export default function Blogs() {
    return (
        <PortfolioSection id="blogs" title="Blogs">
            <RevealBlock glass effect="rise" className={card + ' text-center'}>
                <p className="text-[0.95em] text-slate-300">New posts coming soon.</p>
            </RevealBlock>
        </PortfolioSection>
    );
}
