import { useState, useEffect, useRef, useCallback } from 'react'

function playBoom() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(90, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.35)
    gain.gain.setValueAtTime(0.28, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45)
    osc.start()
    osc.stop(ctx.currentTime + 0.45)
  } catch (e) {}
}

const starData = Array.from({ length: 160 }, (_, i) => ({
  id: i,
  size: Math.random() * 2.5 + 0.5,
  left: Math.random() * 100,
  top: Math.random() * 100,
  dur: (Math.random() * 2 + 1.5).toFixed(1),
  delay: (Math.random() * 3).toFixed(1),
  minOp: (Math.random() * 0.3 + 0.1).toFixed(2),
}))

function Stars() {
  return (
    <div className="sky fixed inset-0">
      {starData.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            width: s.size,
            height: s.size,
            left: `${s.left}%`,
            top: `${s.top}%`,
            '--dur': `${s.dur}s`,
            '--min-op': s.minOp,
            opacity: s.minOp,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

function BatSVG() {
  return (
    <svg className="bat-wing" viewBox="0 0 44 22" width="44" height="22" fill="#15082a">
      <ellipse cx="22" cy="14" rx="5.5" ry="4.5" />
      <path d="M22 13 Q11 4 2 9 Q9 11 13 15 Q16 17 22 13" />
      <path d="M22 13 Q33 4 42 9 Q35 11 31 15 Q28 17 22 13" />
      <ellipse cx="19" cy="9" rx="1.5" ry="2" fill="#2d0d50" />
      <ellipse cx="25" cy="9" rx="1.5" ry="2" fill="#2d0d50" />
    </svg>
  )
}

function Bats() {
  const [bats, setBats] = useState([])
  useEffect(() => {
    let id = 0
    const spawn = () => {
      setBats((b) => [
        ...b.slice(-5),
        {
          id: id++,
          top: Math.random() * 60 + 5,
          dur: (Math.random() * 12 + 10).toFixed(1),
        },
      ])
    }
    spawn(); spawn(); spawn()
    const t = setInterval(spawn, 4500)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 2 }}>
      {bats.map((b) => (
        <div
          key={b.id}
          className="bat-fly"
          style={{ top: `${b.top}%`, '--fly-dur': `${b.dur}s`, opacity: 0.65 }}
        >
          <BatSVG />
        </div>
      ))}
    </div>
  )
}

function Sparks({ sparks }) {
  return (
    <>
      {sparks.map((s) => (
        <div
          key={s.id}
          className="spark"
          style={{
            left: s.x,
            top: s.y,
            background: s.color,
            '--tx': `${s.tx}px`,
            '--ty': `${s.ty}px`,
          }}
        />
      ))}
    </>
  )
}

const wfBars = Array.from({ length: 22 }, () => ({
  h: Math.random() * 28 + 6,
  d: (Math.random() * 0.5 + 0.3).toFixed(2),
  delay: (Math.random() * 0.4).toFixed(2),
}))

function Waveform() {
  return (
    <div className="flex items-center justify-center gap-1 my-3" style={{ height: 42 }}>
      {wfBars.map((b, i) => (
        <div
          key={i}
          className="wave-bar"
          style={{ '--h': `${b.h}px`, '--d': `${b.d}s`, animationDelay: `${b.delay}s`, height: 6 }}
        />
      ))}
    </div>
  )
}

function Cover({ onOpen, fading }) {
  return (
    <div
      className={`fixed inset-0 flex items-center justify-center cursor-pointer select-none ${fading ? 'cover-fade' : ''}`}
      style={{ zIndex: 10 }}
      onClick={onOpen}
    >
      <div className="envelope-float flex flex-col items-center gap-5">
        <div className="caveat text-3xl font-bold tracking-wide" style={{ color: '#e8d5b0', textShadow: '0 2px 12px rgba(0,0,0,0.8)' }}>
          Surat dari Dimas ✉️
        </div>

        <div className="envelope relative rounded-md overflow-hidden" style={{ width: 280, height: 190 }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, borderLeft: '140px solid transparent', borderRight: '140px solid transparent', borderTop: '95px solid #b0a898', zIndex: 2 }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, borderLeft: '155px solid transparent', borderRight: '155px solid transparent', borderBottom: '110px solid #bfb8a8' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, borderBottom: '110px solid #c4bda8', borderRight: '130px solid transparent' }} />
          <div style={{ position: 'absolute', bottom: 0, right: 0, borderBottom: '110px solid #c4bda8', borderLeft: '130px solid transparent' }} />
          <div className="caveat font-bold text-lg absolute flex items-center justify-center" style={{ width: 38, height: 38, borderRadius: '50%', background: '#8b5e3c', color: '#f5e6c8', top: '50%', left: '50%', transform: 'translate(-50%, -18%)', zIndex: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
            D
          </div>
        </div>

        <div className="caveat text-base pulse-hint" style={{ color: 'rgba(220,200,160,0.8)' }}>
          tekan di mana aja untuk buka
        </div>
      </div>
    </div>
  )
}

function Paper({ children, onTap, tapHint }) {
  return (
    <div
      className="paper relative overflow-y-auto page-in"
      onClick={onTap}
      style={{ cursor: onTap ? 'pointer' : 'default' }}
    >
      <div className="paper-lines" />
      <div className="margin-line" />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </div>

      {tapHint && (
        <p className="caveat text-xs text-center pulse-hint mt-4" style={{ color: '#9a8a7a' }}>
          (tekan di mana aja untuk lanjut)
        </p>
      )}
    </div>
  )
}

function NavBtn({ onClick }) {
  return (
    <button
      className="nav-btn font-sans font-bold"
      onClick={(e) => { e.stopPropagation(); onClick() }}
    >
      ›
    </button>
  )
}

function PageNum({ cur, total }) {
  return (
    <div className="caveat text-sm absolute" style={{ bottom: 16, left: '50%', transform: 'translateX(-50%)', color: '#9a8a7a' }}>
      {cur} / {total}
    </div>
  )
}

function LBtn({ children, onClick, variant = 'outline', style = {}, ...rest }) {
  const variants = {
    outline: { background: 'transparent', borderColor: '#8b5e3c', color: '#5a3a2a' },
    primary: { background: '#8b5e3c', borderColor: '#8b5e3c', color: '#f5e6c8' },
    danger:  { background: 'transparent', borderColor: '#c0392b', color: '#c0392b' },
  }
  return (
    <button
      className="letter-btn font-sans font-medium text-sm"
      style={{ ...variants[variant], ...style, padding: '8px 12px', borderRadius: '6px', borderWidth: '1px' }}
      onClick={(e) => { e.stopPropagation(); onClick(e) }}
      {...rest}
    >
      {children}
    </button>
  )
}

function Tape({ style = {} }) {
  return <div className="tape" style={style} />
}


function Page1({ next }) {
  return (
    <Paper onTap={next} tapHint>
      <Tape style={{ position: 'absolute', top: -10, left: 28, transform: 'rotate(-3deg)' }} />
      <Tape style={{ position: 'absolute', top: -10, right: 28, transform: 'rotate(3deg)' }} />

      <div className="caveat text-sm text-right mb-2" style={{ color: '#8a7a6a' }}>
        Dari dimas dengan secangkir kopinya
      </div>
      <h1 className="dm-serif text-2xl mb-4" style={{ color: '#3a2a1a', lineHeight: 1.25 }}>
        Dear Nanad
      </h1>
      <div className="lora leading-relaxed" style={{ color: '#3a2d20', fontSize: 15.5 }}>
        <p className="mb-3">Hii...</p>
        <p className="mb-3">
          Sebelumnya maaf aku bikinnya lama bgt, jujur ini kukira simple ternyata agak ribet
        </p>
        <p className="mb-3">
          Jadi aku tetep bikin walaupun hari ini aku sibuk banget.{' '}
          <span className="highlight">Dan ini khusus buat kamu.</span>
        </p>
        <p className="mb-3">
          Ada hal yang aku tulis dan aku tanyain ke kamu. Dan semoga ini bisa nebus kesalahanku kemarin yang bikin mood aku ga stabil, hmm.
        </p>
      </div>
      <PageNum cur={1} total={8} />
    </Paper>
  )
}

function Page2({ next, muted, onMute }) {
  return (
    <Paper>
      <div className="lora leading-relaxed mb-3" style={{ color: '#3a2d20', fontSize: 15.5 }}>
        <p className="mb-3">
          Btw kamu ga lagi dengerin backsoundnya kan? wkwk{' '}
          <span style={{ display: 'inline-block', animation: 'heartFloat 1s ease-in-out infinite', fontSize: 20 }}>🎵</span>
        </p>
        <p className="mb-3">
          Aku tau suaraku ga se sop spoken bang when, aksen englais ku engga se fasih jefry pang, kalau ikut indonesian idol pun paling diusir satpam duluan, tapi setidaknya ini cuma buat kamu wkwk😅.
        </p>
        <p className="mb-3">
          Tapi ini ada tombol mute kalau kamu kurang suka :)
        </p>
      </div>
      <Waveform />
      <div className="text-center mt-2">
        <button
          className="mute-btn font-sans font-medium text-sm inline-flex items-center gap-2"
          onClick={(e) => { e.stopPropagation(); onMute() }}
        >
          {muted ? '🔇' : '🔊'} {muted ? 'Tombol Unmute' : 'Tombol Mute'}
        </button>
        <p className="caveat text-xs mt-2 pulse-hint" style={{ color: '#9a8a7a' }}>
          (note : gatau caranya buat mute, jadi kamu mute sendiri ya akowkoawo)
        </p>
      </div>
      <NavBtn onClick={next} />
      <PageNum cur={2} total={8} />
    </Paper>
  )
}

function Page3({ next }) {
  return (
    <Paper>
      <h1 className="dm-serif text-2xl mb-4" style={{ color: '#3a2a1a' }}>
        Soal lagunya
      </h1>
      <div className="lora leading-relaxed" style={{ color: '#3a2d20', fontSize: 15.5 }}>
        <p className="mb-3">
          Jadi aku nyanyiin lagunya Bryan Addams yang judulnya Please Forgive Me
          . Dan funfact ini lagu favorit ibuku waktu masih SMA. Dulu ibuku sering nyanyiin dan aku jadi lumayan hafal liriknya walau ibarat turnitin 0%
        </p>
        <p className="mb-3">
          Gatau kenapa aku milih nyanyi lagu ini padahal ga terlalu relate, tapi next kamu bisa rikues aku mau nyanyi apa walau aku yakin kamu nyuruh aku buat diem aja wkwk
        </p>
      </div>
      <NavBtn onClick={next} />
      <PageNum cur={3} total={8} />
    </Paper>
  )
}

function Page4({ next, addSparks }) {
  const [exploded, setExploded] = useState({})

  const doExplode = (key, e) => {
    e.stopPropagation()
    if (exploded[key]) return
    setExploded((prev) => ({ ...prev, [key]: 'shake' }))
    const rect = e.currentTarget.getBoundingClientRect()
    addSparks(rect.left + rect.width / 2, rect.top + rect.height / 2)
    playBoom() 
    setTimeout(() => setExploded((prev) => ({ ...prev, [key]: 'pop' })), 500)
    setTimeout(() => setExploded((prev) => ({ ...prev, [key]: 'gone' })), 820)
  }

  const options = [
    { key: 'a', label: 'Pertama', isCorrect: true },
    { key: 'b', label: 'Kedua' },
    { key: 'c', label: 'Ketiga' },
    { key: 'd', label: 'Keempat' },
    { key: 'e', label: 'Kelima' },
    { key: 'f', label: 'Udah Engga😢', isDanger: true },
  ]

  return (
    <Paper>
      <div className="lora leading-relaxed mb-3" style={{ color: '#3a2d20', fontSize: 15.5 }}>
        <p className="mb-2">
          Jadi sebenarnya waktu itu aku lg pusing kepikiran tugas, dan kalau aku lagi pusing itu jadi sensian. aku masi ada 5 projek dan di presentasiin minggu depan semua. Jadi kuakuin aku yg salah waktu itu tiba tiba ngilang ninggalin kamu :(. Janji next aku bakal lebih kontrol diriku. 
        </p>
        <p className="mb-2">
          Dan waktu itu aku sedih kenapa aku jadi cowo yang ketiga, mana yang kedua dikosongi wkwk, tapi aku udah ga permasalahin itu dan malah ketawa kalo keinget. Tapi sekarang mau aku ga masuk di urutan cowo kamu juga gapapa, yang penting kamu maafin aku
        </p>

         <p className="mb-2">
          Btw sekarang aku jadi yg keberapa? turun tahta apa emang udah ga masuk ranking🤔
        </p>
        <p className="caveat text-lg" style={{ color: '#8b5e3c' }}>(be honest!)</p>
      </div>
      <div className="flex flex-wrap gap-2 mt-2 justify-center">
        {options.map((opt) => {
          if (exploded[opt.key] === 'gone') return null
          const animClass =
            exploded[opt.key] === 'shake'
              ? 'explode-shake'
              : exploded[opt.key] === 'pop'
              ? 'explode-pop'
              : ''
          if (opt.isCorrect) {
            return (
              <LBtn
                key={opt.key}
                variant="primary"
                onClick={() => next()}
                className={animClass}
                style={{ flex: 1, minWidth: 110 }}
              >
                {opt.label}
              </LBtn>
            )
          }
          return (
            <LBtn
              key={opt.key}
              variant={opt.isDanger ? 'danger' : 'outline'}
              onClick={(e) => doExplode(opt.key, e)}
              className={animClass}
              style={{ flex: 1, minWidth: 110 }}
            >
              {opt.label}
            </LBtn>
          )
        })}
      </div>
      <PageNum cur={4} total={8} />
    </Paper>
  )
}

function Page5({ next }) {
  return (
    <Paper onTap={next} tapHint>
      
      <div className="lora leading-relaxed" style={{ color: '#3a2d20', fontSize: 15.5 }}>
        <p className="mb-3">Seriusann😯</p>
        <p className="mb-3">Jujur aku ga espek....</p>
        <p className="mb-3">Makasii ya udah lebih percaya sama aku</p>
        <p>
          wkwkwk, jangan bete lagi plis, cuma bercandaa
        </p>
      </div>
      <PageNum cur={5} total={8} />
    </Paper>
  )
}

function Page6({ next }) {
  const [runCount, setRunCount] = useState(0)
  const [btnPos, setBtnPos] = useState({ position: 'relative' })
  const containerRef = useRef(null)

  const handleRunaway = useCallback(
    (e) => {
      e.stopPropagation()
      const c = containerRef.current
      if (!c || runCount >= 10) return
      const cr = c.getBoundingClientRect()
      const nx = Math.random() * (cr.width - 160)
      const ny = Math.random() * 40 - 10
      setBtnPos({ position: 'absolute', left: nx, top: ny, transition: 'all 0.25s ease', zIndex: 5 })
      setRunCount((r) => r + 1)
    },
    [runCount]
  )

  return (
    <Paper>
      <h1 className="dm-serif text-2xl mb-4" style={{ color: '#3a2a1a' }}>
        Jadi... aku minta maaf.
      </h1>
      <div className="lora leading-relaxed mb-4" style={{ color: '#3a2d20', fontSize: 15.5 }}>
        <p className="mb-3">
          Dengan sepenuh hati, dengan semua hal yang ada di web ini,
          dengan lagu yang aku nyanyiin sendiri —
        </p>
        <p className="dm-serif italic text-xl mb-3" style={{ color: '#3a2a1a' }}>
          Aku minta maaf yaa.
        </p>
        <p>Kamu mau engga maafin aku?</p>
      </div>
      <div
        ref={containerRef}
        className="relative flex gap-3 mt-4"
        style={{ minHeight: 60, alignItems: 'flex-start' }}
      >
        <LBtn variant="primary" onClick={() => next()}>
          💚 Dimaafin
        </LBtn>
        {runCount < 10 ? (
          <div style={btnPos}>
            <LBtn variant="danger" onClick={handleRunaway} onMouseOver={handleRunaway}>
              ❌ Engga Dimaafin
            </LBtn>
          </div>
        ) : (
          <span className="font-sans font-medium text-sm self-center" style={{ color: '#c0392b' }}>
            Tombol sedang dalam perbaikan
          </span>
        )}
      </div>
      <PageNum cur={6} total={8} />
    </Paper>
  )
}

function Page7({ next }) {
  return (
    <Paper>
      <h1 className="dm-serif text-2xl mb-4" style={{ color: '#3a2a1a' }}>
        Yeyyy Makasii! 
      </h1>
      <div className="lora leading-relaxed" style={{ color: '#3a2d20', fontSize: 15.5 }}>
        <p className="mb-3">Aku tau kamu orangnya emang pemaaf dan baik hati! Dan aku tau dari awal kamu pasti maafin aku kok.</p>
        <p className="mb-3">
          Btw tombolnya tadi normal kan?
        </p>
        <p className="mb-3">
          Anyway,{' '}
          <span className="highlight">Makasii udah mau baca sampai sini.</span>{' '}
          Makasih udah mau liat website yang ga keliatan kaya website ini, lebih kaya ppt canva.
        </p>
        
        <p className="caveat text-xl" style={{ color: '#8b5e3c' }}>Makasih udah ada di dunia ini :)</p>
      </div>
      <div className="text-center text-3xl tracking-widest mt-3">🌟💫✨🌟💫</div>
      <NavBtn onClick={next} />
      <PageNum cur={7} total={8} />
    </Paper>
  )
}

function Page8({ next }) {
  return (
    <Paper>
      <h1 className="dm-serif italic text-xl mb-4" style={{ color: '#3a2a1a' }}>
        Oh iyaa, satu hal lagi...
      </h1>
      <div className="lora leading-relaxed" style={{ color: '#3a2d20', fontSize: 15.5 }}>
        <p className="mb-3">
          Aku juga minta maaf karena web ini nyebelin
        </p>
        
        <p className="mb-3">I Know its annoying.</p>
        <p className="mb-3">
          Tapi alasan kenapa aku bikin ini itu biar kamu senyum
        </p>
        <p>Karena aku gak bisa liat kamu bete. Apalagi karena aku yang bikin kamu bete</p>
        <p>Dan kita udah ga chattingan 2 hari, rasanya aneh </p>

      </div>
      <NavBtn onClick={next} />
      <PageNum cur={8} total={8} />
    </Paper>
  )
}

function Page9() {
  return (
    <Paper>
      <Tape style={{ position: 'absolute', top: -10, left: 28, transform: 'rotate(-3deg)' }} />
      <Tape style={{ position: 'absolute', top: -10, right: 28, transform: 'rotate(3deg)' }} />

      <div className="caveat text-sm mb-1" style={{ color: '#8a7a6a' }}>
        Last dari aku
      </div>
      <h1 className="dm-serif text-2xl mb-4" style={{ color: '#3a2a1a' }}>Penutup.</h1>
      <div className="lora leading-relaxed" style={{ color: '#3a2d20', fontSize: 15.5 }}>
        <p className="mb-3">
          Aku harap setelah baca ini, kamu bisa senyum dikit. Walaupun cuma senyum tipis.
          Walaupun sambil mikir kalo aku udah kena.
        </p>
        <p className="mb-3">Yang penting betenya berkurang, aku harap kaya gitu.</p>
        <p className="mb-3">
          Dan kalau menurutmu ini masih kurang aku masih ada. Walau kedepannya aku bakal lebih sibuk lagi tapi pasti ada kok waktu buat kamu wkwk🐊.
        </p>
        <p className="mb-3">
          I miss u
        </p>
      </div>
      <div className="mt-5">
        <div className="caveat text-2xl" style={{ color: '#5a3a2a' }}>
          With all my heart, 
        </div>
        <div className="caveat" style={{ fontSize: 40, color: '#3a2a1a' }}>Dimass</div>
      </div>
    </Paper>
  )
}

const PAGES = [null, Page1, Page2, Page3, Page4, Page5, Page6, Page7, Page8, Page9]

export default function App() {
  const [phase, setPhase] = useState('cover') // 'cover' | 'letter'
  const [coverFading, setCoverFading] = useState(false)
  const [page, setPage] = useState(1)
  const [muted, setMuted] = useState(false)
  const [sparks, setSparks] = useState([])
  
  const [isWaiting, setIsWaiting] = useState(false)
  const [pageFading, setPageFading] = useState(false)
  
  const audioRef = useRef(null)
  const sparkId = useRef(0)

  const openLetter = () => {
    if (isWaiting) return 
    setIsWaiting(true)
    setCoverFading(true)
    audioRef.current?.play().catch(() => {})
    
    setTimeout(() => {
      setPhase('letter')
      setIsWaiting(false)
    }, 2000)
  }

  const next = () => {
    if (isWaiting || page >= 9) return 
    setIsWaiting(true)
    setPageFading(true) 
    setTimeout(() => {
      setPage((p) => Math.min(p + 1, 9))
      setPageFading(false) 
      setIsWaiting(false)
    }, 2000)
  }

  const toggleMute = () => {
    setMuted((m) => {
      if (audioRef.current) audioRef.current.muted = !m
      return !m
    })
  }

  const addSparks = (x, y) => {
    const colors = ['#e74c3c', '#f39c12', '#f1c40f', '#e67e22', '#ff6b6b']
    const newSparks = Array.from({ length: 10 }, () => ({
      id: sparkId.current++,
      x,
      y,
      color: colors[Math.floor(Math.random() * colors.length)],
      tx: Math.random() * 100 - 50,
      ty: Math.random() * 100 - 50,
    }))
    setSparks((s) => [...s, ...newSparks])
    setTimeout(
      () => setSparks((s) => s.filter((sp) => !newSparks.find((ns) => ns.id === sp.id))),
      700
    )
  }

  const CurrentPage = PAGES[page]

  return (
    <div className="fixed inset-0" style={{ fontFamily: "'Lora', serif" }}>
      <Stars />
      <Bats />

      <audio ref={audioRef} loop>
        <source src="/lagu.mp3" type="audio/mpeg" />
      </audio>

      {/* Sparks */}
      <Sparks sparks={sparks} />

      {/* Cover */}
      {phase === 'cover' && <Cover onOpen={openLetter} fading={coverFading} />}

      {/* Letter */}
      {phase === 'letter' && (
        <div 
          className="fixed inset-0 flex items-center justify-center" 
          style={{ 
            zIndex: 20,
            opacity: pageFading ? 0 : 1, 
            transition: 'opacity 0.6s ease-in-out',
            pointerEvents: isWaiting ? 'none' : 'auto' 
          }}
        >
          {CurrentPage && (
            <CurrentPage
              key={page}
              next={next}
              muted={muted}
              onMute={toggleMute}
              addSparks={addSparks}
            />
          )}
        </div>
      )}
    </div>
  )
}