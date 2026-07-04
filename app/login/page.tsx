import LoginForm from "@/app/login/LoginForm";

type LoginPageProps = {
  searchParams: Promise<{
    callbackUrl?: string;
    reason?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl ?? "/projects";
  const timedOut = params.reason === "inactive";

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card" style={{ maxWidth: 640, margin: "0 auto" }}>
          <h1 className="page-title">Kirjaudu sisään</h1>
          <p className="page-lead">
            Kirjautumisen jälkeen pääset projekti-, tiimi-, profiili- ja viestinäkymiin.
          </p>

          {timedOut ? (
            <p className="warning-text">
              Istunto suljettiin automaattisesti käyttämättömyyden vuoksi. Kirjaudu sisään uudelleen jatkaaksesi.
            </p>
          ) : null}

          <LoginForm callbackUrl={callbackUrl} />
        </section>
      </div>
    </main>
  );
}
