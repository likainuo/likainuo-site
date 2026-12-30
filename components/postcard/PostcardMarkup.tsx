/* Static postcard markup hydrated with EN/ES copy by /kainuo/postcard.js */
export default function PostcardMarkup() {
  return (
    <div style={{ display: "contents" }} suppressHydrationWarning>
      <header className="bar">
        <a className="signature" href="#home">Kainuo Li<span className="dot"></span></a>
        <p className="hello-small" data-i18n="hello">{"Hi, I'm Kainuo."}</p>
        <nav className="menu" aria-label="Page" data-i18n-aria="nav">
          <a href="#about" data-i18n="navAbout">About</a>
          <a href="#life" data-i18n="navLife">Years</a>
          <a href="#archive" data-i18n="navGuide">Interests</a>
          <a href="#build" data-i18n="navBuild">Academics</a>
          <a href="/catalog" data-i18n="navCatalog">Catalog</a>
          <a href="#contact" data-i18n="navContact">Contact</a>
          <div className="langs" role="group" aria-label="Language" data-i18n-aria="langLabel">
            <button type="button" data-lang="en" aria-pressed="true">EN</button>
            <button type="button" data-lang="es" aria-pressed="false">ES</button>
          </div>
        </nav>
      </header>
      
      <main id="home" style={{ display: "contents" }}>
      <section className="stage-wrap">
      <section className="stage" aria-labelledby="who">
        <div className="backdrop" aria-hidden={true}></div>
        <div className="glow" aria-hidden={true}></div>

        <div className="copy hero-copy">
          <p className="kicker">
            <span data-i18n="heroKicker">{"Hi, I'm Kainuo."}</span>
            <span className="dot" aria-hidden={true}></span>
          </p>
          <p className="lede" data-i18n-html="lede">
            {"I'm not great at hogging"}<br />the spotlight.<br /><em>Slow still counts.</em>
          </p>
          <p className="sub" data-i18n-html="heroSub">
            <em>Making small things feel human.</em><br />10th grade · Providence High · Charlotte, NC
          </p>
          <div className="cta">
            <a className="btn solid" href="#about" data-i18n="ctaAbout">About ↗</a>
            <a className="btn ghost resume-link" href="/kainuo/Kainuo_Li_Resume.pdf" target="_blank" rel="noopener" data-i18n="ctaResume">Resume ↓</a>
            <a className="mail" href="mailto:me@likainuo.com">me@likainuo.com</a>
          </div>
        </div>

        <div className="figure" aria-hidden="false">
          <div className="shadow"></div>
          <div className="halo"></div>
          <div className="face" role="button" tabIndex={0} data-i18n-aria="faceLabel" aria-label="Poke him — he smiles">
            <video className="still-clip calm-clip" muted loop playsInline preload="none" poster="/kainuo/face.webp" aria-hidden={true}><source data-src="/kainuo/idle.mp4" type="video/mp4" /></video>
            <video className="still-clip laugh-clip" muted loop playsInline preload="none" aria-hidden={true}><source data-src="/kainuo/laugh.mp4" type="video/mp4" /></video>
            <video className="still-clip shy-clip" muted loop playsInline preload="none" aria-hidden={true}><source data-src="/kainuo/shy.mp4" type="video/mp4" /></video>
            <img src="/kainuo/face.webp" className="still" width="1080" height="1440" alt="" data-i18n-alt="faceAlt" />
            <img src="/kainuo/face-blink.webp" className="blink" width="1080" height="1440" alt="" />
            <img src="/kainuo/face-shy.webp" className="shy" width="1080" height="1440" alt="" />
            <img src="/kainuo/face-grin.webp" className="laugh" width="1080" height="1440" alt="" />
            <img src="/kainuo/face-smile.webp" className="smile" width="1080" height="1440" alt="" />
            <div className="shy-overlay" aria-hidden={true}></div>
            <span className="hint" data-i18n="hint">Poke</span>
          </div>
          <p className="bubble" id="bubble" aria-live="polite"></p>
          <div className="dock">
            <div className="pick" role="group" aria-label="Mood" data-i18n-aria="moodLabel">
              <button className="m on" type="button" data-mood="calm" aria-pressed="true" data-i18n="moodCalm">Calm</button>
              <button className="m" type="button" data-mood="shy" aria-pressed="false" data-i18n="moodShy">Shy</button>
              <button className="m" type="button" data-mood="laugh" aria-pressed="false" data-i18n="moodSmile">Smile</button>
            </div>
            <p className="aside" id="aside-text"></p>
          </div>
        </div>
        <a className="scroll-cue" href="#about" data-i18n-aria="scrollCue" aria-label="Scroll">
          <span data-i18n="scrollCue">Scroll</span>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden={true}>
            <path d="M7 2v9.5M3.5 8.5 7 12l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
        <h1 id="who" className="visually-hidden">Kainuo Li</h1>
      </section>
      </section>
      
      <section id="about" className="about">
        <p className="eyebrow" data-i18n="aboutEyebrow">01 / About</p>
        <h2 data-i18n-html="aboutTitle">Someone who takes <em>the quiet work</em><br />seriously.</h2>
        <div className="prose">
          <p className="body" data-i18n="aboutBody"></p>
          <p className="body" data-i18n="aboutBody2"></p>
          <p className="body" data-i18n="aboutBody3"></p>
        </div>
        <dl className="facts" data-i18n-list="facts">
          <div><dt>Grade</dt><dd>10th</dd></div>
        </dl>
      </section>
      
      <section id="life" className="life">
        <p className="eyebrow" data-i18n="lifeEyebrow">02 / The years</p>
        <h2 data-i18n-html="lifeTitle">In every photo,<br />{"I'm "}<em>at the edge.</em></h2>
        <div className="prose">
          <p className="body" data-i18n="lifeBody"></p>
          <p className="body" data-i18n="lifeBody2"></p>
        </div>
        <ol className="reel" data-i18n-reel="reel" data-i18n-aria="reelLabel" aria-label="One moment a year">
          <li><time>2010</time><span></span></li>
        </ol>
        <p className="body en lifeFoot" data-i18n="lifeFoot"></p>

        <div className="strip reveal" data-i18n-strip="strip" data-i18n-aria="stripLabel" aria-label="A few of the good ones"></div>

        <figure className="sheet reveal">
          <figcaption data-i18n="sheetCap">Every year I have a photo of.</figcaption>
          <ol className="sheet-grid" data-i18n-sheet="sheet"></ol>
        </figure>

        <div className="more reveal" data-i18n-more="more" data-i18n-aria="moreLabel" aria-label="More photos"></div>
      </section>
      
      <section id="archive" className="chapters">
        <div className="band wide">
          <p className="eyebrow" data-i18n="guideEyebrow">03 / Beyond the classroom</p>
          <p className="band-num" aria-hidden={true}>No. 01<br />Practice</p>
          <h2 data-i18n-html="guideTitle">Small things, <em>done for years.</em></h2>
          <p className="body" data-i18n="guideBody"></p>
          <div className="cards" data-i18n-cards="cards"></div>
        </div>
        <div className="band wide">
          <p className="eyebrow" data-i18n="tableEyebrow">04 / A few things about me</p>
          <p className="band-num" aria-hidden={true}>No. 02<br />Character</p>
          <h2 data-i18n-html="tableTitle">What people <em>actually</em><br />notice.</h2>
          <div className="compare" data-i18n-rows="rows" role="table" data-i18n-aria="tableLabel" aria-label="Qualities">
            <div className="row head"><span role="columnheader">People say</span><span role="columnheader">What it means in practice</span></div>
          </div>
        </div>
      </section>
      
      <section id="build" className="build">
        <p className="eyebrow" data-i18n="buildEyebrow">05 / Academics</p>
        <h2 data-i18n-html="buildTitle">How school is going,<br /><em>honestly.</em></h2>
        <p className="body" data-i18n="buildBody"></p>
        <ul data-i18n-report="report"></ul>
        <p className="body build-foot" data-i18n="buildFoot"></p>

        <div className="projects">
          <h3 data-i18n="projTitle">Things I built</h3>
          <p className="body" data-i18n="projBody"></p>
          <div className="proj-grid" data-i18n-projects="projects"></div>
          <div className="proj-actions">
            <a className="btn solid" href="/catalog" data-i18n="projCatalogLabel">Browse full catalog ↗</a>
            <a className="btn ghost resume-link" href="/kainuo/Kainuo_Li_Resume.pdf" target="_blank" rel="noopener" data-i18n="projResumeLabel">Download 1-page Resume (PDF) ↓</a>
            <p className="proj-gh" hidden><a className="btn ghost gh-btn" rel="me noopener" href="#" data-i18n="projGhLabel" hidden>See it on GitHub ↗</a></p>
          </div>
          <p className="proj-note" data-i18n="projNote"></p>
        </div>

        <div className="notes">
          <h3 data-i18n="notesTitle">Short notes</h3>
          <p className="body" data-i18n="notesBody"></p>
          <div className="notes-grid" data-i18n-notes="notes"></div>
        </div>

        <p className="sign" data-i18n="sign">— Kainuo</p>
      </section>
      </main>
      
      <footer id="contact">
        <p data-i18n="footLead">Best reached by email.</p>
        <ul className="links">
          <li><a href="mailto:me@likainuo.com">me@likainuo.com</a></li>
          <li className="gh" hidden><a rel="me noopener" href="#" data-i18n="ghLabel">GitHub</a></li>
          <li className="tel" hidden><a href="tel:" data-i18n="telLabel">Call</a></li>
        </ul>
        <span>Charlotte, NC · 2026</span>
      </footer>
    </div>
  );
}
