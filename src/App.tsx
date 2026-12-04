import { useMemo, useState, type FormEvent } from "react";

type Tab = "home" | "explore" | "post" | "business" | "profile";
type Post = { id: number; name: string; area: string; time: string; category: string; text: string; likes: number; comments: number; emoji: string };

const categories = [
  { icon: "🛍️", label: "Shops", detail: "Local dukanein" },
  { icon: "🧰", label: "Services", detail: "Kaam ke experts" },
  { icon: "👥", label: "Community", detail: "Apne log" },
  { icon: "♻️", label: "Buy & Sell", detail: "Second-hand" },
  { icon: "💼", label: "Jobs", detail: "Local naukri" },
  { icon: "🎉", label: "Events", detail: "Shehar ke events" },
  { icon: "📢", label: "Updates", detail: "Local khabrein" },
  { icon: "🤝", label: "Help", detail: "Madad aur support" },
];

const businesses = [
  { name: "Sharma Electricals", category: "Electrical & Hardware", area: "Ganjpara", type: "Shop", icon: "💡", rating: "Sample profile" },
  { name: "City Computer Care", category: "Computer Repair", area: "Indira Market", type: "Service", icon: "💻", rating: "Demo profile" },
  { name: "Khan Auto Service", category: "Two-wheeler Mechanic", area: "Station Road", type: "Service", icon: "🛵", rating: "Demo profile" },
  { name: "Fresh Basket", category: "Grocery & Daily Needs", area: "Padmanabhpur", type: "Shop", icon: "🥬", rating: "Sample profile" },
];

const initialPosts: Post[] = [
  { id: 1, name: "Rohit Verma", area: "Padmanabhpur", time: "15 min ago", category: "Question", text: "Padmanabhpur area mein koi reliable electrician suggest kar sakta hai? Ghar ki wiring check karwani hai.", likes: 8, comments: 4, emoji: "👨🏻" },
  { id: 2, name: "Neha Sahu", area: "Ganjpara", time: "1 hour ago", category: "Community", text: "Is Sunday colony mein cleanliness drive plan kar rahe hain. Jo log judna chahte hain, comment karein. Details yahin share karenge.", likes: 21, comments: 7, emoji: "👩🏻" },
  { id: 3, name: "Aman Khan", area: "Durg", time: "3 hours ago", category: "Recommendation", text: "Laptop repair ke liye Durg mein achhi service ka experience ho to naam aur area batayein.", likes: 5, comments: 3, emoji: "🧑🏻" },
];

function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All Durg");
  const [posts, setPosts] = useState(initialPosts);
  const [liked, setLiked] = useState<number[]>([]);
  const [showComposer, setShowComposer] = useState(false);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessCategory, setBusinessCategory] = useState("Shop");
  const [businessArea, setBusinessArea] = useState("");

  const filteredBusinesses = useMemo(
    () => businesses.filter((item) => `${item.name} ${item.category} ${item.area}`.toLowerCase().includes(query.toLowerCase())),
    [query],
  );
  const visiblePosts = useMemo(
    () => posts.filter((post) => (area === "All Durg" || post.area === area) && `${post.name} ${post.text} ${post.category}`.toLowerCase().includes(query.toLowerCase())),
    [area, posts, query],
  );

  function publishPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    setPosts([{ id: Date.now(), name: "You", area: area === "All Durg" ? "Durg" : area, time: "Just now", category: "Community", text: draft.trim(), likes: 0, comments: 0, emoji: "🙂" }, ...posts]);
    setDraft("");
    setShowComposer(false);
    setTab("home");
    setNotice("Demo post is added in this browser session. Login and database will be connected in the next phase.");
  }

  function submitBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(`Thanks! “${businessName}” ka demo request form submit hua. Live listing approval abhi connect nahi hai.`);
    setBusinessName("");
    setBusinessArea("");
  }

  function toggleLike(id: number) {
    setLiked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  const navItems: { id: Tab; icon: string; label: string }[] = [
    { id: "home", icon: "⌂", label: "Home" },
    { id: "explore", icon: "⌕", label: "Explore" },
    { id: "post", icon: "+", label: "Post" },
    { id: "business", icon: "▦", label: "Business" },
    { id: "profile", icon: "○", label: "Profile" },
  ];

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={() => setTab("home")} aria-label="Apna Durg home">
          <span className="brand-mark">अ</span>
          <span><strong>Apna Durg</strong><small>Aapka shehar, aapki community</small></span>
        </a>
        <div className="header-actions">
          <span className="location-chip">⌖ <select value={area} onChange={(event) => setArea(event.target.value)} aria-label="Select Durg area"><option>All Durg</option><option>Padmanabhpur</option><option>Ganjpara</option><option>Indira Market</option><option>Station Road</option></select></span>
          <button className="icon-button" aria-label="Notifications" onClick={() => setNotice("Notifications feature next phase mein aayega.")}>♧</button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="demo-badge">TEST PREVIEW · SAMPLE DATA</span><span className="eyebrow">YOUR CITY. YOUR PEOPLE.</span>
            <h1>Durg mein jo chahiye,<br /><em>Apna Durg</em> par khojiye.</h1>
            <p>Apne shehar ke logon, local dukano aur services se ek hi jagah judiyе.</p>
            <label className="search-box">
              <span>⌕</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Shop, service ya local update khojein..." />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search">×</button>}
            </label>
            <div className="hero-meta"><span>📍 Durg, Chhattisgarh</span><span>•</span><span>Made for locals</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="sun"></div><div className="city-line line-one"></div><div className="city-line line-two"></div><div className="city-line line-three"></div>
            <div className="art-note"><span>🤝</span><strong>Apna shehar.<br />Apni pehchaan.</strong></div>
            <div className="art-tag">DURG • CG</div>
          </div>
        </section>

        {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}

        {tab === "home" && (
          <>
            <section className="section-block">
              <div className="section-heading"><div><span className="eyebrow">EXPLORE YOUR CITY</span><h2>Shehar mein kya chal raha hai?</h2></div><button className="text-button" onClick={() => setTab("explore")}>Sab dekhein ↗</button></div>
              <div className="category-grid">{categories.map((item) => <button className="category-card" key={item.label} onClick={() => { setQuery(item.label === "Shops" ? "shop" : item.label === "Services" ? "service" : ""); setTab("explore"); }}><span className="category-icon">{item.icon}</span><strong>{item.label}</strong><small>{item.detail}</small></button>)}</div>
            </section>
            <section className="section-block feed-layout">
              <div className="feed-main">
                <div className="section-heading"><div><span className="eyebrow">LOCAL COMMUNITY</span><h2>Apne log, apni baat</h2></div><button className="primary-button compact" onClick={() => setShowComposer(true)}>＋ Post likhein</button></div>
                <button className="composer-teaser" onClick={() => setShowComposer(true)}><span className="avatar">🙂</span><span>Apne area ke baare mein kuch share karein...</span><b>＋</b></button>
                <div className="feed-list">{visiblePosts.length ? visiblePosts.map((post) => <article className="post-card" key={post.id}><div className="post-top"><span className="avatar">{post.emoji}</span><div className="post-person"><strong>{post.name}</strong><small>{post.area} · {post.time}</small></div><span className="post-tag">{post.category}</span></div><p>{post.text}</p><div className="post-actions"><button className={liked.includes(post.id) ? "liked" : ""} onClick={() => toggleLike(post.id)}>♡ {post.likes + (liked.includes(post.id) ? 1 : 0)} Likes</button><button onClick={() => setNotice("Comments ka live feature database integration ke baad aayega.")}>◯ {post.comments} Comments</button><button onClick={() => setNotice("Share feature next phase mein aayega.")}>↗ Share</button></div></article>) : <div className="empty-state">Is filter mein abhi koi post nahi hai. Pehli post aap karein!</div>}</div>
              </div>
              <aside className="side-column"><div className="side-card"><span className="eyebrow">LOCAL SPOTLIGHT</span><h3>Durg ka business, Durg ki pehchaan.</h3><p>Apni shop ya service ko Apna Durg par list karne ki taiyari karein.</p><button className="primary-button full" onClick={() => setTab("business")}>Business add karein ↗</button></div><div className="side-card side-light"><span className="eyebrow">COMMUNITY FIRST</span><h3>Ek doosre ki madad karein.</h3><p>Recommendation, local help aur useful information share karein.</p></div></aside>
            </section>
          </>
        )}

        {tab === "explore" && <section className="section-block page-section"><div className="section-heading"><div><span className="eyebrow">DISCOVER LOCAL</span><h2>Durg ke shops aur services</h2><p className="muted">Ye sample listings hain. Real businesses owner approval ke baad add honge.</p></div></div><div className="business-grid">{filteredBusinesses.map((item) => <article className="business-card" key={item.name}><div className="business-icon">{item.icon}</div><div className="business-info"><span className="post-tag">{item.type}</span><h3>{item.name}</h3><p>{item.category}</p><small>⌖ {item.area}, Durg</small><small>{item.rating}</small></div><button className="outline-button" onClick={() => setNotice("Business contact details live listing approval ke baad dikhengi.")}>Details ↗</button></article>)}</div>{!filteredBusinesses.length && <div className="empty-state">Koi matching listing nahi mili.</div>}</section>}

        {tab === "business" && <section className="section-block page-section business-page"><div><span className="eyebrow">GROW LOCAL</span><h2>Apna business Durg ko dikhayein.</h2><p className="muted">Shop, professional service ya local business ka basic request bhejein. Abhi ye demo form hai; public listing admin approval ke baad hi hogi.</p></div><form className="form-card" onSubmit={submitBusiness}><label>Business / service ka naam<input required value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="Jaise Sharma Electricals" /></label><label>Listing type<select value={businessCategory} onChange={(event) => setBusinessCategory(event.target.value)}><option>Shop</option><option>Professional Service</option><option>Restaurant / Food</option><option>Other</option></select></label><label>Area in Durg<input required value={businessArea} onChange={(event) => setBusinessArea(event.target.value)} placeholder="Jaise Ganjpara" /></label><button className="primary-button" type="submit">Demo request submit karein ↗</button></form><div className="trust-note">🔒 Public listing se pehle business details verify ki jayengi.</div></section>}

        {tab === "profile" && <section className="section-block page-section profile-page"><div className="profile-avatar">🙂</div><span className="eyebrow">YOUR SPACE</span><h2>Apna profile banayein</h2><p className="muted">Abhi aap guest mode mein app dekh rahe hain. Login aur personal profile Supabase integration ke baad aayega.</p><button className="primary-button" onClick={() => setNotice("Secure sign-in next development phase mein connect hoga.")}>Login / Sign up (coming soon)</button><div className="profile-features"><span>✓ Local feed explore karein</span><span>✓ Shops aur services discover karein</span><span>○ Post publish karne ke liye real account next phase mein</span></div></section>}
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">{navItems.map((item) => <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => item.id === "post" ? setShowComposer(true) : setTab(item.id)}><span className="nav-icon">{item.icon}</span><small>{item.label}</small></button>)}</nav>

      {showComposer && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowComposer(false); }}><form className="composer-modal" onSubmit={publishPost}><div className="modal-heading"><div><span className="eyebrow">COMMUNITY POST</span><h2>Apni baat share karein</h2></div><button type="button" className="icon-button" onClick={() => setShowComposer(false)} aria-label="Close">×</button></div><textarea autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Aapke area mein kya chal raha hai? Koi sawaal, recommendation ya useful update..." rows={5} maxLength={500} /><div className="modal-footer"><small>{draft.length}/500 · Demo only</small><button className="primary-button" disabled={!draft.trim()} type="submit">Post preview add karein ↗</button></div><p className="muted tiny">Ye post filhaal sirf isi browser session mein dikhegi; public sharing ke liye account aur database abhi connect nahi hain.</p></form></div>}

      <footer className="footer"><strong>Apna Durg</strong><span>Ek shehar, ek community, ek platform.</span><small>Independent community platform · Not an official government service</small></footer>
    </div>
  );
}

export default App;
