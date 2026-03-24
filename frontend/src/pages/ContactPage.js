import { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowUpRight, Mail, Linkedin } from 'lucide-react';
import { FadeIn } from '../components/AnimatedSection';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ContactPage() {
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/contact`).then(r => {
      setContact(r.data);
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

  const headline = contact?.headline || "Let's work together.";
  const subtext = contact?.subtext || "Have a project in mind? I'd love to hear about it. Reach out and let's create something exceptional.";

  // Split headline on period or newline for styling
  const headlineParts = headline.split(/(?<=\.)\s*|\n/);

  return (
    <div data-testid="contact-page" className="min-h-screen pt-24 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-16 items-start">
          <div className="md:col-span-7">
            <FadeIn>
              <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-3">
                Contact
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#F5F5F5] mb-6">
                {headlineParts.map((part, i) => (
                  <span key={i}>{part}{i < headlineParts.length - 1 && <br />}</span>
                ))}
              </h1>
              <p className="text-neutral-400 text-base leading-relaxed max-w-md mb-12">
                {subtext}
              </p>
            </FadeIn>

            <FadeIn delay={0.2}>
              <div className="space-y-6">
                {contact?.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    data-testid="contact-email-link"
                    className="group flex items-center gap-4 p-5 bg-[#121212] border border-white/[0.08] rounded-xl hover:border-white/20 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center">
                      <Mail size={18} strokeWidth={1.5} className="text-neutral-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-1">Email</p>
                      <p className="text-sm text-[#F5F5F5]">{contact.email}</p>
                    </div>
                    <ArrowUpRight size={16} strokeWidth={1.5} className="text-neutral-600 group-hover:text-white transition-colors" />
                  </a>
                )}

                {contact?.linkedin && (
                  <a
                    href={contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="contact-linkedin-link"
                    className="group flex items-center gap-4 p-5 bg-[#121212] border border-white/[0.08] rounded-xl hover:border-white/20 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center">
                      <Linkedin size={18} strokeWidth={1.5} className="text-neutral-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-1">LinkedIn</p>
                      <p className="text-sm text-[#F5F5F5]">Connect on LinkedIn</p>
                    </div>
                    <ArrowUpRight size={16} strokeWidth={1.5} className="text-neutral-600 group-hover:text-white transition-colors" />
                  </a>
                )}

                {contact?.twitter && (
                  <a
                    href={contact.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="contact-twitter-link"
                    className="group flex items-center gap-4 p-5 bg-[#121212] border border-white/[0.08] rounded-xl hover:border-white/20 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center">
                      <span className="text-neutral-400 text-sm font-medium">X</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-1">Twitter / X</p>
                      <p className="text-sm text-[#F5F5F5]">Follow on X</p>
                    </div>
                    <ArrowUpRight size={16} strokeWidth={1.5} className="text-neutral-600 group-hover:text-white transition-colors" />
                  </a>
                )}

                {contact?.dribbble && (
                  <a
                    href={contact.dribbble}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="contact-dribbble-link"
                    className="group flex items-center gap-4 p-5 bg-[#121212] border border-white/[0.08] rounded-xl hover:border-white/20 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center">
                      <span className="text-neutral-400 text-sm font-medium">Dr</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-1">Dribbble</p>
                      <p className="text-sm text-[#F5F5F5]">View on Dribbble</p>
                    </div>
                    <ArrowUpRight size={16} strokeWidth={1.5} className="text-neutral-600 group-hover:text-white transition-colors" />
                  </a>
                )}

                {contact?.behance && (
                  <a
                    href={contact.behance}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="contact-behance-link"
                    className="group flex items-center gap-4 p-5 bg-[#121212] border border-white/[0.08] rounded-xl hover:border-white/20 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center">
                      <span className="text-neutral-400 text-sm font-medium">Be</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-1">Behance</p>
                      <p className="text-sm text-[#F5F5F5]">View on Behance</p>
                    </div>
                    <ArrowUpRight size={16} strokeWidth={1.5} className="text-neutral-600 group-hover:text-white transition-colors" />
                  </a>
                )}
              </div>
            </FadeIn>
          </div>

          <div className="md:col-span-5">
            <FadeIn delay={0.3}>
              <div className="relative aspect-square rounded-xl overflow-hidden border border-white/[0.08]">
                <img
                  src="https://images.unsplash.com/photo-1761998066478-821bf52c2849?crop=entropy&cs=srgb&fm=jpg&q=85&w=600"
                  alt="Abstract dark geometry"
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/40 to-transparent" />
                <div className="absolute bottom-8 left-8">
                  <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-2">
                    Open to
                  </p>
                  <p className="text-lg font-light text-[#F5F5F5]">
                    Freelance &<br />Full-time roles
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </div>
  );
}
