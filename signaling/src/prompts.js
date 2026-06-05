// 40 prompts. Each has a left/right pole. Host sees the target quadrant label.
// Some are "specific" (one of four quadrants) — we keep all prompts generic here;
// the host simply rolls a target angle 0-180 and reveals the closest quadrant.
export const PROMPTS = [
  { left: 'Chaud', right: 'Froid' },
  { left: 'Rational', right: 'Emotional' },
  { left: 'Abondant', right: 'Rare' },
  { left: 'Léger', right: 'Lourd' },
  { left: 'Noble', right: 'Vicieux' },
  { left: 'Vieux', right: 'Moderne' },
  { left: 'Public', right: 'Privé' },
  { left: 'Sûr', right: 'Risqué' },
  { left: 'Aimé', right: 'Détesté' },
  { left: 'Utile', right: 'Inutile' },
  { left: 'Ordinaire', right: 'Extraordinaire' },
  { left: 'Sobre', right: 'Exubérant' },
  { left: 'Dur', right: 'Tendre' },
  { left: 'Fragile', right: 'Solide' },
  { left: 'Pauvre', right: 'Riche' },
  { left: 'Mauvais', right: 'Bon' },
  { left: 'Fade', right: 'Piquant' },
  { left: 'Nerveux', right: 'Calme' },
  { left: 'Rigide', right: 'Souple' },
  { left: 'Sombre', right: 'Lumineux' },
  { left: 'Profond', right: 'Superficiel' },
  { left: 'Rapide', right: 'Lent' },
  { left: 'Bruyant', right: 'Silencieux' },
  { left: 'Mou', right: 'Ferme' },
  { left: 'Triste', right: 'Joyeux' },
  { left: 'Sérieux', right: 'Ludique' },
  { left: 'Simple', right: 'Complexe' },
  { left: 'Beau', right: 'Laid' },
  { left: 'Propre', right: 'Sale' },
  { left: 'Discret', right: 'Voyant' },
  { left: 'Réel', right: 'Imaginaire' },
  { left: 'Fort', right: 'Faible' },
  { left: 'Dangereux', right: 'Inoffensif' },
  { left: 'Honnête', right: 'Malhonnête' },
  { left: 'Vrai', right: 'Faux' },
  { left: 'Doux', right: 'Amer' },
  { left: 'Ouvert', right: 'Fermé' },
  { left: 'Jeune', right: 'Vieux' },
  { left: 'Clair', right: 'Obscur' },
];

export function dealPrompt() {
  return PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
}
