import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { ArrowLeft, ExternalLink, Users, Target } from 'lucide-react';
import { FadeIn, FadeInView } from '../components/AnimatedSection';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// ─── Section Label ───
function SectionLabel({ children }) {
  return <h2 className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">{children}</h2>;
}

// ─── Custom Section Renderer ───
function RenderCustomSection({ section, index }) {
  return (
    <FadeInView delay={index * 0.05}>
      <section className="mb-16" data-testid={`custom-section-${index}`}>
        {section.title && <SectionLabel>{section.title}</SectionLabel>}

        {section.type === 'text' && section.content && (
          <div className="text-neutral-300 text-base leading-relaxed max-w-3xl whitespace-pre-line">
            {section.content}
          </div>
        )}

        {section.type === 'image' && section.content && (
          <motion.div whileHover={{ scale: 1.005 }} className="rounded-xl overflow-hidden border border-white/[0.08]">
            <img src={section.content} alt={section.title || 'Project image'} className="w-full h-auto" />
          </motion.div>
        )}

        {section.type === 'gallery' && section.images && section.images.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {section.images.map((img, i) => (
              <motion.div key={i} whileHover={{ scale: 1.01 }} className="rounded-xl overflow-hidden border border-white/[0.08]">
                <img src={img} alt={`${section.title || 'Gallery'} ${i + 1}`} className="w-full h-auto" />
              </motion.div>
            ))}
          </div>
        )}

        {section.type === 'video' && section.content && (
          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/[0.08]">
            {section.content.includes('figma.com') ? (
              <iframe src={section.content} title={section.title || 'Prototype'} className="w-full h-full" allowFullScreen />
            ) : section.content.includes('youtube.com') || section.content.includes('youtu.be') || section.content.includes('vimeo.com') ? (
              <iframe src={section.content} title={section.title || 'Video'} className="w-full h-full" allowFullScreen />
            ) : (
              <a href={section.content} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-full h-full bg-[#121212] text-neutral-400 hover:text-white transition-colors">
                <ExternalLink size={20} className="mr-2" /> View External Link
              </a>
            )}
          </div>
        )}
      </section>
    </FadeInView>
  );
}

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
  const customSections = (project.custom_sections || []).sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <div data-testid="case-study-page" className="min-h-screen pt-24 pb-24">
      <div className="max-w-5xl mx-auto px-6 md:px-12">
        {/* Back link */}
        <FadeIn>
          <Link to="/projects" data-testid="case-study-back" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-white transition-colors mb-12">
            <ArrowLeft size={14} strokeWidth={1.5} /> All Projects
          </Link>
        </FadeIn>

        {/* Header */}
        <FadeIn delay={0.1}>
          <div className="mb-12">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500">{project.category}</span>
              {project.tags?.map(tag => (
                <span key={tag} className="font-mono text-[10px] uppercase tracking-[0.15em] text-neutral-600 border border-white/[0.06] rounded-full px-3 py-1">{tag}</span>
              ))}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#F5F5F5]">{project.title}</h1>
            <p className="mt-4 text-neutral-400 text-base md:text-lg max-w-2xl leading-relaxed">{project.description}</p>
          </div>
        </FadeIn>

        {/* Hero Image */}
        {project.thumbnail && (
          <FadeIn delay={0.2}>
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-white/[0.08] mb-16">
              <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/20" />
            </div>
          </FadeIn>
        )}

        {/* Project Overview (Role / Tools / Timeline) */}
        {(cs.role || cs.tools || cs.timeline) && (
          <FadeInView>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 p-8 bg-[#121212] border border-white/[0.08] rounded-xl">
              {cs.role && (<div><SectionLabel>Role</SectionLabel><p className="text-sm text-[#F5F5F5]">{cs.role}</p></div>)}
              {cs.tools && (<div><SectionLabel>Tools</SectionLabel><p className="text-sm text-[#F5F5F5]">{cs.tools}</p></div>)}
              {cs.timeline && (<div><SectionLabel>Timeline</SectionLabel><p className="text-sm text-[#F5F5F5]">{cs.timeline}</p></div>)}
            </div>
          </FadeInView>
        )}

        {/* Target Users & Project Goal */}
        {(project.target_users || project.project_goal) && (
          <FadeInView>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
              {project.target_users && (
                <div className="p-6 bg-[#121212] border border-white/[0.08] rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <Users size={16} strokeWidth={1.5} className="text-neutral-500" />
                    <SectionLabel>Target Users</SectionLabel>
                  </div>
                  <p className="text-neutral-300 text-sm leading-relaxed">{project.target_users}</p>
                </div>
              )}
              {project.project_goal && (
                <div className="p-6 bg-[#121212] border border-white/[0.08] rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <Target size={16} strokeWidth={1.5} className="text-neutral-500" />
                    <SectionLabel>Project Goal</SectionLabel>
                  </div>
                  <p className="text-neutral-300 text-sm leading-relaxed">{project.project_goal}</p>
                </div>
              )}
            </div>
          </FadeInView>
        )}

        {/* Overview */}
        {cs.overview && (
          <FadeInView>
            <section className="mb-16">
              <SectionLabel>Overview</SectionLabel>
              <p className="text-neutral-300 text-base leading-relaxed max-w-3xl">{cs.overview}</p>
            </section>
          </FadeInView>
        )}

        {/* Problem */}
        {cs.problem && (
          <FadeInView>
            <section className="mb-16">
              <SectionLabel>Problem</SectionLabel>
              <p className="text-neutral-300 text-base leading-relaxed max-w-3xl">{cs.problem}</p>
            </section>
          </FadeInView>
        )}

        {/* User Flow */}
        {(project.user_flow?.text || project.user_flow?.image) && (
          <FadeInView>
            <section className="mb-16">
              <SectionLabel>User Flow</SectionLabel>
              {project.user_flow.text && (
                <p className="text-neutral-300 text-base leading-relaxed max-w-3xl mb-6">{project.user_flow.text}</p>
              )}
              {project.user_flow.image && (
                <motion.div whileHover={{ scale: 1.005 }} className="rounded-xl overflow-hidden border border-white/[0.08]">
                  <img src={project.user_flow.image} alt="User flow diagram" className="w-full h-auto" />
                </motion.div>
              )}
            </section>
          </FadeInView>
        )}

        {/* Wireframes */}
        {project.wireframes && project.wireframes.length > 0 && (
          <FadeInView>
            <section className="mb-16">
              <SectionLabel>Wireframes</SectionLabel>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {project.wireframes.map((img, i) => (
                  <motion.div key={i} whileHover={{ scale: 1.02 }} className="rounded-xl overflow-hidden border border-white/[0.08] bg-[#121212]">
                    <img src={img} alt={`Wireframe ${i + 1}`} className="w-full h-auto" />
                  </motion.div>
                ))}
              </div>
            </section>
          </FadeInView>
        )}

        {/* Design Process */}
        {cs.process && (
          <FadeInView>
            <section className="mb-16">
              <SectionLabel>Design Process</SectionLabel>
              <p className="text-neutral-300 text-base leading-relaxed max-w-3xl">{cs.process}</p>
            </section>
          </FadeInView>
        )}

        {/* Edge Cases */}
        {project.edge_cases && project.edge_cases.length > 0 && (
          <FadeInView>
            <section className="mb-16">
              <SectionLabel>Edge Cases</SectionLabel>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {project.edge_cases.map((ec, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08, duration: 0.5 }}
                    className="p-5 bg-[#121212] border border-white/[0.08] rounded-xl"
                  >
                    {ec.image && (
                      <div className="aspect-[16/10] rounded-lg overflow-hidden border border-white/[0.06] mb-3">
                        <img src={ec.image} alt={ec.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <h3 className="text-sm font-medium text-[#F5F5F5] mb-1">{ec.title}</h3>
                    <p className="text-xs text-neutral-500 leading-relaxed">{ec.description}</p>
                  </motion.div>
                ))}
              </div>
            </section>
          </FadeInView>
        )}

        {/* Key Screens */}
        {project.key_screens && project.key_screens.length > 0 && (
          <FadeInView>
            <section className="mb-16">
              <SectionLabel>Key Screens</SectionLabel>
              <div className="space-y-8">
                {project.key_screens.map((ks, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.6 }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
                  >
                    {ks.image && (
                      <div className={`${i % 2 === 0 ? 'md:col-span-7' : 'md:col-span-7 md:order-2'}`}>
                        <motion.div whileHover={{ scale: 1.01 }} className="rounded-xl overflow-hidden border border-white/[0.08]">
                          <img src={ks.image} alt={ks.title} className="w-full h-auto" />
                        </motion.div>
                      </div>
                    )}
                    <div className={`${ks.image ? (i % 2 === 0 ? 'md:col-span-5' : 'md:col-span-5 md:order-1') : 'md:col-span-12'}`}>
                      <span className="font-mono text-[10px] text-neutral-600 uppercase">Screen {i + 1}</span>
                      <h3 className="text-lg font-medium text-[#F5F5F5] mt-1 mb-2 tracking-tight">{ks.title}</h3>
                      {ks.description && <p className="text-sm text-neutral-400 leading-relaxed">{ks.description}</p>}
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          </FadeInView>
        )}

        {/* Final Designs Gallery */}
        {project.images && project.images.length > 0 && (
          <FadeInView>
            <section className="mb-16">
              <SectionLabel>Final Designs</SectionLabel>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.images.map((img, i) => (
                  <motion.div key={i} whileHover={{ scale: 1.01 }} className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/[0.08]">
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
              <SectionLabel>Prototype</SectionLabel>
              {project.prototype_link.includes('figma.com') ? (
                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/[0.08]">
                  <iframe src={project.prototype_link} title="Figma prototype" className="w-full h-full" allowFullScreen />
                </div>
              ) : project.prototype_link.includes('youtube.com') || project.prototype_link.includes('youtu.be') || project.prototype_link.includes('vimeo.com') ? (
                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/[0.08]">
                  <iframe src={project.prototype_link} title="Video" className="w-full h-full" allowFullScreen />
                </div>
              ) : (
                <a href={project.prototype_link} target="_blank" rel="noopener noreferrer" data-testid="prototype-link" className="inline-flex items-center gap-2 border border-white/20 text-white px-5 py-2.5 rounded-full text-sm hover:border-white hover:bg-white/5 transition-colors">
                  View Prototype <ExternalLink size={14} strokeWidth={1.5} />
                </a>
              )}
            </section>
          </FadeInView>
        )}

        {/* ═══ CUSTOM SECTIONS ═══ */}
        {customSections.length > 0 && customSections.map((section, i) => (
          <RenderCustomSection key={section.id || i} section={section} index={i} />
        ))}

        {/* Outcome */}
        {cs.outcome && (
          <FadeInView>
            <section className="mb-16 p-8 bg-[#121212] border border-white/[0.08] rounded-xl">
              <SectionLabel>Outcome & Results</SectionLabel>
              <p className="text-neutral-300 text-base leading-relaxed">{cs.outcome}</p>
            </section>
          </FadeInView>
        )}

        {/* Next Project CTA */}
        <FadeInView>
          <div className="text-center pt-16 border-t border-white/[0.06]">
            <Link to="/projects" data-testid="case-study-all-projects" className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors">
              View All Projects
            </Link>
          </div>
        </FadeInView>
      </div>
    </div>
  );
}
