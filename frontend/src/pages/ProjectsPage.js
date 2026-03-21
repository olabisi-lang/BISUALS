import { useState, useEffect } from 'react';
import axios from 'axios';
import { FadeIn, FadeInView } from '../components/AnimatedSection';
import { ProjectCard } from '../components/ProjectCard';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/projects`).then(r => {
      setProjects(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div data-testid="projects-page" className="min-h-screen pt-24 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <FadeIn>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-3">
            Portfolio
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#F5F5F5] mb-4">
            All Projects
          </h1>
          <p className="text-neutral-400 text-base max-w-lg mb-16">
            A collection of selected works spanning UI design, branding, and product development.
          </p>
        </FadeIn>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-[#121212] border border-white/[0.08] rounded-xl h-80 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, i) => (
              <ProjectCard key={project.id} project={project} index={i} />
            ))}
          </div>
        )}

        {!loading && projects.length === 0 && (
          <FadeInView>
            <div className="text-center py-24">
              <p className="text-neutral-500 text-sm">No projects yet. Check back soon.</p>
            </div>
          </FadeInView>
        )}
      </div>
    </div>
  );
}
