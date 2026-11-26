import Link from "next/link";
import { REPO } from "../lib/data";

export function Mark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 1.4v17.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="6.3" cy="9.2" r="1.15" fill="currentColor" />
      <circle cx="13.7" cy="9.2" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function Nav({ on, overlay = false }: { on?: "lab"; overlay?: boolean }) {
  return (
    <header className={overlay ? "nav" : "nav static"}>
      <div className="wrap">
        <Link className="brand" href="/" aria-label="Twoheads home">
          <Mark />
          Twoheads
        </Link>
        <nav className="links" aria-label="Primary">
          <Link href="/lab" className={on === "lab" ? "on" : undefined}>
            Lab
          </Link>
          <a href={REPO}>GitHub</a>
          <a href={`${REPO}#set-up`}>Docs</a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div>
          <Link className="brand" href="/" aria-label="Twoheads home">
            <Mark />
            Twoheads
          </Link>
          <p className="fnote">
            Checks the A/B tests coding agents set up in Flagsmith. Every tile and number on this site comes
            from the study's own records; the plan was fixed in advance and Flagsmith made the call.
          </p>
        </div>
        <nav className="flinks" aria-label="Footer">
          <Link href="/lab">Lab</Link>
          <a href={`${REPO}/blob/main/docs/pre-registration.md`}>Pre-registration</a>
          <a href={`${REPO}/blob/main/CLAIMS.md`}>Claims</a>
          <a href={`${REPO}/blob/main/FEEDBACK.md`}>Feedback for Flagsmith</a>
          <a href={REPO}>GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
