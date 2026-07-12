import type { Metadata } from "next";
import "./globals.css";
import AutoLogout from "@/components/AutoLogout";
import TopNav from "@/components/TopNav";
import { auth } from "@/lib/auth";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "JobWizard — project management, conjured",
  description:
    "JobWizard: projects, teams, kanban boards, dashboards and automations in one fast, animated workspace.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply saved theme before first paint to avoid a flash of wrong theme. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('jw-theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}",
          }}
        />
      </head>
      <body>
        <AutoLogout enabled={Boolean(session?.user)} />
        <TopNav />
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
