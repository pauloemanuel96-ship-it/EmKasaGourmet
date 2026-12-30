import type { Metadata } from "next";

/** O painel se instala como um app próprio, separado da loja (D-071). */
export const metadata: Metadata = {
  applicationName: "Painel Emkasa",
  manifest: "/painel.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Painel Emkasa",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icons/painel-192.png",
    apple: "/icons/painel-apple.png",
  },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
