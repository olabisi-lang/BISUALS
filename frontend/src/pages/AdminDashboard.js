import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AdminSidebar } from '../components/AdminSidebar';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Switch } from '../components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Toaster, toast } from 'sonner';
import axios from 'axios';
import { Plus, Pencil, Trash2, Upload, X, Image as ImageIcon, FolderOpen, User, Mail, KeyRound } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const getHeaders = (token) => ({ Authorization: `Bearer ${token}` });

// ─── Projects Manager ───
function ProjectsManager() {
  const { token } = useAuth();
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', thumbnail: '', category: '', tags: '', case_study: { role: '', tools: '', timeline: '', overview: '', problem: '', process: '', outcome: '' }, prototype_link: '', images: [], featured: false, order: 0 });

  const loadProjects = useCallback(() => {
    axios.get(`${API}/projects`).then(r => setProjects(r.data)).catch(() => {});
  }, []);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const resetForm = () => {
    setForm({ title: '', description: '', thumbnail: '', category: '', tags: '', case_study: { role: '', tools: '', timeline: '', overview: '', problem: '', process: '', outcome: '' }, prototype_link: '', images: [], featured: false, order: 0 });
    setEditing(null);
  };

  const handleEdit = (p) => {
    setEditing(p.id);
    setForm({
      title: p.title || '',
      description: p.description || '',
      thumbnail: p.thumbnail || '',
      category: p.category || '',
      tags: (p.tags || []).join(', '),
      case_study: { role: '', tools: '', timeline: '', overview: '', problem: '', process: '', outcome: '', ...(p.case_study || {}) },
      prototype_link: p.prototype_link || '',
      images: p.images || [],
      featured: p.featured || false,
      order: p.order || 0,
    });
  };

  const handleSave = async () => {
    const payload = {
      ...form,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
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
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await axios.delete(`${API}/admin/projects/${id}`, { headers: getHeaders(token) });
      toast.success('Project deleted');
      loadProjects();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axios.post(`${API}/admin/upload`, fd, { headers: { ...getHeaders(token), 'Content-Type': 'multipart/form-data' } });
      const mediaUrl = `${API}/media/${res.data.id}`;
      setForm(f => ({ ...f, images: [...f.images, mediaUrl] }));
      toast.success('Image uploaded');
    } catch (err) {
      toast.error('Upload failed');
    }
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axios.post(`${API}/admin/upload`, fd, { headers: { ...getHeaders(token), 'Content-Type': 'multipart/form-data' } });
      const mediaUrl = `${API}/media/${res.data.id}`;
      setForm(f => ({ ...f, thumbnail: mediaUrl }));
      toast.success('Thumbnail uploaded');
    } catch (err) {
      toast.error('Upload failed');
    }
  };

  return (
    <div data-testid="projects-manager">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-medium text-[#F5F5F5]">Projects</h2>
        {editing !== null ? (
          <button data-testid="cancel-edit-btn" onClick={resetForm} className="text-xs text-neutral-500 hover:text-white transition-colors">Cancel</button>
        ) : null}
      </div>

      {/* Form */}
      <div className="mb-8 space-y-4 p-6 border border-white/10 rounded-lg bg-[#0A0A0A]">
        <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-2">
          {editing ? 'Edit Project' : 'New Project'}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs text-neutral-500 mb-1 block">Title</Label>
            <Input data-testid="project-title-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
          </div>
          <div>
            <Label className="text-xs text-neutral-500 mb-1 block">Category</Label>
            <Input data-testid="project-category-input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
          </div>
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Description</Label>
          <Textarea data-testid="project-description-input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="bg-[#121212] border-white/10 text-white min-h-[80px]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs text-neutral-500 mb-1 block">Thumbnail URL</Label>
            <div className="flex gap-2">
              <Input data-testid="project-thumbnail-input" value={form.thumbnail} onChange={e => setForm(f => ({ ...f, thumbnail: e.target.value }))} className="bg-[#121212] border-white/10 text-white flex-1" placeholder="URL or upload" />
              <label className="flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
                <Upload size={14} strokeWidth={1.5} /> Upload
                <input type="file" accept="image/*" className="hidden" onChange={handleThumbnailUpload} />
              </label>
            </div>
          </div>
          <div>
            <Label className="text-xs text-neutral-500 mb-1 block">Tags (comma separated)</Label>
            <Input data-testid="project-tags-input" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} className="bg-[#121212] border-white/10 text-white" placeholder="UI Design, UX Research" />
          </div>
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Prototype Link (Figma/YouTube/Vimeo)</Label>
          <Input data-testid="project-prototype-input" value={form.prototype_link} onChange={e => setForm(f => ({ ...f, prototype_link: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
        </div>
        <div className="flex items-center gap-3">
          <Switch data-testid="project-featured-switch" checked={form.featured} onCheckedChange={v => setForm(f => ({ ...f, featured: v }))} />
          <Label className="text-xs text-neutral-400">Featured Project</Label>
          <div className="ml-4">
            <Label className="text-xs text-neutral-500 mr-2">Order</Label>
            <Input type="number" data-testid="project-order-input" value={form.order} onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value) || 0 }))} className="bg-[#121212] border-white/10 text-white w-20 inline-block" />
          </div>
        </div>

        {/* Case Study Fields */}
        <div className="pt-4 border-t border-white/[0.06]">
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-3">Case Study</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <Label className="text-xs text-neutral-500 mb-1 block">Role</Label>
              <Input value={form.case_study.role} onChange={e => setForm(f => ({ ...f, case_study: { ...f.case_study, role: e.target.value } }))} className="bg-[#121212] border-white/10 text-white" />
            </div>
            <div>
              <Label className="text-xs text-neutral-500 mb-1 block">Tools</Label>
              <Input value={form.case_study.tools} onChange={e => setForm(f => ({ ...f, case_study: { ...f.case_study, tools: e.target.value } }))} className="bg-[#121212] border-white/10 text-white" />
            </div>
            <div>
              <Label className="text-xs text-neutral-500 mb-1 block">Timeline</Label>
              <Input value={form.case_study.timeline} onChange={e => setForm(f => ({ ...f, case_study: { ...f.case_study, timeline: e.target.value } }))} className="bg-[#121212] border-white/10 text-white" />
            </div>
          </div>
          {['overview', 'problem', 'process', 'outcome'].map(field => (
            <div key={field} className="mb-3">
              <Label className="text-xs text-neutral-500 mb-1 block capitalize">{field}</Label>
              <Textarea value={form.case_study[field]} onChange={e => setForm(f => ({ ...f, case_study: { ...f.case_study, [field]: e.target.value } }))} className="bg-[#121212] border-white/10 text-white min-h-[60px]" />
            </div>
          ))}
        </div>

        {/* Gallery Images */}
        <div className="pt-4 border-t border-white/[0.06]">
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-3">Gallery Images</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {form.images.map((img, i) => (
              <div key={i} className="relative w-20 h-20 rounded overflow-hidden border border-white/10">
                <img src={img} alt="" className="w-full h-full object-cover" />
                <button onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))} className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/80 rounded-full flex items-center justify-center">
                  <X size={10} className="text-white" />
                </button>
              </div>
            ))}
          </div>
          <label className="inline-flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
            <Upload size={14} strokeWidth={1.5} /> Add Image
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </div>

        <div className="pt-4">
          <button data-testid="save-project-btn" onClick={handleSave} className="bg-white text-black px-5 py-2 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors">
            {editing ? 'Update Project' : 'Create Project'}
          </button>
        </div>
      </div>

      {/* Projects List */}
      <div className="space-y-2">
        {projects.map(p => (
          <div key={p.id} className="flex items-center gap-4 p-4 border-b border-white/[0.06] group">
            <div className="w-12 h-12 rounded overflow-hidden bg-[#121212] border border-white/[0.06] flex-shrink-0">
              {p.thumbnail ? <img src={p.thumbnail} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FolderOpen size={16} className="text-neutral-600" /></div>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[#F5F5F5] truncate">{p.title}</p>
              <p className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider">{p.category} {p.featured ? '/ Featured' : ''}</p>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button data-testid={`edit-project-${p.id}`} onClick={() => handleEdit(p)} className="p-1.5 rounded hover:bg-white/[0.06] transition-colors"><Pencil size={14} className="text-neutral-400" strokeWidth={1.5} /></button>
              <button data-testid={`delete-project-${p.id}`} onClick={() => handleDelete(p.id)} className="p-1.5 rounded hover:bg-white/[0.06] transition-colors"><Trash2 size={14} className="text-red-400" strokeWidth={1.5} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Media Manager ───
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
      toast.success('Media deleted');
      loadMedia();
    } catch { toast.error('Failed to delete'); }
  };

  const copyUrl = (id) => {
    navigator.clipboard.writeText(`${API}/media/${id}`);
    toast.success('URL copied');
  };

  return (
    <div data-testid="media-manager">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-medium text-[#F5F5F5]">Media Library</h2>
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
              <button onClick={() => copyUrl(m.id)} className="text-[10px] text-white bg-white/10 px-3 py-1 rounded-full hover:bg-white/20 transition-colors">Copy URL</button>
              <button onClick={() => handleDelete(m.id)} className="text-[10px] text-red-400 bg-white/10 px-3 py-1 rounded-full hover:bg-white/20 transition-colors">Delete</button>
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

// ─── About Editor ───
function AboutEditor() {
  const { token } = useAuth();
  const [form, setForm] = useState({ bio: '', profile_image: '', skills: [], cv_file: '' });
  const [newSkill, setNewSkill] = useState({ name: '', level: 80 });

  useEffect(() => {
    axios.get(`${API}/about`).then(r => {
      if (r.data) setForm({ bio: r.data.bio || '', profile_image: r.data.profile_image || '', skills: r.data.skills || [], cv_file: r.data.cv_file || '' });
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    try {
      await axios.put(`${API}/admin/about`, form, { headers: getHeaders(token) });
      toast.success('About updated');
    } catch { toast.error('Failed to update'); }
  };

  const addSkill = () => {
    if (!newSkill.name) return;
    setForm(f => ({ ...f, skills: [...f.skills, { ...newSkill }] }));
    setNewSkill({ name: '', level: 80 });
  };

  const removeSkill = (i) => {
    setForm(f => ({ ...f, skills: f.skills.filter((_, j) => j !== i) }));
  };

  const handleProfileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axios.post(`${API}/admin/upload`, fd, { headers: { ...getHeaders(token), 'Content-Type': 'multipart/form-data' } });
      setForm(f => ({ ...f, profile_image: `${API}/media/${res.data.id}` }));
      toast.success('Profile image uploaded');
    } catch { toast.error('Upload failed'); }
  };

  const handleCvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axios.post(`${API}/admin/upload`, fd, { headers: { ...getHeaders(token), 'Content-Type': 'multipart/form-data' } });
      setForm(f => ({ ...f, cv_file: res.data.id }));
      toast.success('CV uploaded');
    } catch { toast.error('Upload failed'); }
  };

  return (
    <div data-testid="about-editor">
      <h2 className="text-lg font-medium text-[#F5F5F5] mb-6">About Page</h2>
      <div className="space-y-5 max-w-2xl">
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Bio</Label>
          <Textarea data-testid="about-bio-input" value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} className="bg-[#121212] border-white/10 text-white min-h-[120px]" />
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Profile Image</Label>
          <div className="flex gap-2 items-center">
            <Input value={form.profile_image} onChange={e => setForm(f => ({ ...f, profile_image: e.target.value }))} className="bg-[#121212] border-white/10 text-white flex-1" placeholder="URL or upload" />
            <label className="flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
              <Upload size={14} /> Upload
              <input type="file" accept="image/*" className="hidden" onChange={handleProfileUpload} />
            </label>
          </div>
          {form.profile_image && <img src={form.profile_image} alt="" className="mt-2 w-24 h-24 rounded-lg object-cover border border-white/10" />}
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">CV File</Label>
          <div className="flex gap-2 items-center">
            <Input value={form.cv_file} onChange={e => setForm(f => ({ ...f, cv_file: e.target.value }))} className="bg-[#121212] border-white/10 text-white flex-1" placeholder="CV file ID or URL" />
            <label className="flex items-center gap-1 px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white cursor-pointer transition-colors">
              <Upload size={14} /> Upload
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleCvUpload} />
            </label>
          </div>
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-2 block">Skills</Label>
          <div className="space-y-2 mb-3">
            {form.skills.map((s, i) => (
              <div key={i} className="flex items-center gap-3 p-2 border-b border-white/[0.04]">
                <span className="text-sm text-[#F5F5F5] flex-1">{s.name}</span>
                <span className="font-mono text-[10px] text-neutral-500">{s.level}%</span>
                <button onClick={() => removeSkill(i)} className="text-neutral-600 hover:text-red-400 transition-colors"><X size={14} /></button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input placeholder="Skill name" value={newSkill.name} onChange={e => setNewSkill(s => ({ ...s, name: e.target.value }))} className="bg-[#121212] border-white/10 text-white" data-testid="new-skill-name-input" />
            <Input type="number" placeholder="Level" value={newSkill.level} onChange={e => setNewSkill(s => ({ ...s, level: parseInt(e.target.value) || 0 }))} className="bg-[#121212] border-white/10 text-white w-20" min={0} max={100} />
            <button onClick={addSkill} data-testid="add-skill-btn" className="px-3 py-2 border border-white/10 rounded-md text-xs text-neutral-400 hover:text-white transition-colors"><Plus size={14} /></button>
          </div>
        </div>
        <button onClick={handleSave} data-testid="save-about-btn" className="bg-white text-black px-5 py-2 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors">
          Save Changes
        </button>
      </div>
    </div>
  );
}

// ─── Contact Editor ───
function ContactEditor() {
  const { token } = useAuth();
  const [form, setForm] = useState({ email: '', linkedin: '', twitter: '', dribbble: '', behance: '' });

  useEffect(() => {
    axios.get(`${API}/contact`).then(r => {
      if (r.data) setForm({ email: r.data.email || '', linkedin: r.data.linkedin || '', twitter: r.data.twitter || '', dribbble: r.data.dribbble || '', behance: r.data.behance || '' });
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    try {
      await axios.put(`${API}/admin/contact`, form, { headers: getHeaders(token) });
      toast.success('Contact info updated');
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div data-testid="contact-editor">
      <h2 className="text-lg font-medium text-[#F5F5F5] mb-6">Contact Info</h2>
      <div className="space-y-4 max-w-lg">
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Email</Label>
          <Input data-testid="contact-email-input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">LinkedIn URL</Label>
          <Input data-testid="contact-linkedin-input" value={form.linkedin} onChange={e => setForm(f => ({ ...f, linkedin: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Twitter / X URL</Label>
          <Input data-testid="contact-twitter-input" value={form.twitter} onChange={e => setForm(f => ({ ...f, twitter: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Dribbble URL</Label>
          <Input data-testid="contact-dribbble-input" value={form.dribbble} onChange={e => setForm(f => ({ ...f, dribbble: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Behance URL</Label>
          <Input data-testid="contact-behance-input" value={form.behance} onChange={e => setForm(f => ({ ...f, behance: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
        </div>
        <button onClick={handleSave} data-testid="save-contact-btn" className="bg-white text-black px-5 py-2 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors">
          Save Changes
        </button>
      </div>
    </div>
  );
}

// ─── Settings (Password Change) ───
function SettingsPanel() {
  const { token } = useAuth();
  const [form, setForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (form.new_password !== form.confirm_password) {
      toast.error('New passwords do not match');
      return;
    }
    if (form.new_password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      await axios.put(`${API}/auth/password`, {
        current_password: form.current_password,
        new_password: form.new_password,
      }, { headers: getHeaders(token) });
      toast.success('Password updated successfully');
      setForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div data-testid="settings-panel">
      <h2 className="text-lg font-medium text-[#F5F5F5] mb-6">Settings</h2>
      <div className="max-w-md space-y-5 p-6 border border-white/10 rounded-lg bg-[#0A0A0A]">
        <div className="flex items-center gap-3 mb-2">
          <KeyRound size={18} strokeWidth={1.5} className="text-neutral-500" />
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500">Change Password</p>
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Current Password</Label>
          <Input type="password" data-testid="current-password-input" value={form.current_password} onChange={e => setForm(f => ({ ...f, current_password: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">New Password</Label>
          <Input type="password" data-testid="new-password-input" value={form.new_password} onChange={e => setForm(f => ({ ...f, new_password: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
        </div>
        <div>
          <Label className="text-xs text-neutral-500 mb-1 block">Confirm New Password</Label>
          <Input type="password" data-testid="confirm-password-input" value={form.confirm_password} onChange={e => setForm(f => ({ ...f, confirm_password: e.target.value }))} className="bg-[#121212] border-white/10 text-white" />
        </div>
        <button onClick={handleSave} disabled={saving} data-testid="save-password-btn" className="bg-white text-black px-5 py-2 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors disabled:opacity-50">
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </div>
    </div>
  );
}

// ─── Dashboard Overview ───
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
      <h2 className="text-lg font-medium text-[#F5F5F5] mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 border border-white/[0.08] rounded-lg bg-[#0A0A0A]">
          <FolderOpen size={20} strokeWidth={1.5} className="text-neutral-500 mb-3" />
          <p className="text-2xl font-light text-[#F5F5F5]">{stats.projects}</p>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mt-1">Projects</p>
        </div>
        <div className="p-6 border border-white/[0.08] rounded-lg bg-[#0A0A0A]">
          <ImageIcon size={20} strokeWidth={1.5} className="text-neutral-500 mb-3" />
          <p className="text-2xl font-light text-[#F5F5F5]">{stats.media}</p>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mt-1">Media Files</p>
        </div>
        <div className="p-6 border border-white/[0.08] rounded-lg bg-[#0A0A0A]">
          <User size={20} strokeWidth={1.5} className="text-neutral-500 mb-3" />
          <p className="text-2xl font-light text-[#F5F5F5]">Active</p>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mt-1">Status</p>
        </div>
      </div>
    </div>
  );
}

// ─── Main Admin Dashboard ───
export default function AdminDashboard() {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/admin/login');
    }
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
          <Route path="projects" element={<ProjectsManager />} />
          <Route path="media" element={<MediaManager />} />
          <Route path="about" element={<AboutEditor />} />
          <Route path="contact" element={<ContactEditor />} />
          <Route path="settings" element={<SettingsPanel />} />
        </Routes>
      </main>
    </div>
  );
}
