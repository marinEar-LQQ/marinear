import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// marinEar PWA — HTTPS/secure-context is required for getUserMedia + AudioWorklet.
// Vercel serves over HTTPS, so the deployed app satisfies that; `vite dev` uses
// localhost which is also a secure context.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // Per the spec, app shell + model/WASM assets live in Cache Storage so the
      // app keeps working offline. This skeleton caches the shell only; model
      // asset caching is added later when real engine assets exist.
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,json}"],
        cleanupOutdatedCaches: true,
      },
      manifest: {
        name: "marinEar",
        short_name: "marinEar",
        description:
          "선박 무전 교신 보조 — 핵심 정보 추출·작업 비교·재확인 (오프라인 우선 PWA)",
        theme_color: "#0b1f33",
        background_color: "#0b1f33",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        icons: [
          // Replace with real icons in /public/icons/ before production.
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
  // COOP/COEP: 팀 엔진의 멀티스레드 WASM(SharedArrayBuffer)에 필요. 없으면 인식이 ~2배 느려짐.
  // 배포 쪽은 vercel.json 의 headers 에 같은 값이 들어 있습니다.
  server: {
    port: 5173,
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
  },
  preview: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
  },
});
