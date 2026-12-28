import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCatalogItems } from '../data/contentData';
import awarenessImg from '../assets/awareness.jpg';
import educationImg from '../assets/education.jpg';
import infotainmentImg from '../assets/infotainment.jpg';

export default function LandingPage({ currentUser, onOpenAuth, onLogout }) {
  const navigate = useNavigate();
  const [landingPillar, setLandingPillar] = useState('awareness');
  const [search, setSearch] = useState('');

  const q = search.toLowerCase().trim();
  const items = getCatalogItems(landingPillar).filter(
    (item) => !q || item.title.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q)
  );

  const selectPillarAndScroll = (pillar) => {
    setLandingPillar(pillar);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="landing-view">
      <header className="navbar">
        <div className="container nav-inner">
          <a href="#top" className="brand">
            <div className="brand-mark">PS</div>
            <div>
              <span className="brand-name">PLEXAR SUTRA</span>
              <span className="brand-sub">Knowledge &amp; OTT Studio</span>
            </div>
          </a>
          <nav className="nav-links">
            <a href="#pillars">Content Pillars</a>
            <a href="#catalog">Explore Library</a>
            <a href="#team">Our Team</a>
          </nav>
          <div className="nav-actions">
            {currentUser ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/dashboard/overview')}
                >
                  Open Workspace ({currentUser.name}) &rarr;
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={onLogout}>
                  Log Out
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpenAuth('login')}>
                  Log In
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenAuth('signup')}>
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <section
        className="hero"
        id="top"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(9, 20, 40, 0.94) 0%, rgba(15, 31, 61, 0.86) 55%, rgba(22, 43, 80, 0.72) 100%), url(${awarenessImg})`
        }}
      >
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">Official OTT Content Blueprint &amp; Workspace</div>
            <h1>PLEXAR SUTRA</h1>
            <div className="hero-accent-line" />
            <p>
              A unified, classic knowledge-streaming ecosystem spanning <strong>Awareness Content</strong>,{' '}
              <strong>51 Educational Categories</strong>, and <strong>80 Infotainment Series</strong> — built for our
              team to collaborate, upload deliverables, and track production seamlessly.
            </p>
            <div className="hero-cta">
              <button type="button" className="btn btn-primary" onClick={() => onOpenAuth('signup')}>
                Create Your Profile
              </button>
              <button type="button" className="btn btn-outline" onClick={() => onOpenAuth('login')}>
                Team Member Sign In
              </button>
              <a href="#catalog" className="btn btn-outline">
                Browse 158+ Topics
              </a>
            </div>
          </div>

          <div className="hero-summary-card">
            <div className="hero-summary-title">Blueprint At A Glance</div>
            <div className="hero-stat-grid">
              <div className="hero-stat">
                <div className="hero-stat-val">27</div>
                <div className="hero-stat-lbl">Awareness Topics</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-val">51</div>
                <div className="hero-stat-lbl">Educational Categories</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-val">2,737</div>
                <div className="hero-stat-lbl">Educational Videos (389.1h)</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-val">1,200</div>
                <div className="hero-stat-lbl">Infotainment Episodes (60h)</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="pillars">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Three Foundational Pillars</div>
            <h2 className="section-title">Structured From Our Master Content PDFs</h2>
            <p className="section-desc">
              Every topic, category, video estimate, and episode plan in the Plexar Sutra library is organized into
              three high-impact verticals for learners and creators across India.
            </p>
          </div>
          <div className="pillar-grid">
            <div
              className="pillar-card"
              onClick={() => selectPillarAndScroll('awareness')}
              style={{ cursor: 'pointer' }}
            >
              <div className="pillar-media">
                <img src={awarenessImg} alt="Awareness Content" />
                <div className="pillar-media-label">
                  <span className="pillar-media-brand">PLEXAR SUTRA</span>
                  <span>Awareness Content</span>
                </div>
              </div>
              <div className="pillar-body">
                <div className="pillar-num">Pillar 01</div>
                <h3>Awareness Content</h3>
                <p>
                  Practical real-world literacy covering career guidance, personal finance, scam safety, GST &amp;
                  compliance, business operations, and everyday AI tools.
                </p>
                <div className="pillar-meta">
                  <span className="badge badge-gold">27 Core Topics</span>
                  <span className="badge badge-navy">OTT Summary</span>
                </div>
              </div>
            </div>

            <div
              className="pillar-card"
              onClick={() => selectPillarAndScroll('education')}
              style={{ cursor: 'pointer' }}
            >
              <div className="pillar-media">
                <img src={educationImg} alt="Educational Categories" />
                <div className="pillar-media-label">
                  <span className="pillar-media-brand">PLEXAR SUTRA</span>
                  <span>Educational Categories</span>
                </div>
              </div>
              <div className="pillar-body">
                <div className="pillar-num">Pillar 02</div>
                <h3>Educational Categories</h3>
                <p>
                  Deep skill-building curriculum spanning Generative AI, Cloud, FinTech, UI/UX, Robotics, Drone Tech,
                  AgriTech, EVs, and Career Readiness.
                </p>
                <div className="pillar-meta">
                  <span className="badge badge-gold">51 Categories</span>
                  <span className="badge badge-navy">400 Topics</span>
                  <span className="badge badge-navy">2,737 Videos</span>
                </div>
              </div>
            </div>

            <div
              className="pillar-card"
              onClick={() => selectPillarAndScroll('infotainment')}
              style={{ cursor: 'pointer' }}
            >
              <div className="pillar-media">
                <img src={infotainmentImg} alt="Infotainment" />
                <div className="pillar-media-label">
                  <span className="pillar-media-brand">PLEXAR SUTRA</span>
                  <span>Infotainment</span>
                </div>
              </div>
              <div className="pillar-body">
                <div className="pillar-num">Pillar 03</div>
                <h3>Infotainment</h3>
                <p>
                  Engaging 3-minute episodic storytelling across ISRO space missions, psychology, mysteries, science
                  discoveries, Indian history, and &ldquo;What If?&rdquo; scenarios.
                </p>
                <div className="pillar-meta">
                  <span className="badge badge-gold">80 Series</span>
                  <span className="badge badge-navy">1,200 Episodes</span>
                  <span className="badge badge-navy">60 Hours</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white" id="catalog">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Interactive Content Library</div>
            <h2 className="section-title">Explore All 158+ Topics &amp; Categories</h2>
            <p className="section-desc">
              Switch between our three pillars or search any topic directly from the master content blueprints.
            </p>
          </div>
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${landingPillar === 'awareness' ? 'active' : ''}`}
              onClick={() => setLandingPillar('awareness')}
            >
              Awareness Content (27)
            </button>
            <button
              type="button"
              className={`tab-btn ${landingPillar === 'education' ? 'active' : ''}`}
              onClick={() => setLandingPillar('education')}
            >
              Educational Categories (51)
            </button>
            <button
              type="button"
              className={`tab-btn ${landingPillar === 'infotainment' ? 'active' : ''}`}
              onClick={() => setLandingPillar('infotainment')}
            >
              Infotainment Topics (80)
            </button>
          </div>

          <div className="catalog-controls">
            <input
              type="text"
              className="search-input"
              placeholder="Search topics, categories, keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <span className="badge badge-navy">Showing {items.length} items</span>
          </div>

          <div className="catalog-grid">
            {items.length ? (
              items.map((item, i) => (
                <div key={`${landingPillar}-${i}`} className="catalog-item">
                  <div className="catalog-item-num">{item.num}</div>
                  <div className="catalog-item-title">{item.title}</div>
                  <div className="catalog-item-meta">{item.meta}</div>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--muted)' }}>No matching topics found.</p>
            )}
          </div>
        </div>
      </section>

      <section className="section" id="team">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Core Production Team</div>
            <h2 className="section-title">Meet The Plexar Sutra Leadership &amp; Team</h2>
            <p className="section-desc">
              Dedicated team members collaborating inside our shared workspace and admin review portal.
            </p>
          </div>
          <div className="team-grid">
            <div className="team-card leader">
              <div className="avatar">SR</div>
              <h4>Sai Rahul</h4>
              <div className="team-role">Team Leader &bull; Admin Portal</div>
              <p className="team-bio">
                Oversees project roadmap, approves submitted work, assigns tasks, and manages overall quality.
              </p>
            </div>
            <div className="team-card">
              <div className="avatar">M</div>
              <h4>Mohan</h4>
              <div className="team-role">Team Member</div>
              <p className="team-bio">
                Educational categories structuring, research, and production deliverable uploads.
              </p>
            </div>
            <div className="team-card">
              <div className="avatar">A</div>
              <h4>Akash</h4>
              <div className="team-role">Team Member &bull; Editor</div>
              <p className="team-bio">Video editing, post-production, and infotainment visual deliverables.</p>
            </div>
            <div className="team-card">
              <div className="avatar">R</div>
              <h4>Rahul</h4>
              <div className="team-role">Team Member &bull; Editor</div>
              <p className="team-bio">Video &amp; content editing, post-production, and visual deliverables.</p>
            </div>
            <div className="team-card">
              <div className="avatar">S</div>
              <h4>Saraswathi</h4>
              <div className="team-role">Team Member &bull; Script Writer</div>
              <p className="team-bio">Script writing, awareness content coordination, and team documentation.</p>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="container footer-inner">
          <div>
            <strong className="serif" style={{ color: '#fff', letterSpacing: '0.06em', fontSize: '17px' }}>
              PLEXAR SUTRA
            </strong>
            <span style={{ marginLeft: '10px', opacity: 0.75 }}>
              &copy; 2026 OTT Content &amp; Team Portal
            </span>
          </div>
          <div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpenAuth('login')}>
              Log In
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginLeft: '8px' }}
              onClick={() => onOpenAuth('signup')}
            >
              Sign Up
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
