"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type DeleteResourceButtonProps = {
  endpoint: string;
  redirectTo: string;
  label: string;
  confirmText: string;
  successMessage?: string;
};

// Uudelleenkäytettävä poistopainike kaikille admin-resurssityypeille (käyttäjät, projektit, tiimit, tehtävät).
// Pyytää vahvistuksen ennen poistoa ja näyttää toast-ilmoituksen onnistumisesta tai virheestä.
export default function DeleteResourceButton({
  endpoint,
  redirectTo,
  label,
  confirmText,
  successMessage = "Poistettu onnistuneesti.",
}: DeleteResourceButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    // window.confirm pysäyttää JavaScript-suorituksen kunnes käyttäjä vastaa –
    // yksinkertainen tapa estää vahingolliset poistot ilman erillistä modal-komponenttia.
    const confirmed = window.confirm(confirmText);
    if (!confirmed) return;

    setLoading(true);

    const response = await fetch(endpoint, { method: "DELETE" });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    setLoading(false);

    if (!response.ok) {
      // Punainen toast näkyy oikeassa yläkulmassa noin 4 sekuntia.
      toast.error(data?.error ?? "Poisto epäonnistui.");
      return;
    }

    // Vihreä toast + ohjataan listaukseen. router.refresh() päivittää server-komponentin datan.
    toast.success(successMessage);
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <button
      className="danger-button"
      disabled={loading}
      onClick={handleDelete}
      type="button"
    >
      {loading ? "Poistetaan..." : label}
    </button>
  );
}
