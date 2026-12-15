/** Round avatar: the head of the character illustration (phumitch-character.svg), cropped with CSS. */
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
        backgroundColor: "#e6ebff",
        backgroundImage: "url(/phumitch-character.svg)",
        backgroundRepeat: "no-repeat",
        backgroundSize: `${size * 2.5}px auto`,
        backgroundPosition: `${-size * 0.75}px ${size * 0.04}px`,
      }}
    />
  );
}
