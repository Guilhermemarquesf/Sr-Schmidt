import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { LegalTab } from './LegalModal';

const COOKIE_CONSENT_KEY = 'sr_schmidt_cookie_consent_v1';

interface CookieBannerProps {
  onOpenLegal: (tab: LegalTab) => void;
}

export function CookieBanner({ onOpenLegal }: CookieBannerProps) {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return !localStorage.getItem(COOKIE_CONSENT_KEY);
    } catch {
      return false;
    }
  });

  const handleSave = (mode: 'essential' | 'acknowledged') => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, mode);
    } catch {
      // Ignore storage error
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Aviso de privacidade e armazenamento local"
      className="fixed right-4 bottom-4 left-4 z-40 mx-auto max-w-3xl rounded-2xl border border-[#C89B54]/45 bg-[#14110E]/95 p-4 text-[#F4EFE6] shadow-2xl backdrop-blur-md sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#DFB775] uppercase">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Privacidade &amp; Armazenamento Local (LGPD)
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#D8D0C5] sm:text-sm">
            Não utilizamos scripts de rastreamento ou anúncios. Usamos apenas
            armazenamento local essencial para exibir seus horários pré-reservados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenLegal('cookies')}
            className="min-h-[38px] cursor-pointer rounded-full border border-[#F4EFE6]/25 px-3.5 py-2 text-xs font-medium text-[#F4EFE6] transition-colors hover:border-[#DFB775] hover:text-[#DFB775]"
          >
            Política
          </button>
          <button
            type="button"
            onClick={() => handleSave('essential')}
            className="min-h-[38px] cursor-pointer rounded-full bg-[#C89B54] px-4 py-2 text-xs font-bold tracking-wider text-[#0B0A09] uppercase transition-colors hover:bg-[#DFB775]"
          >
            Aceitar essenciais
          </button>
        </div>
      </div>
    </aside>
  );
}
