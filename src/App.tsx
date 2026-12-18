import { FormEvent, useEffect, useState } from 'react'
import {
  ArrowDown, ArrowRight, BadgeCheck, Check, Clock3, Flame,
  HardHat, Mail, Menu, MessageCircle, Phone, ShieldCheck, Wrench, Waves,
  X, Droplets, Building2, MapPin, Upload, Trash2, LogOut, LockKeyhole,
} from 'lucide-react'
import { supabase } from './lib/supabase'

type SiteCopy = {
  heroEyebrow: string
  heroTitle: string
  heroText: string
  aboutTitle: string
  aboutText: string
  contactTitle: string
}

type Photo = {
  id: string
  title: string
  image_url: string
  image_path?: string
}

type Lead = {
  id: string
  name: string
  phone: string
  email: string | null
  service: string
  location: string | null
  message: string
  created_at: string
}

const defaultCopy: SiteCopy = {
  heroEyebrow: 'Trusted across Rwanda',
  heroTitle: 'Protection that works. Water that flows.',
  heroText: 'Reliable plumbing and fire protection systems, installed and maintained by a team that cares about getting every detail right.',
  aboutTitle: 'Built on trust. Delivered with care.',
  aboutText: 'ELIAS FIRE & PLUMBING LTD provides dependable plumbing and fire safety services for homes, hotels, offices, and commercial buildings. We are a registered company with TIN and EBM, serving clients countrywide with quality work completed on time.',
  contactTitle: 'Let’s get your project moving.',
}

const services = [
  { icon: Droplets, number: '01', title: 'Plumbing installation', text: 'Complete water supply, drainage, and sanitary ware for new builds and renovations.' },
  { icon: Wrench, number: '02', title: 'Plumbing repairs', text: 'Fast, careful repairs for leaks, blocked pipes, toilets, showers, and fittings.' },
  { icon: Waves, number: '03', title: 'Tanks & water pumps', text: 'Water tank and pump installation, servicing, and troubleshooting.' },
  { icon: Flame, number: '04', title: 'Fire fighting installation', text: 'Hydrants, hose reels, sprinklers, and fire suppression systems installed right.' },
  { icon: ShieldCheck, number: '05', title: 'Fire extinguishers', text: 'Supply, installation, inspection, and maintenance of fire extinguishers.' },
  { icon: Clock3, number: '06', title: 'Maintenance plans', text: 'Scheduled inspections and preventative maintenance for hotels and offices.' },
]

const samplePhotos: Photo[] = [
  { id: 'sample-1', title: 'Modern water installation', image_url: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=1000&q=85' },
  { id: 'sample-2', title: 'Commercial building systems', image_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85' },
  { id: 'sample-3', title: 'Quality work, built to last', image_url: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=85' },
]

const phoneNumbers = [
  { display: '0792 343 631', international: '+250792343631' },
  { display: '0733 669 908', international: '+250733669908' },
]
const adminEmail = 'eliasfireplumbing@gmail.com'
const basePath = import.meta.env.BASE_URL

function App() {
  const isAdminPage = window.location.pathname.replace(/\/+$/, '').endsWith('/admin')
  const [copy, setCopy] = useState(defaultCopy)
  const [photos, setPhotos] = useState<Photo[]>(samplePhotos)
  const [chatOpen, setChatOpen] = useState(false)

  useEffect(() => {
    if (!supabase || isAdminPage) return
    const client = supabase
    const loadSite = async () => {
      const [copyResult, photoResult] = await Promise.all([
        client.from('site_content').select('content').eq('id', 'main').maybeSingle(),
        client.from('work_photos').select('id,title,image_url,image_path').order('created_at', { ascending: false }),
      ])
      if (copyResult.error) console.error('Could not load website content:', copyResult.error.message)
      else if (copyResult.data?.content) setCopy({ ...defaultCopy, ...copyResult.data.content })
      if (photoResult.error) console.error('Could not load project photos:', photoResult.error.message)
      else setPhotos(photoResult.data ?? [])
    }
    void loadSite()
  }, [isAdminPage])

  if (isAdminPage) return <AdminPage />

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero" id="home">
          <div className="hero-image" aria-hidden="true" />
          <div className="hero-shade" aria-hidden="true" />
          <div className="container hero-content">
            <p className="eyebrow eyebrow-light"><span className="eyebrow-dot" />{copy.heroEyebrow}</p>
            <h1>{copy.heroTitle}</h1>
            <p className="hero-copy">{copy.heroText}</p>
            <div className="hero-actions">
              <a className="button button-red" href={`tel:${phoneNumbers[0].international}`}><Phone size={17} /> Call now</a>
              <a className="button button-glass" href={`https://wa.me/${phoneNumbers[0].international.replace('+', '')}`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp us</a>
              <a className="button button-text-light" href="#contact">Get a quote <ArrowRight size={17} /></a>
            </div>
            <div className="hero-note"><ShieldCheck size={18} /> Professional service. Countrywide coverage.</div>
          </div>
          <a className="hero-scroll" href="#about" aria-label="Scroll to About us"><ArrowDown size={18} /></a>
          <div className="hero-stamp"><span>FIRE</span><i /> <span>WATER</span><i /> <span>CARE</span></div>
        </section>

        <section className="trust-strip" aria-label="Company highlights">
          <div className="container trust-items">
            <span><BadgeCheck size={19} /> Registered company</span>
            <span><Building2 size={19} /> Homes & commercial</span>
            <span><HardHat size={19} /> Skilled professionals</span>
            <span><Clock3 size={19} /> On-time delivery</span>
          </div>
        </section>

        <section className="section about-section" id="about">
          <div className="container about-grid">
            <div className="about-visual">
              <div className="about-photo" role="img" aria-label="Technician working on plumbing equipment" />
              <div className="about-badge"><span className="badge-number">01</span><span>Safety first.<br />Every time.</span></div>
              <div className="about-blue-block" />
            </div>
            <div className="about-copy">
              <p className="eyebrow"><span className="eyebrow-dot" />About the company</p>
              <h2>{copy.aboutTitle}</h2>
              <p className="section-lead">{copy.aboutText}</p>
              <div className="about-points">
                <div><Check size={17} /><span>Registered with TIN and EBM</span></div>
                <div><Check size={17} /><span>Working countrywide across Rwanda</span></div>
                <div><Check size={17} /><span>Quality workmanship, completed on time</span></div>
              </div>
              <a className="text-link" href="#contact">Talk to our team <ArrowRight size={17} /></a>
            </div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-heading">
              <div><p className="eyebrow"><span className="eyebrow-dot" />What we do</p><h2>One team. Every essential system.</h2></div>
              <p>From the first pipe to the final safety check, we help keep your building running smoothly and protected.</p>
            </div>
            <div className="service-grid">
              {services.map(({ icon: Icon, number, title, text }) => (
                <article className="service-card" key={number}>
                  <div className="service-top"><span className="service-icon"><Icon size={22} /></span><span className="service-number">{number}</span></div>
                  <h3>{title}</h3><p>{text}</p>
                  <a href="#contact" aria-label={`Ask us about ${title}`}><ArrowRight size={18} /></a>
                </article>
              ))}
            </div>
            <p className="services-note"><Wrench size={18} /> Need something else? Ask us about related plumbing or fire safety work.</p>
          </div>
        </section>

        <section className="why-section">
          <div className="container why-grid">
            <div className="why-copy">
              <p className="eyebrow eyebrow-light"><span className="eyebrow-dot" />Why choose us</p>
              <h2>Good work is more than what you see.</h2>
              <p>We plan carefully, respect your property, and stand behind the systems we install and maintain.</p>
              <a className="button button-white" href="#contact">Start a conversation <ArrowRight size={17} /></a>
            </div>
            <div className="why-list">
              <div className="why-item"><span>01</span><div><h3>Reliable from day one</h3><p>Clear communication and dependable service at every stage.</p></div></div>
              <div className="why-item"><span>02</span><div><h3>Safety built in</h3><p>Fire and plumbing systems handled with care and attention to detail.</p></div></div>
              <div className="why-item"><span>03</span><div><h3>Made for your building</h3><p>Practical solutions for homes, hospitality, offices, and commercial sites.</p></div></div>
              <div className="why-item"><span>04</span><div><h3>There when you need us</h3><p>Maintenance support to help prevent issues before they disrupt your day.</p></div></div>
            </div>
          </div>
        </section>

        <section className="section work-section" id="work">
          <div className="container">
            <div className="section-heading">
              <div><p className="eyebrow"><span className="eyebrow-dot" />Our work</p><h2>Made to work. Built to last.</h2></div>
              <p>A few examples of the spaces and systems we work with. New project photos can be added by the site administrator.</p>
            </div>
            {photos.length ? <div className="gallery-grid">
              {photos.slice(0, 6).map((photo, index) => (
                <figure className={`gallery-card gallery-card-${index + 1}`} key={photo.id}>
                  <img src={photo.image_url} alt={photo.title} loading="lazy" />
                  <figcaption><span>{photo.title}</span><ArrowRight size={18} /></figcaption>
                </figure>
              ))}
            </div> : <div className="gallery-empty"><HardHat size={20} /><span>Project photos will be added here soon.</span></div>}
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="container contact-grid">
            <div className="contact-copy">
              <p className="eyebrow eyebrow-light"><span className="eyebrow-dot" />Contact us</p>
              <h2>{copy.contactTitle}</h2>
              <p>Tell us what you need. We’ll get back to you as soon as possible.</p>
              <div className="contact-details">
                <div className="contact-detail"><span className="contact-detail-icon"><MapPin size={19} /></span><div><small>Based in</small><strong>Kigali, Rwanda</strong><span>Serving clients countrywide</span></div></div>
                <div className="contact-detail"><span className="contact-detail-icon"><Phone size={19} /></span><div><small>Call or WhatsApp</small>{phoneNumbers.map((phone) => <a key={phone.international} href={`tel:${phone.international}`}>{phone.display}</a>)}</div></div>
                <div className="contact-detail"><span className="contact-detail-icon"><Mail size={19} /></span><div><small>Email</small><a href={`mailto:${adminEmail}`}>{adminEmail}</a></div></div>
              </div>
              <div className="contact-whatsapp">
                {phoneNumbers.map((phone) => <a key={phone.international} href={`https://wa.me/${phone.international.replace('+', '')}`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp {phone.display}</a>)}
              </div>
            </div>
            <QuoteForm />
          </div>
        </section>
      </main>
      <SiteFooter />
      <a className="floating-whatsapp" href={`https://wa.me/${phoneNumbers[0].international.replace('+', '')}`} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp"><MessageCircle size={25} /><span>WhatsApp us</span></a>
      <ChatWidget open={chatOpen} setOpen={setChatOpen} />
    </>
  )
}

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [['About', '#about'], ['Services', '#services'], ['Our work', '#work'], ['Contact', '#contact']]
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#home" aria-label="Elias Fire and Plumbing home">
          <span className="brand-mark"><Flame size={23} /><Droplets size={18} /></span>
          <span className="brand-name">ELIAS <b>FIRE &amp; PLUMBING</b><small>LIMITED · RWANDA</small></span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'}>
          {links.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
          <a className="header-call" href={`tel:${phoneNumbers[0].international}`}><Phone size={15} /> Call us</a>
        </nav>
      </div>
    </header>
  )
}

function QuoteForm() {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    setStatus('')
    const data = new FormData(form)
    try {
      const result = await sendLead({
        name: data.get('name'),
        phone: data.get('phone'),
        email: data.get('email'),
        service: data.get('service'),
        location: data.get('location'),
        message: data.get('message'),
        companyWebsite: data.get('companyWebsite'),
      })
      if (result.error) throw new Error(result.error)
      form.reset()
      setStatus('success')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'We could not send your request. Please call or WhatsApp us.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="quote-form" onSubmit={handleSubmit}>
      <div className="form-heading"><span>Request a quote</span><small>We usually reply within one business day.</small></div>
      <div className="form-row">
        <label>Full name<input name="name" autoComplete="name" placeholder="Your name" required maxLength={120} /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="+250 ..." required maxLength={40} /></label>
      </div>
      <div className="form-row">
        <label>Email address <em>Optional</em><input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} /></label>
        <label>Service needed<select name="service" defaultValue="" required><option value="" disabled>Select a service</option>{services.map((service) => <option key={service.number}>{service.title}</option>)}<option>Other plumbing or fire safety work</option></select></label>
      </div>
      <label>Location<input name="location" placeholder="District / area" required maxLength={120} /></label>
      <label>How can we help?<textarea name="message" rows={3} placeholder="A few details about your project..." required maxLength={3000} /></label>
      <label className="honeypot" aria-hidden="true">Leave this field empty<input name="companyWebsite" tabIndex={-1} autoComplete="off" /></label>
      <button className="button button-red form-submit" type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send request'} {!busy && <ArrowRight size={17} />}</button>
      {status === 'success' ? <p className="form-status status-success"><Check size={16} />Thank you! We will contact you soon.</p> : status ? <p className="form-status status-error">{status}</p> : null}
      <p className="form-privacy"><LockKeyhole size={13} /> Your details are only used to respond to your request.</p>
    </form>
  )
}

function ChatWidget({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    setStatus('')
    const data = new FormData(form)
    try {
      const result = await sendLead({
        name: data.get('chatName'),
        phone: data.get('chatPhone'),
        email: '',
        service: 'Website chat',
        location: '',
        message: data.get('chatMessage'),
        companyWebsite: data.get('companyWebsite'),
      })
      if (result.error) throw new Error(result.error)
      form.reset()
      setStatus('Thanks! We’ll be in touch soon.')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Message not sent. Please call or WhatsApp us.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="chat-widget">
      {open && <div className="chat-panel">
        <div className="chat-panel-head"><div className="chat-avatar"><MessageCircle size={19} /></div><div><strong>How can we help?</strong><small>Leave a message for our team</small></div><button onClick={() => setOpen(false)} aria-label="Close chat"><X size={19} /></button></div>
        <form className="chat-form" onSubmit={handleSubmit}>
          <label>Your name<input name="chatName" placeholder="Name" required maxLength={120} /></label>
          <label>Phone number<input name="chatPhone" type="tel" placeholder="+250 ..." required maxLength={40} /></label>
          <label>Message<textarea name="chatMessage" rows={3} placeholder="Type your message..." required maxLength={2000} /></label>
          <label className="honeypot" aria-hidden="true">Leave this field empty<input name="companyWebsite" tabIndex={-1} autoComplete="off" /></label>
          <button type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send message'} <ArrowRight size={16} /></button>
          {status && <p className={status.startsWith('Thanks!') ? 'status-success' : 'status-error'}>{status}</p>}
        </form>
      </div>}
      <button className="chat-launcher" onClick={() => setOpen(!open)} aria-label={open ? 'Close live chat' : 'Open live chat'}>
        {open ? <X size={23} /> : <><MessageCircle size={22} /><span>Message us</span></>}
      </button>
    </div>
  )
}

async function sendLead(payload: Record<string, FormDataEntryValue | null>) {
  if (!supabase) return { error: 'The contact form is not configured yet. Please call or WhatsApp us.' }
  const { data, error } = await supabase.functions.invoke('submit-lead', { body: payload })
  if (error) return { error: 'We could not send your request. Please call or WhatsApp us.' }
  return data as { error?: string }
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <a className="brand brand-light" href="#home"><span className="brand-mark"><Flame size={23} /><Droplets size={18} /></span><span className="brand-name">ELIAS <b>FIRE &amp; PLUMBING</b><small>LIMITED · RWANDA</small></span></a>
          <p>Dependable plumbing and fire protection services for the places where life and business happen.</p>
        </div>
        <div className="footer-column"><strong>Explore</strong><a href="#about">About us</a><a href="#services">Services</a><a href="#work">Our work</a><a href="#contact">Request a quote</a></div>
        <div className="footer-column"><strong>Contact</strong><span>Kigali, Rwanda · Countrywide</span>{phoneNumbers.map((phone) => <a key={phone.international} href={`tel:${phone.international}`}>{phone.display}</a>)}<a href={`mailto:${adminEmail}`}>{adminEmail}</a></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} ELIAS FIRE &amp; PLUMBING LTD</span><a href={`${basePath}admin`}>Admin Login <ArrowRight size={14} /></a><span>Plumbing · Fire protection · Maintenance</span></div>
    </footer>
  )
}

function AdminPage() {
  const [email, setEmail] = useState(adminEmail)
  const [password, setPassword] = useState('')
  const [sessionUser, setSessionUser] = useState<{ id: string; email?: string } | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [copy, setCopy] = useState(defaultCopy)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [adminMessage, setAdminMessage] = useState('')
  const [savingCopy, setSavingCopy] = useState(false)

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return
    }
    const client = supabase
    const checkSession = async () => {
      const { data } = await client.auth.getSession()
      if (data.session?.user) await verifyAdmin(data.session.user)
      setAuthLoading(false)
    }
    void checkSession()
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setSessionUser({ id: session.user.id, email: session.user.email })
        void verifyAdmin(session.user)
      } else {
        setSessionUser(null)
        setIsAdmin(false)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  async function verifyAdmin(user: { id: string; email?: string }) {
    if (!supabase) return
    const client = supabase
    const { data, error } = await client.from('site_admins').select('user_id').eq('user_id', user.id).maybeSingle()
    if (error) {
      setAuthError('Could not verify admin access. Check that the database setup has been completed.')
      setIsAdmin(false)
      return
    }
    setSessionUser({ id: user.id, email: user.email })
    setIsAdmin(Boolean(data))
    if (!data) {
      setAuthError('This account does not have website administrator access.')
      await client.auth.signOut()
    } else {
      setAuthError('')
    }
  }

  useEffect(() => {
    if (!supabase || !isAdmin) return
    const client = supabase
    const loadAdminData = async () => {
      const [copyResult, photoResult, leadResult] = await Promise.all([
        client.from('site_content').select('content').eq('id', 'main').maybeSingle(),
        client.from('work_photos').select('id,title,image_url,image_path').order('created_at', { ascending: false }),
        client.from('customer_leads').select('*').order('created_at', { ascending: false }).limit(100),
      ])
      if (copyResult.error) setAdminMessage(`Could not load site content: ${copyResult.error.message}`)
      else if (copyResult.data?.content) setCopy({ ...defaultCopy, ...copyResult.data.content })
      if (photoResult.error) setAdminMessage(`Could not load project photos: ${photoResult.error.message}`)
      else setPhotos(photoResult.data ?? [])
      if (leadResult.error) setAdminMessage(`Could not load customer messages: ${leadResult.error.message}`)
      else setLeads(leadResult.data ?? [])
    }
    void loadAdminData()
  }, [isAdmin])

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setAuthLoading(true)
    setAuthError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setAuthError('Login failed. Check your email and password.')
      setAuthLoading(false)
      return
    }
    setPassword('')
    setAuthLoading(false)
  }

  async function saveCopy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setSavingCopy(true)
    setAdminMessage('')
    const { error } = await supabase.from('site_content').upsert({ id: 'main', content: copy, updated_at: new Date().toISOString() })
    setSavingCopy(false)
    setAdminMessage(error ? `Could not save changes: ${error.message}` : 'Website text saved.')
  }

  async function uploadPhoto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!supabase) return
    const data = new FormData(form)
    const file = data.get('photo')
    const title = String(data.get('title') ?? '').trim()
    if (!(file instanceof File) || file.size === 0 || !title) {
      setAdminMessage('Choose a photo and add a caption before uploading.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setAdminMessage('Please choose an image smaller than 8 MB.')
      return
    }
    setAdminMessage('')
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const path = `${crypto.randomUUID()}-${cleanName}`
    const { error: uploadError } = await supabase.storage.from('work-photos').upload(path, file, { contentType: file.type, upsert: false })
    if (uploadError) {
      setAdminMessage(`Photo upload failed: ${uploadError.message}`)
      return
    }
    const { data: publicUrl } = supabase.storage.from('work-photos').getPublicUrl(path)
    const { data: photo, error: insertError } = await supabase.from('work_photos').insert({ title, image_path: path, image_url: publicUrl.publicUrl }).select('id,title,image_url,image_path').single()
    if (insertError) {
      const { error: cleanupError } = await supabase.storage.from('work-photos').remove([path])
      setAdminMessage(cleanupError
        ? `Photo record could not be saved: ${insertError.message}. Uploaded file cleanup also failed: ${cleanupError.message}`
        : `Photo record could not be saved: ${insertError.message}`)
      return
    }
    setPhotos((current) => [photo, ...current])
    form.reset()
    setAdminMessage('Photo added to the website.')
  }

  async function removePhoto(photo: Photo) {
    if (!supabase) return
    const { error: rowError } = await supabase.from('work_photos').delete().eq('id', photo.id)
    if (rowError) {
      setAdminMessage(`Could not remove photo: ${rowError.message}`)
      return
    }
    if (photo.image_path) {
      const { error: fileError } = await supabase.storage.from('work-photos').remove([photo.image_path])
      if (fileError) setAdminMessage(`Photo removed from the website, but its stored file could not be deleted: ${fileError.message}`)
    }
    setPhotos((current) => current.filter((item) => item.id !== photo.id))
  }

  async function logout() {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) setAuthError(`Could not sign out: ${error.message}`)
  }

  if (authLoading) return <div className="admin-loading"><span className="loader" />Checking secure access...</div>
  if (!sessionUser || !isAdmin) {
    return (
      <main className="admin-login-page">
        <a className="admin-back" href={basePath}>← Back to website</a>
        <form className="admin-login-card" onSubmit={handleLogin}>
          <a className="brand" href={basePath}><span className="brand-mark"><Flame size={23} /><Droplets size={18} /></span><span className="brand-name">ELIAS <b>FIRE &amp; PLUMBING</b><small>ADMINISTRATION</small></span></a>
          <div className="admin-lock"><LockKeyhole size={23} /></div>
          <h1>Administrator login</h1>
          <p>Sign in with the administrator account for this website.</p>
          {!supabase && <div className="inline-alert">Connect Supabase first. See the project setup guide.</div>}
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
          {authError && <p className="status-error">{authError}</p>}
          <button className="button button-red" type="submit" disabled={!supabase || authLoading}>Sign in <ArrowRight size={16} /></button>
          <small className="admin-login-note">Admin accounts are created securely in Supabase; there is no public sign-up.</small>
        </form>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar"><a className="brand" href={basePath}><span className="brand-mark"><Flame size={23} /><Droplets size={18} /></span><span className="brand-name">ELIAS <b>FIRE &amp; PLUMBING</b><small>WEBSITE ADMIN</small></span></a><div className="admin-user"><span>{sessionUser.email}</span><button onClick={() => void logout()}><LogOut size={16} /> Sign out</button></div></header>
      <div className="container admin-content">
        <div className="admin-title-row"><div><p className="eyebrow"><span className="eyebrow-dot" />Website management</p><h1>Welcome back.</h1><p>Update your website content, add project photos, and review customer requests.</p></div><a className="button button-outline" href={basePath} target="_blank" rel="noreferrer">View website <ArrowRight size={16} /></a></div>
        {adminMessage && <p className={adminMessage.includes('could not') || adminMessage.includes('failed') ? 'admin-alert error-alert' : 'admin-alert'}>{adminMessage}</p>}

        <section className="admin-card">
          <div className="admin-card-heading"><div><span className="admin-section-icon"><Wrench size={19} /></span><div><h2>Edit website text</h2><p>Changes appear on the public homepage after saving.</p></div></div></div>
          <form className="admin-copy-form" onSubmit={saveCopy}>
            <label>Hero eyebrow<input value={copy.heroEyebrow} onChange={(event) => setCopy({ ...copy, heroEyebrow: event.target.value })} maxLength={100} required /></label>
            <label>Homepage headline<input value={copy.heroTitle} onChange={(event) => setCopy({ ...copy, heroTitle: event.target.value })} maxLength={140} required /></label>
            <label>Homepage introduction<textarea value={copy.heroText} onChange={(event) => setCopy({ ...copy, heroText: event.target.value })} rows={3} maxLength={500} required /></label>
            <label>About us headline<input value={copy.aboutTitle} onChange={(event) => setCopy({ ...copy, aboutTitle: event.target.value })} maxLength={140} required /></label>
            <label>About us description<textarea value={copy.aboutText} onChange={(event) => setCopy({ ...copy, aboutText: event.target.value })} rows={4} maxLength={1200} required /></label>
            <label>Contact section headline<input value={copy.contactTitle} onChange={(event) => setCopy({ ...copy, contactTitle: event.target.value })} maxLength={140} required /></label>
            <button className="button button-red" disabled={savingCopy}>{savingCopy ? 'Saving...' : 'Save website text'} <Check size={16} /></button>
          </form>
        </section>

        <section className="admin-card">
          <div className="admin-card-heading"><div><span className="admin-section-icon"><Upload size={19} /></span><div><h2>Project photos</h2><p>Upload photos of recent work to show on the homepage. Images up to 8 MB.</p></div></div></div>
          <form className="upload-form" onSubmit={uploadPhoto}>
            <label>Photo caption<input name="title" placeholder="e.g. Fire hose reel installation" required maxLength={120} /></label>
            <label className="file-input-label">Choose photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
            <button className="button button-red" type="submit">Upload photo <Upload size={16} /></button>
          </form>
          {photos.length ? <div className="admin-photo-grid">{photos.map((photo) => <div className="admin-photo" key={photo.id}><img src={photo.image_url} alt={photo.title} /><div><span>{photo.title}</span><button onClick={() => void removePhoto(photo)} aria-label={`Delete ${photo.title}`}><Trash2 size={16} /></button></div></div>)}</div> : <p className="empty-note">No project photos uploaded yet.</p>}
        </section>

        <section className="admin-card">
          <div className="admin-card-heading"><div><span className="admin-section-icon"><MessageCircle size={19} /></span><div><h2>Customer messages &amp; quote requests</h2><p>Most recent 100 requests from your website.</p></div></div><span className="lead-count">{leads.length}</span></div>
          {leads.length ? <div className="leads-list">{leads.map((lead) => <article className="lead-card" key={lead.id}><div className="lead-heading"><div><strong>{lead.name}</strong><span>{lead.service}</span></div><time>{new Date(lead.created_at).toLocaleString()}</time></div><p>{lead.message}</p><div className="lead-contact"><a href={`tel:${lead.phone}`}><Phone size={14} />{lead.phone}</a>{lead.email && <a href={`mailto:${lead.email}`}><Mail size={14} />{lead.email}</a>}{lead.location && <span>{lead.location}</span>}</div></article>)}</div> : <p className="empty-note">No customer messages yet.</p>}
        </section>
      </div>
    </main>
  )
}

export default App
