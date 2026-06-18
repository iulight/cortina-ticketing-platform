import { useState } from 'react'
import { Stage, Layer, Rect, Text, Group } from 'react-konva'
import API from '../api'
import Navbar from '../components/Navbar'

const SEAT_SIZE = 30
const SEAT_GAP = 6
const OFFSET_X = 60
const OFFSET_Y = 60

function HallEditorPage() {
  const [rows, setRows] = useState(5)
  const [seatsPerRow, setSeatsPerRow] = useState(10)
  const [zones, setZones] = useState({})
  const [hallName, setHallName] = useState('')
  const [hallAddress, setHallAddress] = useState('')
  const [saved, setSaved] = useState(false)
  const theaterId = localStorage.getItem('theaterId')
  const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

  const getZone = (r, s) => zones[`${r}-${s}`] || (r < 2 ? 'VIP' : 'Parter')

  const toggleZone = (r, s) => {
    const key = `${r}-${s}`
    const current = getZone(r, s)
    setZones(prev => ({ ...prev, [key]: current === 'VIP' ? 'Parter' : 'VIP' }))
  }

  const getColor = (zone) => zone === 'VIP' ? 'var(--gold)' : 'var(--charcoal-light)'

  const saveHall = async () => {
    if (!theaterId) {
      alert('Trebuie să fii autentificat pentru a crea o sală.')
      return
    }

    try {
      const seatsData = []
      for (let r = 0; r < rows; r++) {
        for (let s = 0; s < seatsPerRow; s++) {
          seatsData.push({ row: r, seat: s, zone: getZone(r, s) })
        }
      }
      const token = localStorage.getItem('token')
      await API.post('/halls', {
        theaterId,
        name: hallName,
        address: hallAddress,
        rows,
        seatsPerRow,
        canvasData: { zones, seatsData }
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      alert(err.response?.data?.message || 'Eroare la salvare')
    }
  }

  const stageWidth = OFFSET_X + seatsPerRow * (SEAT_SIZE + SEAT_GAP) + 40
  const stageHeight = OFFSET_Y + rows * (SEAT_SIZE + SEAT_GAP) + 40

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ivory)' }}>
      <Navbar />

      <div style={{ background: 'var(--charcoal)', padding: '40px' }}>
        <p style={{ fontSize: '11px', letterSpacing: '2px', color: 'var(--gold)', textTransform: 'uppercase', marginBottom: '8px', fontFamily: 'Space Grotesk, sans-serif' }}>
          Configurare
        </p>
        <h1 style={{ fontSize: '32px', color: 'var(--white)', fontWeight: '400' }}>Editor sală</h1>
      </div>

      <div style={{ padding: '48px 40px', maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: '8px', padding: '28px', marginBottom: '28px' }}>
          <p style={{ fontSize: '11px', letterSpacing: '2px', color: 'var(--gold)', textTransform: 'uppercase', marginBottom: '20px', fontFamily: 'Space Grotesk, sans-serif' }}>
            Setări sală
          </p>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--charcoal-light)', display: 'block', marginBottom: '6px', fontFamily: 'Space Grotesk, sans-serif' }}>
                Nume sală
              </label>
              <input
                placeholder="ex: Sala Mare"
                value={hallName}
                onChange={e => setHallName(e.target.value)}
                style={{
                  padding: '10px 14px', border: '1px solid var(--border)', borderRadius: '4px',
                  fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif', background: 'var(--ivory)',
                  outline: 'none', width: '200px'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', color: 'var(--charcoal-light)', display: 'block', marginBottom: '6px', fontFamily: 'Space Grotesk, sans-serif' }}>
                Adresă sală
              </label>
              <input
                placeholder="ex: bd. Ștefan cel Mare 79"
                value={hallAddress}
                onChange={e => setHallAddress(e.target.value)}
                style={{
                  padding: '10px 14px', border: '1px solid var(--border)', borderRadius: '4px',
                  fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif', background: 'var(--ivory)',
                  outline: 'none', width: '240px'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', color: 'var(--charcoal-light)', display: 'block', marginBottom: '6px', fontFamily: 'Space Grotesk, sans-serif' }}>
                Rânduri
              </label>
              <input
                type="number"
                min={1}
                max={26}
                value={rows}
                onChange={e => setRows(Number(e.target.value))}
                style={{
                  padding: '10px 14px', border: '1px solid var(--border)', borderRadius: '4px',
                  fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif', background: 'var(--ivory)',
                  outline: 'none', width: '80px'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', color: 'var(--charcoal-light)', display: 'block', marginBottom: '6px', fontFamily: 'Space Grotesk, sans-serif' }}>
                Locuri/rând
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={seatsPerRow}
                onChange={e => setSeatsPerRow(Number(e.target.value))}
                style={{
                  padding: '10px 14px', border: '1px solid var(--border)', borderRadius: '4px',
                  fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif', background: 'var(--ivory)',
                  outline: 'none', width: '80px'
                }}
              />
            </div>

            <button
              onClick={saveHall}
              style={{
                padding: '10px 24px', background: 'var(--burgundy)', color: '#fff',
                border: 'none', borderRadius: '4px', cursor: 'pointer',
                fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif'
              }}
            >
              {saved ? '✅ Salvat!' : 'Salvează sala'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '16px', fontSize: '12px', fontFamily: 'Space Grotesk, sans-serif', color: 'var(--charcoal-light)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', background: 'var(--gold)', borderRadius: '2px' }}></div>
              <span>VIP</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', background: 'var(--charcoal-light)', borderRadius: '2px' }}></div>
              <span>Parter</span>
            </div>
            <span>Click pe loc pentru a schimba zona</span>
          </div>
        </div>

        <div style={{ background: 'var(--charcoal)', borderRadius: '8px', padding: '32px', overflow: 'auto' }}>
          <Stage width={stageWidth} height={stageHeight}>
            <Layer>
              {Array.from({ length: rows }, (_, r) => (
                <Group key={r}>
                  <Text
                    x={10}
                    y={OFFSET_Y + r * (SEAT_SIZE + SEAT_GAP) + SEAT_SIZE / 2 - 7}
                    text={rowLabels[r]}
                    fontSize={14}
                    fontStyle="bold"
                    fill="rgba(255,255,255,0.4)"
                  />
                  {Array.from({ length: seatsPerRow }, (_, s) => (
                    <Group key={s} onClick={() => toggleZone(r, s)}>
                      <Rect
                        x={OFFSET_X + s * (SEAT_SIZE + SEAT_GAP)}
                        y={OFFSET_Y + r * (SEAT_SIZE + SEAT_GAP)}
                        width={SEAT_SIZE}
                        height={SEAT_SIZE}
                        fill={getColor(getZone(r, s))}
                        cornerRadius={4}
                        stroke="rgba(255,255,255,0.2)"
                        strokeWidth={0.5}
                      />
                      <Text
                        x={OFFSET_X + s * (SEAT_SIZE + SEAT_GAP)}
                        y={OFFSET_Y + r * (SEAT_SIZE + SEAT_GAP) + 8}
                        width={SEAT_SIZE}
                        text={String(s + 1)}
                        fontSize={11}
                        align="center"
                        fill="rgba(255,255,255,0.3)"
                      />
                    </Group>
                  ))}
                </Group>
              ))}
              <Text
                x={OFFSET_X + (seatsPerRow * (SEAT_SIZE + SEAT_GAP)) / 2 - 30}
                y={15}
                text="SCENĂ"
                fontSize={14}
                fontStyle="bold"
                fill="rgba(255,255,255,0.2)"
              />
            </Layer>
          </Stage>
        </div>
      </div>
    </div>
  )
}

export default HallEditorPage
