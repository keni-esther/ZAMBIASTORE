import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "ZAMBIA STORE — Studio de mode", description: "Explorez une collection de tee-shirts personnalisables dans un studio immersif." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
