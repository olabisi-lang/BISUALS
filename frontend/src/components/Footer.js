import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const Footer = () => (
  <footer data-testid="site-footer" className="border-t border-white/10 bg-[#0A0A0A]">
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">
            Olabisi Alabi
          </p>
          <p className="text-neutral-400 text-sm leading-relaxed max-w-sm">
            UI/UX Designer crafting digital products that bridge user needs and business goals.
          </p>
        </div>
        <div className="md:col-span-3">
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">
            Navigation
          </p>
          <div className="flex flex-col gap-3">
            {[
              { to: '/', label: 'Home' },
              { to: '/projects', label: 'Projects' },
              { to: '/about', label: 'About' },
              { to: '/contact', label: 'Contact' },
            ].map(link => (
              <Link
                key={link.to}
                to={link.to}
                data-testid={`footer-link-${link.label.toLowerCase()}`}
                className="text-sm text-neutral-500 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="md:col-span-4">
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500 mb-4">
            Let's Connect
          </p>
          <a
            href="mailto:hello@olabisi.design"
            data-testid="footer-email"
            className="text-sm text-neutral-400 hover:text-white transition-colors flex items-center gap-1"
          >
            hello@olabisi.design <ArrowUpRight size={14} strokeWidth={1.5} />
          </a>
        </div>
      </div>
      <div className="mt-16 pt-8 border-t border-white/5 flex justify-between items-center">
        <p className="font-mono text-[10px] text-neutral-600 uppercase tracking-[0.15em]">
          &copy; {new Date().getFullYear()} All rights reserved
        </p>
      </div>
    </div>
  </footer>
);
