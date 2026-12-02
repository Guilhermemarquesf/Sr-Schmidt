import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { BARBERSHOP_INFO, GALLERY_MEDIA } from '../data/services';

interface NavbarProps {
  onBookClick: () => void;
}

export function Navbar({ onBookClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#servicos', label: 'Serviços' },
    { href: '#destaque', label: 'Ritual' },
    { href: '#experiencia', label: 'Experiência' },
    { href: '#localizacao', label: 'Localização' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#F4EFE6]/10 bg-[#0D0B0A]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        {/* Zone 1: Clean circular crest + single-line wordmark */}
        <a
          href="#topo"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B54]"
        >
          <img
            src={GALLERY_MEDIA.logoBadge}
            alt="Brasão circular da Sr Schmidt Barbearia"
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-9 w-9 shrink-0 object-contain"
          />
          <span className="font-display text-lg font-bold tracking-wider text-[#F4EFE6] uppercase sm:text-xl">
            {BARBERSHOP_INFO.shortName}
          </span>
        </a>

        {/* Zone 2: 4 Single-line Nav Links */}
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-7 md:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#C7BFB4] transition-colors duration-150 hover:text-[#F4EFE6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B54]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden cursor-pointer rounded-full bg-[#C89B54] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#0B0A09] uppercase transition-colors duration-150 hover:bg-[#DFB775] whitespace-nowrap shrink-0 sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFB775]"
          >
            Agendar Horário
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#F4EFE6]/15 text-[#F4EFE6] transition-colors hover:border-[#C89B54]/60 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#F4EFE6]/10 bg-[#12100E] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-sm font-medium text-[#F4EFE6] transition-colors hover:text-[#C89B54]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookClick();
              }}
              className="mt-2 min-h-[44px] w-full cursor-pointer rounded-full bg-[#C89B54] px-5 py-3 text-center text-xs font-semibold tracking-wide text-[#0B0A09] uppercase transition-colors hover:bg-[#DFB775]"
            >
              Agendar Horário
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
