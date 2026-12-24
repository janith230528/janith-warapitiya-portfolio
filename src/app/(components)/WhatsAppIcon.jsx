export default function WhatsAppIcon({ className, size = 18 }) {
    return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"
            d="M3.5 17.2A10 10 0 1 1 7 20.7L2 22z" />
        <path fill="currentColor" d="M8 6.6c-.5 0-1.8 1.3-1.8 3 0 3.3 5.1 8.1 8.7 8.1 1.6 0 2.8-1.3 2.8-2.6 0-.4-2.6-1.7-3-1.7-.5 0-1.1 1.5-1.7 1.3-1.7-.7-3-2-3.7-3.4-.3-.5 1.2-1.2 1.1-1.8l-1.1-2.6c-.2-.4-.8-.3-1.3-.3z" />
    </svg>
    );
}
