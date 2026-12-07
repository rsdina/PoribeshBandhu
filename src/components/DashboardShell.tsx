import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Home, Menu, ShieldCheck, Truck, X } from 'lucide-react';
import { AppView, Language, UserRole } from '../types';
import { ParibeshLogo } from './ParibeshLogo';

export interface NavItem {
  id: string;
  label: string;
  labelBn: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

interface DashboardShellProps {
  role: UserRole;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onNavigateApp: (view: AppView) => void;
  navItems: NavItem[];
  activeScreen: string;
  onSelectScreen: (id: string) => void;
  breadcrumbTitle: string;
  userName: string;
  userSubtitle: string;
  primaryAction?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  role,
  lang,
  onToggleLang,
  onNavigateApp,
  navItems,
  activeScreen,
  onSelectScreen,
  breadcrumbTitle,
  userName,
  userSubtitle,
  primaryAction,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const roleTitle =
    role === 'household'
      ? lang === 'bn'
        ? 'হাউসহোল্ড পোর্টাল'
        : 'Household Portal'
      : role === 'collector'
        ? lang === 'bn'
          ? 'কালেক্টর পোর্টাল'
          : 'Collector Portal'
        : lang === 'bn'
          ? 'অ্যাডমিন কনসোল'
          : 'Admin Console';

  const SidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-[#253B2D]/10">
      <div className="px-5 h-16 flex items-center justify-between border-b border-[#253B2D]/10 shrink-0">
        <button
          type="button"
          onClick={() => onNavigateApp('landing')}
          className="cursor-pointer whitespace-nowrap"
        >
          <ParibeshLogo variant="english" lang={lang} size="sm" />
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#68766B]"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Active Role Summary */}
      <div className="px-4 py-4 border-b border-[#253B2D]/10 bg-[#F3F7ED]/50">
        <p className="text-xs font-semibold text-[#246B45]">{roleTitle}</p>
        <p className="text-sm font-bold text-[#253B2D] mt-0.5 truncate">{userName}</p>
        <p className="text-xs text-[#68766B] truncate">{userSubtitle}</p>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectScreen(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#246B45] text-white'
                  : 'text-[#253B2D]/80 hover:bg-[#F3F7ED] hover:text-[#246B45]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E7B85A]' : 'text-[#68766B]'}`} />
                <span className="truncate">{lang === 'bn' ? item.labelBn : item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`font-mono-tabular text-[11px] font-semibold px-1.5 py-0.5 rounded-md ${
                    active ? 'bg-white/20 text-white' : 'bg-[#DCEEDD] text-[#246B45]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Prototype Portal Switcher + Back to Site */}
      <div className="p-3 border-t border-[#253B2D]/10 space-y-2 bg-[#F3F7ED]/40">
        <p className="px-2 text-[11px] font-semibold text-[#68766B]">
          {lang === 'bn' ? 'পোর্টাল পরিবর্তন' : 'Switch Demo Portal'}
        </p>
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => onNavigateApp(role === 'household' ? 'household' : 'auth-household')}
            className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold flex flex-col items-center gap-0.5 cursor-pointer ${
              role === 'household'
                ? 'bg-[#DCEEDD] text-[#246B45]'
                : 'bg-white border border-[#253B2D]/10 text-[#68766B] hover:text-[#253B2D]'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'পরিবার' : 'House'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateApp(role === 'collector' ? 'collector' : 'auth-collector')}
            className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold flex flex-col items-center gap-0.5 cursor-pointer ${
              role === 'collector'
                ? 'bg-[#DCEEDD] text-[#246B45]'
                : 'bg-white border border-[#253B2D]/10 text-[#68766B] hover:text-[#253B2D]'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'সংগ্রাহক' : 'Collect'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateApp(role === 'admin' ? 'admin' : 'auth-admin')}
            className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold flex flex-col items-center gap-0.5 cursor-pointer ${
              role === 'admin'
                ? 'bg-[#DCEEDD] text-[#246B45]'
                : 'bg-white border border-[#253B2D]/10 text-[#68766B] hover:text-[#253B2D]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'অ্যাডমিন' : 'Admin'}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => onNavigateApp('guide')}
            className="flex items-center justify-center gap-1 py-2 rounded-lg bg-white border border-[#253B2D]/10 text-xs font-medium text-[#253B2D] hover:border-[#246B45] cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#246B45]" />
            <span>{lang === 'bn' ? 'গাইড' : 'Guide'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateApp('landing')}
            className="flex items-center justify-center gap-1 py-2 rounded-lg bg-white border border-[#253B2D]/10 text-xs font-medium text-[#253B2D] hover:border-[#246B45] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#246B45]" />
            <span>{lang === 'bn' ? 'হোম' : 'Site'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onNavigateApp(
                role === 'household'
                  ? 'auth-household'
                  : role === 'collector'
                    ? 'auth-collector'
                    : 'auth-admin',
              )
            }
            className="flex items-center justify-center py-2 rounded-lg bg-white border border-[#253B2D]/10 text-xs font-semibold text-[#DC2626] hover:bg-red-50 cursor-pointer"
          >
            <span>{lang === 'bn' ? 'লগআউট' : 'Sign Out'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F7ED] text-[#253B2D] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#253B2D]/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#253B2D]/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-[#253B2D]/15 text-[#253B2D]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#68766B]">
                <span className="truncate">{roleTitle}</span>
                <span aria-hidden="true">/</span>
                <span className="text-[#246B45] font-semibold truncate">{breadcrumbTitle}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F3F7ED] border border-[#253B2D]/12">
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  lang === 'en' ? 'bg-white text-[#246B45]' : 'text-[#68766B]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('bn')}
                className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer font-bn ${
                  lang === 'bn' ? 'bg-white text-[#246B45]' : 'text-[#68766B]'
                }`}
              >
                বাংলা
              </button>
            </div>
            {primaryAction}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1220px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
