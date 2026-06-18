import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import API from '../api'
import Navbar from '../components/Navbar'

function ScanPage() {
  const [result, setResult] = useState(null)
  const [ticketError, setTicketError] = useState(null)
  const [cameraError, setCameraError] = useState(null)
  const [isScanning, setIsScanning] = useState(false)
  const scannerRef = useRef(null)
  const processingRef = useRef(false)

  const formatEventDate = (eventDate) =>
    new Intl.DateTimeFormat('ro-RO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Europe/Chisinau',
    }).format(new Date(eventDate))

  const formatEventTime = (eventDate) =>
    new Intl.DateTimeFormat('ro-RO', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Europe/Chisinau',
    }).format(new Date(eventDate))

  const stopScanner = async () => {
    const scanner = scannerRef.current
    if (!scanner) return

    try {
      if (scanner.isScanning) await scanner.stop()
      scanner.clear()
    } catch {
      // Camera may already be stopped after a successful scan.
    } finally {
      scannerRef.current = null
      setIsScanning(false)
    }
  }

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current
      if (!scanner) return

      if (scanner.isScanning) {
        scanner.stop().catch(() => {}).finally(() => scanner.clear())
      } else {
        scanner.clear()
      }
      scannerRef.current = null
    }
  }, [])

  const handleDecodedTicket = async (decodedText) => {
    if (processingRef.current) return
    processingRef.current = true
    await stopScanner()

    try {
      const response = await API.get(`/tickets/verify/${encodeURIComponent(decodedText)}`)
      setResult(response.data)
    } catch (err) {
      setTicketError(err.response?.data?.message || 'Bilet invalid.')
    } finally {
      processingRef.current = false
    }
  }

  const startScanner = async () => {
    if (scannerRef.current || isScanning) return

    setResult(null)
    setTicketError(null)
    setCameraError(null)

    try {
      const scanner = new Html5Qrcode('qr-reader')
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: (width, height) => {
            const size = Math.min(width, height, 280)
            return { width: size, height: size }
          },
        },
        handleDecodedTicket,
        () => {},
      )
      setIsScanning(true)
    } catch (err) {
      scannerRef.current?.clear()
      scannerRef.current = null
      setIsScanning(false)
      setCameraError(
        err?.message ||
          'Camera nu a putut fi pornita. Verifica permisiunea camerei in browser.',
      )
    }
  }

  const scanAnotherTicket = () => {
    setResult(null)
    setTicketError(null)
    setCameraError(null)
  }

  return (
    <div className="dt-shell">
      <Navbar />

      <section className="dt-scan-hero">
        <div className="dt-scan-hero-inner">
          <p className="dt-kicker">Control acces</p>
          <h1>Scanare bilete</h1>
          <p>Scaneaza codul QR de pe bilet pentru validarea accesului la eveniment.</p>
        </div>
      </section>

      <main className="dt-scan-main">
        <section className={`dt-scan-panel ${result || ticketError ? 'is-hidden' : ''}`}>
          <div className="dt-scan-panel-heading">
            <div>
              <p className="dt-kicker">Camera</p>
              <h2>Citeste codul QR</h2>
            </div>
            <span className={`dt-scan-status ${isScanning ? 'is-active' : ''}`}>
              {isScanning ? 'Camera activa' : 'Camera oprita'}
            </span>
          </div>

          <p className="dt-scan-instruction">
            Pozitioneaza codul QR in centrul cadrului. Scanarea se face automat.
          </p>

          <div className={`dt-scan-camera ${isScanning ? 'is-active' : ''}`}>
            <div id="qr-reader" />
            {!isScanning && (
              <div className="dt-scan-placeholder" aria-hidden="true">
                <span className="dt-scan-corners" />
                <p>Camera este oprita</p>
              </div>
            )}
          </div>

          {cameraError && <p className="dt-scan-camera-error">{cameraError}</p>}

          <div className="dt-scan-actions">
            {isScanning ? (
              <button className="dt-outline-button" type="button" onClick={stopScanner}>
                Opreste camera
              </button>
            ) : (
              <button className="dt-primary-action" type="button" onClick={startScanner}>
                Porneste camera
              </button>
            )}
          </div>
        </section>

        {result && (
          <section className="dt-scan-feedback is-valid">
            <p className="dt-kicker">Bilet valid</p>
            <h2>Acces permis</h2>
            <p>Cumparator: <strong>{result.buyerName}</strong></p>
            <h3>{result.eventTitle}</h3>
            {result.eventDate && (
              <div className="dt-scan-event-time">
                <span>Data <strong>{formatEventDate(result.eventDate)}</strong></span>
                <span>Ora <strong>{formatEventTime(result.eventDate)}</strong></span>
              </div>
            )}
            <p>Rand {result.rowLabel}, loc {result.seatNumber} · {result.zone}</p>
            <button className="dt-primary-action" type="button" onClick={scanAnotherTicket}>
              Scaneaza alt bilet
            </button>
          </section>
        )}

        {ticketError && (
          <section className="dt-scan-feedback is-invalid">
            <p className="dt-kicker">Verificare esuata</p>
            <h2>{ticketError}</h2>
            <p>Verifica daca biletul este corect si incearca din nou.</p>
            <button className="dt-primary-action" type="button" onClick={scanAnotherTicket}>
              Incearca din nou
            </button>
          </section>
        )}
      </main>
    </div>
  )
}

export default ScanPage
