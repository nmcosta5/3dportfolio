import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, ArrowUpRight, Check, ChevronDown, Code2, ExternalLink,
  Eye, FileArchive, FileImage, FilePlus2, FolderKanban, Github, Globe2,
  LayoutDashboard, LogOut, Mail, Palette, Plus, RefreshCw, Save, Search,
  Settings2, ShieldCheck, Trash2, UploadCloud, UserRound, X
} from "lucide-react";
import "./AdminDashboard.css";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile & hero", icon: UserRound },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "technology", label: "Tech stack", icon: Code2 },
  { id: "navigation", label: "Navigation", icon: Globe2 },
  { id: "contact", label: "Contact", icon: Mail },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "settings", label: "Settings", icon: Settings2 }
];

async function adminRequest(path, options) {
  const response = await fetch("/api/admin/" + path, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options?.body ? { "Content-Type": "application/json" } : {}),
      ...(options?.headers || {})
    }
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "The request could not be completed.");
  return result;
}

function slugify(value) {
  return String(value || "").toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 56);
}

function formatSize(bytes) {
  if (!Number(bytes)) return "—";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read this file."));
    reader.readAsDataURL(file);
  });
}

function Field({ label, hint, children, wide }) {
  return (
    <label className={"admin-field" + (wide ? " admin-field-wide" : "")}>
      <span className="admin-field-label">{label}</span>
      {children}
      {hint ? <span className="admin-field-hint">{hint}</span> : null}
    </label>
  );
}

function TextInput(props) {
  return <input className="admin-input" {...props} />;
}

function TextArea(props) {
  return <textarea className="admin-input admin-textarea" {...props} />;
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="admin-toggle-row">
      <span><strong>{label}</strong>{description ? <small>{description}</small> : null}</span>
      <input type="checkbox" checked={Boolean(checked)} onChange={event => onChange(event.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );
}

export default function AdminDashboard() {
  const [booting, setBooting] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [connectionError, setConnectionError] = useState("");
  const [password, setPassword] = useState("");
  const [content, setContent] = useState(null);
  const [section, setSection] = useState("overview");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState(null);

  const projects = content?.projects || [];
  const activeProject = projects.find(project => project.id === selectedProjectId);
  const visibleProjects = useMemo(() => projects.filter(project => {
    const query = search.trim().toLowerCase();
    return !query || [project.title, project.subtitle, project.id].join(" ").toLowerCase().includes(query);
  }), [projects, search]);

  function notify(text, type = "success") {
    setMessage({ text, type });
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setMessage(null), 4200);
  }

  async function loadPortfolio() {
    const response = await adminRequest("content", { method: "GET" });
    setContent(response.content);
    setDirty(false);
    setSavedAt(new Date());
    setSelectedProjectId(response.content.projects?.[0]?.id || "");
  }

  useEffect(() => {
    let active = true;
    adminRequest("session", { method: "GET" })
      .then(async status => {
        if (!active) return;
        setSetupRequired(Boolean(status.setupRequired));
        setAuthenticated(Boolean(status.authenticated));
        if (status.authenticated) await loadPortfolio();
      })
      .catch(error => {
        if (active) setConnectionError(error.message || "The admin API is unavailable.");
      })
      .finally(() => { if (active) setBooting(false); });
    return () => { active = false; };
  }, []);

  function updateContent(group, key, value) {
    setContent(current => ({
      ...current,
      [group]: { ...current[group], [key]: value }
    }));
    setDirty(true);
  }

  function updateProject(id, patch) {
    setContent(current => ({
      ...current,
      projects: current.projects.map(project => project.id === id ? { ...project, ...patch } : project)
    }));
    setDirty(true);
  }

  function updateTechnology(index, patch) {
    setContent(current => ({
      ...current,
      technologies: current.technologies.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item)
    }));
    setDirty(true);
  }

  function updateNavigation(index, patch) {
    setContent(current => ({
      ...current,
      navigation: current.navigation.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item)
    }));
    setDirty(true);
  }

  function addNavigation() {
    if (content.navigation.length >= 8) {
      notify("The header is limited to eight navigation links.", "error");
      return;
    }
    setContent(current => ({
      ...current,
      navigation: [...current.navigation, { label: "NEW LINK", href: "#", external: false }]
    }));
    setDirty(true);
  }

  function removeNavigation(index) {
    setContent(current => ({
      ...current,
      navigation: current.navigation.filter((_, itemIndex) => itemIndex !== index)
    }));
    setDirty(true);
  }

  async function handleLogin(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await adminRequest("login", { method: "POST", body: JSON.stringify({ password }) });
      setAuthenticated(true);
      setPassword("");
      await loadPortfolio();
      notify("Welcome back. Your portfolio is ready to manage.");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function saveChanges() {
    if (!content || !dirty) return;
    setBusy(true);
    try {
      await adminRequest("content", { method: "PUT", body: JSON.stringify({ content }) });
      setDirty(false);
      setSavedAt(new Date());
      notify("Changes committed to GitHub. Vercel can build the update when the project is active.");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try { await adminRequest("logout", { method: "POST", body: "{}" }); } catch { /* Clear the local admin view regardless. */ }
    setAuthenticated(false);
    setContent(null);
    setDirty(false);
    setSection("overview");
  }

  function createProject() {
    const baseId = "new-project";
    let id = baseId;
    let suffix = 2;
    while (projects.some(project => project.id === id)) {
      id = baseId + "-" + suffix;
      suffix += 1;
    }
    const project = {
      id,
      title: "New project",
      subtitle: "Project category",
      alt: "Project preview",
      image: "",
      href: "",
      description: "",
      tags: [],
      featured: false,
      files: []
    };
    setContent(current => ({ ...current, projects: [...current.projects, project] }));
    setSelectedProjectId(id);
    setSection("projects");
    setDirty(true);
  }

  function removeProject(id) {
    const project = projects.find(item => item.id === id);
    if (!project || !window.confirm("Delete " + project.title + " from the portfolio?")) return;
    setContent(current => ({ ...current, projects: current.projects.filter(item => item.id !== id) }));
    setSelectedProjectId(projects.find(item => item.id !== id)?.id || "");
    setDirty(true);
    notify("Project removed from the draft. Save changes to publish the removal.", "info");
  }

  async function uploadProjectFile(file, purpose) {
    if (!activeProject || !file) return;
    setBusy(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const data = dataUrl.split(",")[1] || "";
      const result = await adminRequest("upload", {
        method: "POST",
        body: JSON.stringify({
          projectId: activeProject.id,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          data
        })
      });
      if (purpose === "cover") {
        updateProject(activeProject.id, { image: result.url, alt: activeProject.alt || activeProject.title + " preview" });
      } else {
        updateProject(activeProject.id, {
          files: [...(activeProject.files || []), { name: result.name, url: result.url, size: result.size }]
        });
      }
      notify("File uploaded to the project assets folder. Save changes to link it to the project.");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  function addTechnology() {
    setContent(current => ({
      ...current,
      technologies: [...current.technologies, { name: "New technology", slug: "javascript", color: "F7DF1E" }]
    }));
    setDirty(true);
  }

  function removeTechnology(index) {
    setContent(current => ({
      ...current,
      technologies: current.technologies.filter((_, itemIndex) => itemIndex !== index)
    }));
    setDirty(true);
  }

  if (booting) {
    return <div className="admin-loading"><span className="admin-spinner" />Checking admin access</div>;
  }

  if (!authenticated) {
    return (
      <main className="admin-login-shell">
        <div className="admin-login-glow" />
        <a className="admin-back-link" href="/"><ArrowLeft size={15} /> Back to portfolio</a>
        <section className="admin-login-card">
          <div className="admin-brand-mark"><ShieldCheck size={23} /></div>
          <p className="admin-eyebrow">PRIVATE WORKSPACE · NM</p>
          <h1>Welcome <span>back.</span></h1>
          {connectionError ? (
            <div className="admin-setup-notice">
              <strong>Admin API unavailable</strong>
              <p>The dashboard interface loaded, but its secure server endpoint did not respond. For local testing, run the project with Vercel CLI and local environment variables; on the hosted site, check that the latest deployment includes the admin API.</p>
              <small>{connectionError}</small>
            </div>
          ) : setupRequired ? (
            <div className="admin-setup-notice">
              <strong>Admin setup required</strong>
              <p>Add these server-side environment variables to your Vercel project before signing in:</p>
              <code>ADMIN_PASSWORD</code>
              <code>ADMIN_SESSION_SECRET</code>
              <code>GITHUB_TOKEN</code>
              <small>Use a long unique password, a random session secret of at least 32 characters, and a GitHub token with repository Contents read/write access. Never add these values to frontend code.</small>
            </div>
          ) : (
            <>
              <p className="admin-login-description">Sign in to manage your portfolio, projects, media and site content.</p>
              <form onSubmit={handleLogin} className="admin-login-form">
                <Field label="Admin password">
                  <TextInput
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    placeholder="Enter your admin password"
                    required
                  />
                </Field>
                <button className="admin-primary-button admin-login-submit" disabled={busy || !password}>
                  {busy ? <span className="admin-spinner" /> : <ShieldCheck size={16} />}
                  {busy ? "Verifying" : "Enter dashboard"}
                </button>
              </form>
            </>
          )}
          <div className="admin-login-foot"><span>SIGNED SESSION</span><span>PRIVATE · 8 HOURS</span></div>
        </section>
      </main>
    );
  }

  if (!content) {
    return (
      <div className="admin-loading">
        <span className="admin-spinner" />
        Could not load portfolio data.
        <button className="admin-quiet-button" onClick={() => loadPortfolio().catch(error => notify(error.message, "error"))}>Retry</button>
        {message ? <p className="admin-toast admin-toast-error">{message.text}</p> : null}
      </div>
    );
  }

  const sectionMeta = NAV_ITEMS.find(item => item.id === section) || NAV_ITEMS[0];

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-sidebar-brand" href="/" aria-label="Return to portfolio">
          <span className="admin-brand-symbol">NM</span>
          <span><strong>Merci Studio</strong><small>PORTFOLIO CONTROL</small></span>
        </a>

        <div className="admin-sidebar-label">WORKSPACE</div>
        <nav className="admin-side-nav" aria-label="Admin sections">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={section === item.id ? "active" : ""} onClick={() => setSection(item.id)}>
                <Icon size={17} strokeWidth={1.8} /><span>{item.label}</span>
                {item.id === "projects" ? <small>{projects.length}</small> : null}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-secure-indicator"><i /><span>Private session active</span></div>
          <button className="admin-side-logout" onClick={logout}><LogOut size={16} /> Sign out</button>
          <a href="/" className="admin-view-site"><Eye size={15} /> View live portfolio <ArrowUpRight size={14} /></a>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <span>Workspace</span><b>/</b><strong>{sectionMeta.label}</strong>
          </div>
          <div className="admin-top-actions">
            <span className={"admin-save-state " + (dirty ? "unsaved" : "saved")}>
              <i />{dirty ? "Unsaved changes" : "All changes saved"}
            </span>
            <a className="admin-icon-button" href="/" target="_blank" rel="noreferrer" title="Open portfolio"><ExternalLink size={17} /></a>
            <button className="admin-primary-button admin-save-button" onClick={saveChanges} disabled={!dirty || busy}>
              {busy ? <span className="admin-spinner" /> : <Save size={15} />}
              Save changes
            </button>
          </div>
        </header>

        <div className="admin-content">
          <div className="admin-page-heading">
            <div>
              <p className="admin-eyebrow">PORTFOLIO MANAGEMENT</p>
              <h1>{sectionMeta.label}<span>.</span></h1>
              <p className="admin-page-subtitle">{section === "overview" ? "A clear view of your portfolio content and publishing status." : "Manage the content that appears on your public portfolio."}</p>
            </div>
            {section === "projects" ? <button className="admin-primary-button" onClick={createProject}><Plus size={16} /> Add project</button> : null}
          </div>

          {section === "overview" ? (
            <div className="admin-view-stack">
              <div className="admin-welcome-panel">
                <div><p className="admin-eyebrow">GOOD TO SEE YOU</p><h2>{content.profile.name}<span>’s workspace</span></h2><p>Content is stored in your GitHub repository. Saving changes creates a commit that can trigger a fresh website deployment.</p></div>
                <div className="admin-welcome-icon"><Activity size={32} /></div>
              </div>
              <div className="admin-stat-grid">
                <article className="admin-stat-card"><span>PROJECTS</span><strong>{projects.length}</strong><small>Portfolio entries</small><FolderKanban size={19} /></article>
                <article className="admin-stat-card"><span>TECHNOLOGIES</span><strong>{content.technologies.length}</strong><small>Icon cards in the stack</small><Code2 size={19} /></article>
                <article className="admin-stat-card"><span>NAVIGATION LINKS</span><strong>{content.navigation.length}</strong><small>Header destinations</small><Globe2 size={19} /></article>
                <article className="admin-stat-card"><span>PROJECT FILES</span><strong>{projects.reduce((total, item) => total + (item.files || []).length, 0)}</strong><small>Downloadable attachments</small><FileArchive size={19} /></article>
              </div>
              <div className="admin-overview-grid">
                <section className="admin-panel">
                  <div className="admin-panel-heading"><div><h3>Recent projects</h3><p>Your public work collection</p></div><button className="admin-text-button" onClick={() => setSection("projects")}>Manage all <ArrowUpRight size={14} /></button></div>
                  <div className="admin-project-list">
                    {projects.slice(0, 5).map(project => (
                      <button className="admin-project-row" key={project.id} onClick={() => { setSelectedProjectId(project.id); setSection("projects"); }}>
                        <span className="admin-project-thumb">{project.image ? <img src={project.image} alt="" /> : <FolderKanban size={18} />}</span>
                        <span className="admin-project-row-copy"><strong>{project.title}</strong><small>{project.subtitle || "No category set"}</small></span>
                        <span className="admin-project-row-status">{project.featured ? "FEATURED" : "HIDDEN"}</span>
                        <ArrowUpRight size={15} />
                      </button>
                    ))}
                    {!projects.length ? <div className="admin-empty-state">No projects yet. Add your first project.</div> : null}
                  </div>
                </section>
                <section className="admin-panel admin-publish-panel">
                  <div className="admin-panel-heading"><div><h3>Publishing</h3><p>Git-backed content workflow</p></div><ShieldCheck size={19} /></div>
                  <div className="admin-publish-status"><i /><span><strong>{dirty ? "Changes waiting to save" : "Repository in sync"}</strong><small>{dirty ? "Save to commit your edits to main." : "No unsaved dashboard edits."}</small></span></div>
                  <div className="admin-publish-details"><span>Repository</span><strong>nmcosta5 / 3dportfolio</strong><span>Branch</span><strong>main</strong><span>Last saved</span><strong>{savedAt ? savedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "This session"}</strong></div>
                  <button className="admin-secondary-button admin-full-button" onClick={() => loadPortfolio().then(() => notify("Latest saved content loaded.")).catch(error => notify(error.message, "error"))} disabled={busy}><RefreshCw size={15} /> Reload saved content</button>
                </section>
              </div>
            </div>
          ) : null}

          {section === "profile" ? (
            <div className="admin-editor-layout">
              <section className="admin-panel admin-form-panel">
                <div className="admin-panel-heading"><div><h3>Identity & introduction</h3><p>Content used in the hero and About scene.</p></div><UserRound size={19} /></div>
                <div className="admin-form-grid">
                  <Field label="Display name"><TextInput value={content.profile.name} onChange={event => updateContent("profile", "name", event.target.value)} /></Field>
                  <Field label="Professional title"><TextInput value={content.profile.role} onChange={event => updateContent("profile", "role", event.target.value)} /></Field>
                  <Field label="About kicker"><TextInput value={content.profile.kicker} onChange={event => updateContent("profile", "kicker", event.target.value)} /></Field>
                  <Field label="Location label"><TextInput value={content.profile.location} onChange={event => updateContent("profile", "location", event.target.value)} /></Field>
                  <Field label="About description" wide><TextArea rows={5} value={content.profile.bio} onChange={event => updateContent("profile", "bio", event.target.value)} /></Field>
                  <Field label="Footer availability text" wide><TextInput value={content.profile.availability} onChange={event => updateContent("profile", "availability", event.target.value)} /></Field>
                  <Field label="GitHub profile URL" wide><TextInput value={content.profile.githubUrl} onChange={event => updateContent("profile", "githubUrl", event.target.value)} placeholder="https://github.com/username" /></Field>
                  <Field label="Hero card front image" wide hint="Use a public image URL or a path inside the public folder."><TextInput value={content.profile.heroImage} onChange={event => updateContent("profile", "heroImage", event.target.value)} /></Field>
                  <Field label="Hero card back image" wide><TextInput value={content.profile.heroBackImage} onChange={event => updateContent("profile", "heroBackImage", event.target.value)} /></Field>
                </div>
              </section>
              <aside className="admin-panel admin-preview-panel">
                <span className="admin-preview-label">PROFILE PREVIEW</span>
                <div className="admin-avatar-preview">{content.profile.heroImage ? <img src={content.profile.heroImage} alt="" /> : <span>NM</span>}</div>
                <h3>{content.profile.name}</h3><p>{content.profile.role}</p><small>{content.profile.location}</small>
                <div className="admin-preview-bio">{content.profile.bio}</div>
              </aside>
            </div>
          ) : null}

          {section === "projects" ? (
            <div className="admin-project-workspace">
              <section className="admin-panel admin-project-browser">
                <div className="admin-panel-heading"><div><h3>Project library</h3><p>{projects.length} portfolio entries</p></div><button className="admin-square-button" onClick={createProject} title="Add project"><Plus size={17} /></button></div>
                <div className="admin-search-box"><Search size={15} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a project..." /></div>
                <div className="admin-project-browser-list">
                  {visibleProjects.map(project => (
                    <button key={project.id} className={"admin-project-choice " + (project.id === selectedProjectId ? "selected" : "")} onClick={() => setSelectedProjectId(project.id)}>
                      <span className="admin-project-choice-image">{project.image ? <img src={project.image} alt="" /> : <FileImage size={18} />}</span>
                      <span><strong>{project.title}</strong><small>{project.subtitle || project.id}</small></span>
                      <ChevronDown size={14} />
                    </button>
                  ))}
                  {!visibleProjects.length ? <div className="admin-empty-state">No matching projects.</div> : null}
                </div>
                <button className="admin-add-project-row" onClick={createProject}><Plus size={15} /> Create a new project</button>
              </section>

              {activeProject ? (
                <section className="admin-panel admin-project-editor">
                  <div className="admin-panel-heading"><div><h3>Edit project</h3><p>Update its details, cover and downloadable files.</p></div><button className="admin-danger-icon" onClick={() => removeProject(activeProject.id)} title="Delete project"><Trash2 size={16} /></button></div>
                  <div className="admin-form-grid">
                    <Field label="Project title"><TextInput value={activeProject.title} onChange={event => updateProject(activeProject.id, { title: event.target.value })} /></Field>
                    <Field label="Project ID" hint="Lowercase letters, numbers and hyphens."><TextInput value={activeProject.id} onChange={event => {
                      const nextId = slugify(event.target.value);
                      if (nextId && !projects.some(project => project.id === nextId && project.id !== activeProject.id)) {
                        setContent(current => ({ ...current, projects: current.projects.map(project => project.id === activeProject.id ? { ...project, id: nextId } : project) }));
                        setSelectedProjectId(nextId);
                        setDirty(true);
                      }
                    }} /></Field>
                    <Field label="Category / subtitle"><TextInput value={activeProject.subtitle || ""} onChange={event => updateProject(activeProject.id, { subtitle: event.target.value })} /></Field>
                    <Field label="Project URL"><TextInput value={activeProject.href || ""} onChange={event => updateProject(activeProject.id, { href: event.target.value })} placeholder="https://..." /></Field>
                    <Field label="Cover image URL or path" wide><TextInput value={activeProject.image || ""} onChange={event => updateProject(activeProject.id, { image: event.target.value })} placeholder="https://... or /uploads/..." /></Field>
                    <Field label="Image description" wide><TextInput value={activeProject.alt || ""} onChange={event => updateProject(activeProject.id, { alt: event.target.value })} /></Field>
                    <Field label="Description" wide><TextArea rows={3} value={activeProject.description || ""} onChange={event => updateProject(activeProject.id, { description: event.target.value })} /></Field>
                    <Field label="Technology tags" wide hint="Separate tags with commas."><TextInput value={(activeProject.tags || []).join(", ")} onChange={event => updateProject(activeProject.id, { tags: event.target.value.split(",").map(tag => tag.trim()).filter(Boolean) })} /></Field>
                  </div>
                  <Toggle checked={activeProject.featured} onChange={value => updateProject(activeProject.id, { featured: value })} label="Show in featured projects" description="Turn off to keep this project in the admin library without showing it in the portfolio carousel." />

                  <div className="admin-upload-grid">
                    <div className="admin-upload-card">
                      <div><FileImage size={18} /><strong>Project cover</strong><small>PNG, JPG, WebP or GIF · max 2.8 MB</small></div>
                      <label className="admin-upload-button"><UploadCloud size={15} /> Upload cover<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={busy} onChange={event => { const file = event.target.files?.[0]; if (file) uploadProjectFile(file, "cover"); event.target.value = ""; }} /></label>
                    </div>
                    <div className="admin-upload-card">
                      <div><FileArchive size={18} /><strong>Project files</strong><small>ZIP, PDF, MD, TXT or CSV · max 2.8 MB</small></div>
                      <label className="admin-upload-button"><FilePlus2 size={15} /> Add file<input type="file" accept=".zip,.pdf,.md,.txt,.csv" disabled={busy} onChange={event => { const file = event.target.files?.[0]; if (file) uploadProjectFile(file, "attachment"); event.target.value = ""; }} /></label>
                    </div>
                  </div>

                  {activeProject.image ? <div className="admin-cover-preview"><img src={activeProject.image} alt={activeProject.alt || ""} /><span>Current project cover</span></div> : null}
                  <div className="admin-attachments">
                    <div className="admin-panel-heading"><div><h3>Project files</h3><p>Files linked to this project.</p></div><span className="admin-count-pill">{(activeProject.files || []).length}</span></div>
                    {(activeProject.files || []).map((file, index) => (
                      <div className="admin-attachment-row" key={file.url + index}>
                        <FileArchive size={16} /><span><strong>{file.name}</strong><small>{formatSize(file.size)}</small></span>
                        <a href={file.url} target="_blank" rel="noreferrer" title="Open file"><ExternalLink size={15} /></a>
                        <button className="admin-danger-icon" onClick={() => updateProject(activeProject.id, { files: activeProject.files.filter((_, fileIndex) => fileIndex !== index) })} title="Unlink file"><X size={15} /></button>
                      </div>
                    ))}
                    {!(activeProject.files || []).length ? <p className="admin-muted-copy">No downloadable files attached yet.</p> : null}
                  </div>
                </section>
              ) : (
                <section className="admin-panel admin-empty-editor"><FolderKanban size={30} /><h3>Select a project</h3><p>Choose a project from the library or create a new one.</p><button className="admin-primary-button" onClick={createProject}><Plus size={15} /> Add project</button></section>
              )}
            </div>
          ) : null}

          {section === "technology" ? (
            <section className="admin-panel admin-form-panel">
              <div className="admin-panel-heading"><div><h3>Technology icons</h3><p>These appear as a single horizontal strip on the public page.</p></div><button className="admin-primary-button" onClick={addTechnology}><Plus size={15} /> Add technology</button></div>
              <div className="admin-tech-editor-list">
                {content.technologies.map((item, index) => (
                  <div className="admin-tech-editor-row" key={item.name + index}>
                    <div className="admin-tech-icon-preview"><img src={item.src || ("https://cdn.simpleicons.org/" + item.slug + "/" + (item.color || "FFFFFF"))} alt="" /></div>
                    <Field label="Technology name"><TextInput value={item.name} onChange={event => updateTechnology(index, { name: event.target.value })} /></Field>
                    <Field label="Simple Icons slug"><TextInput value={item.slug || ""} onChange={event => updateTechnology(index, { slug: event.target.value, src: "" })} placeholder="react" /></Field>
                    <Field label="Icon color"><TextInput value={item.color || ""} onChange={event => updateTechnology(index, { color: event.target.value.toUpperCase() })} placeholder="61DAFB" /></Field>
                    <Field label="Custom icon URL"><TextInput value={item.src || ""} onChange={event => updateTechnology(index, { src: event.target.value, slug: "" })} placeholder="Optional SVG/PNG URL" /></Field>
                    <button className="admin-danger-icon" onClick={() => removeTechnology(index)} title="Remove technology"><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {section === "navigation" ? (
            <section className="admin-panel admin-form-panel">
              <div className="admin-panel-heading"><div><h3>Header navigation</h3><p>Change labels, destinations and link behavior.</p></div><button className="admin-primary-button" onClick={addNavigation}><Plus size={15} /> Add link</button></div>
              <div className="admin-nav-editor">
                {content.navigation.map((item, index) => (
                  <div className="admin-nav-editor-row" key={index}>
                    <span className="admin-order-number">{String(index + 1).padStart(2, "0")}</span>
                    <Field label="Label"><TextInput value={item.label} onChange={event => updateNavigation(index, { label: event.target.value.toUpperCase() })} /></Field>
                    <Field label="Destination"><TextInput value={item.href} onChange={event => updateNavigation(index, { href: event.target.value })} /></Field>
                    <Toggle checked={item.external} onChange={value => updateNavigation(index, { external: value })} label="New tab" />
                    <button className="admin-danger-icon" onClick={() => removeNavigation(index)} title="Remove link"><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>
              <p className="admin-muted-copy">For section links use an anchor such as #tech-stack. For email links use mailto:address@example.com.</p>
            </section>
          ) : null}

          {section === "contact" ? (
            <section className="admin-panel admin-form-panel">
              <div className="admin-panel-heading"><div><h3>Contact & calls to action</h3><p>Update the email address and conversion copy used around the site.</p></div><Mail size={19} /></div>
              <div className="admin-form-grid">
                <Field label="Contact email"><TextInput type="email" value={content.contact.email} onChange={event => updateContent("contact", "email", event.target.value)} /></Field>
                <Field label="Email subject"><TextInput value={content.contact.subject} onChange={event => updateContent("contact", "subject", event.target.value)} /></Field>
                <Field label="Hero primary button"><TextInput value={content.contact.heroPrimaryLabel} onChange={event => updateContent("contact", "heroPrimaryLabel", event.target.value)} /></Field>
                <Field label="Hero secondary button"><TextInput value={content.contact.heroSecondaryLabel} onChange={event => updateContent("contact", "heroSecondaryLabel", event.target.value)} /></Field>
                <Field label="Contact kicker"><TextInput value={content.contact.kicker} onChange={event => updateContent("contact", "kicker", event.target.value)} /></Field>
                <Field label="Contact button"><TextInput value={content.contact.buttonLabel} onChange={event => updateContent("contact", "buttonLabel", event.target.value)} /></Field>
                <Field label="Contact headline" wide><TextInput value={content.contact.title} onChange={event => updateContent("contact", "title", event.target.value)} /></Field>
                <Field label="Highlighted headline text" wide><TextInput value={content.contact.accentTitle} onChange={event => updateContent("contact", "accentTitle", event.target.value)} /></Field>
                <Field label="Contact description" wide><TextArea rows={3} value={content.contact.description} onChange={event => updateContent("contact", "description", event.target.value)} /></Field>
              </div>
            </section>
          ) : null}

          {section === "appearance" ? (
            <div className="admin-editor-layout">
              <section className="admin-panel admin-form-panel">
                <div className="admin-panel-heading"><div><h3>Visual identity</h3><p>Adjust the accent color and project period label.</p></div><Palette size={19} /></div>
                <div className="admin-form-grid">
                  <Field label="Accent color" hint="Used for highlighted words and small interface accents."><div className="admin-color-input"><input type="color" value={content.appearance.accent} onChange={event => updateContent("appearance", "accent", event.target.value)} /><TextInput value={content.appearance.accent} onChange={event => updateContent("appearance", "accent", event.target.value)} /></div></Field>
                  <Field label="Project date label"><TextInput value={content.appearance.projectDateLabel} onChange={event => updateContent("appearance", "projectDateLabel", event.target.value)} /></Field>
                </div>
              </section>
              <aside className="admin-panel admin-preview-panel admin-appearance-preview"><span className="admin-preview-label">ACCENT PREVIEW</span><div className="admin-color-swatch" style={{ background: content.appearance.accent }} /><h3>Design language</h3><p style={{ color: content.appearance.accent }}>Nzabana Merci · Software Developer</p><small>{content.appearance.accent}</small></aside>
            </div>
          ) : null}

          {section === "settings" ? (
            <div className="admin-view-stack">
              <section className="admin-panel admin-form-panel">
                <div className="admin-panel-heading"><div><h3>Security & storage</h3><p>Private admin access and repository-backed publishing.</p></div><ShieldCheck size={20} /></div>
                <div className="admin-security-row"><ShieldCheck size={19} /><div><strong>Protected server-side session</strong><p>Passwords and GitHub credentials are verified by the API and never shipped to the browser.</p></div><span>ACTIVE</span></div>
                <div className="admin-setting-list">
                  <div><span>Repository</span><strong>nmcosta5/3dportfolio</strong></div>
                  <div><span>Content file</span><strong>src/data/portfolio.json</strong></div>
                  <div><span>Media storage</span><strong>public/uploads/projects/</strong></div>
                  <div><span>Session lifetime</span><strong>8 hours · HTTP-only cookie</strong></div>
                  <div><span>Maximum upload</span><strong>2.8 MB per file</strong></div>
                </div>
              </section>
              <section className="admin-panel admin-form-panel">
                <div className="admin-panel-heading"><div><h3>Hosting environment</h3><p>Required once when setting up the dashboard on Vercel.</p></div><Settings2 size={19} /></div>
                <div className="admin-env-list">
                  <div><code>ADMIN_PASSWORD</code><span>Your private sign-in password</span></div>
                  <div><code>ADMIN_SESSION_SECRET</code><span>Random secret with at least 32 characters</span></div>
                  <div><code>GITHUB_TOKEN</code><span>Fine-grained token with Contents read/write on this repository</span></div>
                </div>
                <p className="admin-muted-copy">Add these in Vercel → Project Settings → Environment Variables, then redeploy. Do not paste secrets into this dashboard or commit them to GitHub.</p>
                <a className="admin-doc-link" href="https://vercel.com/docs/projects/environment-variables" target="_blank" rel="noreferrer">Vercel environment variable guide <ArrowUpRight size={14} /></a>
              </section>
              <section className="admin-panel admin-form-panel">
                <div className="admin-panel-heading"><div><h3>Session</h3><p>End this private dashboard session on this device.</p></div><LogOut size={19} /></div>
                <button className="admin-secondary-button" onClick={logout}><LogOut size={15} /> Sign out securely</button>
              </section>
            </div>
          ) : null}

          <footer className="admin-content-footer"><span>MERCI STUDIO · CONTENT CONTROL</span><span>Changes are versioned in GitHub</span></footer>
        </div>
      </section>

      {message ? <div className={"admin-toast admin-toast-" + message.type}><span>{message.type === "success" ? <Check size={16} /> : <ShieldCheck size={16} />}</span>{message.text}<button onClick={() => setMessage(null)}><X size={14} /></button></div> : null}
      {busy ? <div className="admin-busy-line" /> : null}
    </main>
  );
}
