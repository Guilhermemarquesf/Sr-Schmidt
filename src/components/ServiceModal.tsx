import { Check, Clock, Scissors, X } from 'lucide-react';
import { useEffect } from 'react';
import type { BarberService } from '../data/services';

interface ServiceModalProps {
  service: BarberService | null;
  onClose: () => void;
  onScheduleService: (service: BarberService) => void;
}

export function ServiceModal({
  service,
  onClose,
  onScheduleService,
}: ServiceModalProps) {
  useEffect(() => {
    if (!service) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#F4EFE6]/15 bg-[#15120F] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do serviço"
          className="absolute top-3 right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#F4EFE6]/20 bg-[#0B0A09]/85 text-[#F4EFE6] transition-colors hover:border-[#C89B54] hover:text-[#C89B54]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-5">
          <div className="relative mx-auto mt-5 aspect-[4/5] w-48 overflow-hidden rounded-lg bg-[#1D1814] md:col-span-2 md:mt-0 md:aspect-auto md:h-full md:w-full md:rounded-none">
            <img
              src={service.image}
              alt={service.imageAlt}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#15120F]/70 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#15120F]/50" />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#DFB775]">
                <span>{service.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {service.duration}
                </span>
              </div>

              <h3
                id="service-modal-title"
                className="font-display mt-2 text-2xl font-semibold tracking-wide text-[#F4EFE6] uppercase sm:text-3xl"
              >
                {service.name}
              </h3>

              <p className="font-editorial mt-1.5 text-lg italic text-[#DFB775]">
                {service.tagline}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#C7BFB4]">
                {service.description}
              </p>

              <div className="mt-6 border-t border-[#F4EFE6]/10 pt-5">
                <p className="text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase">
                  O que está incluído na experiência
                </p>
                <ul className="mt-3 space-y-2.5">
                  {service.included.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#F4EFE6]/95"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#DFB775]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-[#F4EFE6]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="block text-xs text-[#C7BFB4]">
                  Duração estimada · {service.duration}
                </span>
                <span className="font-display text-lg font-semibold text-[#F4EFE6]">
                  Valor sob consulta no atendimento
                </span>
              </div>

              <button
                type="button"
                onClick={() => onScheduleService(service)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C89B54] px-6 py-3 text-xs font-semibold tracking-wider text-[#0B0A09] uppercase transition-colors hover:bg-[#DFB775] whitespace-nowrap shrink-0"
              >
                <Scissors className="h-4 w-4" />
                Agendar este serviço
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
