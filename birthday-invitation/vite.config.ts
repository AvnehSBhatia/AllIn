import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { invitation } from "./src/config";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Writes the title and link-preview tags into index.html from src/config.ts, so there is one place to edit. */
function invitationMeta(): Plugin {
  const site = invitation.site.url.replace(/\/$/, "");
  const title = `${invitation.celebrant.name}'s ${invitation.event.word} · You're Invited`;
  const tokens: Record<string, string> = {
    "%INVITE_TITLE%": escapeHtml(title),
    "%INVITE_DESCRIPTION%": escapeHtml(invitation.site.description),
    "%INVITE_OG_IMAGE%": escapeHtml(`${site}/og-image.jpg`),
    "%INVITE_OG_URL%": site ? `<meta property="og:url" content="${escapeHtml(site)}" />` : "",
  };
  return {
    name: "invitation-meta",
    transformIndexHtml(html) {
      return Object.entries(tokens).reduce((out, [token, value]) => out.replaceAll(token, value), html);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), invitationMeta()],
  // React and Framer Motion are most of the ~165 kB (gzipped) bundle; that is expected here.
  build: { chunkSizeWarningLimit: 600 },
});
