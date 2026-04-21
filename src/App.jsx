import { useState, useEffect, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom'
import './index.css'

/* ═══════════════════════════════════════════════
   Context — Global App State
   ═══════════════════════════════════════════════ */
const AppContext = createContext()

export function useApp() {
  return useContext(AppContext)
}

function AppProvider({ children }) {
  const [subscriber, setSubscriber] = useState(() => {
    const saved = localStorage.getItem('newsy_subscriber')
    return saved ? JSON.parse(saved) : null
  })
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    if (subscriber) {
      localStorage.setItem('newsy_subscriber', JSON.stringify(subscriber))
    } else {
      localStorage.removeItem('newsy_subscriber')
    }
  }, [subscriber])

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 4000)
  }

  return (
    <AppContext.Provider value={{ subscriber, setSubscriber, notification, showNotification }}>
      {children}
      {notification && (
        <div className={`notification notification--${notification.type}`}>
          {notification.type === 'success' ? '✓' : '✕'} {notification.message}
        </div>
      )}
    </AppContext.Provider>
  )
}

/* ═══════════════════════════════════════════════
   Data — Default Sources
   ═══════════════════════════════════════════════ */
const DEFAULT_SOURCES = [
  { id: 'ars', name: 'Ars Technica', category: 'tech', icon: '🔬', url: 'https://feeds.arstechnica.com/arstechnica/index' },
  { id: 'wired', name: 'Wired', category: 'tech', icon: '⚡', url: 'https://www.wired.com/feed/rss' },
  { id: 'hn', name: 'Hacker News', category: 'tech', icon: '🟧', url: 'https://news.ycombinator.com/rss' },
  { id: 'verge', name: 'The Verge', category: 'tech', icon: '📱', url: 'https://www.theverge.com/rss/index.xml' },
  { id: 'tch', name: 'TechCrunch', category: 'tech', icon: '🚀', url: 'https://techcrunch.com/feed/' },
  { id: 'nature', name: 'Nature', category: 'science', icon: '🧬', url: 'https://www.nature.com/nature.rss' },
  { id: 'scidaily', name: 'Science Daily', category: 'science', icon: '🔭', url: 'https://www.sciencedaily.com/rss/all.xml' },
  { id: 'newscientist', name: 'New Scientist', category: 'science', icon: '🧪', url: 'https://www.newscientist.com/feed/home' },
  { id: 'reuters', name: 'Reuters', category: 'business', icon: '📊', url: 'https://www.reutersagency.com/feed/' },
  { id: 'ap', name: 'AP News', category: 'business', icon: '🌐', url: 'https://apnews.com/index.rss' },
  { id: 'bbc', name: 'BBC News', category: 'world', icon: '🇬🇧', url: 'https://feeds.bbci.co.uk/news/rss.xml' },
  { id: 'guardian', name: 'The Guardian', category: 'world', icon: '📰', url: 'https://www.theguardian.com/world/rss' },
  { id: 'aljazeera', name: 'Al Jazeera', category: 'world', icon: '🌍', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { id: 'npr', name: 'NPR', category: 'world', icon: '🎙️', url: 'https://feeds.npr.org/1001/rss.xml' },
]

const SUGGESTED_INTERESTS = [
  'Artificial Intelligence', 'Machine Learning', 'Climate Change', 'Space Exploration',
  'Cybersecurity', 'Blockchain', 'Quantum Computing', 'Renewable Energy',
  'Biotechnology', 'Robotics', 'Electric Vehicles', 'Open Source',
  'European Politics', 'US Economy', 'Startups', 'Programming',
  'Rust', 'Python', 'Web Development', 'Data Science',
]

const SAMPLE_DIGEST = [
  {
    title: 'New AI Model Runs Entirely on a Raspberry Pi',
    summary: 'Researchers at MIT have achieved 5 tokens/sec inference on edge devices, making local AI accessible to everyone without cloud dependency.',
    source: 'Ars Technica',
    date: 'Today',
    link: '#',
  },
  {
    title: 'Rust Gains More Ground in the Linux Kernel',
    summary: 'The next-gen memory safety features arrive in kernel v6.15, marking a major milestone for systems programming safety.',
    source: 'LWN.net',
    date: 'Today',
    link: '#',
  },
  {
    title: 'Direct Air Capture Surpasses 1 Million Tons',
    summary: 'Global carbon capture capacity hits a milestone, but the IEA warns that costs remain prohibitively high for widespread adoption.',
    source: 'Reuters',
    date: 'Yesterday',
    link: '#',
  },
  {
    title: 'Quantum Error Correction Reaches New Threshold',
    summary: 'Google Quantum AI demonstrates error rates below the fault-tolerance threshold, bringing practical quantum computing closer.',
    source: 'Nature',
    date: 'Today',
    link: '#',
  },
  {
    title: 'EU Passes Landmark Open Source AI Regulation',
    summary: 'The European Parliament votes to require all government-funded AI models to be open source, setting a global precedent.',
    source: 'The Guardian',
    date: 'Yesterday',
    link: '#',
  },
]

/* ═══════════════════════════════════════════════
   Component — Navbar
   ═══════════════════════════════════════════════ */
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { subscriber } = useApp()
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToSection = (id) => {
    if (location.pathname !== '/') {
      window.location.href = '/#' + id
      return
    }
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <div className="navbar__inner">
          <Link to="/" className="navbar__brand">
            <div className="navbar__brand-icon">📰</div>
            Newsy
          </Link>

          <button className="navbar__menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? '✕' : '☰'}
          </button>

          <ul className={`navbar__links ${menuOpen ? 'open' : ''}`}>
            <li><span className="navbar__link" onClick={() => scrollToSection('how-it-works')}>How It Works</span></li>
            <li><span className="navbar__link" onClick={() => scrollToSection('features')}>Features</span></li>
            <li><span className="navbar__link" onClick={() => scrollToSection('privacy')}>Privacy</span></li>
            {subscriber ? (
              <li><Link to="/dashboard" className="navbar__cta">Dashboard</Link></li>
            ) : (
              <li><span className="navbar__cta" onClick={() => scrollToSection('get-started')}>Get Started</span></li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  )
}

/* ═══════════════════════════════════════════════
   Component — Hero
   ═══════════════════════════════════════════════ */
function Hero() {
  const scrollToSetup = () => {
    const el = document.getElementById('get-started')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="hero">
      <div className="container">
        <div className="hero__content">
          <div className="hero__badge">
            <span className="hero__badge-dot"></span>
            Privacy-first news curation
          </div>

          <h1 className="hero__title">
            Your daily news.<br />
            <span className="hero__title-gradient">Filtered by AI.</span><br />
            Tracked by no one.
          </h1>

          <p className="hero__subtitle">
            Newsy scrapes public RSS feeds from sources you trust, filters stories 
            based on your interests, and delivers a clean daily digest — without 
            ever building a profile or tracking what you click.
          </p>

          <div className="hero__actions">
            <button className="btn btn--primary btn--large" onClick={scrollToSetup}>
              Start Your Digest →
            </button>
            <button className="btn btn--secondary btn--large" onClick={() => {
              const el = document.getElementById('how-it-works')
              if (el) el.scrollIntoView({ behavior: 'smooth' })
            }}>
              See How It Works
            </button>
          </div>

          <div className="hero__trust-row">
            <div className="hero__trust-item">
              <span className="hero__trust-icon">🔒</span>
              No tracking pixels
            </div>
            <div className="hero__trust-item">
              <span className="hero__trust-icon">🤖</span>
              Local AI only
            </div>
            <div className="hero__trust-item">
              <span className="hero__trust-icon">🗑️</span>
              One-click delete
            </div>
            <div className="hero__trust-item">
              <span className="hero__trust-icon">📖</span>
              100% open source
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════
   Component — How It Works
   ═══════════════════════════════════════════════ */
function HowItWorks() {
  const steps = [
    { number: 1, title: 'Enter Your Email', text: 'Your email is hashed with SHA-256 before storage. We literally cannot read it in plain text.' },
    { number: 2, title: 'Type Your Interests', text: 'Free-text input like "AI, climate tech, Rust." Encrypted before storage — even we can\'t see what you care about.' },
    { number: 3, title: 'Pick Your Sources', text: 'Choose from curated, ad-free publishers or add any RSS feed URL. Only real journalism — no algorithmic feeds.' },
    { number: 4, title: 'Get Your Digest', text: 'Max 5 stories, every morning. Direct links to publishers — no redirects, no tracking wrappers, no surveillance.' },
  ]

  return (
    <section className="how-it-works" id="how-it-works">
      <div className="container">
        <div className="section-header">
          <div className="section-header__eyebrow">How It Works</div>
          <h2 className="section-header__title">Four steps. Zero compromise.</h2>
          <p className="section-header__subtitle">
            From signup to daily digest in under 60 seconds. No accounts. No passwords. No nonsense.
          </p>
        </div>

        <div className="how-it-works__grid">
          {steps.map((step) => (
            <div className="how-it-works__step" key={step.number}>
              <div className="how-it-works__step-number">{step.number}</div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════
   Component — Features
   ═══════════════════════════════════════════════ */
function Features() {
  const features = [
    { icon: '🧠', title: 'Local AI Filtering', text: 'Our LLM runs on our hardware — your interests never leave our server. No OpenAI, no Claude, no third-party APIs.' },
    { icon: '📰', title: 'Max 5 Stories', text: 'Quality over quantity. Each story includes a 50-word AI summary, source name, date, and a direct link to the publisher.' },
    { icon: '🔐', title: 'Encrypted Preferences', text: 'Your interests are hashed and salted before storage. Even our own engineers cannot read them in plain text.' },
    { icon: '📧', title: 'Clean Emails', text: 'No tracking pixels. No wrapped links. No images by default. Just clean, readable text that respects your inbox.' },
    { icon: '👤', title: 'Anonymous Feedback', text: 'Thumbs up/down signals are fully anonymized — no user ID attached. Only aggregate data improves filtering.' },
    { icon: '🗑️', title: 'True Deletion', text: 'One-click unsubscribe permanently wipes everything — your email hash, encrypted interests, all of it. Gone.' },
  ]

  return (
    <section className="features" id="features">
      <div className="container">
        <div className="section-header">
          <div className="section-header__eyebrow">Features</div>
          <h2 className="section-header__title">Built for privacy. Designed for humans.</h2>
          <p className="section-header__subtitle">
            Every feature was built with one question: "Does this respect the reader?"
          </p>
        </div>

        <div className="features__grid">
          {features.map((f, i) => (
            <div className="feature-card" key={i}>
              <div className="feature-card__icon">{f.icon}</div>
              <h3 className="feature-card__title">{f.title}</h3>
              <p className="feature-card__text">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════
   Component — Digest Preview (Landing Page)
   ═══════════════════════════════════════════════ */
function DigestPreviewSection() {
  return (
    <section className="section" id="preview">
      <div className="container container--narrow">
        <div className="section-header">
          <div className="section-header__eyebrow">Preview</div>
          <h2 className="section-header__title">What your digest looks like</h2>
          <p className="section-header__subtitle">Clean, minimal, and straight to the point.</p>
        </div>

        <DigestPreview articles={SAMPLE_DIGEST} interests="AI, climate tech, Rust" />
      </div>
    </section>
  )
}

function DigestPreview({ articles, interests }) {
  return (
    <div className="digest glass-card glass-card--static">
      <div className="digest__header">
        <h3>📰 NEWSY — Your Daily Digest</h3>
        <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
      <div className="digest__body">
        <div className="digest__interests">
          Based on your interests: <strong style={{ color: 'var(--accent-purple-light)' }}>{interests}</strong>
        </div>
        {articles.map((article, i) => (
          <div className="digest__article" key={i}>
            <div className="digest__article-number">#{i + 1}</div>
            <div className="digest__article-title">{article.title}</div>
            <div className="digest__article-summary">{article.summary}</div>
            <div className="digest__article-meta">
              <span>{article.source}</span>
              <span>·</span>
              <span>{article.date}</span>
              <span>·</span>
              <a href={article.link} className="digest__article-link" target="_blank" rel="noopener noreferrer">
                Read more →
              </a>
            </div>
          </div>
        ))}
      </div>
      <div className="digest__footer">
        <button className="digest__feedback-btn">👍 More like this</button>
        <button className="digest__feedback-btn">👎 Less like this</button>
        <button className="digest__feedback-btn">🔕 Mute source</button>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   Component — Privacy Pledge
   ═══════════════════════════════════════════════ */
function PrivacyPledge() {
  const pledges = [
    { icon: '🔑', title: 'Email is hashed', text: 'Your email is SHA-256 hashed before storage. We literally cannot spam you — we don\'t know your address.' },
    { icon: '🔐', title: 'Interests are encrypted', text: 'Your interests are encrypted with AES-256. Even our engineers cannot read them without your consent.' },
    { icon: '🖥️', title: 'LLM runs locally', text: 'AI filtering runs on our hardware. Your interests never leave our server — no third-party API calls.' },
    { icon: '👁️‍🗨️', title: 'No tracking in emails', text: 'Zero tracking pixels. Zero wrapped links. Every "Read more" link goes directly to the publisher.' },
    { icon: '🔗', title: 'Direct links only', text: 'All links point straight to the source. No redirects, no click counting, no referral tracking.' },
    { icon: '🗑️', title: 'One-click permanent deletion', text: 'Unsubscribe means delete. All data — email hash, encrypted interests — permanently wiped. No "are you sure?"' },
  ]

  return (
    <section className="privacy-pledge" id="privacy">
      <div className="container">
        <div className="section-header">
          <div className="section-header__eyebrow">Privacy Pledge</div>
          <h2 className="section-header__title">Our non-negotiable promise</h2>
          <p className="section-header__subtitle">
            These aren't policy footnotes — they're the foundation everything is built on.
          </p>
        </div>

        <div className="privacy-pledge__grid">
          {pledges.map((p, i) => (
            <div className="privacy-pledge__item" key={i}>
              <div className="privacy-pledge__icon">{p.icon}</div>
              <div className="privacy-pledge__text">
                <h4>{p.title}</h4>
                <p>{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════
   Component — Step Wizard (Subscribe Flow)
   ═══════════════════════════════════════════════ */
function StepWizard() {
  const { setSubscriber, showNotification } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [interests, setInterests] = useState('')
  const [selectedInterests, setSelectedInterests] = useState([])
  const [selectedSources, setSelectedSources] = useState(['hn', 'ars', 'reuters'])
  const [customRss, setCustomRss] = useState('')
  const [customSources, setCustomSources] = useState([])
  const [sourceCategory, setSourceCategory] = useState('all')
  const [loading, setLoading] = useState(false)

  const steps = [
    { num: 1, label: 'Email' },
    { num: 2, label: 'Interests' },
    { num: 3, label: 'Sources' },
    { num: 4, label: 'Confirm' },
  ]

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const hasInterests = interests.trim().length > 0 || selectedInterests.length > 0
  const hasSources = selectedSources.length > 0 || customSources.length > 0

  const canProceed = () => {
    if (step === 1) return isEmailValid
    if (step === 2) return hasInterests
    if (step === 3) return hasSources
    return true
  }

  const toggleInterest = (interest) => {
    setSelectedInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    )
  }

  const toggleSource = (id) => {
    setSelectedSources(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  const addCustomRss = () => {
    if (customRss.trim() && (customRss.startsWith('http://') || customRss.startsWith('https://'))) {
      setCustomSources(prev => [...prev, { id: `custom-${Date.now()}`, name: customRss, url: customRss }])
      setCustomRss('')
    }
  }

  const allInterests = [
    ...selectedInterests,
    ...interests.split(',').map(s => s.trim()).filter(Boolean)
  ].filter((v, i, a) => a.indexOf(v) === i)

  const allSources = [
    ...DEFAULT_SOURCES.filter(s => selectedSources.includes(s.id)),
    ...customSources
  ]

  const filteredSources = sourceCategory === 'all'
    ? DEFAULT_SOURCES
    : DEFAULT_SOURCES.filter(s => s.category === sourceCategory)

  const handleSubscribe = () => {
    setLoading(true)
    
    // Simulate subscription process
    setTimeout(() => {
      const sub = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36),
        email,
        interests: allInterests,
        sources: allSources,
        frequency: 'daily',
        format: 'html',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        createdAt: new Date().toISOString(),
      }
      setSubscriber(sub)
      showNotification('You\'re subscribed! Your first digest is on its way.')
      setLoading(false)
      navigate('/dashboard')
    }, 1500)
  }

  return (
    <section className="wizard" id="get-started">
      <div className="container container--narrow">
        <div className="section-header">
          <div className="section-header__eyebrow">Get Started</div>
          <h2 className="section-header__title">Set up your digest</h2>
        </div>

        {/* Progress indicators */}
        <div className="wizard__progress">
          {steps.map((s, i) => (
            <div key={s.num} className="wizard__step-indicator">
              <div className="wizard__step-group">
                <div className={`wizard__step-dot ${step === s.num ? 'active' : ''} ${step > s.num ? 'completed' : ''}`}>
                  {step > s.num ? '✓' : s.num}
                </div>
                <div className="wizard__step-label">{s.label}</div>
              </div>
              {i < steps.length - 1 && (
                <div className={`wizard__step-line ${step > s.num ? 'completed' : ''}`}></div>
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="wizard__body" key={step}>
          {/* Step 1: Email */}
          {step === 1 && (
            <>
              <h3 className="wizard__title">What's your email?</h3>
              <p className="wizard__description">
                We'll send your digest here. Your email is hashed before storage — we can't read it.
              </p>
              <div className="input-group">
                <input
                  type="email"
                  className="input input--large"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoFocus
                  id="email-input"
                />
                <div className="input-group__hint">
                  🔒 SHA-256 hashed before storage. We literally cannot spam you.
                </div>
              </div>
            </>
          )}

          {/* Step 2: Interests */}
          {step === 2 && (
            <>
              <h3 className="wizard__title">What are you interested in?</h3>
              <p className="wizard__description">
                Type freely or click suggestions. Encrypted before storage — even we can't read them.
              </p>
              <div className="input-group">
                <textarea
                  className="input"
                  placeholder="AI, climate tech, Rust programming, European politics, space exploration..."
                  value={interests}
                  onChange={e => setInterests(e.target.value)}
                  autoFocus
                  id="interests-input"
                />
                <div className="input-group__hint">
                  🔐 Separate with commas. These are AES-256 encrypted before storage.
                </div>
              </div>

              <div style={{ marginTop: 'var(--space-lg)' }}>
                <div className="input-group__label">Or pick from suggestions</div>
                <div className="tag-list">
                  {SUGGESTED_INTERESTS.map(interest => (
                    <span
                      key={interest}
                      className={`tag ${selectedInterests.includes(interest) ? 'selected' : ''}`}
                      onClick={() => toggleInterest(interest)}
                    >
                      {interest}
                      {selectedInterests.includes(interest) && <span className="tag__remove">×</span>}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Step 3: Sources */}
          {step === 3 && (
            <>
              <h3 className="wizard__title">Pick your sources</h3>
              <p className="wizard__description">
                Curated, ad-free publishers only. No algorithmic feeds — just real journalism.
              </p>

              <div className="category-tabs">
                {['all', 'tech', 'science', 'business', 'world'].map(cat => (
                  <button
                    key={cat}
                    className={`category-tab ${sourceCategory === cat ? 'active' : ''}`}
                    onClick={() => setSourceCategory(cat)}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>

              <div className="source-grid">
                {filteredSources.map(source => (
                  <div
                    key={source.id}
                    className={`source-card ${selectedSources.includes(source.id) ? 'selected' : ''}`}
                    onClick={() => toggleSource(source.id)}
                    id={`source-${source.id}`}
                  >
                    <div className="source-card__icon">{source.icon}</div>
                    <div className="source-card__name">{source.name}</div>
                    <div className="source-card__category">{source.category}</div>
                  </div>
                ))}
              </div>

              {/* Custom RSS */}
              <div className="custom-rss">
                <div className="input-group__label">Add Custom RSS Feed</div>
                <div className="custom-rss__row">
                  <input
                    type="url"
                    className="input"
                    placeholder="https://example.com/feed.xml"
                    value={customRss}
                    onChange={e => setCustomRss(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addCustomRss()}
                    id="custom-rss-input"
                  />
                  <button className="btn btn--secondary" onClick={addCustomRss}>Add</button>
                </div>
                {customSources.length > 0 && (
                  <div className="tag-list" style={{ marginTop: 'var(--space-md)' }}>
                    {customSources.map(s => (
                      <span key={s.id} className="tag selected">
                        {s.name.length > 40 ? s.name.substring(0, 40) + '...' : s.name}
                        <span className="tag__remove" onClick={() => setCustomSources(prev => prev.filter(x => x.id !== s.id))}>×</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Step 4: Confirm */}
          {step === 4 && (
            <>
              <h3 className="wizard__title">Ready to go!</h3>
              <p className="wizard__description">
                Review your setup below. You can change everything later from your dashboard.
              </p>

              <div className="confirm-summary glass-card glass-card--static">
                <div className="confirm-summary__row">
                  <span className="confirm-summary__label">📧 Email</span>
                  <span className="confirm-summary__value">{email}</span>
                </div>
                <div className="confirm-summary__row">
                  <span className="confirm-summary__label">💡 Interests</span>
                  <div className="confirm-summary__value">
                    <div className="tag-list" style={{ justifyContent: 'flex-end' }}>
                      {allInterests.map((interest, i) => (
                        <span key={i} className="tag selected">{interest}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="confirm-summary__row">
                  <span className="confirm-summary__label">📰 Sources</span>
                  <div className="confirm-summary__value">
                    {allSources.map(s => s.name).join(', ')}
                  </div>
                </div>
                <div className="confirm-summary__row">
                  <span className="confirm-summary__label">⏰ Frequency</span>
                  <span className="confirm-summary__value">Daily (morning)</span>
                </div>
                <div className="confirm-summary__row">
                  <span className="confirm-summary__label">🌍 Timezone</span>
                  <span className="confirm-summary__value">{Intl.DateTimeFormat().resolvedOptions().timeZone}</span>
                </div>
              </div>

              <div style={{ textAlign: 'center', marginTop: 'var(--space-xl)' }}>
                <button
                  className="btn btn--primary btn--large"
                  onClick={handleSubscribe}
                  disabled={loading}
                  id="subscribe-btn"
                >
                  {loading ? (
                    <>
                      <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></span>
                      Setting up...
                    </>
                  ) : (
                    '🚀 Start My Digest'
                  )}
                </button>
              </div>
            </>
          )}

          {/* Navigation Buttons */}
          <div className="wizard__footer">
            {step > 1 ? (
              <button className="btn btn--ghost" onClick={() => setStep(step - 1)}>
                ← Back
              </button>
            ) : (
              <div></div>
            )}
            {step < 4 && (
              <button
                className="btn btn--primary"
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
              >
                Continue →
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════
   Component — Dashboard
   ═══════════════════════════════════════════════ */
function Dashboard() {
  const { subscriber, setSubscriber, showNotification } = useApp()
  const navigate = useNavigate()
  const [editingInterests, setEditingInterests] = useState(false)
  const [interestsText, setInterestsText] = useState('')
  const [frequency, setFrequency] = useState('daily')
  const [format, setFormat] = useState('html')

  useEffect(() => {
    if (!subscriber) {
      navigate('/')
      return
    }
    setInterestsText(subscriber.interests?.join(', ') || '')
    setFrequency(subscriber.frequency || 'daily')
    setFormat(subscriber.format || 'html')
  }, [subscriber, navigate])

  if (!subscriber) return null

  const handleSaveInterests = () => {
    const newInterests = interestsText.split(',').map(s => s.trim()).filter(Boolean)
    setSubscriber({ ...subscriber, interests: newInterests })
    setEditingInterests(false)
    showNotification('Interests updated! Next digest will use your new preferences.')
  }

  const handleSaveSettings = () => {
    setSubscriber({ ...subscriber, frequency, format })
    showNotification('Delivery settings saved.')
  }

  const handleExportData = () => {
    const data = JSON.stringify({
      email_hash: '(SHA-256 of your email)',
      interests_encrypted: '(AES-256 encrypted)',
      sources: subscriber.sources?.map(s => s.name),
      frequency: subscriber.frequency,
      format: subscriber.format,
      timezone: subscriber.timezone,
    }, null, 2)
    
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'newsy-data-export.json'
    a.click()
    URL.revokeObjectURL(url)
    showNotification('Data exported successfully.')
  }

  const handleUnsubscribe = () => {
    setSubscriber(null)
    localStorage.removeItem('newsy_subscriber')
    showNotification('All data deleted. You\'ve been unsubscribed.', 'success')
    navigate('/unsubscribed')
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard__header">
          <h1>Your Dashboard</h1>
          <p>Manage your interests, sources, and delivery preferences.</p>
        </div>

        <div className="dashboard__grid">
          {/* Interests Panel */}
          <div className="glass-card glass-card--static dashboard__panel">
            <div className="dashboard__panel-title">
              <span>💡</span> Your Interests
            </div>
            {editingInterests ? (
              <>
                <textarea
                  className="input"
                  value={interestsText}
                  onChange={e => setInterestsText(e.target.value)}
                  placeholder="AI, climate tech, Rust programming..."
                  id="edit-interests"
                />
                <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
                  <button className="btn btn--primary btn--small" onClick={handleSaveInterests}>Save</button>
                  <button className="btn btn--ghost btn--small" onClick={() => setEditingInterests(false)}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                <div className="tag-list">
                  {subscriber.interests?.map((interest, i) => (
                    <span key={i} className="tag selected">{interest}</span>
                  ))}
                </div>
                <button 
                  className="btn btn--secondary btn--small" 
                  style={{ marginTop: 'var(--space-md)' }}
                  onClick={() => setEditingInterests(true)}
                >
                  ✏️ Edit Interests
                </button>
              </>
            )}
          </div>

          {/* Sources Panel */}
          <div className="glass-card glass-card--static dashboard__panel">
            <div className="dashboard__panel-title">
              <span>📰</span> Active Sources
            </div>
            <div className="tag-list">
              {subscriber.sources?.map((source, i) => (
                <span key={i} className="tag selected">
                  {source.name || source}
                </span>
              ))}
            </div>
          </div>

          {/* Delivery Settings */}
          <div className="glass-card glass-card--static dashboard__panel">
            <div className="dashboard__panel-title">
              <span>⚙️</span> Delivery Settings
            </div>
            <div className="settings-row">
              <span className="settings-row__label">Frequency</span>
              <select className="select" value={frequency} onChange={e => setFrequency(e.target.value)} id="frequency-select">
                <option value="daily">Daily (morning)</option>
                <option value="weekly">Weekly (Sunday)</option>
                <option value="instant">Instant (experimental)</option>
              </select>
            </div>
            <div className="settings-row">
              <span className="settings-row__label">Format</span>
              <select className="select" value={format} onChange={e => setFormat(e.target.value)} id="format-select">
                <option value="html">Light HTML</option>
                <option value="text">Plain text</option>
                <option value="markdown">Markdown</option>
              </select>
            </div>
            <div className="settings-row">
              <span className="settings-row__label">Timezone</span>
              <span className="settings-row__value">{subscriber.timezone}</span>
            </div>
            <button className="btn btn--primary btn--small" style={{ marginTop: 'var(--space-md)' }} onClick={handleSaveSettings}>
              Save Settings
            </button>
          </div>

          {/* Privacy / Data Panel */}
          <div className="glass-card glass-card--static dashboard__panel">
            <div className="dashboard__panel-title">
              <span>🔒</span> Privacy & Data
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 'var(--space-lg)' }}>
              We store only a hash of your email and encrypted interests. Nothing else.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
              <button className="btn btn--secondary btn--small" onClick={handleExportData} id="export-data-btn">
                📦 Export My Data
              </button>
              <button className="btn btn--danger btn--small" onClick={handleUnsubscribe} id="unsubscribe-btn">
                🗑️ Delete All My Data & Unsubscribe
              </button>
            </div>
          </div>
        </div>

        {/* Digest Preview */}
        <div style={{ marginTop: 'var(--space-3xl)' }}>
          <div className="section-header">
            <div className="section-header__eyebrow">Preview</div>
            <h2 className="section-header__title">Your next digest</h2>
            <p className="section-header__subtitle">Here's what your next email will look like.</p>
          </div>
          <DigestPreview 
            articles={SAMPLE_DIGEST} 
            interests={subscriber.interests?.join(', ') || 'your interests'} 
          />
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   Component — Unsubscribe Page
   ═══════════════════════════════════════════════ */
function UnsubscribePage() {
  return (
    <div className="unsubscribe">
      <div className="container">
        <div className="unsubscribe__card glass-card glass-card--static" style={{ margin: '0 auto' }}>
          <div className="unsubscribe__icon">✅</div>
          <h1 className="unsubscribe__title">You've been unsubscribed</h1>
          <p className="unsubscribe__text">
            All your data — hashed email, encrypted interests, source preferences — has been 
            <strong style={{ color: 'var(--accent-rose)' }}> permanently deleted</strong>. 
            You will receive no further digests.
          </p>
          <p className="unsubscribe__text" style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
            No "are you sure?" No "we're sorry to see you go." Just deletion.
          </p>
          <Link to="/" className="btn btn--secondary">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   Component — Footer
   ═══════════════════════════════════════════════ */
function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__inner">
          <div className="footer__brand-section">
            <div className="footer__brand">
              <div className="footer__brand-icon">📰</div>
              Newsy
            </div>
            <p className="footer__tagline">
              AI-filtered news. Delivered daily. Zero surveillance. 
              Your interests never leave our server.
            </p>
          </div>

          <div className="footer__links-group">
            <h4>Product</h4>
            <ul>
              <li><a href="#how-it-works">How It Works</a></li>
              <li><a href="#features">Features</a></li>
              <li><a href="#preview">Digest Preview</a></li>
              <li><a href="#get-started">Get Started</a></li>
            </ul>
          </div>

          <div className="footer__links-group">
            <h4>Privacy</h4>
            <ul>
              <li><a href="#privacy">Privacy Pledge</a></li>
              <li><a href="#">Source Code</a></li>
              <li><a href="#">Privacy Whitepaper</a></li>
              <li><a href="#">Security Audit</a></li>
            </ul>
          </div>

          <div className="footer__links-group">
            <h4>Legal</h4>
            <ul>
              <li><a href="#">Terms of Service</a></li>
              <li><a href="#">GDPR Compliance</a></li>
              <li><a href="#">Cookie Policy</a></li>
              <li><a href="#">Contact</a></li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span className="footer__copyright">
            © {new Date().getFullYear()} Newsy. Open source. Verifiable privacy.
          </span>
          <div className="footer__privacy-badge">
            🟢 Zero tracking · Zero profiling · Zero compromise
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ═══════════════════════════════════════════════
   Pages
   ═══════════════════════════════════════════════ */
function LandingPage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Features />
      <DigestPreviewSection />
      <PrivacyPledge />
      <StepWizard />
    </>
  )
}

/* ═══════════════════════════════════════════════
   App — Root Component
   ═══════════════════════════════════════════════ */
function AppContent() {
  return (
    <div className="app">
      {/* Background Effects */}
      <div className="bg-orbs">
        <div className="bg-orb bg-orb--purple"></div>
        <div className="bg-orb bg-orb--cyan"></div>
        <div className="bg-orb bg-orb--rose"></div>
      </div>
      <div className="noise-overlay"></div>

      <Navbar />

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/unsubscribed" element={<UnsubscribePage />} />
      </Routes>

      <Footer />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </BrowserRouter>
  )
}

export default App
