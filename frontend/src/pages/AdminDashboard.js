import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AdminSidebar } from '../components/AdminSidebar';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Switch } from '../components/ui/switch';
import { Toaster, toast } from 'sonner';
import { ScrollArea } from '../components/ui/scroll-area';
import { Separator } from '../components/ui/separator';
import axios from 'axios';
import { Plus, Pencil, Trash2, Upload, X, Image as ImageIcon, FolderOpen, User, Mail, KeyRound, Globe, Search, Check } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const getHeaders = (token) => ({ Authorization: `Bearer ${token}` });

// ─── Reusable Section Header ───
function SectionHeader({ label, title }) {
  return (
    <div className="mb-6">
      <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-1">{label}</p>
      <h2 className="text-lg font-medium text-[#F5F5F5]">{title}</h2>
    </div>
  );
}

// ─── Reusable Field Block ───
function FieldBlock({ label, children }) {
  return (
    <div>
      <Label className="text-xs text-neutral-500 mb-1.5 block">{label}</Label>
      {children}
    </div>
  );
}

const inputCls = "bg-[#121212] border-white/10 text-white placeholder:text-neutral-600 focus:border-white/30";
const textareaCls = `${inputCls} min-h-[80px]`;
const cardCls = "p-6 border border-white/10 rounded-lg bg-[#0A0A0A]";
const saveBtnCls = "bg-white text-black px-5 py-2 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors disabled:opacity-50";

// ═══════════════════════════════════════
// HOME EDITOR
// ═══════════════════════════════════════
function HomeEditor() {
  const { token } = useAuth();
  const [form, setForm] = useState({
    hero_name: '', hero_title: '', hero_tagline: '', hero_cta_text: '', hero_cta_secondary: '',
    intro_text: '', skills_preview: [], featured_project_ids: []
  });
  const [projects, setProjects] = useState([]);
  const [saving, setSaving] = useState(false);
  const [newSkillPreview, setNewSkillPreview] = useState('');

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/home`),
      axios.get(`${API}/projects`)
    ]).then(([h, p]) => {
      if (h.data) setForm(f => ({
        ...f,
        hero_name: h.data.hero_name || '',
        hero_title: h.data.hero_title || '',
        hero_tagline: h.data.hero_tagline || '',
        hero_cta_text: h.data.hero_cta_text || '',
        hero_cta_secondary: h.data.hero_cta_secondary || '',
        intro_text: h.data.intro_text || '',
        skills_preview: h.data.skills_preview || [],
        featured_project_ids: h.data.featured_project_ids || []
      }));
      setProjects(p.data || []);
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/admin/home`, form, { headers: getHeaders(token) });
      toast.success('Home page updated');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const toggleFeatured = (id) => {
    setForm(f => ({
      ...f,
      featured_project_ids: f.featured_project_ids.includes(id)
        ? f.featured_project_ids.filter(x => x !== id)
        : [...f.featured_project_ids, id]
    }));
  };

  const addSkillPreview = () => {
    if (!newSkillPreview.trim()) return;
    setForm(f => ({ ...f, skills_preview: [...f.skills_preview, newSkillPreview.trim()] }));
    setNewSkillPreview('');
  };

  return (
    <div data-testid="home-editor">
      <SectionHeader label="CMS" title="Home Page" />

      <div className="space-y-6 max-w-3xl">
        {/* Hero Section */}
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Hero Section</p>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldBlock label="Name">
                <Input data-testid="home-hero-name" value={form.hero_name} onChange={e => setForm(f => ({ ...f, hero_name: e.target.value }))} className={inputCls} />
              </FieldBlock>
              <FieldBlock label="Title">
                <Input data-testid="home-hero-title" value={form.hero_title} onChange={e => setForm(f => ({ ...f, hero_title: e.target.value }))} className={inputCls} />
              </FieldBlock>
            </div>
            <FieldBlock label="Tagline">
              <Textarea data-testid="home-hero-tagline" value={form.hero_tagline} onChange={e => setForm(f => ({ ...f, hero_tagline: e.target.value }))} className={textareaCls} />
            </FieldBlock>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldBlock label="Primary CTA Text">
                <Input data-testid="home-cta-primary" value={form.hero_cta_text} onChange={e => setForm(f => ({ ...f, hero_cta_text: e.target.value }))} className={inputCls} />
              </FieldBlock>
              <FieldBlock label="Secondary CTA Text">
                <Input data-testid="home-cta-secondary" value={form.hero_cta_secondary} onChange={e => setForm(f => ({ ...f, hero_cta_secondary: e.target.value }))} className={inputCls} />
              </FieldBlock>
            </div>
          </div>
        </div>

        {/* Featured Projects Selector */}
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Featured Projects</p>
          <p className="text-xs text-neutral-500 mb-3">Select which projects to feature on the home page</p>
          <div className="space-y-2">
            {projects.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleFeatured(p.id)}
                data-testid={`feature-toggle-${p.id}`}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${
                  form.featured_project_ids.includes(p.id)
                    ? 'border-white/20 bg-white/[0.04]'
                    : 'border-white/[0.06] hover:border-white/10'
                }`}
              >
                <div className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${
                  form.featured_project_ids.includes(p.id) ? 'border-white bg-white' : 'border-white/20'
                }`}>
                  {form.featured_project_ids.includes(p.id) && <Check size={12} className="text-black" strokeWidth={2} />}
                </div>
                <div className="w-8 h-8 rounded overflow-hidden bg-[#121212] flex-shrink-0">
                  {p.thumbnail && <img src={p.thumbnail} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-[#F5F5F5] truncate">{p.title}</p>
                  <p className="font-mono text-[10px] text-neutral-600 uppercase">{p.category}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Optional Sections */}
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Optional Sections</p>
          <div className="space-y-4">
            <FieldBlock label="About Intro Text">
              <Textarea data-testid="home-intro-text" value={form.intro_text} onChange={e => setForm(f => ({ ...f, intro_text: e.target.value }))} className={textareaCls} />
            </FieldBlock>
            <FieldBlock label="Skills Preview Tags">
              <div className="flex flex-wrap gap-2 mb-2">
                {form.skills_preview.map((s, i) => (
                  <span key={i} className="inline-flex items-center gap-1 text-xs bg-white/[0.06] border border-white/[0.08] rounded-full px-3 py-1 text-neutral-300">
                    {s}
                    <button type="button" onClick={() => setForm(f => ({ ...f, skills_preview: f.skills_preview.filter((_, j) => j !== i) }))} className="hover:text-red-400"><X size={10} /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input value={newSkillPreview} onChange={e => setNewSkillPreview(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkillPreview())} placeholder="Add skill tag" className={`${inputCls} flex-1`} />
                <button type="button" onClick={addSkillPreview} className="px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white transition-colors"><Plus size={14} /></button>
              </div>
            </FieldBlock>
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} data-testid="save-home-btn" className={saveBtnCls}>
          {saving ? 'Saving...' : 'Save Home Page'}
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// PROJECTS MANAGER
// ═══════════════════════════════════════
function ProjectsManager() {
  const { token } = useAuth();
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '', description: '', thumbnail: '', category: '', tags: '',
    case_study: { role: '', tools: '', timeline: '', overview: '', problem: '', process: '', outcome: '' },
    prototype_link: '', images: [], featured: false, order: 0
  });

  const loadProjects = useCallback(() => {
    axios.get(`${API}/projects`).then(r => setProjects(r.data)).catch(() => {});
  }, []);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const resetForm = () => {
    setForm({
      title: '', description: '', thumbnail: '', category: '', tags: '',
      case_study: { role: '', tools: '', timeline: '', overview: '', problem: '', process: '', outcome: '' },
      prototype_link: '', images: [], featured: false, order: 0
    });
    setEditing(null);
  };

  const handleEdit = (p) => {
    setEditing(p.id);
    setForm({
      title: p.title || '', description: p.description || '', thumbnail: p.thumbnail || '',
      category: p.category || '', tags: (p.tags || []).join(', '),
      case_study: { role: '', tools: '', timeline: '', overview: '', problem: '', process: '', outcome: '', ...(p.case_study || {}) },
      prototype_link: p.prototype_link || '', images: p.images || [],
      featured: p.featured || false, order: p.order || 0,
    });
  };

  const handleSave = async () => {
    const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
    try {
      if (editing) {
        await axios.put(`${API}/admin/projects/${editing}`, payload, { headers: getHeaders(token) });
        toast.success('Project updated');
      } else {
        await axios.post(`${API}/admin/projects`, payload, { headers: getHeaders(token) });
        toast.success('Project created');
      }
      resetForm();
      loadProjects();
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed to save'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await axios.delete(`${API}/admin/projects/${id}`, { headers: getHeaders(token) });
      toast.success('Project deleted');
      loadProjects();
    } catch { toast.error('Failed to delete'); }
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axios.post(`${API}/admin/upload`, fd, { headers: { ...getHeaders(token), 'Content-Type': 'multipart/form-data' } });
      const url = `${API}/media/${res.data.id}`;
      if (field === 'thumbnail') setForm(f => ({ ...f, thumbnail: url }));
      else setForm(f => ({ ...f, images: [...f.images, url] }));
      toast.success('Uploaded');
    } catch { toast.error('Upload failed'); }
  };

  return (
    <div data-testid="projects-manager">
      <div className="flex items-center justify-between mb-6">
        <SectionHeader label="CMS" title="Projects" />
        {editing !== null && (
          <button data-testid="cancel-edit-btn" onClick={resetForm} className="text-xs text-neutral-500 hover:text-white transition-colors">Cancel Edit</button>
        )}
      </div>

      {/* Form */}
      <div className={`mb-8 space-y-4 ${cardCls}`}>
        <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-2">
          {editing ? 'Edit Project' : 'New Project'}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldBlock label="Title">
            <Input data-testid="project-title-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} />
          </FieldBlock>
          <FieldBlock label="Category">
            <Input data-testid="project-category-input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className={inputCls} />
          </FieldBlock>
        </div>
        <FieldBlock label="Description">
          <Textarea data-testid="project-description-input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={textareaCls} />
        </FieldBlock>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldBlock label="Thumbnail">
            <div className="flex gap-2">
              <Input data-testid="project-thumbnail-input" value={form.thumbnail} onChange={e => setForm(f => ({ ...f, thumbnail: e.target.value }))} className={`${inputCls} flex-1`} placeholder="URL or upload" />
              <label className="flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
                <Upload size={14} strokeWidth={1.5} /> Upload
                <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, 'thumbnail')} />
              </label>
            </div>
          </FieldBlock>
          <FieldBlock label="Tags (comma separated)">
            <Input data-testid="project-tags-input" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} className={inputCls} placeholder="UI Design, UX" />
          </FieldBlock>
        </div>
        <FieldBlock label="Prototype Link">
          <Input data-testid="project-prototype-input" value={form.prototype_link} onChange={e => setForm(f => ({ ...f, prototype_link: e.target.value }))} className={inputCls} />
        </FieldBlock>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch data-testid="project-featured-switch" checked={form.featured} onCheckedChange={v => setForm(f => ({ ...f, featured: v }))} />
            <Label className="text-xs text-neutral-400">Featured</Label>
          </div>
          <FieldBlock label="Order">
            <Input type="number" data-testid="project-order-input" value={form.order} onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value) || 0 }))} className={`${inputCls} w-20`} />
          </FieldBlock>
        </div>

        {/* Case Study */}
        <Separator className="bg-white/[0.06]" />
        <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500">Case Study</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['role', 'tools', 'timeline'].map(f => (
            <FieldBlock key={f} label={f.charAt(0).toUpperCase() + f.slice(1)}>
              <Input value={form.case_study[f]} onChange={e => setForm(fm => ({ ...fm, case_study: { ...fm.case_study, [f]: e.target.value } }))} className={inputCls} />
            </FieldBlock>
          ))}
        </div>
        {['overview', 'problem', 'process', 'outcome'].map(f => (
          <FieldBlock key={f} label={f.charAt(0).toUpperCase() + f.slice(1)}>
            <Textarea value={form.case_study[f]} onChange={e => setForm(fm => ({ ...fm, case_study: { ...fm.case_study, [f]: e.target.value } }))} className={`${inputCls} min-h-[60px]`} />
          </FieldBlock>
        ))}

        {/* Gallery */}
        <Separator className="bg-white/[0.06]" />
        <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500">Gallery Images</p>
        <div className="flex flex-wrap gap-2 mb-2">
          {form.images.map((img, i) => (
            <div key={i} className="relative w-20 h-20 rounded overflow-hidden border border-white/10">
              <img src={img} alt="" className="w-full h-full object-cover" />
              <button onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))} className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/80 rounded-full flex items-center justify-center"><X size={10} className="text-white" /></button>
            </div>
          ))}
        </div>
        <label className="inline-flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
          <Upload size={14} strokeWidth={1.5} /> Add Image
          <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, 'gallery')} />
        </label>

        <div className="pt-2">
          <button data-testid="save-project-btn" onClick={handleSave} className={saveBtnCls}>
            {editing ? 'Update Project' : 'Create Project'}
          </button>
        </div>
      </div>

      {/* Projects List */}
      <div className="space-y-1">
        {projects.map(p => (
          <div key={p.id} className="flex items-center gap-4 p-3 border-b border-white/[0.06] group hover:bg-white/[0.02] rounded transition-colors">
            <div className="w-10 h-10 rounded overflow-hidden bg-[#121212] border border-white/[0.06] flex-shrink-0">
              {p.thumbnail ? <img src={p.thumbnail} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FolderOpen size={14} className="text-neutral-600" /></div>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[#F5F5F5] truncate">{p.title}</p>
              <p className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider">{p.category} {p.featured ? '/ Featured' : ''}</p>
            </div>
            <span className="font-mono text-[10px] text-neutral-600">#{p.order}</span>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button data-testid={`edit-project-${p.id}`} onClick={() => handleEdit(p)} className="p-1.5 rounded hover:bg-white/[0.06] transition-colors"><Pencil size={14} className="text-neutral-400" strokeWidth={1.5} /></button>
              <button data-testid={`delete-project-${p.id}`} onClick={() => handleDelete(p.id)} className="p-1.5 rounded hover:bg-white/[0.06] transition-colors"><Trash2 size={14} className="text-red-400" strokeWidth={1.5} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// ABOUT EDITOR (EXPANDED)
// ═══════════════════════════════════════
function AboutEditor() {
  const { token } = useAuth();
  const [form, setForm] = useState({
    name: '', role: '', tagline: '', bio: '', profile_image: '',
    skills: [], tools: [], how_i_work: [], cv_file: '', availability: '', social_links: {}
  });
  const [newSkill, setNewSkill] = useState({ name: '', level: 80 });
  const [newTool, setNewTool] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get(`${API}/about`).then(r => {
      if (r.data) setForm({
        name: r.data.name || '', role: r.data.role || '', tagline: r.data.tagline || '',
        bio: r.data.bio || '', profile_image: r.data.profile_image || '',
        skills: r.data.skills || [], tools: r.data.tools || [],
        how_i_work: r.data.how_i_work || [
          { step: '1', title: '', description: '' },
          { step: '2', title: '', description: '' },
          { step: '3', title: '', description: '' }
        ],
        cv_file: r.data.cv_file || '', availability: r.data.availability || '',
        social_links: r.data.social_links || {}
      });
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/admin/about`, form, { headers: getHeaders(token) });
      toast.success('About page updated');
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  const addSkill = () => {
    if (!newSkill.name) return;
    setForm(f => ({ ...f, skills: [...f.skills, { ...newSkill }] }));
    setNewSkill({ name: '', level: 80 });
  };

  const addTool = () => {
    if (!newTool.trim()) return;
    setForm(f => ({ ...f, tools: [...f.tools, newTool.trim()] }));
    setNewTool('');
  };

  const handleUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axios.post(`${API}/admin/upload`, fd, { headers: { ...getHeaders(token), 'Content-Type': 'multipart/form-data' } });
      const url = field === 'cv_file' ? res.data.id : `${API}/media/${res.data.id}`;
      setForm(f => ({ ...f, [field]: url }));
      toast.success('Uploaded');
    } catch { toast.error('Upload failed'); }
  };

  const updateHowIWork = (index, key, value) => {
    setForm(f => ({
      ...f,
      how_i_work: f.how_i_work.map((item, i) => i === index ? { ...item, [key]: value } : item)
    }));
  };

  return (
    <div data-testid="about-editor">
      <SectionHeader label="CMS" title="About Page" />

      <div className="space-y-6 max-w-3xl">
        {/* Identity */}
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Identity</p>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldBlock label="Name">
                <Input data-testid="about-name-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} />
              </FieldBlock>
              <FieldBlock label="Role">
                <Input data-testid="about-role-input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className={inputCls} />
              </FieldBlock>
            </div>
            <FieldBlock label="Tagline">
              <Input data-testid="about-tagline-input" value={form.tagline} onChange={e => setForm(f => ({ ...f, tagline: e.target.value }))} className={inputCls} />
            </FieldBlock>
            <FieldBlock label="Bio">
              <Textarea data-testid="about-bio-input" value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} className={`${inputCls} min-h-[120px]`} />
            </FieldBlock>
            <FieldBlock label="Availability Text">
              <Input data-testid="about-availability-input" value={form.availability} onChange={e => setForm(f => ({ ...f, availability: e.target.value }))} className={inputCls} placeholder="e.g., Open to freelance and full-time" />
            </FieldBlock>
          </div>
        </div>

        {/* Profile Image & CV */}
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Media</p>
          <div className="space-y-4">
            <FieldBlock label="Profile Image">
              <div className="flex gap-2">
                <Input value={form.profile_image} onChange={e => setForm(f => ({ ...f, profile_image: e.target.value }))} className={`${inputCls} flex-1`} placeholder="URL or upload" />
                <label className="flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
                  <Upload size={14} /> Upload
                  <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'profile_image')} />
                </label>
              </div>
              {form.profile_image && <img src={form.profile_image} alt="" className="mt-2 w-20 h-20 rounded-lg object-cover border border-white/10" />}
            </FieldBlock>
            <FieldBlock label="CV File">
              <div className="flex gap-2">
                <Input value={form.cv_file} onChange={e => setForm(f => ({ ...f, cv_file: e.target.value }))} className={`${inputCls} flex-1`} placeholder="File ID or URL" />
                <label className="flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
                  <Upload size={14} /> Upload
                  <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={e => handleUpload(e, 'cv_file')} />
                </label>
              </div>
            </FieldBlock>
          </div>
        </div>

        {/* Skills */}
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Skills</p>
          <div className="space-y-2 mb-3">
            {form.skills.map((s, i) => (
              <div key={i} className="flex items-center gap-3 p-2 border-b border-white/[0.04]">
                <span className="text-sm text-[#F5F5F5] flex-1">{s.name}</span>
                <span className="font-mono text-[10px] text-neutral-500">{s.level}%</span>
                <button onClick={() => setForm(f => ({ ...f, skills: f.skills.filter((_, j) => j !== i) }))} className="text-neutral-600 hover:text-red-400 transition-colors"><X size={14} /></button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input placeholder="Skill name" value={newSkill.name} onChange={e => setNewSkill(s => ({ ...s, name: e.target.value }))} className={inputCls} data-testid="new-skill-name-input" />
            <Input type="number" placeholder="Level" value={newSkill.level} onChange={e => setNewSkill(s => ({ ...s, level: parseInt(e.target.value) || 0 }))} className={`${inputCls} w-20`} min={0} max={100} />
            <button onClick={addSkill} data-testid="add-skill-btn" className="px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white transition-colors"><Plus size={14} /></button>
          </div>
        </div>

        {/* Tools */}
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Tools</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {form.tools.map((t, i) => (
              <span key={i} className="inline-flex items-center gap-1 text-xs bg-white/[0.06] border border-white/[0.08] rounded-full px-3 py-1.5 text-neutral-300">
                {t}
                <button onClick={() => setForm(f => ({ ...f, tools: f.tools.filter((_, j) => j !== i) }))} className="hover:text-red-400"><X size={10} /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <Input placeholder="Add tool" value={newTool} onChange={e => setNewTool(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTool())} className={inputCls} data-testid="new-tool-input" />
            <button onClick={addTool} data-testid="add-tool-btn" className="px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white transition-colors"><Plus size={14} /></button>
          </div>
        </div>

        {/* How I Work */}
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">How I Work (3 Steps)</p>
          <div className="space-y-4">
            {(form.how_i_work.length ? form.how_i_work : [{ step: '1', title: '', description: '' }, { step: '2', title: '', description: '' }, { step: '3', title: '', description: '' }]).map((step, i) => (
              <div key={i} className="p-4 border border-white/[0.06] rounded-lg">
                <p className="font-mono text-[10px] text-neutral-600 uppercase mb-2">Step {i + 1}</p>
                <FieldBlock label="Title">
                  <Input value={step.title} onChange={e => updateHowIWork(i, 'title', e.target.value)} className={inputCls} data-testid={`how-i-work-title-${i}`} />
                </FieldBlock>
                <div className="mt-2">
                  <FieldBlock label="Description">
                    <Textarea value={step.description} onChange={e => updateHowIWork(i, 'description', e.target.value)} className={`${inputCls} min-h-[60px]`} />
                  </FieldBlock>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Social Links */}
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Social Links</p>
          <div className="space-y-3">
            {['linkedin', 'twitter', 'dribbble', 'behance'].map(platform => (
              <FieldBlock key={platform} label={platform.charAt(0).toUpperCase() + platform.slice(1)}>
                <Input value={form.social_links[platform] || ''} onChange={e => setForm(f => ({ ...f, social_links: { ...f.social_links, [platform]: e.target.value } }))} className={inputCls} placeholder={`https://${platform}.com/...`} />
              </FieldBlock>
            ))}
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} data-testid="save-about-btn" className={saveBtnCls}>
          {saving ? 'Saving...' : 'Save About Page'}
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// CONTACT EDITOR (EXPANDED)
// ═══════════════════════════════════════
function ContactEditor() {
  const { token } = useAuth();
  const [form, setForm] = useState({ headline: '', subtext: '', email: '', linkedin: '', twitter: '', dribbble: '', behance: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get(`${API}/contact`).then(r => {
      if (r.data) setForm({
        headline: r.data.headline || '', subtext: r.data.subtext || '',
        email: r.data.email || '', linkedin: r.data.linkedin || '',
        twitter: r.data.twitter || '', dribbble: r.data.dribbble || '',
        behance: r.data.behance || ''
      });
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/admin/contact`, form, { headers: getHeaders(token) });
      toast.success('Contact info updated');
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  return (
    <div data-testid="contact-editor">
      <SectionHeader label="CMS" title="Contact Page" />
      <div className="space-y-6 max-w-2xl">
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Page Content</p>
          <div className="space-y-4">
            <FieldBlock label="Headline">
              <Input data-testid="contact-headline-input" value={form.headline} onChange={e => setForm(f => ({ ...f, headline: e.target.value }))} className={inputCls} placeholder="e.g., Let's work together." />
            </FieldBlock>
            <FieldBlock label="Subtext">
              <Textarea data-testid="contact-subtext-input" value={form.subtext} onChange={e => setForm(f => ({ ...f, subtext: e.target.value }))} className={textareaCls} />
            </FieldBlock>
          </div>
        </div>
        <div className={cardCls}>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Links</p>
          <div className="space-y-3">
            <FieldBlock label="Email">
              <Input data-testid="contact-email-input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={inputCls} />
            </FieldBlock>
            <FieldBlock label="LinkedIn">
              <Input data-testid="contact-linkedin-input" value={form.linkedin} onChange={e => setForm(f => ({ ...f, linkedin: e.target.value }))} className={inputCls} />
            </FieldBlock>
            <FieldBlock label="Twitter / X">
              <Input data-testid="contact-twitter-input" value={form.twitter} onChange={e => setForm(f => ({ ...f, twitter: e.target.value }))} className={inputCls} />
            </FieldBlock>
            <FieldBlock label="Dribbble">
              <Input data-testid="contact-dribbble-input" value={form.dribbble} onChange={e => setForm(f => ({ ...f, dribbble: e.target.value }))} className={inputCls} />
            </FieldBlock>
            <FieldBlock label="Behance">
              <Input data-testid="contact-behance-input" value={form.behance} onChange={e => setForm(f => ({ ...f, behance: e.target.value }))} className={inputCls} />
            </FieldBlock>
          </div>
        </div>
        <button onClick={handleSave} disabled={saving} data-testid="save-contact-btn" className={saveBtnCls}>
          {saving ? 'Saving...' : 'Save Contact Page'}
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// MEDIA MANAGER
// ═══════════════════════════════════════
function MediaManager() {
  const { token } = useAuth();
  const [media, setMedia] = useState([]);
  const [uploading, setUploading] = useState(false);

  const loadMedia = useCallback(() => {
    axios.get(`${API}/admin/media`, { headers: getHeaders(token) }).then(r => setMedia(r.data)).catch(() => {});
  }, [token]);

  useEffect(() => { loadMedia(); }, [loadMedia]);

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    for (const file of files) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        await axios.post(`${API}/admin/upload`, fd, { headers: { ...getHeaders(token), 'Content-Type': 'multipart/form-data' } });
        toast.success(`Uploaded ${file.name}`);
      } catch { toast.error(`Failed: ${file.name}`); }
    }
    setUploading(false);
    loadMedia();
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/admin/media/${id}`, { headers: getHeaders(token) });
      toast.success('Deleted');
      loadMedia();
    } catch { toast.error('Failed'); }
  };

  const copyUrl = (id) => {
    navigator.clipboard.writeText(`${API}/media/${id}`);
    toast.success('URL copied');
  };

  return (
    <div data-testid="media-manager">
      <div className="flex items-center justify-between mb-6">
        <SectionHeader label="CMS" title="Media Library" />
        <label className="inline-flex items-center gap-2 bg-white text-black px-4 py-2 rounded-full text-sm font-medium hover:bg-[#E5E5E5] cursor-pointer transition-colors">
          <Upload size={14} strokeWidth={1.5} /> {uploading ? 'Uploading...' : 'Upload'}
          <input type="file" accept="image/*,application/pdf" multiple className="hidden" onChange={handleUpload} data-testid="media-upload-input" />
        </label>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {media.map(m => (
          <div key={m.id} className="group relative aspect-square rounded-lg overflow-hidden border border-white/[0.08] bg-[#121212]">
            {m.content_type?.startsWith('image/') ? (
              <img src={`${API}/media/${m.id}`} alt={m.original_filename} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                <ImageIcon size={20} className="text-neutral-600" />
                <span className="text-[10px] text-neutral-500 truncate max-w-full px-2">{m.original_filename}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
              <button onClick={() => copyUrl(m.id)} className="text-[10px] text-white bg-white/10 px-3 py-1 rounded-full hover:bg-white/20">Copy URL</button>
              <button onClick={() => handleDelete(m.id)} className="text-[10px] text-red-400 bg-white/10 px-3 py-1 rounded-full hover:bg-white/20">Delete</button>
            </div>
          </div>
        ))}
      </div>
      {media.length === 0 && (
        <div className="text-center py-16">
          <ImageIcon size={32} className="text-neutral-700 mx-auto mb-3" />
          <p className="text-sm text-neutral-500">No media uploaded yet</p>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// SETTINGS (Site Settings + Password)
// ═══════════════════════════════════════
function SettingsPanel() {
  const { token } = useAuth();

  // Site Settings
  const [site, setSite] = useState({ site_title: '', meta_description: '', seo_keywords: '', favicon: '', logo: '' });
  const [savingSite, setSavingSite] = useState(false);

  // Password
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    axios.get(`${API}/site-settings`).then(r => {
      if (r.data) setSite({
        site_title: r.data.site_title || '',
        meta_description: r.data.meta_description || '',
        seo_keywords: r.data.seo_keywords || '',
        favicon: r.data.favicon || '',
        logo: r.data.logo || ''
      });
    }).catch(() => {});
  }, []);

  const handleSaveSite = async () => {
    setSavingSite(true);
    try {
      await axios.put(`${API}/admin/site-settings`, site, { headers: getHeaders(token) });
      toast.success('Site settings updated');
    } catch { toast.error('Failed to update'); }
    finally { setSavingSite(false); }
  };

  const handleSavePw = async () => {
    if (pw.new_password !== pw.confirm_password) { toast.error('Passwords do not match'); return; }
    if (pw.new_password.length < 6) { toast.error('Min 6 characters'); return; }
    setSavingPw(true);
    try {
      await axios.put(`${API}/auth/password`, { current_password: pw.current_password, new_password: pw.new_password }, { headers: getHeaders(token) });
      toast.success('Password updated');
      setPw({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed'); }
    finally { setSavingPw(false); }
  };

  const handleUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axios.post(`${API}/admin/upload`, fd, { headers: { ...getHeaders(token), 'Content-Type': 'multipart/form-data' } });
      setSite(s => ({ ...s, [field]: `${API}/media/${res.data.id}` }));
      toast.success('Uploaded');
    } catch { toast.error('Upload failed'); }
  };

  return (
    <div data-testid="settings-panel">
      <SectionHeader label="CMS" title="Settings" />

      <div className="space-y-6 max-w-2xl">
        {/* Site Settings */}
        <div className={cardCls}>
          <div className="flex items-center gap-2 mb-4">
            <Globe size={16} strokeWidth={1.5} className="text-neutral-500" />
            <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500">Site Settings</p>
          </div>
          <div className="space-y-4">
            <FieldBlock label="Site Title">
              <Input data-testid="site-title-input" value={site.site_title} onChange={e => setSite(s => ({ ...s, site_title: e.target.value }))} className={inputCls} />
            </FieldBlock>
            <FieldBlock label="Meta Description">
              <Textarea data-testid="meta-description-input" value={site.meta_description} onChange={e => setSite(s => ({ ...s, meta_description: e.target.value }))} className={textareaCls} />
            </FieldBlock>
            <FieldBlock label="SEO Keywords">
              <Input data-testid="seo-keywords-input" value={site.seo_keywords} onChange={e => setSite(s => ({ ...s, seo_keywords: e.target.value }))} className={inputCls} placeholder="keyword1, keyword2" />
            </FieldBlock>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldBlock label="Favicon">
                <div className="flex gap-2">
                  <Input value={site.favicon} onChange={e => setSite(s => ({ ...s, favicon: e.target.value }))} className={`${inputCls} flex-1`} placeholder="URL or upload" />
                  <label className="flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
                    <Upload size={14} />
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'favicon')} />
                  </label>
                </div>
              </FieldBlock>
              <FieldBlock label="Logo">
                <div className="flex gap-2">
                  <Input value={site.logo} onChange={e => setSite(s => ({ ...s, logo: e.target.value }))} className={`${inputCls} flex-1`} placeholder="URL or upload" />
                  <label className="flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
                    <Upload size={14} />
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'logo')} />
                  </label>
                </div>
              </FieldBlock>
            </div>
          </div>
          <div className="mt-4">
            <button onClick={handleSaveSite} disabled={savingSite} data-testid="save-site-settings-btn" className={saveBtnCls}>
              {savingSite ? 'Saving...' : 'Save Site Settings'}
            </button>
          </div>
        </div>

        {/* Password */}
        <div className={cardCls}>
          <div className="flex items-center gap-2 mb-4">
            <KeyRound size={16} strokeWidth={1.5} className="text-neutral-500" />
            <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500">Change Password</p>
          </div>
          <div className="space-y-3">
            <FieldBlock label="Current Password">
              <Input type="password" data-testid="current-password-input" value={pw.current_password} onChange={e => setPw(p => ({ ...p, current_password: e.target.value }))} className={inputCls} />
            </FieldBlock>
            <FieldBlock label="New Password">
              <Input type="password" data-testid="new-password-input" value={pw.new_password} onChange={e => setPw(p => ({ ...p, new_password: e.target.value }))} className={inputCls} />
            </FieldBlock>
            <FieldBlock label="Confirm New Password">
              <Input type="password" data-testid="confirm-password-input" value={pw.confirm_password} onChange={e => setPw(p => ({ ...p, confirm_password: e.target.value }))} className={inputCls} />
            </FieldBlock>
          </div>
          <div className="mt-4">
            <button onClick={handleSavePw} disabled={savingPw} data-testid="save-password-btn" className={saveBtnCls}>
              {savingPw ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// DASHBOARD OVERVIEW
// ═══════════════════════════════════════
function DashboardOverview() {
  const [stats, setStats] = useState({ projects: 0, media: 0 });
  const { token } = useAuth();

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/projects`),
      axios.get(`${API}/admin/media`, { headers: getHeaders(token) }),
    ]).then(([p, m]) => {
      setStats({ projects: p.data.length, media: m.data.length });
    }).catch(() => {});
  }, [token]);

  return (
    <div data-testid="dashboard-overview">
      <SectionHeader label="Overview" title="Dashboard" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className={cardCls}>
          <FolderOpen size={20} strokeWidth={1.5} className="text-neutral-500 mb-3" />
          <p className="text-2xl font-light text-[#F5F5F5]">{stats.projects}</p>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mt-1">Projects</p>
        </div>
        <div className={cardCls}>
          <ImageIcon size={20} strokeWidth={1.5} className="text-neutral-500 mb-3" />
          <p className="text-2xl font-light text-[#F5F5F5]">{stats.media}</p>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mt-1">Media Files</p>
        </div>
        <div className={cardCls}>
          <User size={20} strokeWidth={1.5} className="text-neutral-500 mb-3" />
          <p className="text-2xl font-light text-[#F5F5F5]">Active</p>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mt-1">Status</p>
        </div>
      </div>

      <div className={cardCls}>
        <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-3">Quick Links</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {[
            { label: 'Edit Home', href: '/admin/home' },
            { label: 'Manage Projects', href: '/admin/projects' },
            { label: 'Edit About', href: '/admin/about' },
            { label: 'Edit Contact', href: '/admin/contact' },
            { label: 'Media Library', href: '/admin/media' },
            { label: 'Site Settings', href: '/admin/settings' },
          ].map(link => (
            <a key={link.href} href={link.href} className="p-3 border border-white/[0.06] rounded-lg text-sm text-neutral-400 hover:text-white hover:border-white/20 transition-colors">
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// MAIN ADMIN DASHBOARD
// ═══════════════════════════════════════
export default function AdminDashboard() {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAuthenticated) navigate('/admin/login');
  }, [isAuthenticated, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0A0A]">
        <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div data-testid="admin-dashboard" className="flex min-h-screen bg-[#0A0A0A]">
      <Toaster theme="dark" position="top-right" />
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-auto">
        <Routes>
          <Route index element={<DashboardOverview />} />
          <Route path="home" element={<HomeEditor />} />
          <Route path="projects" element={<ProjectsManager />} />
          <Route path="about" element={<AboutEditor />} />
          <Route path="contact" element={<ContactEditor />} />
          <Route path="media" element={<MediaManager />} />
          <Route path="settings" element={<SettingsPanel />} />
        </Routes>
      </main>
    </div>
  );
}
