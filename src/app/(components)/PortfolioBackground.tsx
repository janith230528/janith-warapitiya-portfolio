import styles from './PortfolioBackground.module.css';

export default function PortfolioBackground() {
    return (
        <div aria-hidden="true" className={styles.sky}>
            {Array.from({ length: 32 }, (_, i) => (
                <i data-particle key={i} style={{
                    left: (i * 37 % 101) + "%", top: (i * 61 % 103) + "%",
                    animationDelay: -i * 1.7 + "s", animationDuration: 8 + i % 9 + "s",
                }} />
            ))}
            <span /><span />
        </div>
    );
}
