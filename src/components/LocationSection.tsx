import { Clock, Instagram, MapPin, Navigation } from 'lucide-react';
import { SCHEDULE_BY_DAY, toMinutes, WEEKLY_SCHEDULE } from '../data/schedule';
import { BARBERSHOP_INFO } from '../data/services';

function getCurrentBetimStatus(): {
  isOpen: boolean;
  label: string;
  currentDayIndex: number;
} {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const currentDayIndex = weekdayMap[map.weekday] ?? now.getDay();
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);
  const currentMinutes = hour * 60 + minute;

  const todaySchedule = SCHEDULE_BY_DAY[currentDayIndex];
  if (!todaySchedule || !todaySchedule.open || !todaySchedule.close) {
    return { isOpen: false, label: 'Fechado hoje · Abre segunda às 09:00', currentDayIndex };
  }

  const openMin = toMinutes(todaySchedule.open);
  const closeMin = toMinutes(todaySchedule.close);

  if (currentMinutes >= openMin && currentMinutes < closeMin) {
    return {
      isOpen: true,
      label: `Aberto agora · Fecha às ${todaySchedule.close}`,
      currentDayIndex,
    };
  }
  if (currentMinutes < openMin) {
    return {
      isOpen: false,
      label: `Abre hoje às ${todaySchedule.open}`,
      currentDayIndex,
    };
  }
  return {
    isOpen: false,
    label: `Encerrado por hoje · Fechamento às ${todaySchedule.close}`,
    currentDayIndex,
  };
}

export function LocationSection() {
  const status = getCurrentBetimStatus();

  return (
    <section
      id="localizacao"
      className="border-t border-[#F4EFE6]/10 bg-[#0B0A09] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Hours & Address */}
          <div id="horarios" className="flex min-w-0 flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-[#C89B54] uppercase">
                Localização & Horários
              </p>
              <h2
                className="font-display mt-3 text-3xl font-bold tracking-wide text-[#F4EFE6] uppercase sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                No coração do{' '}
                <span className="font-editorial font-normal italic text-[#DFB775] normal-case">
                  Horto, Betim
                </span>
              </h2>

              <div className="mt-6 space-y-3 border-b border-[#F4EFE6]/10 pb-6 text-sm text-[#C7BFB4]">
                <p className="flex items-start gap-2.5 text-[#F4EFE6]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C89B54]" />
                  <span>
                    {BARBERSHOP_INFO.address} · CEP {BARBERSHOP_INFO.cep}
                  </span>
                </p>
                <p className="flex items-center gap-2.5 text-[#DFB775] tabular-nums">
                  <Clock className="h-4 w-4 shrink-0 text-[#C89B54]" />
                  <span>{status.label}</span>
                </p>
              </div>

              {/* Weekly Schedule Table */}
              <div className="mt-6">
                <h3 className="text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase">
                  Horário de Funcionamento
                </h3>
                <dl className="mt-3 divide-y divide-[#F4EFE6]/8">
                  {WEEKLY_SCHEDULE.map((row) => {
                    const isToday = row.dayIndex === status.currentDayIndex;
                    return (
                      <div
                        key={row.dayIndex}
                        className={`flex items-center justify-between gap-4 py-2.5 text-sm ${
                          isToday ? 'text-[#F4EFE6] font-semibold' : 'text-[#C7BFB4]'
                        }`}
                      >
                        <dt className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{row.label}</span>
                          {row.note && (
                            <span className="text-xs font-normal text-[#C89B54]">
                              · {row.note}
                            </span>
                          )}
                        </dt>
                        <dd className="shrink-0 tabular-nums">
                          {row.open && row.close ? `${row.open}–${row.close}` : 'Fechado'}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href={BARBERSHOP_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#C89B54] px-5 py-3 text-xs font-bold tracking-wider text-[#0B0A09] uppercase transition-colors hover:bg-[#DFB775]"
              >
                <Navigation className="h-4 w-4" />
                Abrir Rotas no Mapa
              </a>
              <a
                href={BARBERSHOP_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#F4EFE6]/15 px-5 py-3 text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase transition-colors hover:border-[#C89B54]/60 hover:text-[#DFB775]"
              >
                <Instagram className="h-4 w-4" />
                {BARBERSHOP_INFO.instagramHandle}
              </a>
            </div>
          </div>

          {/* Right: Interactive Map Embed */}
          <div className="min-w-0 lg:col-span-6">
            <div className="relative h-[260px] overflow-hidden rounded-xl border border-[#F4EFE6]/10 bg-[#15120F] sm:h-[340px] lg:h-full lg:min-h-[400px]">
              <iframe
                title="Mapa da Sr Schmidt Barbearia no Horto, Betim"
                src="https://maps.google.com/maps?q=Rua%20do%20Ros%C3%A1rio%2C%201188%20-%20Horto%2C%20Betim%20-%20MG%2C%2032604-120&t=&z=16&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0 grayscale-[35%] contrast-[1.05]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0A09]/90 via-[#0B0A09]/40 to-transparent p-4 sm:p-5">
                <p className="text-xs font-medium text-[#F4EFE6]">
                  Rua do Rosário, 1188 · Horto, Betim — MG
                </p>
                <p className="mt-0.5 text-xs text-[#C7BFB4]">
                  Reservas on-line e atendimento conforme disponibilidade da casa.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
