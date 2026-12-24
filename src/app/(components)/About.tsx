import { Compass, GraduationCap, UserRound, UsersRound } from 'lucide-react';
import { card, cardGrid, CardTitle, PortfolioSection } from './PortfolioSection';
import PersonalDetails from './PersonalDetails';
import EducationTimeline from './EducationTimeline';
import Interests from './Interests';
import InvolvementList from './InvolvementList';
import { RevealBlock } from './ScrollReveal';

const school = 'A/Mahasen National College, Rajanganaya';

export default function About() {
    return (
        <PortfolioSection id="section2" title={<>About <span className="text-gold">Me</span></>}>
            <div className={cardGrid + ' [--about-title-gap:1.5rem] sm:[--about-title-gap:1.75rem] lg:[--about-title-gap:2rem]'}>
                <RevealBlock glass effect="scale" className={card}>
                    <CardTitle title="Who I Am" icon={UserRound} />
                    <PersonalDetails />
                </RevealBlock>

                <RevealBlock glass effect="scale" className={card}>
                    <CardTitle title="Education" icon={GraduationCap} />
                    <EducationTimeline school={school} />
                </RevealBlock>

                <RevealBlock glass effect="scale" className={card + ' col-span-full'}>
                    <InvolvementList>
                        <CardTitle title="Volunteering" icon={UsersRound} />
                    </InvolvementList>
                </RevealBlock>

                <RevealBlock glass effect="scale" className={card + ' col-span-full'}>
                    <CardTitle title="Interests & Learning" icon={Compass} />
                    <Interests />
                </RevealBlock>
            </div>
        </PortfolioSection>
    );
}
