import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LayoutDashboard, FolderOpen, Image, User, Mail, Settings, LogOut, Home } from 'lucide-react';

const links = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/home', icon: Home, label: 'Home' },
  { to: '/admin/projects', icon: FolderOpen, label: 'Projects' },
  { to: '/admin/about', icon: User, label: 'About' },
  { to: '/admin/contact', icon: Mail, label: 'Contact' },
  { to: '/admin/media', icon: Image, label: 'Media' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

export const AdminSidebar = () => {
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <aside data-testid="admin-sidebar" className="w-60 min-h-screen border-r border-white/10 bg-[#0A0A0A] flex flex-col">
      <div className="p-6 border-b border-white/10">
        <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-neutral-500">
          Admin Panel
        </p>
      </div>
      <nav className="flex-1 p-3 flex flex-col gap-1">
        {links.map(link => {
          const Icon = link.icon;
          const isActive = link.end
            ? location.pathname === link.to
            : location.pathname.startsWith(link.to);
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              data-testid={`admin-nav-${link.label.toLowerCase()}`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors ${
                isActive
                  ? 'bg-white/[0.06] text-white'
                  : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/[0.03]'
              }`}
            >
              <Icon size={16} strokeWidth={1.5} />
              {link.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="p-3 border-t border-white/10">
        <button
          data-testid="admin-logout-btn"
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded text-sm text-neutral-500 hover:text-red-400 hover:bg-white/[0.03] transition-colors w-full"
        >
          <LogOut size={16} strokeWidth={1.5} />
          Logout
        </button>
      </div>
    </aside>
  );
};
