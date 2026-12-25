import { usePortfolio } from './PortfolioData';
import styles from './PortfolioBackground.module.css';

export default function PortfolioBackground({ creative }: { creative: boolean }) {
    const { profile: { background } } = usePortfolio();
    return (
        <div aria-hidden="true" className={styles.sky}>
            {background && (
                // Load the original artwork with the document, before hydration.
                // eslint-disable-next-line @next/next/no-img-element
                <img className={styles.artwork} src={background} alt="" loading="eager" />
            )}
            {creative && Array.from({ length: 32 }, (_, i) => (
                <i data-particle key={i} style={{
                    left: (i * 37 % 101) + "%", top: (i * 61 % 103) + "%",
                    animationDelay: -i * 1.7 + "s", animationDuration: 8 + i % 9 + "s",
                }} />
            ))}
            {creative && <><span /><span /></>}
        </div>
    );
}
