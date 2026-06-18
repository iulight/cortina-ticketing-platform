import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

function HomePage() {
  const navigate = useNavigate()

  const figures = [
    {
      label: '[01]',
      src: '/home/portal.jpg',
      alt: 'Portal',
    },
    {
      label: '[02]',
      src: '/home/demo.jpg',
      alt: 'Demo',
    },
    {
      label: '[03]',
      src: '/home/event.jpg',
      alt: 'Public la spectacol',
    },
  ]

  const benefits = [
    {
      number: '01',
      title: 'Administrare centralizata',
      text: 'Evenimentele, salile, locurile si preturile sunt gestionate din acelasi portal.',
    },
    {
      number: '02',
      title: 'Pagina publica proprie',
      text: 'Institutia isi pastreaza identitatea si poate trimite publicul direct spre programul sau.',
    },
    {
      number: '03',
      title: 'Bilete digitale cu QR',
      text: 'Biletele sunt generate automat si pot fi trimise spectatorilor pe email.',
    },
    {
      number: '04',
      title: 'Control la intrare',
      text: 'Codurile QR pot fi scanate rapid pentru validarea biletelor la acces.',
    },
  ]

  return (
    <div className="dt-shell dt-landing-shell">
      <Navbar />

      <main className="dt-art-page">
        <section className="dt-art-hero">
          <div className="dt-art-title-row">
            <h1>Cortina</h1>
          </div>

          <div className="dt-art-statement">
            <p>Bilete digitale pentru institutii culturale.</p>
            <button onClick={() => navigate('/register')}>Creeaza portal</button>
          </div>

          <div className="dt-art-collage">
            {figures.map((figure) => (
              <figure key={figure.label}>
                <img src={figure.src} alt={figure.alt} />
                <figcaption>{figure.label}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="dt-art-section">
          <div className="dt-art-index">01</div>
          <div>
            <h2>Control pentru institutie.</h2>
            <p>
              Cortina este o platforma de ticketing pentru institutii culturale care vor sa isi
              gestioneze singure programul, salile, locurile, preturile si biletele digitale.
              Fluxul este gandit pentru administratori, dar ramane simplu pentru spectatori.
            </p>
            <button className="dt-link-action" onClick={() => navigate('/demo')}>
              Demo public
            </button>
          </div>
        </section>

        <section className="dt-art-split">
          <div className="dt-art-index">02</div>
          <div>
            <h2>Flux de bilete.</h2>
            <p>
              De la publicarea spectacolului pana la scanarea biletului, institutia pastreaza
              controlul asupra experientei si datelor operationale.
            </p>
          </div>

          <div className="dt-spec-grid">
            {benefits.map((benefit) => (
              <div key={benefit.title}>
                <span>{benefit.number}</span>
                <strong>{benefit.title}</strong>
                <p>{benefit.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="dt-art-section reversed">
          <div className="dt-art-index">03</div>
          <div>
            <h2><span className="dt-cortina-word">Cortina</span> ramane produsul. Institutia primeste propria vitrina.</h2>
          </div>
          <div className="dt-product-preview">
            <img
              src="/home/qrcode.jpg"
              alt="Pagina publica pentru spectacole"
            />
            <div>
              <button onClick={() => navigate('/demo')}>Vezi demo public</button>
            </div>
          </div>
        </section>

        <section id="contact" className="dt-art-contact">
          <div>
            <span>04</span>
            <h2>Portalul institutiei.</h2>
            <p>
              Spatiul de lucru pentru echipa administrativa: creare evenimente, configurare sala,
              setare preturi, urmarire rezervari si validare bilete.
            </p>
          </div>
          <button onClick={() => navigate('/login')}>Portal institutie</button>
        </section>
      </main>

      <footer className="dt-footer">
        <div className="dt-brand compact">
          <span className="dt-brand-title">Cortina</span>
        </div>
        <p>2026 / Ticketing cultural pentru institutii</p>
      </footer>
    </div>
  )
}

export default HomePage
