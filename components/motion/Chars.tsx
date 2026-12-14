/** Splits text into per-letter spans so each letter can come up on its own (the "ch-up" reveal). Words never break mid-word. */
export default function Chars({ text, delay = 0, className = "" }: { text: string; delay?: number; className?: string }) {
  let n = 0;
  return (
    <span className={`chars ${className}`} aria-label={text} style={{ ["--d" as string]: `${delay}ms` }}>
      {text.split(" ").map((word, w, all) => (
        <span className="word" key={w} aria-hidden="true">
          {Array.from(word).map((c) => (
            <span key={n} style={{ ["--i" as string]: n++ }}>
              {c}
            </span>
          ))}
          {w < all.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}
