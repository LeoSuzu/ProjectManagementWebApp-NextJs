export default function HomePage() {
  return (
    <main className="page-section">
      <div className="shell">
        <section className="hero">
          <p className="status-badge">Kesäprojektihallinta</p>
          <h1>Tervetuloa hallitsemaan projekteja, tiimejä ja käyttäjiä yhdestä paikasta</h1>
          <p className="page-lead">
            Sovelluksessa voit seurata projekteja, tarkastella tiimejä, nähdä omat
            projektisi ja hallita käyttäjätietoja roolien mukaan. Tarkoitus on pitää
            kesäprojektien arki kasassa ilman irrallisia tiedostoja ja sekavia listoja.
          </p>
        </section>

        <section className="card-grid">
          <article className="card">
            <h2>Kirjautuminen</h2>
            <p className="muted">
              Käyttäjä kirjautuu sisään omilla tunnuksillaan ja näkee sen jälkeen
              juuri ne näkymät, joihin hänellä on oikeus roolinsa perusteella.
            </p>
          </article>

          <article className="card">
            <h2>Projektit</h2>
            <p className="muted">
              Projekteille on oma listaus, yksityiskohtainen näkymä ja lomake uuden
              projektin luomiseen. Jokaiselle projektille voi tallentaa kuvauksen,
              tilan ja linkin lisämateriaaleihin.
            </p>
          </article>

          <article className="card">
            <h2>Tiimit</h2>
            <p className="muted">
              Tiimit kokoavat projektipäällikön, jäsenet ja mahdollisen liitetyn
              projektin yhteen näkymään. Tiimien kautta näkee nopeasti kuka tekee mitäkin.
            </p>
          </article>

          <article className="card">
            <h2>Profiili</h2>
            <p className="muted">
              Omalta profiilisivulta näet perustietosi ja roolisi. Omat projektit
              -näkymä kokoaa kaikki projektit, joissa olet mukana jäsenenä tai luojana.
            </p>
          </article>

          <article className="card">
            <h2>Viestit</h2>
            <p className="muted">
              Käyttäjät voivat lähettää toisilleen viestejä suoraan sovelluksessa.
              Viestin näkyvyys voidaan rajata julkiseksi tai vain projektin jäsenille,
              jolloin tiimisisäinen viestintä pysyy hallinnassa.
            </p>
          </article>

          <article className="card">
            <h2>Tehtävät</h2>
            <p className="muted">
              Projekteihin liitetään tehtäviä, joille voi asettaa vastuuhenkilön ja
              seurata etenemistä tilalla: tekemättä, työn alla tai valmis. Omat tehtävät
              -näkymä kokoaa kaikki sinulle osoitetut tehtävät yhteen paikkaan.
            </p>
          </article>

          <article className="card">
            <h2>Hallinta</h2>
            <p className="muted">
              Admin-käyttäjä voi hallita käyttäjiä, projekteja, tiimejä ja tehtäviä
              omasta hallintanäkymästään ilman että kaikkea tarvitsee tehdä suoraan tietokantaan.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
