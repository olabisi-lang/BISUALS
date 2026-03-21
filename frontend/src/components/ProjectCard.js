import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export const ProjectCard = ({ project, index = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-30px' }}
    transition={{ duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
  >
    <Link
      to={`/projects/${project.id}`}
      data-testid={`project-card-${project.id}`}
      className="group block bg-[#121212] border border-white/[0.08] rounded-xl overflow-hidden transition-colors hover:border-white/20"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={project.thumbnail}
          alt={project.title}
          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors duration-500" />
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
            <ArrowUpRight size={14} className="text-white" strokeWidth={1.5} />
          </div>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500">
            {project.category}
          </span>
        </div>
        <h3 className="font-sans text-lg font-medium text-[#F5F5F5] mb-2 tracking-tight">
          {project.title}
        </h3>
        <p className="text-sm text-neutral-500 leading-relaxed line-clamp-2">
          {project.description}
        </p>
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {project.tags.slice(0, 3).map(tag => (
              <span
                key={tag}
                className="font-mono text-[10px] uppercase tracking-[0.15em] text-neutral-600 border border-white/[0.06] rounded-full px-3 py-1"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  </motion.div>
);
