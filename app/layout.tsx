import type { Metadata } from "next";
import "./globals.css";
import AutoLogout from "@/components/AutoLogout";
import TopNav from "@/components/TopNav";
import { auth } from "@/lib/auth";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Kesäprojektinhallintasovellus",
  description: "Kesäprojektien, tiimien ja käyttäjien hallintaan rakennettu sovellus.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="fi">
      <body>
        {/* AutoLogout kirjaa käyttäjän ulos pitkän inaktiivijakson jälkeen. */}
        <AutoLogout enabled={Boolean(session?.user)} />
        <TopNav />
        {children}
        {/* Toaster renderöi toast-ilmoitukset – sijaitsee rootissa jotta toimii kaikilla sivuilla.
            richColors näyttää punaiset/vihreät/keltaiset värit automaattisesti tyypin mukaan. */}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
