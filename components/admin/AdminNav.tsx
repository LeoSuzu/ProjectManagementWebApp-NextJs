import Link from "next/link";

const adminLinks = [
  { href: "/admin", label: "Koonti" },
  { href: "/admin/users", label: "Käyttäjät" },
  { href: "/admin/projects", label: "Projektit" },
  { href: "/admin/teams", label: "Tiimit" },
  { href: "/admin/tasks", label: "Tehtävät" },
];

export default function AdminNav() {
  return (
    <nav className="admin-nav">
      {adminLinks.map((link) => (
        <Link className="nav-link" href={link.href} key={link.href}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
