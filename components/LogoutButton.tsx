"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await signOut({ redirect: false });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      className="nav-button"
      disabled={loading}
      onClick={handleLogout}
      type="button"
    >
      {loading ? "Kirjaudutaan ulos..." : "Kirjaudu ulos"}
    </button>
  );
}
