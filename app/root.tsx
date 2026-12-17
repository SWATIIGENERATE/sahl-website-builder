import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { css } from "styled-system/css";
import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/** Shown while the first page loads its data in the browser (static build). */
export function HydrateFallback() {
  return <p style={{ padding: 40, fontFamily: "system-ui, sans-serif", color: "#666" }}>Loading…</p>;
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className={css({ p: "10", fontFamily: "sans", maxW: "xl", mx: "auto" })}>
      <h1 className={css({ fontSize: "2xl", fontWeight: "bold", mb: "2" })}>
        {notFound ? "Page not found" : "Something went wrong"}
      </h1>
      <p className={css({ color: "gray.600" })}>
        {isRouteErrorResponse(error) ? error.data : error instanceof Error ? error.message : "Unknown error"}
      </p>
    </main>
  );
}
