import Link from "next/link";
import { auth } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function TopNav() {
  const session = await auth();
  const user = session?.user ?? null;

  return (
    <header className="topbar">
      <div className="shell topbar-inner">
        <Link className="brand" href="/">
          Kesäprojektihallinta
        </Link>

        <nav className="nav-links">
          <Link className="nav-link" href="/">
            Etusivu
          </Link>

          {user ? (
            <>
              <Link className="nav-link" href="/projects">
                Projektit
              </Link>
              <Link className="nav-link" href="/teams">
                Tiimit
              </Link>
              <Link className="nav-link" href="/profile">
                Profiili
              </Link>
              <Link className="nav-link" href="/messages">
                Viestit
              </Link>
              <Link className="nav-link" href="/profile/projects">
                Omat projektit
              </Link>
              <Link className="nav-link" href="/my-tasks">
                Omat tehtävät
              </Link>
              {user.role === "ADMIN" ? (
                <Link className="nav-link" href="/admin">
                  Admin
                </Link>
              ) : null}
              <span className="user-pill">
                {user.name || user.email} ({user.role})
              </span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link className="nav-link" href="/login">
                Kirjaudu
              </Link>
              <Link className="nav-button" href="/register">
                Rekisteröidy
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
