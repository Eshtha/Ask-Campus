import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Bot, ChevronDown, Copy, Plus, Trash2, User } from 'lucide-react';
import { AppShell } from '../components/Layout';
import { api } from '../services/api';

export default function Chat() {
  const { conversationId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const initialQuestionSent = useRef(false);

  const send = useCallback(async (text = input) => {
    const question = text.trim();
    if (!question || typing) return;
    setInput('');
    setError('');
    setMessages((current) => [...current, { role: 'user', message: question, createdAt: new Date().toISOString() }]);
    setTyping(true);
    try {
      const result = await api('/chat/ask', { method: 'POST', body: JSON.stringify({ question, conversationId }) });
      navigate(`/chat/${result.data.conversationId}`, { replace: true });
      setMessages((current) => [...current, {
        role: 'assistant',
        message: result.data.answer,
        status: result.data.status,
        matchedFAQs: result.data.sources
      }]);
    } catch (error) {
      setError(error.message);
      setMessages((current) => current.slice(0, -1));
    } finally {
      setTyping(false);
    }
  }, [conversationId, input, navigate, typing]);

  useEffect(() => {
    const controller = new AbortController();
    const loadConversations = async () => {
      try {
        const result = await api('/chat/conversations', { signal: controller.signal });
        if (!controller.signal.aborted) setConversations(result.data);
      } catch (error) {
        if (!controller.signal.aborted) setError(error.message);
      }
    };
    loadConversations();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const loadConversation = async () => {
      setError('');
      if (!conversationId) {
        setMessages([]);
        return;
      }
      try {
        const result = await api(`/chat/conversations/${conversationId}`, { signal: controller.signal });
        if (!controller.signal.aborted) setMessages(result.data);
      } catch (error) {
        if (!controller.signal.aborted) setError(error.message);
      }
    };
    loadConversation();
    return () => controller.abort();
  }, [conversationId]);

  useEffect(() => {
    const initialQuestion = location.state?.initialQuestion;
    if (!initialQuestion || initialQuestionSent.current) return;
    initialQuestionSent.current = true;
    navigate(location.pathname, { replace: true, state: null });
    send(initialQuestion);
  }, [location.pathname, location.state?.initialQuestion, navigate, send]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const deleteConversation = async () => {
    if (!conversationId || !confirm('Delete this conversation?')) return;
    await api(`/chat/conversations/${conversationId}`, { method: 'DELETE' });
    navigate('/chat');
  };

  return (
    <AppShell title="AI Assistant">
      <div className="chat-layout">
        <aside className="chat-sidebar">
          <button className="btn btn-primary new-chat" onClick={() => navigate('/chat')}><Plus size={17} /> New conversation</button>
          <div className="chat-history">{conversations.map((item) => <button key={item._id} className={item._id === conversationId ? 'active' : ''} onClick={() => navigate(`/chat/${item._id}`)}><span>{item.title}</span><small>{new Date(item.lastMessageAt).toLocaleDateString()}</small></button>)}</div>
        </aside>
        <section className="chat-panel">
          <header className="chat-header"><div className="chat-agent"><span><Bot size={18} /></span><div><strong>AskCampus AI</strong><small><i /> Ready to help</small></div></div>{conversationId && <button className="icon-button danger" onClick={deleteConversation} aria-label="Delete conversation"><Trash2 size={16} /></button>}</header>
          <div className="messages">
            {!messages.length && !typing && <div className="chat-empty"><span><Bot size={28} /></span><h3>How can I help you today?</h3><p>Ask a question about admissions, fees, exams, or campus services.</p><div className="prompt-grid">{['What documents are needed for admission?', 'How do I check exam dates?', 'Where can I find bus routes?'].map((prompt) => <button key={prompt} onClick={() => send(prompt)}>{prompt}<ArrowRight size={14} /></button>)}</div></div>}
            {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
              <span className="message-avatar">{message.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}</span>
              <div className="message-body"><div className="message-meta"><strong>{message.role === 'assistant' ? 'AskCampus' : 'You'}</strong><small>{message.createdAt ? new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</small></div><p>{message.message}</p>
                {message.matchedFAQs?.length > 0 && <details className="sources"><summary><DatabaseIcon /> Based on {message.matchedFAQs.length} FAQ source{message.matchedFAQs.length > 1 ? 's' : ''} <ChevronDown size={14} /></summary>{message.matchedFAQs.map((faq) => <div className="source-item" key={faq.id || faq._id}><strong>{faq.question || 'Matched FAQ'}</strong><p>{faq.answer}</p></div>)}</details>}
                {message.role === 'assistant' && <button className="copy-button" onClick={() => navigator.clipboard.writeText(message.message)}><Copy size={13} /> Copy</button>}
              </div>
            </div>)}
            {typing && <div className="message assistant"><span className="message-avatar"><Bot size={16} /></span><div className="typing"><i /><i /><i /></div></div>}
            {error && <div className="alert error">{error}</div>}
            <div ref={bottomRef} />
          </div>
          <form className="chat-compose" onSubmit={(e) => { e.preventDefault(); send(); }}><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a campus question..." /><button className="send-button" disabled={!input.trim() || typing} aria-label="Send"><ArrowRight size={18} /></button></form>
        </section>
      </div>
    </AppShell>
  );
}

function DatabaseIcon() {
  return <span className="source-icon">FAQ</span>;
}
