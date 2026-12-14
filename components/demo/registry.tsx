"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { DemoProps } from "./types";

const load = (loader: () => Promise<{ default: ComponentType<DemoProps> }>) => dynamic(loader, { ssr: false, loading: () => <div className="demo__loading">Loading prototype…</div> });

export const demos: Record<string, { Demo: ComponentType<DemoProps>; url: string; status?: "light" | "dark" }> = {
  cropledger: { Demo: load(() => import("./projects/cropledger")), url: "app.cropledger.co", status: "light" },
  lotcommerce: { Demo: load(() => import("./projects/lotcommerce")), url: "www.lotcommerce.com" },
  "edi-operations": { Demo: load(() => import("./projects/edi-operations")), url: "console.ediops.io" },
  unite: { Demo: load(() => import("./projects/unite")), url: "www.communityharvest.org", status: "light" },
  trucksale: { Demo: load(() => import("./projects/trucksale")), url: "www.trucksale.com", status: "light" },
  "open-pantry": { Demo: load(() => import("./projects/open-pantry")), url: "www.openpantry.ph", status: "light" },
  webstudio: { Demo: load(() => import("./projects/webstudio")), url: "studio.webstudio.app" },
  assist: { Demo: load(() => import("./projects/assist")), url: "desk.assist.app" },
  safesignal: { Demo: load(() => import("./projects/safesignal")), url: "app.safesignal.ph" },
  thekeeps: { Demo: load(() => import("./projects/thekeeps")), url: "thekeeps.shop/ellie", status: "light" },
  teamapp: { Demo: load(() => import("./projects/teamapp")), url: "app.teamapp.co" },
};
