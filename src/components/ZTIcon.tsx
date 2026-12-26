/** Round avatar: the head of the character illustration (character-head.webp). */
export default function ZTIcon({ size = 24, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      className={`zt-icon ${className}`}
      style={{
        ...style,
        display: "block",
        flex: "none",
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: "var(--avatar-bg)",
        backgroundImage: "url(/character-head.webp)",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
      }}
    />
  );
}
