/** Projects that ship a live, clickable prototype. Kept out of the client registry so server components can read it. */
export const demoSlugs = new Set(["teamapp", "cropledger", "lotcommerce", "edi-operations", "unite", "trucksale", "open-pantry", "webstudio", "assist", "safesignal", "thekeeps"]);
export const hasDemo = (slug: string) => demoSlugs.has(slug);
