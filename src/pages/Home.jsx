import { Link } from 'react-router-dom';
import { ArrowRight, Bot, CheckCircle2, Database, ShieldCheck, Sparkles } from 'lucide-react';
import { PublicNav } from '../components/Layout';

export default function Home() {
  return (
    <div className="home">
      <PublicNav />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={15} /> Intelligent campus support</div>
            <h1>Your Campus.<br /><span>One Intelligent Answer.</span></h1>
            <p>AskCampus gives every student instant, verified answers from your institution's official FAQ knowledge base.</p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-large" to="/register">Ask your first question <ArrowRight size={18} /></Link>
              <a className="btn btn-ghost btn-large" href="#how">See how it works</a>
            </div>
            <div className="trust-row"><CheckCircle2 size={17} /> FAQ-grounded responses <span /> <CheckCircle2 size={17} /> Secure student access</div>
          </div>
          <div className="chat-preview">
            <div className="preview-top"><span className="preview-bot"><Bot size={18} /></span><div><strong>AskCampus</strong><small><i /> Online</small></div></div>
            <div className="preview-messages">
              <div className="bubble user">What documents do I need for admission?</div>
              <div className="bubble assistant">You will typically need the application form, academic transcripts, identity proof, and passport-size photographs.</div>
              <div className="source-pill"><Database size={14} /> Based on Admissions FAQ</div>
            </div>
            <div className="preview-input">Ask a question... <span><ArrowRight size={16} /></span></div>
          </div>
        </section>

        <section className="feature-section" id="features">
          <div className="section-heading"><div className="eyebrow">Built for campus life</div><h2>Support that understands the question</h2></div>
          <div className="feature-grid">
            <article><span className="feature-icon"><Sparkles /></span><h3>Natural conversations</h3><p>Students ask in everyday language and receive clear, contextual answers.</p></article>
            <article><span className="feature-icon teal"><Database /></span><h3>Verified knowledge</h3><p>Every answer is grounded in your institution's published FAQ database.</p></article>
            <article><span className="feature-icon purple"><ShieldCheck /></span><h3>Secure by design</h3><p>Private conversations, role-based access, and protected API routes.</p></article>
          </div>
        </section>

        <section className="how-section" id="how">
          <div className="section-heading"><div className="eyebrow">How it works</div><h2>From question to verified answer</h2></div>
          <div className="steps">
            <article><b>1</b><div><h3>Ask naturally</h3><p>Type a question in your own words.</p></div></article>
            <article><b>2</b><div><h3>Search the knowledge base</h3><p>AskCampus retrieves relevant published FAQs.</p></div></article>
            <article><b>3</b><div><h3>Get a clear answer</h3><p>AI explains the verified information transparently.</p></div></article>
          </div>
        </section>

        <section className="faq-section" id="faq">
          <div className="section-heading"><div className="eyebrow">Frequently asked</div><h2>Questions, answered</h2></div>
          <div className="faq-grid">
            {[
              ['Is AskCampus available all the time?', 'Yes. Students can access the assistant at any time through their account.'],
              ['Does AskCampus make up answers?', 'No. When no reliable FAQ context is found, it clearly says so and recommends contacting the relevant department.'],
              ['Can administrators manage the knowledge base?', 'Yes. Admins can create, update, publish, categorize, and analyze FAQs.']
            ].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>
      </main>
      <footer className="footer"><div className="brand"><span className="brand-mark"><Bot size={20} /></span><span>AskCampus</span></div><p>Campus support, intelligently delivered.</p></footer>
    </div>
  );
}
