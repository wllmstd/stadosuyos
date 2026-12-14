import Link from "next/link";

export default function NotFound() {
  return (
    <section className="tone-sand grain" style={{ minHeight: "80svh", display: "grid", alignItems: "center" }}>
      <div className="wrap">
        <p className="label">404</p>
        <h1 className="display" style={{ fontSize: "var(--text-display)" }}>
          That page
          <br />
          isn't on the wall
        </h1>
        <p style={{ margin: "20px 0 28px", maxWidth: "36ch" }}>The link may be old, or the piece moved. Head back and take another look around.</p>
        <Link href="/#work" className="btn">Back to the work</Link>
      </div>
    </section>
  );
}
