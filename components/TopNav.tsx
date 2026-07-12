import Link from "next/link";
import { auth } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import NotificationBell from "@/components/NotificationBell";
import ThemeToggle from "@/components/ThemeToggle";

export default async function TopNav() {
  const session = await auth();
  const user = session?.user ?? null;

  return (
    <header className="topbar">
      <div className="shell topbar-inner">
        <Link className="brand" href="/">
          <span className="brand-mark">⚡</span>
          JobWizard
        </Link>

        <nav className="nav-links">
          {user ? (
            <>
              <Link className="nav-link" href="/dashboard">
                Dashboard
              </Link>
              <Link className="nav-link" href="/board">
                Board
              </Link>
              <Link className="nav-link" href="/projects">
                Projects
              </Link>
              <Link className="nav-link" href="/teams">
                Teams
              </Link>
              <Link className="nav-link" href="/my-tasks">
                My tasks
              </Link>
              <Link className="nav-link" href="/messages">
                Messages
              </Link>
              {user.role === "ADMIN" ? (
                <Link className="nav-link" href="/admin">
                  Admin
                </Link>
              ) : null}
              <NotificationBell />
              <ThemeToggle />
              <span className="user-pill">{user.name || user.email}</span>
              <LogoutButton />
            </>
          ) : (
            <>
              <ThemeToggle />
              <Link className="nav-link" href="/login">
                Sign in
              </Link>
              <Link className="nav-button" href="/register">
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
