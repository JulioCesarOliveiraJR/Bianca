import type { Database, User, Offer, Interest, Proposal, Trade, Message, Rating, Notification, CreditHistoryEntry } from '../types'
import { calcCompatibility } from '../lib/utils'

function daysFromNow(days: number, hour = 19, minute = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

const users: User[] = [
  {
    id: 'user-carlos',
    nome: 'Carlos',
    avatarEmoji: '🧑🏻',
    cidade: 'Osasco - SP',
    bio: 'Analista de TI nas horas vagas, adoro ensinar informática e inglês.',
    creditos: 4,
    trocasRealizadas: 9,
    avaliacaoMedia: 4.8,
    totalAvaliacoes: 9,
    criadoEm: daysFromNow(-120, 10),
    bloqueados: [],
  },
  {
    id: 'user-mariana',
    nome: 'Mariana',
    avatarEmoji: '👩🏻',
    cidade: 'Osasco - SP',
    bio: 'Fotógrafa e designer, apaixonada por contar histórias em imagens.',
    creditos: 6,
    trocasRealizadas: 15,
    avaliacaoMedia: 4.9,
    totalAvaliacoes: 15,
    criadoEm: daysFromNow(-200, 10),
    bloqueados: [],
  },
  {
    id: 'user-ana',
    nome: 'Ana',
    avatarEmoji: '👩🏽',
    cidade: 'Osasco - SP',
    bio: 'Cozinho desde pequena e adoro deixar espaços organizados e leves.',
    creditos: 3,
    trocasRealizadas: 7,
    avaliacaoMedia: 4.7,
    totalAvaliacoes: 7,
    criadoEm: daysFromNow(-90, 10),
    bloqueados: [],
  },
  {
    id: 'user-rafael',
    nome: 'Rafael',
    avatarEmoji: '🧑🏽',
    cidade: 'Osasco - SP',
    bio: 'Mão na massa com reparos e montagem de móveis, sempre pontual.',
    creditos: 2,
    trocasRealizadas: 11,
    avaliacaoMedia: 4.8,
    totalAvaliacoes: 11,
    criadoEm: daysFromNow(-150, 10),
    bloqueados: [],
  },
  {
    id: 'user-bianca',
    nome: 'Bianca',
    avatarEmoji: '👩🏻‍🦱',
    cidade: 'Osasco - SP',
    bio: 'Crio artes e organizo perfis no Instagram. Sempre trocando ideia sobre inglês e fotografia.',
    creditos: 5,
    trocasRealizadas: 12,
    avaliacaoMedia: 4.9,
    totalAvaliacoes: 12,
    criadoEm: daysFromNow(-180, 10),
    bloqueados: [],
  },
]

const offers: Offer[] = [
  { id: 'offer-carlos-informatica', usuarioId: 'user-carlos', titulo: 'Aula de informática básica', categoriaId: 'tecnologia', descricao: 'Ensino do zero: Windows, pacote Office, e-mail e navegação segura na internet.', duracaoHoras: 2, formato: 'ambos', localizacao: 'Osasco - SP', creditos: 2, criadoEm: daysFromNow(-60), ativa: true },
  { id: 'offer-carlos-ingles', usuarioId: 'user-carlos', titulo: 'Aula de inglês conversação', categoriaId: 'idiomas', descricao: 'Prática de conversação em inglês para o dia a dia, foco em fluência sem travar.', duracaoHoras: 1, formato: 'online', localizacao: 'Online', creditos: 1, criadoEm: daysFromNow(-55), ativa: true },
  { id: 'offer-mariana-ensaio', usuarioId: 'user-mariana', titulo: 'Ensaio fotográfico pessoal', categoriaId: 'fotografia', descricao: 'Sessão de fotos externa, edição incluída, ótimo para redes sociais ou portfólio.', duracaoHoras: 2, formato: 'presencial', localizacao: 'Osasco - SP', creditos: 2, criadoEm: daysFromNow(-70), ativa: true },
  { id: 'offer-mariana-instagram', usuarioId: 'user-mariana', titulo: 'Design para Instagram', categoriaId: 'redes_sociais', descricao: 'Criação de feed, stories e destaques com identidade visual própria.', duracaoHoras: 1, formato: 'online', localizacao: 'Online', creditos: 1, criadoEm: daysFromNow(-40), ativa: true },
  { id: 'offer-ana-culinaria', usuarioId: 'user-ana', titulo: 'Aula de culinária - massas caseiras', categoriaId: 'culinaria', descricao: 'Aprenda a fazer massa fresca do zero, com molhos simples e deliciosos.', duracaoHoras: 2, formato: 'presencial', localizacao: 'Osasco - SP', creditos: 2, criadoEm: daysFromNow(-80), ativa: true },
  { id: 'offer-ana-organizacao', usuarioId: 'user-ana', titulo: 'Organização de ambientes', categoriaId: 'organizacao', descricao: 'Organização de armários, cozinha ou home office com método prático.', duracaoHoras: 3, formato: 'presencial', localizacao: 'Osasco - SP', creditos: 3, criadoEm: daysFromNow(-30), ativa: true },
  { id: 'offer-rafael-reparos', usuarioId: 'user-rafael', titulo: 'Pequenos reparos residenciais', categoriaId: 'reparos', descricao: 'Conserto de tomadas, torneiras, dobradiças e outros reparos rápidos.', duracaoHoras: 2, formato: 'presencial', localizacao: 'Osasco - SP', creditos: 2, criadoEm: daysFromNow(-100), ativa: true },
  { id: 'offer-rafael-moveis', usuarioId: 'user-rafael', titulo: 'Montagem de móveis', categoriaId: 'casa', descricao: 'Montagem de móveis planejados ou de loja com ferramentas próprias.', duracaoHoras: 1, formato: 'presencial', localizacao: 'Osasco - SP', creditos: 1, criadoEm: daysFromNow(-95), ativa: true },
  { id: 'offer-bianca-arte-instagram', usuarioId: 'user-bianca', titulo: 'Criação de arte para Instagram', categoriaId: 'design', descricao: 'Artes para posts, stories e destaques com identidade visual autoral.', duracaoHoras: 2, formato: 'ambos', localizacao: 'Osasco - SP', creditos: 2, criadoEm: daysFromNow(-45), ativa: true },
  { id: 'offer-bianca-organizacao', usuarioId: 'user-bianca', titulo: 'Organização de rotina e tarefas', categoriaId: 'organizacao', descricao: 'Ajudo a montar uma rotina realista com prioridades e checklists simples.', duracaoHoras: 1, formato: 'online', localizacao: 'Online', creditos: 1, criadoEm: daysFromNow(-20), ativa: true },
]

const interests: Interest[] = [
  { id: 'interest-carlos-design', usuarioId: 'user-carlos', titulo: 'Design para Instagram', categoriaId: 'design', criadoEm: daysFromNow(-50) },
  { id: 'interest-carlos-fotografia', usuarioId: 'user-carlos', titulo: 'Ensaio fotográfico', categoriaId: 'fotografia', criadoEm: daysFromNow(-50) },
  { id: 'interest-mariana-ingles', usuarioId: 'user-mariana', titulo: 'Inglês', categoriaId: 'idiomas', criadoEm: daysFromNow(-60) },
  { id: 'interest-mariana-culinaria', usuarioId: 'user-mariana', titulo: 'Culinária', categoriaId: 'culinaria', criadoEm: daysFromNow(-60) },
  { id: 'interest-ana-design', usuarioId: 'user-ana', titulo: 'Design para Instagram', categoriaId: 'design', criadoEm: daysFromNow(-40) },
  { id: 'interest-ana-ingles', usuarioId: 'user-ana', titulo: 'Inglês', categoriaId: 'idiomas', criadoEm: daysFromNow(-40) },
  { id: 'interest-rafael-ingles', usuarioId: 'user-rafael', titulo: 'Inglês', categoriaId: 'idiomas', criadoEm: daysFromNow(-70) },
  { id: 'interest-rafael-fotografia', usuarioId: 'user-rafael', titulo: 'Ensaio fotográfico', categoriaId: 'fotografia', criadoEm: daysFromNow(-70) },
  { id: 'interest-bianca-ingles', usuarioId: 'user-bianca', titulo: 'Inglês', categoriaId: 'idiomas', criadoEm: daysFromNow(-30) },
  { id: 'interest-bianca-fotografia', usuarioId: 'user-bianca', titulo: 'Ensaio fotográfico', categoriaId: 'fotografia', criadoEm: daysFromNow(-30) },
]

function compat(interestId: string, offerId: string): number {
  const i = interests.find((x) => x.id === interestId)!
  const o = offers.find((x) => x.id === offerId)!
  return calcCompatibility(i.titulo, i.categoriaId, o.titulo, o.categoriaId)
}

const proposals: Proposal[] = [
  {
    id: 'proposal-rafael-carlos',
    remetenteId: 'user-rafael',
    destinatarioId: 'user-carlos',
    ofertaOferecidaId: 'offer-rafael-reparos',
    ofertaDesejadaId: 'offer-carlos-ingles',
    compatibilidade: compat('interest-rafael-ingles', 'offer-carlos-ingles'),
    status: 'aceita',
    mensagem: 'Oi Carlos! Posso te ajudar com uns reparos em troca da aula de inglês?',
    criadoEm: daysFromNow(-12),
  },
  {
    id: 'proposal-ana-mariana',
    remetenteId: 'user-ana',
    destinatarioId: 'user-mariana',
    ofertaOferecidaId: 'offer-ana-culinaria',
    ofertaDesejadaId: 'offer-mariana-instagram',
    compatibilidade: compat('interest-ana-design', 'offer-mariana-instagram'),
    status: 'pendente',
    mensagem: 'Adorei seu trabalho no Instagram! Topa uma aula de massas em troca?',
    criadoEm: daysFromNow(-1),
  },
  {
    id: 'proposal-carlos-bianca',
    remetenteId: 'user-carlos',
    destinatarioId: 'user-bianca',
    ofertaOferecidaId: 'offer-carlos-ingles',
    ofertaDesejadaId: 'offer-bianca-arte-instagram',
    compatibilidade: compat('interest-carlos-design', 'offer-bianca-arte-instagram'),
    status: 'aceita',
    mensagem: 'Bianca, adorei suas artes! Topa trocar por aulas de inglês?',
    criadoEm: daysFromNow(-4),
  },
  {
    id: 'proposal-bianca-rafael',
    remetenteId: 'user-bianca',
    destinatarioId: 'user-rafael',
    ofertaOferecidaId: 'offer-bianca-organizacao',
    ofertaDesejadaId: 'offer-rafael-reparos',
    compatibilidade: 55,
    status: 'recusada',
    mensagem: 'Oi Rafael, posso te ajudar a organizar em troca de um reparo rápido?',
    criadoEm: daysFromNow(-8),
  },
  {
    id: 'proposal-mariana-ana',
    remetenteId: 'user-mariana',
    destinatarioId: 'user-ana',
    ofertaOferecidaId: 'offer-mariana-ensaio',
    ofertaDesejadaId: 'offer-ana-culinaria',
    compatibilidade: compat('interest-mariana-culinaria', 'offer-ana-culinaria'),
    status: 'aceita',
    mensagem: 'Ana, que tal um ensaio fotográfico pela sua aula de massas?',
    criadoEm: daysFromNow(-9),
  },
]

const trades: Trade[] = [
  {
    id: 'trade-rafael-carlos',
    proposalId: 'proposal-rafael-carlos',
    usuarioAId: 'user-rafael',
    usuarioBId: 'user-carlos',
    duracaoHoras: 1,
    creditos: 1,
    data: daysFromNow(-10).slice(0, 10),
    horario: '19:00',
    formato: 'online',
    local: 'Online',
    status: 'concluida',
    creditosTransferidos: true,
    confirmacoes: { 'user-rafael': true, 'user-carlos': true },
    criadoEm: daysFromNow(-11),
  },
  {
    id: 'trade-carlos-bianca',
    proposalId: 'proposal-carlos-bianca',
    usuarioAId: 'user-carlos',
    usuarioBId: 'user-bianca',
    duracaoHoras: 2,
    creditos: 2,
    data: daysFromNow(4).slice(0, 10),
    horario: '19:00',
    formato: 'online',
    local: 'Online',
    status: 'agendada',
    creditosTransferidos: false,
    confirmacoes: {},
    criadoEm: daysFromNow(-3),
  },
  {
    id: 'trade-mariana-ana',
    proposalId: 'proposal-mariana-ana',
    usuarioAId: 'user-mariana',
    usuarioBId: 'user-ana',
    duracaoHoras: 2,
    creditos: 2,
    data: daysFromNow(-1).slice(0, 10),
    horario: '15:00',
    formato: 'presencial',
    local: 'Osasco - SP',
    status: 'aguardando_confirmacao',
    creditosTransferidos: false,
    confirmacoes: {},
    criadoEm: daysFromNow(-8),
  },
]

const messages: Message[] = [
  { id: 'msg-1', tradeId: 'trade-carlos-bianca', remetenteId: 'user-carlos', texto: 'Oi Bianca! Vi que aceitou minha proposta 😊', criadoEm: daysFromNow(-3, 9, 5) },
  { id: 'msg-2', tradeId: 'trade-carlos-bianca', remetenteId: 'user-bianca', texto: 'Oi Carlos! Sim, fiquei super interessada na aula de inglês.', criadoEm: daysFromNow(-3, 9, 10) },
  { id: 'msg-3', tradeId: 'trade-carlos-bianca', remetenteId: 'user-carlos', texto: 'Que tal terça às 19h, online?', criadoEm: daysFromNow(-3, 9, 12) },
  { id: 'msg-4', tradeId: 'trade-carlos-bianca', remetenteId: 'user-bianca', texto: 'Fechado! Te mando o link da chamada mais perto do horário.', criadoEm: daysFromNow(-3, 9, 15) },
  { id: 'msg-5', tradeId: 'trade-rafael-carlos', remetenteId: 'user-rafael', texto: 'Consertei a tomada certinho, obrigado pela aula de inglês!', criadoEm: daysFromNow(-10, 20, 5) },
  { id: 'msg-6', tradeId: 'trade-rafael-carlos', remetenteId: 'user-carlos', texto: 'Que isso, foi ótimo praticar com você. Valeu!', criadoEm: daysFromNow(-10, 20, 10) },
]

const ratings: Rating[] = [
  {
    id: 'rating-1',
    tradeId: 'trade-rafael-carlos',
    avaliadorId: 'user-carlos',
    avaliadoId: 'user-rafael',
    nota: 5,
    criterios: { pontualidade: 5, comunicacao: 5, qualidade: 5, cumprimento: 5 },
    comentario: 'Rafael foi super pontual e resolveu tudo rapidinho!',
    criadoEm: daysFromNow(-10, 21),
  },
  {
    id: 'rating-2',
    tradeId: 'trade-rafael-carlos',
    avaliadorId: 'user-rafael',
    avaliadoId: 'user-carlos',
    nota: 5,
    criterios: { pontualidade: 5, comunicacao: 4, qualidade: 5, cumprimento: 5 },
    comentario: 'Aula ótima, aprendi bastante. Recomendo!',
    criadoEm: daysFromNow(-10, 21, 5),
  },
]

const creditHistory: CreditHistoryEntry[] = [
  { id: 'ch-1', usuarioId: 'user-carlos', quantidade: 1, tipo: 'recebido', descricao: 'Aula de inglês realizada com Rafael', tradeId: 'trade-rafael-carlos', criadoEm: daysFromNow(-10, 21) },
  { id: 'ch-2', usuarioId: 'user-rafael', quantidade: -1, tipo: 'utilizado', descricao: 'Aula de inglês recebida de Carlos', tradeId: 'trade-rafael-carlos', criadoEm: daysFromNow(-10, 21) },
]

const notifications: Notification[] = [
  { id: 'notif-1', usuarioId: 'user-carlos', tipo: 'proposta_aceita', mensagem: 'Bianca aceitou sua proposta de troca!', link: '/trocas/trade-carlos-bianca', lida: false, criadoEm: daysFromNow(-3, 9) },
  { id: 'notif-2', usuarioId: 'user-carlos', tipo: 'creditos_recebidos', mensagem: 'Você recebeu 1 crédito pela aula de inglês com Rafael.', lida: true, criadoEm: daysFromNow(-10, 21) },
  { id: 'notif-3', usuarioId: 'user-carlos', tipo: 'nova_avaliacao', mensagem: 'Rafael avaliou sua troca com 5 estrelas.', lida: true, criadoEm: daysFromNow(-10, 21, 5) },
  { id: 'notif-4', usuarioId: 'user-mariana', tipo: 'nova_proposta', mensagem: 'Ana propôs uma troca: aula de culinária pelo seu design de Instagram.', link: '/matches', lida: false, criadoEm: daysFromNow(-1) },
  { id: 'notif-5', usuarioId: 'user-mariana', tipo: 'troca_proxima', mensagem: 'Sua troca com Ana é hoje às 15:00.', lida: false, criadoEm: daysFromNow(-1, 8) },
  { id: 'notif-6', usuarioId: 'user-ana', tipo: 'proposta_aceita', mensagem: 'Mariana aceitou sua proposta de troca!', lida: true, criadoEm: daysFromNow(-8) },
  { id: 'notif-7', usuarioId: 'user-ana', tipo: 'troca_concluida', mensagem: 'Confirme se a sua troca com Mariana foi realizada.', link: '/trocas/trade-mariana-ana', lida: false, criadoEm: daysFromNow(-1, 16) },
  { id: 'notif-8', usuarioId: 'user-rafael', tipo: 'creditos_recebidos', mensagem: 'Você usou 1 crédito na aula de inglês com Carlos.', lida: true, criadoEm: daysFromNow(-10, 21) },
  { id: 'notif-9', usuarioId: 'user-rafael', tipo: 'proposta_recusada', mensagem: 'Sua proposta para Bianca foi recusada.', lida: true, criadoEm: daysFromNow(-7) },
  { id: 'notif-10', usuarioId: 'user-bianca', tipo: 'nova_proposta', mensagem: 'Carlos propôs uma troca: aula de inglês pela sua arte de Instagram.', link: '/matches', lida: true, criadoEm: daysFromNow(-4) },
  { id: 'notif-11', usuarioId: 'user-bianca', tipo: 'troca_proxima', mensagem: 'Sua troca com Carlos está agendada para daqui a alguns dias.', lida: false, criadoEm: daysFromNow(-3) },
  { id: 'notif-12', usuarioId: 'user-bianca', tipo: 'possivel_match', mensagem: 'Encontramos um possível match com Rafael!', link: '/matches', lida: false, criadoEm: daysFromNow(-2) },
  { id: 'notif-13', usuarioId: 'user-bianca', tipo: 'nova_mensagem', mensagem: 'Carlos enviou uma nova mensagem no chat.', link: '/trocas/trade-carlos-bianca', lida: true, criadoEm: daysFromNow(-3, 9, 15) },
]

export function buildSeedDatabase(): Database {
  return {
    users: structuredClone(users),
    offers: structuredClone(offers),
    interests: structuredClone(interests),
    proposals: structuredClone(proposals),
    trades: structuredClone(trades),
    messages: structuredClone(messages),
    ratings: structuredClone(ratings),
    notifications: structuredClone(notifications),
    creditHistory: structuredClone(creditHistory),
  }
}
