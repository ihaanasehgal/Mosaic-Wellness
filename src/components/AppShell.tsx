import React from 'react';
import { motion } from 'motion/react';
import {
  Home,
  CalendarCheck,
  TrendingUp,
  BookOpen,
  User,
  MessageCircleHeart
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavTab } from '../types';
import { BrandLogo } from './BrandLogo';
import { BodiMascot } from './BodiMascot';

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  accent: string;
  softBg: string;
}[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home, accent: '#76628C', softBg: '#F4F1F8' },
  {
    id: 'routine',
    label: 'My Routine',
    shortLabel: 'Routine',
    icon: CalendarCheck,
    accent: '#359F91',
    softBg: '#EDF7F5'
  },
  {
    id: 'progress',
    label: 'My Progress',
    shortLabel: 'Progress',
    icon: TrendingUp,
    accent: '#F39A2F',
    softBg: '#FEF6EB'
  },
  {
    id: 'guide',
    label: 'Product Guide',
    shortLabel: 'Guide',
    icon: BookOpen,
    accent: '#6299BA',
    softBg: '#EFF5F9'
  },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User, accent: '#E96369', softBg: '#FDF0F1' }
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeTab, setActiveTab, openCheckIn } = useApp();

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row relative">
      {/* Bold 5px official Be Bodywise 5-colour top brand ribbon */}
      <div className="fixed top-0 inset-x-0 h-[5px] bw-brand-stripe z-40" aria-hidden="true" />

      {/* Desktop Sidebar (264px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#F4F1F8]/65 border-r-2 border-black/[0.08] px-5 pt-8 pb-6 justify-between z-30">
        <div className="space-y-8">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="px-1.5 block text-left cursor-pointer transition-transform active:scale-[0.98] group"
            aria-label="Go to Home"
          >
            <BrandLogo heightClass="h-8" />
            <span className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-mono-editorial font-bold uppercase tracking-[0.22em] text-[#76628C]">
              <span className="w-2 h-2 rounded-full bg-[#359F91]" aria-hidden="true" />
              Companion
            </span>
          </button>

          <nav className="space-y-1.5" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative w-full flex items-center gap-3 px-3 h-12 rounded-2xl text-sm transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'font-extrabold text-[#111111]'
                      : 'font-semibold text-[#5C5C66] hover:text-[#111111] hover:bg-white/80'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-active"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-2xl bg-white shadow-sm border-2"
                      style={{ borderColor: `${item.accent}45` }}
                    />
                  )}
                  <span
                    className="relative z-10 w-8 h-8 rounded-xl flex items-center justify-center transition-colors shadow-xs"
                    style={{
                      backgroundColor: isActive ? item.accent : '#FFFFFF',
                      border: isActive ? 'none' : '1px solid rgba(17,17,17,0.08)'
                    }}
                  >
                    <Icon
                      className="w-[17px] h-[17px] shrink-0 transition-colors"
                      style={{ color: isActive ? '#FFFFFF' : item.accent }}
                    />
                  </span>
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bold Solid Purple Sidebar Bodi 30-second check-in card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#76628C] to-[#5B4771] p-4 space-y-3.5 text-white shadow-[0_14px_30px_-12px_rgba(118,98,140,0.55)] bw-card-interactive">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
              <BodiMascot expression="curious" size="xs" animateFloat={false} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold tracking-tight text-white">30-Sec Check-In</p>
              <p className="text-[11px] text-white/80 truncate">Quick catch-up with Bodi</p>
            </div>
          </div>
          <button
            type="button"
            onClick={openCheckIn}
            className="w-full h-10 rounded-xl bg-white hover:bg-[#FEF6EB] active:scale-[0.98] text-[#76628C] text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer shadow-xs"
          >
            Check in now →
          </button>
        </div>
      </aside>

      {/* Mobile Compact Bold Top Bar (56px) */}
      <header className="lg:hidden sticky top-[5px] z-30 h-14 bg-white/96 backdrop-blur-md border-b-2 border-black/[0.08] px-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="min-h-[44px] flex items-center gap-2 cursor-pointer"
          aria-label="Go to Home"
        >
          <BrandLogo heightClass="h-5" />
          <span className="text-[10px] font-mono-editorial font-bold uppercase tracking-[0.16em] text-[#76628C] border-l-2 border-[#359F91] pl-2">
            Companion
          </span>
        </button>

        <button
          type="button"
          onClick={openCheckIn}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#76628C] hover:bg-[#614F75] active:scale-[0.97] text-white text-xs font-extrabold whitespace-nowrap shrink-0 transition-transform shadow-xs cursor-pointer"
        >
          <MessageCircleHeart className="w-3.5 h-3.5" />
          Check-in
        </button>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 lg:pl-64 pt-[5px] pb-24 lg:pb-12 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-5 sm:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Persistent Bottom Navigation (64px + safe area) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/98 backdrop-blur-md border-t-2 border-black/[0.08] pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="h-16 grid grid-cols-5 items-center px-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className="relative min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors active:scale-95 cursor-pointer"
                style={{ color: isActive ? item.accent : '#5C5C66' }}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute top-0 w-8 h-1 rounded-full"
                    style={{ backgroundColor: item.accent }}
                    aria-hidden="true"
                  />
                )}
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span
                  className={`text-[10px] leading-none tracking-tight whitespace-nowrap ${
                    isActive ? 'font-extrabold' : 'font-semibold'
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
