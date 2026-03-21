import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Download } from 'lucide-react';
import { FadeIn, FadeInView } from '../components/AnimatedSection';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AboutPage() {
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/about`).then(r => {
      setAbout(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="about-page" className="min-h-screen pt-24 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
          {/* Image */}
          <div className="md:col-span-5">
            <FadeIn>
              <motion.div
                whileHover={{ scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="relative aspect-[3/4] rounded-xl overflow-hidden border border-white/[0.08] sticky top-24"
              >
                <img
                  src={about?.profile_image || 'https://images.unsplash.com/photo-1759926967575-e3254dc7d531?crop=entropy&cs=srgb&fm=jpg&q=85&w=600'}
                  alt="Olabisi Alabi"
                  data-testid="about-profile-image"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/50 to-transparent" />
              </motion.div>
            </FadeIn>
          </div>

          {/* Content */}
          <div className="md:col-span-7">
            <FadeIn>
              <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-3">
                About
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#F5F5F5] mb-8">
                Olabisi Alabi
              </h1>
            </FadeIn>

            <FadeIn delay={0.1}>
              <p className="text-neutral-400 text-base leading-relaxed mb-12 max-w-xl">
                {about?.bio || 'UI/UX Designer with a passion for creating beautiful digital experiences.'}
              </p>
            </FadeIn>

            {/* Skills */}
            {about?.skills && about.skills.length > 0 && (
              <FadeInView>
                <div className="mb-12">
                  <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-6">
                    Skills & Expertise
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {about.skills.map((skill, i) => (
                      <motion.div
                        key={skill.name}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05, duration: 0.4 }}
                        className="group"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-[#F5F5F5]">{skill.name}</span>
                          <span className="font-mono text-[10px] text-neutral-600">{skill.level}%</span>
                        </div>
                        <div className="h-[2px] bg-white/[0.06] rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-white/40 rounded-full"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${skill.level}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </FadeInView>
            )}

            {/* CV Download */}
            {about?.cv_file && (
              <FadeInView>
                <a
                  href={about.cv_file.startsWith('http') ? about.cv_file : `${API}/media/${about.cv_file}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="download-cv-btn"
                  className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full text-sm font-medium hover:bg-[#E5E5E5] transition-colors"
                >
                  <Download size={16} strokeWidth={1.5} /> Download CV
                </a>
              </FadeInView>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
