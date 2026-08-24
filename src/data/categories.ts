import type { Category } from '../types'

// Estrutura aberta para permitir novas categorias no futuro (basta adicionar ao array).
export const CATEGORIES: Category[] = [
  { id: 'design', nome: 'Design', emoji: '🎨' },
  { id: 'tecnologia', nome: 'Tecnologia', emoji: '💻' },
  { id: 'educacao', nome: 'Educação', emoji: '📚' },
  { id: 'idiomas', nome: 'Idiomas', emoji: '🗣️' },
  { id: 'fotografia', nome: 'Fotografia', emoji: '📸' },
  { id: 'reparos', nome: 'Reparos', emoji: '🔧' },
  { id: 'culinaria', nome: 'Culinária', emoji: '🍳' },
  { id: 'casa', nome: 'Casa', emoji: '🏠' },
  { id: 'trabalho', nome: 'Trabalho', emoji: '💼' },
  { id: 'musica', nome: 'Música', emoji: '🎵' },
  { id: 'esportes', nome: 'Esportes', emoji: '🏋️' },
  { id: 'animais', nome: 'Animais', emoji: '🐾' },
  { id: 'organizacao', nome: 'Organização', emoji: '🧹' },
  { id: 'artes', nome: 'Artes', emoji: '🎭' },
  { id: 'redes_sociais', nome: 'Redes sociais', emoji: '📱' },
]

export function getCategory(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) ?? { id, nome: id, emoji: '✨' }
}
