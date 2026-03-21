import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { FadeIn, FadeInView } from '../components/AnimatedSection';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CaseStudyPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/projects/${id}`).then(r => {
      setProject(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div data-testid="case-study-not-found" className="min-h-screen pt-24 flex flex-col items-center justify-center gap-4">
        <p className="text-neutral-500">Project not found</p>
        <Link to="/projects" className="text-sm text-white underline">Back to projects</Link>
      </div>
    );
  }

  const cs = project.case_study || {};

  return (
    <div data-testid="case-study-page" className="min-h-screen pt-24 pb-24">
      <div className="max-w-5xl mx-auto px-6 md:px-12">
        {/* Back link */}
        <FadeIn>
          <Link
            to="/projects"
            data-testid="case-study-back"
            className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-white transition-colors mb-12"
          >
            <ArrowLeft size={14} strokeWidth={1.5} /> All Projects
          </Link>
        </FadeIn>

        {/* Header */}
        <FadeIn delay={0.1}>
          <div className="mb-12">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500">
                {project.category}
              </span>
              {project.tags?.map(tag => (
                <span key={tag} className="font-mono text-[10px] uppercase tracking-[0.15em] text-neutral-600 border border-white/[0.06] rounded-full px-3 py-1">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#F5F5F5]">
              {project.title}
            </h1>
            <p className="mt-4 text-neutral-400 text-base md:text-lg max-w-2xl leading-relaxed">
              {project.description}
            </p>
          </div>
        </FadeIn>

        {/* Hero Image */}
        <FadeIn delay={0.2}>
          <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-white/[0.08] mb-16">
            <img
              src={project.thumbnail}
              alt={project.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/20" />
          </div>
        </FadeIn>

        {/* Project Overview */}
        {(cs.role || cs.tools || cs.timeline) && (
          <FadeInView>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 p-8 bg-[#121212] border border-white/[0.08] rounded-xl">
              {cs.role && (
                <div>
                  <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-2">Role</p>
                  <p className="text-sm text-[#F5F5F5]">{cs.role}</p>
                </div>
              )}
              {cs.tools && (
                <div>
                  <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-2">Tools</p>
                  <p className="text-sm text-[#F5F5F5]">{cs.tools}</p>
                </div>
              )}
              {cs.timeline && (
                <div>
                  <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-2">Timeline</p>
                  <p className="text-sm text-[#F5F5F5]">{cs.timeline}</p>
                </div>
              )}
            </div>
          </FadeInView>
        )}

        {/* Sections */}
        {cs.overview && (
          <FadeInView>
            <section className="mb-16">
              <h2 className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Overview</h2>
              <p className="text-neutral-300 text-base leading-relaxed max-w-3xl">{cs.overview}</p>
            </section>
          </FadeInView>
        )}

        {cs.problem && (
          <FadeInView>
            <section className="mb-16">
              <h2 className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Problem</h2>
              <p className="text-neutral-300 text-base leading-relaxed max-w-3xl">{cs.problem}</p>
            </section>
          </FadeInView>
        )}

        {cs.process && (
          <FadeInView>
            <section className="mb-16">
              <h2 className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Design Process</h2>
              <p className="text-neutral-300 text-base leading-relaxed max-w-3xl">{cs.process}</p>
            </section>
          </FadeInView>
        )}

        {/* Image Gallery */}
        {project.images && project.images.length > 0 && (
          <FadeInView>
            <section className="mb-16">
              <h2 className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-6">Final Designs</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.images.map((img, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.01 }}
                    className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/[0.08]"
                  >
                    <img src={img} alt={`${project.title} design ${i + 1}`} className="w-full h-full object-cover" />
                  </motion.div>
                ))}
              </div>
            </section>
          </FadeInView>
        )}

        {/* Prototype Embed */}
        {project.prototype_link && (
          <FadeInView>
            <section className="mb-16">
              <h2 className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-6">Prototype</h2>
              {project.prototype_link.includes('figma.com') ? (
                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/[0.08]">
                  <iframe
                    src={project.prototype_link}
                    title="Figma prototype"
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              ) : project.prototype_link.includes('youtube.com') || project.prototype_link.includes('youtu.be') || project.prototype_link.includes('vimeo.com') ? (
                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/[0.08]">
                  <iframe
                    src={project.prototype_link}
                    title="Video prototype"
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              ) : (
                <a
                  href={project.prototype_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="prototype-link"
                  className="inline-flex items-center gap-2 border border-white/20 text-white px-5 py-2.5 rounded-full text-sm hover:border-white hover:bg-white/5 transition-colors"
                >
                  View Prototype <ExternalLink size={14} strokeWidth={1.5} />
                </a>
              )}
            </section>
          </FadeInView>
        )}

        {/* Outcome */}
        {cs.outcome && (
          <FadeInView>
            <section className="mb-16 p-8 bg-[#121212] border border-white/[0.08] rounded-xl">
              <h2 className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">Outcome & Results</h2>
              <p className="text-neutral-300 text-base leading-relaxed">{cs.outcome}</p>
            </section>
          </FadeInView>
        )}

        {/* Next Project CTA */}
        <FadeInView>
          <div className="text-center pt-16 border-t border-white/[0.06]">
            <Link
              to="/projects"
              data-testid="case-study-all-projects"
              className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors"
            >
              View All Projects
            </Link>
          </div>
        </FadeInView>
      </div>
    </div>
  );
}
