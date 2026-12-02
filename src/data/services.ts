export type ServiceCategoryId =
  | 'all'
  | 'cabelo'
  | 'barba'
  | 'sobrancelha'
  | 'especiais'
  | 'tratamentos';

export interface BarberService {
  id: string;
  category: Exclude<ServiceCategoryId, 'all'>;
  categoryLabel: string;
  name: string;
  tagline: string;
  description: string;
  duration: string;
  executionNote: string;
  image: string;
  imageAlt: string;
  included: string[];
  featured?: boolean;
}

export const BARBERSHOP_INFO = {
  name: 'Sr Schmidt Barbearia',
  shortName: 'SR SCHMIDT',
  tagline: 'Mais que um corte, geramos experiência. Entendemos sua necessidade.',
  rating: '5,0',
  reviewCount: 310,
  address: 'Rua do Rosário, 1188, Horto, Betim - MG',
  cep: '32604-120',
  instagramHandle: '@srschmidtbarbearia',
  instagramUrl: 'https://www.instagram.com/srschmidtbarbearia/',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Rua+do+Rosario+1188+Horto+Betim+MG+32604-120',
  whatsappNumber: '5531995919577',
  whatsappDisplay: '(31) 99591-9577',
};

export const GALLERY_MEDIA = {
  logoBadge: '/assets/aistudio/sr_schmidt_logo_circle.png',
  wallLogoGold: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__5__8d487852.jpeg',
  wallWoodLogo: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.20__1__97899086.jpeg',
  cutClassicSlick: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__1__109d8328.jpeg',
  cutVolumeFade: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__2__5cf013af.jpeg',
  cutTaperBeard: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__3__4a123e22.jpeg',
  cutBeardSculpt: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19_4ee02070.jpeg',
  hotTowelBeard: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__4__9dcc42cb.jpeg',
  cutKids: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.20__4__28f939c9.jpeg',
  interiorChairs: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__6__fe73c344.jpeg',
  interiorStation: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.20_fb1623a0.jpeg',
  interiorLounge: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.20__3__fe3b3d15.jpeg',
  productsGreenBottles: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__9__ab3eecb5.jpeg',
  productsTowels: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__7__911149fd.jpeg',
  productsBaboon: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.20__2__47059719.jpeg',
  shelfHorses: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__12__1afee58b.jpeg',
  shelfLedDetail: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_17.58.19__11__e263c8c2.jpeg',
};

export const SERVICE_CATEGORIES: { id: ServiceCategoryId; label: string }[] = [
  { id: 'all', label: 'Todos os Serviços' },
  { id: 'cabelo', label: 'Cabelo & Degradê' },
  { id: 'barba', label: 'Barba & Toalha Quente' },
  { id: 'sobrancelha', label: 'Sobrancelha & Depilação' },
  { id: 'especiais', label: 'Noivos, Infantil & Assinatura' },
  { id: 'tratamentos', label: 'Produtos & Tratamentos' },
];

export const SERVICES_CATALOG: BarberService[] = [
  {
    id: 'corte-personalizado-visagismo',
    category: 'cabelo',
    categoryLabel: 'Cabelo & Degradê',
    name: 'Corte Personalizado & Visagismo',
    tagline: 'Análise de imagem e proporção facial antes da primeira tesourada.',
    description:
      'Estudo completo do formato do rosto, textura dos fios e rotina pessoal para entregar um corte exclusivo que sustenta o caimento no dia a dia.',
    duration: '45 min',
    executionNote: 'Análise de Imagem · Personal Style',
    image: GALLERY_MEDIA.cutBeardSculpt,
    imageAlt: 'Corte masculino com alinhamento de perfil e visagismo na Sr Schmidt Barbearia',
    featured: true,
    included: [
      'Consultoria individual de visagismo para homens',
      'Corte personalizado em máquina, tesoura ou navalha',
      'Lavagem com shampoo e condicionador refrescantes',
      'Finalização guiada com pomada de alta fixação',
    ],
  },
  {
    id: 'corte-degrade',
    category: 'cabelo',
    categoryLabel: 'Cabelo & Degradê',
    name: 'Corte em Degradê & Navalha',
    tagline: 'Transição milimétrica com acabamento limpo na lâmina.',
    description:
      'Fade executado em camadas graduais — low, mid, high ou taper — com contornos nítidos na navalha e polimento no topo.',
    duration: '40 min',
    executionNote: 'Acabamento Navalhado',
    image: GALLERY_MEDIA.cutTaperBeard,
    imageAlt: 'Corte masculino em degradê lateral com acabamento definido na navalha',
    featured: true,
    included: [
      'Degradê de precisão (taper, low, mid ou high fade)',
      'Contorno limpo na navalha descartável esterilizada',
      'Lavagem revitalizante pós-corte',
      'Secagem e modelagem com produto profissional',
    ],
  },
  {
    id: 'corte-tesoura-longo',
    category: 'cabelo',
    categoryLabel: 'Cabelo & Degradê',
    name: 'Corte com Tesoura & Cabelo Longo',
    tagline: 'Movimento natural, textura e caimento sob medida.',
    description:
      'Ideal para fios médios e longos ou quem prefere transição suave sem marcações de máquina, preservando volume e leveza.',
    duration: '45 min',
    executionNote: 'Tesoura Fio Navalha',
    image: GALLERY_MEDIA.cutClassicSlick,
    imageAlt: 'Corte clássico masculino penteado para trás executado na tesoura',
    included: [
      'Divisão técnica e corte integral na tesoura',
      'Texturização para controle de volume e caimento',
      'Higienização completa no lavatório',
      'Finalização natural com balm ou cera fosca',
    ],
  },
  {
    id: 'corte-militar-raspar',
    category: 'cabelo',
    categoryLabel: 'Cabelo & Degradê',
    name: 'Corte Militar, Reto & Raspar a Cabeça',
    tagline: 'Simetria limpa, contornos geométricos e conforto no couro cabeludo.',
    description:
      'Execução exata para corte militar clássico, corte militar reto ou raspagem completa com proteção e hidratação da pele.',
    duration: '30 min',
    executionNote: 'Geometria Limpa',
    image: GALLERY_MEDIA.cutVolumeFade,
    imageAlt: 'Corte masculino estruturado com volume no topo e laterais alinhadas',
    included: [
      'Nivelamento uniforme ou corte militar reto',
      'Acabamento frontal e nuca alinhados na lâmina',
      'Shampoo e loção calmante para o couro cabeludo',
    ],
  },
  {
    id: 'coloracao-alisamento',
    category: 'cabelo',
    categoryLabel: 'Cabelo & Degradê',
    name: 'Coloração & Alisamento Capilar',
    tagline: 'Cobertura discreta de brancos ou alinhamento natural dos fios.',
    description:
      'Coloração de cabelo com tonalidade sob medida para aspecto natural, ou alisamento controlado sem ressecar a fibra capilar.',
    duration: '50 min',
    executionNote: 'Tom Natural · Sem Aspecto Artificial',
    image: GALLERY_MEDIA.interiorStation,
    imageAlt: 'Estação de atendimento e espelhos iluminados da Sr Schmidt Barbearia',
    included: [
      'Avaliação da saúde do fio antes da aplicação',
      'Coloração tonalizante ou alisamento progressivo masculino',
      'Tratamento pós-química com shampoo e condicionador',
    ],
  },
  {
    id: 'barba-toalha-quente',
    category: 'barba',
    categoryLabel: 'Barba & Toalha Quente',
    name: 'Barbear com Toalha Quente & Navalha',
    tagline: 'O ritual clássico de relaxamento, vapor e lâmina precisa.',
    description:
      'Compressas mornas aromáticas para dilatar os poros e amaciar os fios, seguidas de escanhoar suave na navalha e loção pós-barba.',
    duration: '35 min',
    executionNote: 'Ritual Toalha Quente',
    image: GALLERY_MEDIA.hotTowelBeard,
    imageAlt: 'Cliente em ritual de barba com compressa de toalha quente sobre o rosto',
    featured: true,
    included: [
      'Duas compressas de toalha quente com essência amadeirada',
      'Óleo pré-barba e espuma densa de barbear',
      'Desenho e alinhamento preciso na navalha',
      'Toalha fria para fechamento dos poros + pós-barba hidratante',
    ],
  },
  {
    id: 'manutencao-condicionamento-barba',
    category: 'barba',
    categoryLabel: 'Barba & Toalha Quente',
    name: 'Manutenção, Condicionamento & Tingimento de Barba',
    tagline: 'Volume alinhado, maciez e uniformidade de cor.',
    description:
      'Aparar e desenhar a barba conforme o maxilar, com hidratação profunda e opção de tingimento sutil para corrigir falhas ou fios brancos.',
    duration: '35 min',
    executionNote: 'Hidratação & Pigmentação Sutil',
    image: GALLERY_MEDIA.productsTowels,
    imageAlt: 'Toalhas enroladas e produtos profissionais organizados na bancada da barbearia',
    included: [
      'Aparar a barba com graduação nas laterais',
      'Condicionamento de barba com óleos nutritivos',
      'Tingimento de barba opcional com efeito natural',
      'Finalização com balm modelador',
    ],
  },
  {
    id: 'sobrancelha-depilacao',
    category: 'sobrancelha',
    categoryLabel: 'Sobrancelha & Depilação',
    name: 'Sobrancelha, Coloração & Depilação com Cera',
    tagline: 'Limpeza de expressão sem perder o desenho masculino.',
    description:
      'Design na navalha ou pinça respeitando o arco natural, com opção de coloração de sobrancelhas e depilação com cera em áreas pontuais.',
    duration: '20 min',
    executionNote: 'Navalha ou Cera Quente',
    image: GALLERY_MEDIA.wallLogoGold,
    imageAlt: 'Parede interna com o brasão Sr Schmidt Barbearia iluminado em tom quente',
    included: [
      'Depilação de sobrancelha preservando traços masculinos',
      'Coloração discreta para uniformização (opcional)',
      'Depilação com cera para orelhas, nariz ou contorno facial',
    ],
  },
  {
    id: 'corte-infantil',
    category: 'especiais',
    categoryLabel: 'Noivos, Infantil & Assinatura',
    name: 'Corte Infantil',
    tagline: 'Paciência, cuidado e visual moderno para os pequenos.',
    description:
      'Atendimento dedicado para crianças em ambiente tranquilo, garantindo conforto do início ao fim e corte adaptado ao estilo da família.',
    duration: '35 min',
    executionNote: 'Atendimento Infantil',
    image: GALLERY_MEDIA.cutKids,
    imageAlt: 'Resultado de corte infantil moderno executado com cuidado na barbearia',
    featured: true,
    included: [
      'Atendimento acolhedor no ritmo da criança',
      'Corte em tesoura ou degradê suave',
      'Finalização leve sem irritar a pele',
    ],
  },
  {
    id: 'pacote-noivos',
    category: 'especiais',
    categoryLabel: 'Noivos, Infantil & Assinatura',
    name: 'Dia do Noivo & Pacotes Especiais',
    tagline: 'Preparação completa para o grande dia com horários reservados.',
    description:
      'Ritual exclusivo para noivo e padrinhos: visagismo, corte, barba com toalha quente, sobrancelha, tratamento capilar e recepção reservada.',
    duration: '90 min',
    executionNote: 'Experiência Completa',
    image: GALLERY_MEDIA.wallWoodLogo,
    imageAlt: 'Painel em madeira com a identidade visual da Sr Schmidt Barbearia',
    included: [
      'Consultoria prévia de visagismo para o traje e evento',
      'Corte personalizado + Barba na toalha quente',
      'Design de sobrancelha e tratamento capilar',
      'Espaço preparado para fotos e recepção de padrinhos',
    ],
  },
  {
    id: 'assinatura-noturno',
    category: 'especiais',
    categoryLabel: 'Noivos, Infantil & Assinatura',
    name: 'Assinatura de Corte & Serviço Noturno',
    tagline: 'Cabelo e barba sempre alinhados com previsibilidade mensal.',
    description:
      'Planos mensais de Corte por Assinatura e flexibilidade de Serviço Noturno às sextas até 21:00 e demais dias até 20:00.',
    duration: '45 min',
    executionNote: 'Clube Sr Schmidt',
    image: GALLERY_MEDIA.interiorLounge,
    imageAlt: 'Área de espera e lounge confortável da Sr Schmidt Barbearia no Horto',
    included: [
      'Cortes recorrentes sem surpresa no orçamento',
      'Prioridade na escolha de horários pela agenda online',
      'Acesso ao Serviço Noturno estendido às sextas-feiras',
    ],
  },
  {
    id: 'tratamento-capilar-produtos',
    category: 'tratamentos',
    categoryLabel: 'Produtos & Tratamentos',
    name: 'Tratamento Capilar, Couro Cabeludo & Linha Baboon',
    tagline: 'Limpeza profunda, fortalecimento e cuidados em casa.',
    description:
      'Detox e hidratação para o couro cabeludo no lavatório, além de curadoria presencial com pomadas Baboon, shampoos, condicionadores e Minoxidil.',
    duration: '30 min',
    executionNote: 'Terapia Capilar & Home Care',
    image: GALLERY_MEDIA.productsBaboon,
    imageAlt: 'Pomadas capilares Baboon e produtos de cuidado masculino expostos na prateleira',
    included: [
      'Tratamento para o couro cabeludo com massagem relaxante',
      'Lavagem com shampoo e condicionador profissionais',
      'Orientação para uso de pomadas Baboon e tônicos capilares',
    ],
  },
];

export const EXPERIENCE_GALLERY = [
  {
    id: 'exp-1',
    title: 'Ritual da Toalha Quente',
    subtitle: 'Barbear clássico com vapor e óleos essenciais',
    image: GALLERY_MEDIA.hotTowelBeard,
    imageAlt: 'Ritual da toalha quente sendo aplicado antes do barbear na navalha',
  },
  {
    id: 'exp-2',
    title: 'Precisão no Visagismo',
    subtitle: 'Contorno, volume e simetria adaptados ao seu perfil',
    image: GALLERY_MEDIA.cutBeardSculpt,
    imageAlt: 'Acabamento preciso de corte e barba alinhados ao contorno facial',
  },
  {
    id: 'exp-3',
    title: 'Nossa Casa no Horto',
    subtitle: 'Rua do Rosário, 1188 · Ambiente climatizado e acolhedor',
    image: GALLERY_MEDIA.interiorChairs,
    imageAlt: 'Interior da Sr Schmidt Barbearia com cadeiras profissionais e iluminação quente',
  },
  {
    id: 'exp-4',
    title: 'Curadoria Profissional',
    subtitle: 'Linha Baboon, tônicos e toalhas esterilizadas a cada atendimento',
    image: GALLERY_MEDIA.productsGreenBottles,
    imageAlt: 'Produtos de barbearia e cuidados masculinos selecionados para o atendimento',
  },
];

export const VERIFIED_STANDARDS = [
  {
    id: 'std-1',
    title: 'Escuta & Visagismo Real',
    detail: 'Alinhamos expectativa, formato do rosto e rotina antes do corte para garantir resultado consistente em casa.',
    badge: 'Atendimento Consultivo',
  },
  {
    id: 'std-2',
    title: 'Higiene & Lâminas Descartáveis',
    detail: 'Troca integral de lâminas, toalhas higienizadas a vapor e bancada esterilizada entre cada cliente.',
    badge: 'Padrão Sanitário',
  },
  {
    id: 'std-3',
    title: 'Horário Noturno & Pontualidade',
    detail: 'Agenda até 20h na semana e até 21h às sextas-feiras, respeitando o horário reservado sem esperas longas.',
    badge: 'Horto · Betim',
  },
];

export function buildWhatsAppMessageText(params: {
  serviceName: string;
  dateLabel: string;
  time: string;
  clientName: string;
  clientPhone: string;
  bookingId: string;
  notes?: string;
}): string {
  const parts = [
    `Olá! Gostaria de agendar na ${BARBERSHOP_INFO.name}.`,
    `Serviço desejado: ${params.serviceName}.`,
    `Data e horário: ${params.dateLabel}, às ${params.time}.`,
    `Nome: ${params.clientName} (WhatsApp: ${params.clientPhone}).`,
  ];
  if (params.notes) {
    parts.push(`Observação: ${params.notes}.`);
  }
  parts.push(`Código da pré-reserva no site: ${params.bookingId}.`);
  return parts.join('\n');
}

export function buildWhatsAppBookingUrl(params: {
  serviceName: string;
  dateLabel: string;
  time: string;
  clientName: string;
  clientPhone: string;
  bookingId: string;
  notes?: string;
}): string {
  return `https://wa.me/${BARBERSHOP_INFO.whatsappNumber}?text=${encodeURIComponent(
    buildWhatsAppMessageText(params)
  )}`;
}
