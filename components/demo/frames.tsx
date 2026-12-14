import type { ReactNode } from "react";

export const WEB = { w: 1280, h: 800, chrome: 44 } as const;
export const PHONE = { w: 390, h: 844, bezel: 12 } as const;

export function BrowserFrame({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="bf" style={{ width: WEB.w, height: WEB.h + WEB.chrome }}>
      <div className="bf__bar" style={{ height: WEB.chrome }}>
        <span className="bf__dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="bf__url"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>{url}</span>
        <span className="bf__sp" aria-hidden="true" />
      </div>
      <div className="bf__view" style={{ width: WEB.w, height: WEB.h }} data-mode="web">{children}</div>
    </div>
  );
}

export function PhoneFrame({ children, status = "light" }: { children: ReactNode; status?: "light" | "dark" }) {
  const b = PHONE.bezel;
  return (
    <div className="pf" style={{ width: PHONE.w + b * 2, height: PHONE.h + b * 2, padding: b }}>
      <div className="pf__screen" style={{ width: PHONE.w, height: PHONE.h }} data-mode="mobile" data-status={status}>
        {children}
        <div className="pf__status" aria-hidden="true">
          <span className="pf__time">9:41</span>
          <span className="pf__icons">
            <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx=".8" /><rect x="5" y="5.5" width="3" height="6.5" rx=".8" /><rect x="10" y="3" width="3" height="9" rx=".8" /><rect x="15" y="0" width="3" height="12" rx=".8" /></svg>
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M1.2 4.3a9.5 9.5 0 0 1 13.6 0" /><path d="M3.8 7a5.8 5.8 0 0 1 8.4 0" /><circle cx="8" cy="10" r="1" fill="currentColor" stroke="none" /></svg>
            <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="22" height="12" rx="3.6" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="19" height="9" rx="2.4" fill="currentColor" /><rect x="24" y="4.2" width="2" height="4.6" rx="1" fill="currentColor" opacity=".5" /></svg>
          </span>
        </div>
        <div className="pf__island" aria-hidden="true" />
        <div className="pf__home" aria-hidden="true" />
      </div>
    </div>
  );
}
