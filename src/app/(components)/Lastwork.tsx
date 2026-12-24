import { PortfolioSection } from './PortfolioSection';
import EntryGrid from './EntryGrid';
import { projects } from './portfolioEntries';

export default function Lastwork() {
    return (
        <PortfolioSection id="section3" title="Projects">
            <EntryGrid entries={projects} />
        </PortfolioSection>
    );
}
