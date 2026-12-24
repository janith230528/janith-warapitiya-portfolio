'use client';
import { usePortfolio } from './PortfolioData';
import { PortfolioSection } from './PortfolioSection';
import EntryGrid from './EntryGrid';

export default function Lastwork() {
    const { projects } = usePortfolio();
    return (
        <PortfolioSection id="section3" title="Projects">
            <EntryGrid entries={projects} />
        </PortfolioSection>
    );
}
