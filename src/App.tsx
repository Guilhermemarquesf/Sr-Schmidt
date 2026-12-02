import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Flame,
  Instagram,
  MapPin,
  MessageCircle,
  Plus,
  Scissors,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BookingSection } from './components/BookingSection';
import { CookieBanner } from './components/CookieBanner';
import { InteractiveTilt } from './components/InteractiveTilt';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { LocationSection } from './components/LocationSection';
import { Navbar } from './components/Navbar';
import { ServiceModal } from './components/ServiceModal';
import {
  BARBERSHOP_INFO,
  type BarberService,
  EXPERIENCE_GALLERY,
  GALLERY_MEDIA,
  SERVICE_CATEGORIES,
  type ServiceCategoryId,
  SERVICES_CATALOG,
  VERIFIED_STANDARDS,
} from './data/services';

const PILLARS = [
  {
    id: 'visagismo',
    icon: Compass,
    title: 'Visagismo & Imagem',
    description:
      'Proporção facial e caimento pensados antes da primeira tesourada.',
  },
  {
    id: 'toalha',
    icon: Flame,
    title: 'Toalha Quente',
    description:
      'Compressas mornas aromáticas e barbear na navalha sem irritação.',
  },
  {
    id: 'precisao',
    icon: Scissors,
    title: 'Degradê & Tesoura',
    description:
      'Transições milimétricas do clássico ao degradê navalhado.',
  },
  {
    id: 'noturno',
    icon: ShieldCheck,
    title: 'Serviço Noturno',
    description:
      'Atendimento até 20h na semana e até 21h às sextas no Horto, Betim.',
  },
];

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const;

export default function App() {
  const [activeCategory, setActiveCategory] = useState<ServiceCategoryId>('all');
  const [selectedServiceModal, setSelectedServiceModal] =
    useState<BarberService | null>(null);
  const [bookingServiceId, setBookingServiceId] = useState<string>(
    SERVICES_CATALOG[0].id
  );
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);

  const featuredServices = useMemo(
    () => SERVICES_CATALOG.filter((s) => s.featured),
    []
  );
  const [spotlightIdx, setSpotlightIdx] = useState<number>(0);
  const spotlightService = featuredServices[spotlightIdx] ?? SERVICES_CATALOG[0];

  const filteredServices = useMemo(() => {
    if (activeCategory === 'all') return SERVICES_CATALOG;
    return SERVICES_CATALOG.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  // Hero mouse & scroll depth parallax (GPU-composited for silky mobile & desktop performance)
  const heroRef = useRef<HTMLElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const heroHover = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 140, damping: 16, mass: 0.45 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 140, damping: 16, mass: 0.45 });
  const smoothHeroHover = useSpring(heroHover, { stiffness: 200, damping: 20 });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(heroScrollProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  // Scroll-driven GPU transforms (outer wrappers — never collide with pointer transforms)
  const scrollGlowScale = useTransform(smoothScroll, [0, 1], [1, 1.18]);
  const scrollGlowOpacity = useTransform(smoothScroll, [0, 1], [1, 0.35]);
  const scrollWordY = useTransform(smoothScroll, [0, 1], [0, -48]);
  const scrollWordScale = useTransform(smoothScroll, [0, 1], [1, 0.94]);
  const scrollWordOpacity = useTransform(smoothScroll, [0, 0.85, 1], [1, 0.72, 0.2]);
  const scrollCrestY = useTransform(smoothScroll, [0, 1], [0, 56]);
  const scrollCrestScale = useTransform(smoothScroll, [0, 1], [1, 1.07]);
  const scrollCrestRotate = useTransform(smoothScroll, [0, 1], [0, -4]);
  const scrollLeftY = useTransform(smoothScroll, [0, 1], [0, -60]);
  const scrollLeftRotate = useTransform(smoothScroll, [0, 1], [-7, -14]);
  const scrollRightY = useTransform(smoothScroll, [0, 1], [0, 44]);
  const scrollRightRotate = useTransform(smoothScroll, [0, 1], [7, 14]);
  const scrollCopyY = useTransform(smoothScroll, [0, 1], [0, 22]);
  const scrollCopyOpacity = useTransform(smoothScroll, [0, 0.85, 1], [1, 0.85, 0.3]);

  // Background monumental wordmark counter-shifts subtly with mouse
  const bgWordX = useTransform(smoothMouseX, [-0.5, 0.5], [32, -32]);
  const bgWordY = useTransform(smoothMouseY, [-0.5, 0.5], [18, -18]);

  // Foreground circular crest follows pointer in true 3D perspective
  const crestRotateX = useTransform(smoothMouseY, [-0.5, 0.5], [22, -22]);
  const crestRotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-22, 22]);
  const crestShiftX = useTransform(smoothMouseX, [-0.5, 0.5], [-54, 54]);
  const crestShiftY = useTransform(smoothMouseY, [-0.5, 0.5], [-34, 34]);
  const crestHoverScale = useTransform(smoothHeroHover, [0, 1], [1, 1.05]);
  const glowShiftX = useTransform(smoothMouseX, [-0.5, 0.5], [-85, 85]);
  const glowShiftY = useTransform(smoothMouseY, [-0.5, 0.5], [-55, 55]);

  // Flanking floating depth vignettes (noticeable multi-plane mouse movement)
  const leftFloatX = useTransform(smoothMouseX, [-0.5, 0.5], [-72, 72]);
  const leftFloatY = useTransform(smoothMouseY, [-0.5, 0.5], [-46, 46]);
  const leftFloatRotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-16, 16]);
  const rightFloatX = useTransform(smoothMouseX, [-0.5, 0.5], [64, -64]);
  const rightFloatY = useTransform(smoothMouseY, [-0.5, 0.5], [40, -40]);
  const rightFloatRotateY = useTransform(smoothMouseX, [-0.5, 0.5], [16, -16]);

  useEffect(() => {
    const onWindowMouseMove = (e: MouseEvent) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      // Update smoothly while Hero is visible in viewport
      if (rect.bottom < 0 || !window.innerWidth || !window.innerHeight) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      mouseX.set(nx);
      mouseY.set(ny);
      heroHover.set(1);
    };

    const onWindowMouseLeave = () => {
      mouseX.set(0);
      mouseY.set(0);
      heroHover.set(0);
    };

    window.addEventListener('mousemove', onWindowMouseMove, { passive: true });
    document.addEventListener('mouseleave', onWindowMouseLeave);
    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove);
      document.removeEventListener('mouseleave', onWindowMouseLeave);
    };
  }, [mouseX, mouseY, heroHover]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch' || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
    heroHover.set(1);
  };

  const handleHeroPointerLeave = () => {
    heroHover.set(0);
  };

  const scrollToBooking = (serviceId?: string) => {
    if (serviceId) {
      setBookingServiceId(serviceId);
    }
    const el = document.getElementById('agendamento');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const jumpToCategory = (catId: ServiceCategoryId) => {
    setActiveCategory(catId);
    const el = document.getElementById('servicos');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <MotionConfig reducedMotion="never">
      <div id="topo" className="min-h-screen overflow-x-clip bg-[#0B0A09] text-[#F4EFE6]">
        {/* Keyboard accessibility skip link */}
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#C89B54] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#0B0A09] focus:uppercase"
        >
          Pular para o conteúdo principal
        </a>

        <Navbar onBookClick={() => scrollToBooking()} />

        <main id="conteudo-principal">
          {/* 1. HERO CINEMATOGRÁFICO COM SCROLL & PARALLAX 3D GPU-OTIMIZADO */}
          <section
            ref={heroRef}
            onPointerMove={handleHeroPointerMove}
            onPointerLeave={handleHeroPointerLeave}
            className="relative overflow-hidden bg-[#110E0B] pt-10 pb-14 sm:pt-14 sm:pb-20"
          >
            {/* Mouse & scroll-reactive warm spotlight behind the crest */}
            <motion.div
              aria-hidden="true"
              style={{
                x: glowShiftX,
                y: glowShiftY,
                scale: scrollGlowScale,
                opacity: scrollGlowOpacity,
              }}
              className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[min(95vw,820px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C89B54]/18 blur-[105px] will-change-transform"
            />

            <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
              {/* Top metadata line */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: REVEAL_EASE }}
                className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs tracking-[0.18em] text-[#DFB775] uppercase will-change-transform"
              >
                <span>Rua do Rosário, 1188 · Horto, Betim</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums text-[#F4EFE6]">
                  <Star className="h-3.5 w-3.5 fill-[#C89B54] text-[#C89B54]" aria-hidden="true" />
                  {BARBERSHOP_INFO.rating} ({BARBERSHOP_INFO.reviewCount} avaliações)
                </span>
              </motion.div>

              {/* Interactive 3D Stage: Monumental SR SCHMIDT Display + Floating Circular Crest + Flanking Parallax Medallions */}
              <div className="relative mt-6 flex flex-col items-center justify-center py-6 sm:mt-8 sm:py-10">
                {/* Left flanking floating depth vignette */}
                <motion.div
                  aria-hidden="true"
                  style={{ y: scrollLeftY, rotate: scrollLeftRotate }}
                  className="pointer-events-none absolute top-1/2 left-2 z-20 hidden w-24 -translate-y-1/2 will-change-transform sm:block md:w-28 lg:left-6 lg:w-36"
                >
                  <div style={{ perspective: 900 }}>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.7, delay: 0.25, ease: REVEAL_EASE }}
                      style={{
                        x: leftFloatX,
                        y: leftFloatY,
                        rotateY: leftFloatRotateY,
                      }}
                      className="overflow-hidden rounded-2xl border border-[#C89B54]/50 bg-[#15120F] shadow-[0_24px_50px_rgba(0,0,0,0.78)] will-change-transform"
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden">
                        <img
                          src={GALLERY_MEDIA.hotTowelBeard}
                          alt="Ritual de barbear com toalha quente"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </motion.div>
                  </div>
                </motion.div>

                {/* Right flanking floating depth vignette */}
                <motion.div
                  aria-hidden="true"
                  style={{ y: scrollRightY, rotate: scrollRightRotate }}
                  className="pointer-events-none absolute top-1/2 right-2 z-20 hidden w-24 -translate-y-1/2 will-change-transform sm:block md:w-28 lg:right-6 lg:w-36"
                >
                  <div style={{ perspective: 900 }}>
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.7, delay: 0.3, ease: REVEAL_EASE }}
                      style={{
                        x: rightFloatX,
                        y: rightFloatY,
                        rotateY: rightFloatRotateY,
                      }}
                      className="overflow-hidden rounded-2xl border border-[#C89B54]/50 bg-[#15120F] shadow-[0_24px_50px_rgba(0,0,0,0.78)] will-change-transform"
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden">
                        <img
                          src={GALLERY_MEDIA.cutTaperBeard}
                          alt="Corte masculino em degradê com acabamento navalhado"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </motion.div>
                  </div>
                </motion.div>

                {/* Scroll wrapper for display wordmark */}
                <motion.div
                  style={{
                    y: scrollWordY,
                    scale: scrollWordScale,
                    opacity: scrollWordOpacity,
                  }}
                  className="w-full will-change-transform"
                >
                  <motion.h1
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.65, ease: REVEAL_EASE }}
                    style={{ x: bgWordX, y: bgWordY }}
                    aria-label="Sr Schmidt Barbearia"
                    className="font-display w-full text-center text-[clamp(3.6rem,15.5vw,11.2rem)] font-bold leading-[0.84] tracking-[-0.025em] text-[#F4EFE6]/92 uppercase select-none will-change-transform"
                  >
                    SR SCHMIDT
                  </motion.h1>
                </motion.div>

                {/* Outer Scroll Wrapper + Direct Perspective + Inner 3D Pointer Wrapper for Circular Crest */}
                <motion.div
                  style={{
                    y: scrollCrestY,
                    scale: scrollCrestScale,
                    rotate: scrollCrestRotate,
                  }}
                  className="relative z-10 -mt-6 will-change-transform sm:-mt-12 lg:-mt-16"
                >
                  <div style={{ perspective: 950 }}>
                    <motion.div
                      initial={{ opacity: 0, y: 20, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.7, delay: 0.12, ease: REVEAL_EASE }}
                      style={{
                        rotateX: crestRotateX,
                        rotateY: crestRotateY,
                        x: crestShiftX,
                        y: crestShiftY,
                        scale: crestHoverScale,
                        transformStyle: 'preserve-3d',
                      }}
                      className="will-change-transform"
                    >
                      <img
                        src={GALLERY_MEDIA.logoBadge}
                        alt="Brasão circular oficial da Sr Schmidt Barbearia com tesoura, coroa e bigode estilizado"
                        referrerPolicy="no-referrer"
                        decoding="async"
                        className="h-44 w-44 object-contain drop-shadow-[0_28px_55px_rgba(0,0,0,0.88)] sm:h-56 sm:w-56 lg:h-64 lg:w-64"
                      />
                    </motion.div>
                  </div>
                </motion.div>
              </div>

              {/* Editorial Subtitle & Direct CTAs with smooth scroll drift */}
              <motion.div
                style={{ y: scrollCopyY, opacity: scrollCopyOpacity }}
                className="mx-auto mt-4 max-w-2xl text-center will-change-transform"
              >
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.22, ease: REVEAL_EASE }}
              >
                <p className="font-editorial text-2xl leading-snug italic text-[#F4EFE6] sm:text-3xl">
                  “Mais que um corte, geramos experiência. Entendemos sua necessidade.”
                </p>

                <p className="mt-3 text-sm text-[#C7BFB4] sm:text-base">
                  Visagismo masculino, degradê navalhado, barbear com toalha quente e
                  horários disponíveis em tempo real integrados ao WhatsApp.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToBooking()}
                    className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full bg-[#C89B54] px-7 py-3.5 text-xs font-bold tracking-wider text-[#0B0A09] uppercase transition-colors duration-150 hover:bg-[#DFB775] whitespace-nowrap shrink-0"
                  >
                    Agendar horário
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <a
                    href="#servicos"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#F4EFE6]/30 px-6 py-3.5 text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase transition-colors duration-150 hover:border-[#DFB775] hover:text-[#DFB775] whitespace-nowrap shrink-0"
                  >
                    Ver serviços
                  </a>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* 2. FAIXA EDITORIAL DE CATEGORIAS */}
        <section
          aria-label="Acesso rápido por categoria de serviço"
          className="border-y border-[#14110E]/12 bg-[#F4EFE6] text-[#14110E]"
        >
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:justify-between">
              {SERVICE_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => jumpToCategory(cat.id)}
                  className="font-display cursor-pointer text-base font-bold tracking-wide text-[#14110E]/90 uppercase transition-colors hover:text-[#754C1D] sm:text-xl"
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3. VITRINE INTERATIVA DE SERVIÇOS */}
        <section
          id="servicos"
          className="bg-[#F4EFE6] pt-14 pb-20 text-[#14110E] sm:pt-20 sm:pb-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: REVEAL_EASE }}
              className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end"
            >
              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-[#754C1D] uppercase">
                  Menu da Casa · Sr Schmidt
                </p>
                <h2 className="font-display mt-2 text-4xl font-bold tracking-tight text-[#14110E] uppercase sm:text-6xl">
                  SERVIÇOS{' '}
                  <span className="font-editorial font-normal italic text-[#754C1D] normal-case">
                    &amp; experiências
                  </span>
                </h2>
              </div>
              <p className="max-w-sm text-sm text-[#3E362E]">
                Selecione uma categoria ou toque em qualquer serviço para visualizar o
                ritual completo e reservar seu horário.
              </p>
            </motion.div>

            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Filtrar serviços por categoria"
              className="mt-7 flex max-w-full items-center gap-2 overflow-x-auto pb-2"
            >
              {SERVICE_CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category.id)}
                    className={`min-h-[40px] cursor-pointer rounded-full px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#14110E] text-[#F4EFE6]'
                        : 'border border-[#14110E]/20 bg-[#EAE2D3] text-[#2D2620] hover:border-[#754C1D] hover:text-[#14110E]'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            {/* Interactive 3D Tilt Cards Grid */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {filteredServices.map((service, idx) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx % 3, 2) * 0.06,
                    ease: REVEAL_EASE,
                  }}
                  className="h-full w-full"
                >
                  <InteractiveTilt
                    maxTilt={7}
                    shiftRange={6}
                    scaleOnHover={1.015}
                    className="h-full w-full rounded-2xl"
                  >
                    <article
                      onClick={() => setSelectedServiceModal(service)}
                      className="group flex h-full w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#14110E]/12 bg-[#EAE2D3] transition-colors duration-200 hover:border-[#754C1D]/70"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#D9CFBE]">
                        <img
                          src={service.image}
                          alt={service.imageAlt}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-[#754C1D] sm:text-xs">
                            <span>{service.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums text-[#3E362E]">
                              {service.duration}
                            </span>
                          </div>

                          <h3 className="font-display mt-1.5 text-lg font-bold tracking-wide text-[#14110E] uppercase sm:mt-2 sm:text-2xl">
                            {service.name}
                          </h3>

                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#3E362E] sm:line-clamp-none sm:mt-2 sm:text-sm">
                            {service.tagline}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#14110E]/12 pt-3 sm:mt-5 sm:pt-4">
                          <span className="truncate text-[11px] font-medium text-[#3E362E]">
                            {service.executionNote}
                          </span>

                          <button
                            type="button"
                            aria-label={`Ver detalhes de ${service.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedServiceModal(service);
                            }}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#14110E] text-[#F4EFE6] transition-colors group-hover:bg-[#754C1D] shrink-0"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  </InteractiveTilt>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. DESTAQUE INTERATIVO DO RITUAL */}
        <section
          id="destaque"
          className="border-t border-[#14110E]/10 bg-[#EDE6D8] py-16 text-[#14110E] sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="min-w-0 lg:col-span-6">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-bold tracking-[0.2em] text-[#754C1D] uppercase">
                    Ritual em Destaque · {spotlightService.categoryLabel}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Ritual anterior"
                      onClick={() =>
                        setSpotlightIdx((prev) =>
                          prev === 0 ? featuredServices.length - 1 : prev - 1
                        )
                      }
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#14110E]/25 text-[#14110E] transition-colors hover:border-[#754C1D] hover:bg-[#14110E] hover:text-[#F4EFE6]"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Próximo ritual"
                      onClick={() =>
                        setSpotlightIdx((prev) => (prev + 1) % featuredServices.length)
                      }
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#14110E]/25 text-[#14110E] transition-colors hover:border-[#754C1D] hover:bg-[#14110E] hover:text-[#F4EFE6]"
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={spotlightService.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3, ease: REVEAL_EASE }}
                  >
                    <h2
                      className="font-display mt-4 text-4xl font-bold leading-[0.98] tracking-tight text-[#14110E] uppercase sm:text-5xl"
                      style={{ textWrap: 'balance' }}
                    >
                      {spotlightService.name}
                    </h2>

                    <p className="font-editorial mt-3 text-2xl italic text-[#754C1D]">
                      {spotlightService.tagline}
                    </p>

                    <p className="mt-4 text-sm leading-relaxed text-[#3E362E] sm:text-base">
                      {spotlightService.description}
                    </p>

                    <div className="mt-7 space-y-3 border-t border-[#14110E]/12 pt-5">
                      {spotlightService.included.slice(0, 3).map((step, idx) => (
                        <div key={step} className="flex items-start gap-3 text-sm">
                          <span className="font-display text-sm font-bold text-[#754C1D] tabular-nums">
                            0{idx + 1}.
                          </span>
                          <span className="text-[#14110E]">{step}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => scrollToBooking(spotlightService.id)}
                        className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#14110E] px-6 py-3 text-xs font-bold tracking-wider text-[#F4EFE6] uppercase transition-colors hover:bg-[#754C1D]"
                      >
                        Agendar este ritual
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="text-xs font-medium text-[#3E362E] tabular-nums">
                        Duração estimada: {spotlightService.duration}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right: Interactive 3D Tilt Bronze Frame */}
              <div className="relative flex min-w-0 justify-center lg:col-span-6 lg:justify-end">
                <InteractiveTilt
                  maxTilt={10}
                  shiftRange={10}
                  scaleOnHover={1.02}
                  className="w-full max-w-[340px] rounded-2xl sm:max-w-[400px]"
                >
                  <div className="relative w-full rounded-2xl bg-[#8C5E28] p-4 shadow-xl sm:p-6">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={spotlightService.id}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.35, ease: REVEAL_EASE }}
                        className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#14110E]"
                      >
                        <img
                          src={spotlightService.image}
                          alt={spotlightService.imageAlt}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center"
                        />
                      </motion.div>
                    </AnimatePresence>

                    <img
                      src={GALLERY_MEDIA.logoBadge}
                      alt="Selo circular da Sr Schmidt Barbearia"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="pointer-events-none absolute -bottom-4 -left-4 h-20 w-20 object-contain drop-shadow-xl sm:-bottom-6 sm:-left-6 sm:h-24 sm:w-24"
                    />
                  </div>
                </InteractiveTilt>
              </div>
            </div>
          </div>
        </section>

        {/* 5. SEÇÃO EDITORIAL ("PRECISÃO NO DETALHE, calma no meio da rotina.") */}
        <section
          id="experiencia"
          className="border-t border-[#14110E]/10 bg-[#F4EFE6] py-16 text-[#14110E] sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: REVEAL_EASE }}
              className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-8">
                <p className="text-xs font-bold tracking-[0.2em] text-[#754C1D] uppercase">
                  A Experiência Sr Schmidt
                </p>
                <h2
                  className="font-display mt-3 text-4xl font-bold leading-[0.98] tracking-tight text-[#14110E] uppercase sm:text-6xl"
                  style={{ textWrap: 'balance' }}
                >
                  PRECISÃO NO DETALHE,{' '}
                  <span className="font-editorial block font-normal italic text-[#754C1D] normal-case">
                    calma no meio da rotina.
                  </span>
                </h2>
              </div>
              <div className="lg:col-span-4">
                <p className="text-sm leading-relaxed text-[#3E362E]">
                  Iluminação quente, toalhas higienizadas a vapor, curadoria de produtos e
                  escuta ativa para entender exatamente o que você precisa.
                </p>
              </div>
            </motion.div>

            {/* 4:5 interactive story gallery */}
            <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
              {EXPERIENCE_GALLERY.map((item, idx) => (
                <motion.figure
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.08,
                    ease: REVEAL_EASE,
                  }}
                  className="group flex w-full min-w-0 flex-col"
                >
                  <InteractiveTilt
                    maxTilt={9}
                    shiftRange={6}
                    scaleOnHover={1.02}
                    className="w-full rounded-2xl"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#14110E]">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  </InteractiveTilt>
                  <figcaption className="mt-3">
                    <p className="font-display text-sm font-bold tracking-wide text-[#14110E] uppercase sm:text-base">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#3E362E]">
                      {item.subtitle}
                    </p>
                  </figcaption>
                </motion.figure>
              ))}
            </div>

            {/* 4 Craft Pillars strip */}
            <div className="mt-14 grid grid-cols-1 gap-4 border-t border-[#14110E]/12 pt-10 sm:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.id} className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#14110E] text-[#DFB775]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold tracking-wide text-[#14110E] uppercase">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#3E362E]">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. AVALIAÇÃO VERIFICADA NO GOOGLE & COMPROMISSOS (SEM DEPOIMENTOS FICTÍCIOS) */}
        <section className="border-t border-[#F4EFE6]/10 bg-[#0B0A09] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: REVEAL_EASE }}
              className="flex flex-col justify-between gap-6 border-b border-[#F4EFE6]/10 pb-8 md:flex-row md:items-end"
            >
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#DFB775] uppercase">
                  Padrão de Atendimento · Betim
                </p>
                <h2
                  className="font-display mt-3 text-3xl font-bold tracking-wide text-[#F4EFE6] uppercase sm:text-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  Nota 5,0 em{' '}
                  <span className="font-editorial font-normal italic text-[#DFB775] normal-case">
                    310 avaliações no Google
                  </span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-[#F4EFE6] tabular-nums">
                  <div className="flex items-center gap-1" aria-label="5 de 5 estrelas">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-[#C89B54] text-[#C89B54]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="font-display text-xl font-bold">5,0</span>
                </div>

                <a
                  href={BARBERSHOP_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#F4EFE6]/25 px-4 py-2 text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase transition-colors hover:border-[#DFB775] hover:text-[#DFB775]"
                >
                  Ver avaliações no Google
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
              {VERIFIED_STANDARDS.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.1,
                    ease: REVEAL_EASE,
                  }}
                  className="flex flex-col justify-between rounded-xl border border-[#F4EFE6]/12 bg-[#15120F] p-6 transition-colors duration-200 hover:border-[#C89B54]/45"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#DFB775] uppercase">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>{item.badge}</span>
                    </div>
                    <h3 className="font-display mt-3 text-xl font-bold tracking-wide text-[#F4EFE6] uppercase">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#C7BFB4]">
                      {item.detail}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. AGENDAMENTO INTEGRADO AO WHATSAPP + LGPD */}
        <BookingSection
          selectedServiceId={bookingServiceId}
          onSelectServiceId={setBookingServiceId}
          onOpenLegal={setLegalTab}
        />

        {/* 8. LOCALIZAÇÃO, HORÁRIOS E MAPA */}
        <LocationSection />
      </main>

      {/* 9. RODAPÉ CLEAN COM TRANSPARÊNCIA LEGAL, DADOS DA EMPRESA E LGPD */}
      <footer className="border-t border-[#F4EFE6]/10 bg-[#080706] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: REVEAL_EASE }}
              className="md:col-span-5"
            >
              <div className="flex items-center gap-4">
                <img
                  src={GALLERY_MEDIA.logoBadge}
                  alt="Brasão circular oficial da Sr Schmidt Barbearia"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-16 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <p className="font-display text-xl font-bold tracking-wider text-[#F4EFE6] uppercase">
                    {BARBERSHOP_INFO.name}
                  </p>
                  <p className="text-xs text-[#DFB775] tabular-nums">
                    5,0 ★ (310 avaliações no Google) · Horto, Betim - MG
                  </p>
                </div>
              </div>
              <p className="font-editorial mt-4 max-w-sm text-lg italic text-[#C7BFB4]">
                {BARBERSHOP_INFO.tagline}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0.1, ease: REVEAL_EASE }}
              className="md:col-span-3"
            >
              <p className="text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase">
                Navegação &amp; Privacidade
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-[#C7BFB4]">
                <li>
                  <a href="#servicos" className="transition-colors hover:text-[#F4EFE6]">
                    Serviços &amp; Experiências
                  </a>
                </li>
                <li>
                  <a href="#destaque" className="transition-colors hover:text-[#F4EFE6]">
                    Ritual em Destaque
                  </a>
                </li>
                <li>
                  <a href="#agendamento" className="transition-colors hover:text-[#F4EFE6]">
                    Agendar Horário
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalTab('privacidade')}
                    className="cursor-pointer text-left transition-colors hover:text-[#DFB775]"
                  >
                    Política de Privacidade (LGPD)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalTab('termos')}
                    className="cursor-pointer text-left transition-colors hover:text-[#DFB775]"
                  >
                    Termos &amp; Política de Cancelamento
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalTab('cookies')}
                    className="cursor-pointer text-left transition-colors hover:text-[#DFB775]"
                  >
                    Cookies &amp; Direitos de Imagem
                  </button>
                </li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0.2, ease: REVEAL_EASE }}
              className="md:col-span-4"
            >
              <p className="text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase">
                Dados da Barbearia
              </p>
              <div className="mt-3 space-y-2.5 text-sm text-[#C7BFB4]">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C89B54]" aria-hidden="true" />
                  <span>
                    {BARBERSHOP_INFO.address} · CEP {BARBERSHOP_INFO.cep}
                  </span>
                </p>
                <p>
                  <a
                    href={BARBERSHOP_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-[#F4EFE6]"
                  >
                    <Instagram className="h-4 w-4 text-[#C89B54]" aria-hidden="true" />
                    <span>{BARBERSHOP_INFO.instagramHandle}</span>
                  </a>
                </p>
                <p>
                  <a
                    href={`https://wa.me/${BARBERSHOP_INFO.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-[#F4EFE6]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C89B54]" aria-hidden="true" />
                    <span>WhatsApp · {BARBERSHOP_INFO.whatsappDisplay}</span>
                  </a>
                </p>
                <p className="pt-1 text-xs text-[#C7BFB4]/90">
                  Valores sob consulta no atendimento. Imagens autorizadas pertencentes à{' '}
                  {BARBERSHOP_INFO.name}.
                </p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.25, ease: REVEAL_EASE }}
            className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#F4EFE6]/10 pt-6 text-xs text-[#C7BFB4] sm:flex-row sm:items-center"
          >
            <p>
              © {new Date().getFullYear()} {BARBERSHOP_INFO.name}. Todos os direitos
              reservados.
            </p>
            <p>
              Rua do Rosário, 1188 · Horto, Betim — MG · Zero scripts de rastreamento
            </p>
          </motion.div>
        </div>
      </footer>

      <ServiceModal
        service={selectedServiceModal}
        onClose={() => setSelectedServiceModal(null)}
        onScheduleService={(service) => {
          setSelectedServiceModal(null);
          scrollToBooking(service.id);
        }}
      />

      <LegalModal
        openTab={legalTab}
        onChangeTab={(tab) => setLegalTab(tab)}
        onClose={() => setLegalTab(null)}
      />

      <CookieBanner onOpenLegal={setLegalTab} />
      </div>
    </MotionConfig>
  );
}
