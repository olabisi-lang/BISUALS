import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ProjectCard } from '../components/ProjectCard';
import { FadeIn, FadeInView } from '../components/AnimatedSection';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function HomePage() {
  const [projects, setProjects] = useState([]);
  const [home, setHome] = useState(null);
  const [about, setAbout] = useState(null);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/projects/featured`),
      axios.get(`${API}/home`),
      axios.get(`${API}/about`)
    ]).then(([p, h, a]) => {
      setProjects(p.data);
      setHome(h.data);
      setAbout(a.data);
    }).catch(() => {});
  }, []);

  // Use home settings or fallback
  const heroName = home?.hero_name || 'Olabisi Alabi';
  const heroTitle = home?.hero_title || 'UI/UX Designer';
  const heroTagline = home?.hero_tagline || 'Crafting digital experiences that bridge the gap between user needs and business goals. Focused on clarity, delight, and impact.';
  const ctaPrimary = home?.hero_cta_text || 'View Projects';
  const ctaSecondary = home?.hero_cta_secondary || 'Get in Touch';
  const introText = home?.intro_text || 'With 5+ years in product design, I focus on creating interfaces that are both beautiful and functional. Every pixel serves a purpose.';

  // If featured_project_ids are set in home settings, filter projects
  const featuredIds = home?.featured_project_ids || [];
  const displayProjects = featuredIds.length > 0
    ? projects.filter(p => featuredIds.includes(p.id))
    : projects;

  // Split name for styling
  const nameParts = heroName.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  return (
    <div data-testid="home-page" className="min-h-screen">
      {/* Hero */}
      <section className="min-h-screen flex items-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[#0A0A0A]">
          <div className="absolute top-1/4 right-0 w-[600px] h-[600px] rounded-full bg-indigo-600/[0.04] blur-[120px]" />
          <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] rounded-full bg-white/[0.02] blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 w-full pt-24">
          <FadeIn>
            <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-6">
              {heroTitle}
            </p>
          </FadeIn>
          <FadeIn delay={0.1}>
            <h1 className="text-5xl sm:text-6xl lg:text-8xl font-light tracking-tight leading-[0.95] text-[#F5F5F5] max-w-4xl">
              {firstName}
              {lastName && <><br /><span className="font-medium">{lastName}</span></>}
            </h1>
          </FadeIn>
          <FadeIn delay={0.2}>
            <p className="mt-8 text-base md:text-lg text-neutral-400 max-w-lg leading-relaxed">
              {heroTagline}
            </p>
          </FadeIn>
          <FadeIn delay={0.3}>
            <div className="mt-10 flex items-center gap-4">
              <Link
                to="/projects"
                data-testid="hero-cta-projects"
                className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors"
              >
                {ctaPrimary} <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
              <Link
                to="/contact"
                data-testid="hero-cta-contact"
                className="inline-flex items-center gap-2 border border-white/20 text-white px-6 py-3 rounded-full text-sm hover:border-white hover:bg-white/5 transition-colors"
              >
                {ctaSecondary}
              </Link>
            </div>
          </FadeIn>
          <FadeIn delay={0.5}>
            <div className="mt-24 flex items-center gap-3">
              <div className="w-[1px] h-12 bg-gradient-to-b from-white/30 to-transparent" />
              <span className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-600">
                Scroll to explore
              </span>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <FadeInView>
            <div className="flex items-end justify-between mb-16">
              <div>
                <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-3">
                  Selected Work
                </p>
                <h2 className="text-2xl md:text-3xl font-light tracking-tight text-[#F5F5F5]">
                  Featured Projects
                </h2>
              </div>
              <Link
                to="/projects"
                data-testid="view-all-projects-link"
                className="hidden md:flex items-center gap-1 text-sm text-neutral-500 hover:text-white transition-colors"
              >
                View All <ArrowUpRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </FadeInView>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {displayProjects[0] && (
              <div className="md:col-span-8">
                <ProjectCard project={displayProjects[0]} index={0} />
              </div>
            )}
            {displayProjects[1] && (
              <div className="md:col-span-4">
                <ProjectCard project={displayProjects[1]} index={1} />
              </div>
            )}
            {displayProjects[2] && (
              <div className="md:col-span-12">
                <ProjectCard project={displayProjects[2]} index={2} />
              </div>
            )}
          </div>

          <div className="mt-10 md:hidden">
            <Link to="/projects" data-testid="view-all-projects-mobile" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-white transition-colors">
              View All Projects <ArrowUpRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* About Teaser */}
      <section className="py-24 md:py-32 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <FadeInView>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
              <div className="md:col-span-7">
                <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">
                  About Me
                </p>
                <h2 className="text-2xl md:text-3xl font-light tracking-tight text-[#F5F5F5] mb-6">
                  {about?.tagline || 'Designing with purpose, delivering with precision.'}
                </h2>
                <p className="text-neutral-400 text-sm leading-relaxed max-w-md mb-6">
                  {introText}
                </p>
                {/* Skills Preview Tags */}
                {home?.skills_preview && home.skills_preview.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-8">
                    {home.skills_preview.map((s, i) => (
                      <span key={i} className="font-mono text-[10px] uppercase tracking-[0.15em] text-neutral-500 border border-white/[0.08] rounded-full px-3 py-1.5">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
                <Link
                  to="/about"
                  data-testid="about-teaser-link"
                  className="inline-flex items-center gap-2 border border-white/20 text-white px-5 py-2.5 rounded-full text-sm hover:border-white hover:bg-white/5 transition-colors"
                >
                  Learn More <ArrowRight size={14} strokeWidth={1.5} />
                </Link>
              </div>
              <div className="md:col-span-5">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="relative aspect-[4/5] rounded-xl overflow-hidden border border-white/[0.08]"
                >
                  <img
                    src={about?.profile_image || 'https://images.unsplash.com/photo-1759926967575-e3254dc7d531?crop=entropy&cs=srgb&fm=jpg&q=85&w=600'}
                    alt={heroName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/60 to-transparent" />
                </motion.div>
              </div>
            </div>
          </FadeInView>
        </div>
      </section>
    </div>
  );
}
