/**
 * ShinyText - Official React Bits Free Component (Vanilla React + CSS)
 * Creates a subtle, high-end botanical shimmer across text or badges.
 */
export default function ShinyText({
  text = '',
  children,
  disabled = false,
  speed = 3.5, // seconds
  className = '',
  style = {}
}) {
  const content = text || children;

  if (disabled) {
    return <span className={className} style={style}>{content}</span>;
  }

  return (
    <span
      className={`reactbits-shiny-text ${className}`}
      style={{
        background: 'linear-gradient(120deg, rgba(83, 107, 80, 0.95) 30%, rgba(212, 175, 55, 0.95) 50%, rgba(83, 107, 80, 0.95) 70%)',
        backgroundSize: '200% auto',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        animation: `shinyTextMove ${speed}s linear infinite`,
        display: 'inline-block',
        ...style
      }}
    >
      {content}
    </span>
  );
}
