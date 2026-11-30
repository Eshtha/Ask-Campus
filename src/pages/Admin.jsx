import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BarChart3, Download, Pencil, Plus, Search, Trash2, Users, Database, MessageCircle, HelpCircle } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AppShell } from '../components/Layout';
import { api, downloadFile } from '../services/api';

export default function Admin() {
  const { section = 'overview' } = useParams();
  return (
    <AppShell title={sectionTitle(section)} student={false}>
      {section === 'overview' && <Dashboard />}
      {section === 'faqs' && <FAQManager />}
      {section === 'categories' && <CategoryManager />}
      {section === 'students' && <StudentManager />}
      {section === 'conversations' && <ConversationManager />}
      {section === 'reports' && <Reports />}
    </AppShell>
  );
}

function sectionTitle(section) {
  return ({ overview: 'Administration overview', faqs: 'FAQ management', categories: 'Category management', students: 'Student management', conversations: 'Conversation monitoring', reports: 'Analytics and reports' })[section] || 'Administration';
}

function StatCard({ icon, label, value, tone }) {
  return <article className={`stat-card ${tone || ''}`}><span>{icon}</span><div><small>{label}</small><strong>{value}</strong></div></article>;
}

function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api('/admin/dashboard').then((r) => setData(r.data)).catch(() => {}); }, []);
  if (!data) return <div className="skeleton-grid"><div /><div /><div /><div /></div>;
  return <>
    <div className="stats-grid">
      <StatCard icon={<Users />} label="Registered students" value={data.totals.students} tone="blue" />
      <StatCard icon={<Database />} label="Published FAQs" value={data.totals.faqs} tone="teal" />
      <StatCard icon={<MessageCircle />} label="Conversations" value={data.totals.conversations} tone="purple" />
      <StatCard icon={<HelpCircle />} label="Unanswered" value={data.totals.unanswered} tone="amber" />
    </div>
    <div className="admin-grid">
      <section className="panel chart-panel"><div className="panel-header"><div><span className="eyebrow">Knowledge base</span><h3>Popular categories</h3></div></div>
        <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.categoryDistribution}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="name" stroke="#8e9bb1" fontSize={12} /><YAxis stroke="#8e9bb1" fontSize={12} allowDecimals={false} /><Tooltip contentStyle={{ background: '#1B2940', border: '1px solid rgba(255,255,255,.1)', borderRadius: 10 }} /><Bar dataKey="count" fill="#6C8CFF" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </section>
      <section className="panel"><div className="panel-header"><div><span className="eyebrow">Live</span><h3>Recent questions</h3></div></div>
        <div className="activity-list">{data.recentActivity.map((row) => <article key={row._id}><span>{row.userId?.name?.[0] || 'S'}</span><div><strong>{row.message}</strong><small>{row.userId?.name || 'Student'} · {new Date(row.createdAt).toLocaleDateString()}</small></div></article>)}</div>
      </section>
    </div>
  </>;
}

function FAQManager() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ question: '', answer: '', category: '', keywords: '', tags: '', isPublished: true });
  const load = () => api(`/faqs?includeUnpublished=true&search=${encodeURIComponent(search)}&limit=100`).then((r) => setItems(r.data.items)).catch(() => {});
  useEffect(() => { load(); api('/categories').then((r) => setCategories(r.data)); }, []);
  useEffect(() => { const timer = setTimeout(load, 250); return () => clearTimeout(timer); }, [search]);
  const open = (faq) => {
    setForm(faq ? { question: faq.question, answer: faq.answer, category: faq.category?._id || faq.category, keywords: faq.keywords?.join(', ') || '', tags: faq.tags?.join(', ') || '', isPublished: faq.isPublished } : { question: '', answer: '', category: categories[0]?._id || '', keywords: '', tags: '', isPublished: true });
    setModal(faq ? faq._id : 'new');
  };
  const submit = async (event) => {
    event.preventDefault();
    const payload = { ...form, keywords: form.keywords.split(',').map((v) => v.trim()).filter(Boolean), tags: form.tags.split(',').map((v) => v.trim()).filter(Boolean) };
    if (modal === 'new') await api('/faqs', { method: 'POST', body: JSON.stringify(payload) }); else await api(`/faqs/${modal}`, { method: 'PUT', body: JSON.stringify(payload) });
    setModal(null); load();
  };
  const remove = async (id) => { if (confirm('Delete this FAQ permanently?')) { await api(`/faqs/${id}`, { method: 'DELETE' }); load(); } };
  return <>
    <div className="toolbar"><div className="search-box"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search FAQs..." /></div><button className="btn btn-primary" onClick={() => open(null)}><Plus size={16} /> New FAQ</button></div>
    <div className="table-card"><table><thead><tr><th>Question</th><th>Category</th><th>Status</th><th>Updated</th><th /></tr></thead><tbody>{items.map((faq) => <tr key={faq._id}><td><strong>{faq.question}</strong></td><td>{faq.category?.name || '—'}</td><td><span className={`status ${faq.isPublished ? 'published' : 'draft'}`}>{faq.isPublished ? 'Published' : 'Draft'}</span></td><td>{new Date(faq.updatedAt).toLocaleDateString()}</td><td><button className="icon-button" onClick={() => open(faq)}><Pencil size={15} /></button><button className="icon-button danger" onClick={() => remove(faq._id)}><Trash2 size={15} /></button></td></tr>)}</tbody></table></div>
    {modal && <Modal title={modal === 'new' ? 'Create FAQ' : 'Edit FAQ'} onClose={() => setModal(null)}><form className="modal-form" onSubmit={submit}><label>Question<input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} required /></label><label>Answer<textarea rows="5" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} required /></label><label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></label><label>Keywords<input value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} placeholder="admission, documents" /></label><label>Tags<input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /></label><label className="check-row"><input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} /> Published</label><div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary" type="submit">Save FAQ</button></div></form></Modal>}
  </>;
}

function CategoryManager() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const load = () => api('/categories').then((r) => setItems(r.data)).catch(() => {});
  useEffect(load, []);
  const submit = async (event) => { event.preventEvent?.(); event.preventDefault(); if (editing) await api(`/categories/${editing}`, { method: 'PUT', body: JSON.stringify(form) }); else await api('/categories', { method: 'POST', body: JSON.stringify(form) }); setEditing(null); setForm({ name: '', description: '' }); load(); };
  const remove = async (id) => { if (confirm('Delete this category?')) { try { await api(`/categories/${id}`, { method: 'DELETE' }); load(); } catch (e) { alert(e.message); } } };
  return <div className="category-layout"><div className="panel"><div className="panel-header"><h3>Categories</h3></div><div className="category-list">{items.map((item) => <article key={item._id}><div><strong>{item.name}</strong><p>{item.description || 'No description'}</p></div><button className="icon-button" onClick={() => { setEditing(item._id); setForm({ name: item.name, description: item.description }); }}><Pencil size={15} /></button><button className="icon-button danger" onClick={() => remove(item._id)}><Trash2 size={15} /></button></article>)}</div></div><form className="panel category-form" onSubmit={submit}><h3>{editing ? 'Edit category' : 'New category'}</h3><label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label>Description<textarea rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label><button className="btn btn-primary">{editing ? 'Save changes' : 'Create category'}</button></form></div>;
}

function StudentManager() {
  const [result, setResult] = useState({ items: [], total: 0 });
  const [search, setSearch] = useState('');
  const load = () => api(`/admin/students?search=${encodeURIComponent(search)}&limit=100`).then((r) => setResult(r.data)).catch(() => {});
  useEffect(load, []);
  useEffect(() => { const timer = setTimeout(load, 250); return () => clearTimeout(timer); }, [search]);
  const toggle = async (student) => { await api(`/admin/students/${student._id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive: !student.isActive }) }); load(); };
  return <><div className="toolbar"><div className="search-box"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." /></div><strong>{result.total} students</strong></div><div className="table-card"><table><thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Joined</th><th /></tr></thead><tbody>{result.items.map((student) => <tr key={student._id}><td><strong>{student.name}</strong></td><td>{student.email}</td><td><span className={`status ${student.isActive ? 'published' : 'draft'}`}>{student.isActive ? 'Active' : 'Inactive'}</span></td><td>{new Date(student.createdAt).toLocaleDateString()}</td><td><button className="btn btn-ghost" onClick={() => toggle(student)}>{student.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div></>;
}

function ConversationManager() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  useEffect(() => { api(`/admin/conversations?search=${encodeURIComponent(search)}&limit=100`).then((r) => setItems(r.data.items)).catch(() => {}); }, [search]);
  return <><div className="toolbar"><div className="search-box"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search questions..." /></div></div><div className="table-card"><table><thead><tr><th>Question</th><th>Student</th><th>Status</th><th>Date</th></tr></thead><tbody>{items.map((item) => <tr key={item._id}><td><strong>{item.message}</strong></td><td>{item.userId?.name || 'Student'}</td><td><span className={`status ${item.status === 'answered' ? 'published' : 'draft'}`}>{item.status}</span></td><td>{new Date(item.createdAt).toLocaleString()}</td></tr>)}</tbody></table></div></>;
}

function Reports() {
  const [most, setMost] = useState([]);
  const [unanswered, setUnanswered] = useState([]);
  const [activity, setActivity] = useState([]);
  useEffect(() => {
    api('/admin/reports/most-asked').then((r) => setMost(r.data));
    api('/admin/reports/unanswered').then((r) => setUnanswered(r.data));
    api('/admin/reports/activity').then((r) => setActivity(r.data.daily));
  }, []);
  const exportReport = async (type) => {
    try {
      await downloadFile(`/admin/reports/export?type=${type}`, `${type}-report.csv`);
    } catch (error) {
      alert(error.message);
    }
  };
  return <><div className="toolbar"><button className="btn btn-ghost" onClick={() => exportReport('most-asked')}><Download size={16} /> Export most asked</button><button className="btn btn-ghost" onClick={() => exportReport('unanswered')}><Download size={16} /> Export unanswered</button></div><div className="admin-grid"><section className="panel chart-panel"><div className="panel-header"><h3>Question activity</h3></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={activity}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="_id" stroke="#8e9bb1" fontSize={11} /><YAxis stroke="#8e9bb1" fontSize={11} /><Tooltip contentStyle={{ background: '#1B2940', border: '1px solid rgba(255,255,255,.1)' }} /><Bar dataKey="questions" fill="#47D7C1" radius={[5,5,0,0]} /></BarChart></ResponsiveContainer></div></section><section className="panel"><div className="panel-header"><h3>Most asked</h3></div><div className="rank-list">{most.slice(0, 10).map((row, i) => <article key={row._id}><b>{i + 1}</b><div><strong>{row.question}</strong><small>{row.occurrences} occurrences</small></div></article>)}</div></section></div><section className="panel report-table"><div className="panel-header"><h3>Unanswered questions</h3></div><div className="table-card"><table><thead><tr><th>Question</th><th>Status</th><th>Date</th></tr></thead><tbody>{unanswered.map((row, i) => <tr key={i}><td>{row.question || 'Question unavailable'}</td><td><span className="status draft">{row.status}</span></td><td>{new Date(row.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div></section></>;
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="modal"><header><h3>{title}</h3><button className="icon-button" onClick={onClose}>×</button></header>{children}</div></div>;
}
