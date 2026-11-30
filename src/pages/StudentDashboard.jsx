import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, Clock3, MessageCircle, Search } from 'lucide-react';
import { AppShell } from '../components/Layout';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function StudentDashboard() {
  const [conversations, setConversations] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [question, setQuestion] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api('/chat/conversations').then((r) => setConversations(r.data)).catch(() => {});
    api('/faqs?limit=6').then((r) => setFaqs(r.data.items)).catch(() => {});
  }, []);

  const ask = (event) => {
    event.preventDefault();
    if (question.trim()) navigate('/chat', { state: { initialQuestion: question.trim() } });
  };

  const suggested = ['How do I apply for admission?', 'Where is the examination timetable?', 'What is the attendance requirement?', 'How do I join a student club?'];

  return (
    <AppShell title="Overview">
      <div className="welcome-row"><div><span className="eyebrow">Student workspace</span><h2>Good to see you, {user?.name?.split(' ')[0]}</h2><p>What can we help you find today?</p></div><Link className="btn btn-primary" to="/chat"><Bot size={17} /> Start a conversation</Link></div>
      <form className="ask-bar" onSubmit={ask}><Search size={20} /><input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about admissions, fees, exams, hostels..." /><button className="btn btn-primary" type="submit">Ask <ArrowRight size={16} /></button></form>
      <div className="dashboard-grid">
        <section className="panel"><div className="panel-header"><div><span className="eyebrow">Recent</span><h3>Conversations</h3></div><Link to="/chat">View all</Link></div>
          {conversations.length ? conversations.slice(0, 5).map((item) => <Link className="conversation-row" key={item._id} to={`/chat/${item._id}`}><span className="icon-box"><MessageCircle size={16} /></span><div><strong>{item.title}</strong><small><Clock3 size={12} /> {new Date(item.lastMessageAt).toLocaleDateString()}</small></div><ArrowRight size={15} /></Link>) :
            <div className="empty-state"><MessageCircle /><h4>No conversations yet</h4><p>Start with a question to create your first conversation.</p></div>}
        </section>
        <section className="panel"><div className="panel-header"><div><span className="eyebrow">Popular</span><h3>Suggested questions</h3></div></div>
          <div className="suggested-list">{suggested.map((item) => <button key={item} onClick={() => navigate('/chat', { state: { initialQuestion: item } })}><Bot size={16} /><span>{item}</span><ArrowRight size={15} /></button>)}</div>
        </section>
      </div>
      <section className="panel faq-panel"><div className="panel-header"><div><span className="eyebrow">Knowledge base</span><h3>Frequently asked questions</h3></div></div>
        <div className="faq-mini-grid">{faqs.map((faq) => <button key={faq._id} onClick={() => navigate('/chat', { state: { initialQuestion: faq.question } })}><span>{faq.category?.name || 'General'}</span><strong>{faq.question}</strong><ArrowRight size={15} /></button>)}</div>
      </section>
    </AppShell>
  );
}
