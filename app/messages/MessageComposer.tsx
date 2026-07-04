"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type RecipientOption = {
  id: string;
  name: string | null;
  email: string;
  role: string;
};

type MessageComposerProps = {
  recipients: RecipientOption[];
};

export default function MessageComposer({
  recipients,
}: MessageComposerProps) {
  const router = useRouter();
  const [recipientId, setRecipientId] = useState("");
  const [visibility, setVisibility] = useState<"PUBLIC" | "MEMBERS">("PUBLIC");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const response = await fetch("/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        recipientId,
        visibility,
      }),
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setLoading(false);

    if (!response.ok) {
      setError(data?.error ?? "Viestin lähetys epäonnistui.");
      return;
    }

    setText("");
    setRecipientId("");
    setVisibility("PUBLIC");
    router.refresh();
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="recipientId">Vastaanottaja</label>
        <select
          id="recipientId"
          onChange={(event) => setRecipientId(event.target.value)}
          value={recipientId}
        >
          <option value="">Valitse vastaanottaja</option>
          {recipients.map((recipient) => (
            <option key={recipient.id} value={recipient.id}>
              {recipient.name || recipient.email} ({recipient.role})
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="visibility">Näkyvyys</label>
        <select
          id="visibility"
          onChange={(event) => setVisibility(event.target.value as "PUBLIC" | "MEMBERS")}
          value={visibility}
        >
          <option value="PUBLIC">PUBLIC</option>
          <option value="MEMBERS">MEMBERS</option>
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="message-text">Viesti</label>
        <textarea
          id="message-text"
          onChange={(event) => setText(event.target.value)}
          placeholder="Kirjoita viesti tähän..."
          value={text}
        />
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      <button className="nav-button" disabled={loading} type="submit">
        {loading ? "Lähetetään..." : "Lähetä viesti"}
      </button>
    </form>
  );
}
