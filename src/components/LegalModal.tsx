import { FileText, ShieldCheck, X } from 'lucide-react';
import { useEffect } from 'react';
import { BARBERSHOP_INFO } from '../data/services';

export type LegalTab = 'privacidade' | 'termos' | 'cookies';

interface LegalModalProps {
  openTab: LegalTab | null;
  onChangeTab: (tab: LegalTab) => void;
  onClose: () => void;
}

export function LegalModal({ openTab, onChangeTab, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!openTab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openTab, onClose]);

  if (!openTab) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#F4EFE6]/15 bg-[#15120F] p-6 text-[#F4EFE6] shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela legal e de privacidade"
          className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#F4EFE6]/20 bg-[#0B0A09] text-[#F4EFE6] transition-colors hover:border-[#C89B54] hover:text-[#DFB775]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#DFB775] uppercase">
          <ShieldCheck className="h-4 w-4" />
          Transparência &amp; Conformidade LGPD
        </div>

        <h2
          id="legal-modal-title"
          className="font-display mt-2 pr-10 text-2xl font-bold tracking-wide text-[#F4EFE6] uppercase sm:text-3xl"
        >
          Informações Legais — {BARBERSHOP_INFO.name}
        </h2>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Documentos legais"
          className="mt-5 flex flex-wrap gap-2 border-b border-[#F4EFE6]/15 pb-4"
        >
          {[
            { id: 'privacidade' as const, label: 'Privacidade & LGPD' },
            { id: 'termos' as const, label: 'Termos & Cancelamento' },
            { id: 'cookies' as const, label: 'Cookies, Mídias & Empresa' },
          ].map((tab) => {
            const active = openTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`min-h-[38px] cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
                  active
                    ? 'bg-[#C89B54] text-[#0B0A09]'
                    : 'border border-[#F4EFE6]/20 bg-[#0B0A09] text-[#F4EFE6] hover:border-[#C89B54]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#D8D0C5]">
          {openTab === 'privacidade' && (
            <>
              <h3 className="font-display text-lg font-bold tracking-wide text-[#F4EFE6] uppercase">
                Política de Privacidade (Lei nº 13.709/2018 — LGPD)
              </h3>
              <p>
                A <strong>{BARBERSHOP_INFO.name}</strong> trata os dados informados no
                formulário de pré-reserva com estrita observância à Lei Geral de Proteção
                de Dados Pessoais (LGPD).
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Dados coletados (minimização):</strong> coletamos exclusivamente{' '}
                  <em>nome completo</em>, <em>número de WhatsApp</em> e{' '}
                  <em>observação opcional</em> para identificar o cliente, bloquear o
                  horário na agenda em tempo real e facilitar a confirmação pelo WhatsApp.
                </li>
                <li>
                  <strong>Finalidade única:</strong> seus dados nunca são vendidos,
                  cedidos a terceiros ou utilizados para spam publicitário.
                </li>
                <li>
                  <strong>Direitos do titular e exclusão imediata:</strong> você pode
                  cancelar sua pré-reserva a qualquer momento pelo botão de exclusão na
                  seção de agendamento (liberando o horário imediatamente) ou solicitar
                  remoção de registros pelo canal oficial de WhatsApp.
                </li>
              </ul>
            </>
          )}

          {openTab === 'termos' && (
            <>
              <h3 className="font-display text-lg font-bold tracking-wide text-[#F4EFE6] uppercase">
                Termos de Uso, Agendamento &amp; Política de Cancelamento
              </h3>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Pré-reserva sujeita a confirmação:</strong> o envio pelo site
                  bloqueia temporariamente a faixa de horário escolhida e encaminha o
                  resumo para atendimento via WhatsApp da barbearia.
                </li>
                <li>
                  <strong>Valores e pagamento presencial:</strong> este site não exibe
                  tabelas fixas nem processa cobranças ou pagamentos on-line. Valores são
                  informados sob consulta diretamente no atendimento da barbearia.
                </li>
                <li>
                  <strong>Política de Reembolso &amp; Cancelamento:</strong> como não há
                  cobrança antecipada pela internet, não existem taxas de cancelamento nem
                  retenção de valores. Caso não possa comparecer, cancele diretamente pelo
                  site ou avise no WhatsApp para liberar o horário a outro cliente.
                </li>
                <li>
                  <strong>Sem garantias irreais:</strong> a duração informada em cada
                  serviço é estimada e pode variar conforme características individuais dos
                  fios ou barba.
                </li>
              </ul>
            </>
          )}

          {openTab === 'cookies' && (
            <>
              <h3 className="font-display text-lg font-bold tracking-wide text-[#F4EFE6] uppercase">
                Cookies, Scripts, Direitos Autorais &amp; Identificação
              </h3>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Zero scripts de rastreamento:</strong> não utilizamos pixels de
                  anúncios, cookies de terceiros ou ferramentas invasivas de monitoramento.
                </li>
                <li>
                  <strong>Armazenamento local estritamente necessário:</strong> o navegador
                  salva apenas sua escolha neste aviso e os códigos das suas próprias
                  pré-reservas no <code>localStorage</code> para que você possa consultá-las
                  ou cancelá-las.
                </li>
                <li>
                  <strong>Direitos autorais e propriedade de mídias:</strong> todas as
                  fotografias do espaço, cortes, rituais e a marca{' '}
                  <strong>{BARBERSHOP_INFO.name}</strong> pertencem à empresa e são
                  exibidas com uso exclusivo institucional.
                </li>
                <li>
                  <strong>Identificação do estabelecimento:</strong> {BARBERSHOP_INFO.name}{' '}
                  · {BARBERSHOP_INFO.address}, CEP {BARBERSHOP_INFO.cep} · WhatsApp{' '}
                  {BARBERSHOP_INFO.whatsappDisplay} · Instagram{' '}
                  {BARBERSHOP_INFO.instagramHandle}.
                </li>
              </ul>
            </>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end border-t border-[#F4EFE6]/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#C89B54] px-5 py-2 text-xs font-bold tracking-wider text-[#0B0A09] uppercase transition-colors hover:bg-[#DFB775]"
          >
            <FileText className="h-4 w-4" />
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
