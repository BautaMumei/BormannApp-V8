// Aménagement libre du chapiteau pour un événement. Dimensions en mètres, piste au centre.
// Mesures données par le cirque : piste de 13 m, chapiteau de 32 m de diamètre.
export const PISTE_UNITES = 93; // rayon de la piste sur le plan
export const metre = () => PISTE_UNITES / 6.5;
export const BORD = 16 * metre();
// Le plan de spectacle écarte les rangs pour qu'on touche facilement les places. Ici, tout est ramené
// à l'échelle réelle. La profondeur de chaque zone reste une estimation, à vérifier sur place.
const PALIERS = [[93, 93], [108, 101], [139, 129], [145, 132], [294, 201], [302, 205], [333, BORD]];
export function echelle(r) {
  const i = Math.max(1, PALIERS.findIndex(([a]) => r <= a)), [a, x] = PALIERS[i - 1], [b, y] = PALIERS[i];
  return r <= a ? x : x + ((r - a) * (y - x)) / (b - a);
}
export const OBJETS = {
  ronde: { nom: 'Table ronde', w: 1.8, h: 1.8, places: 8, rond: true, table: true, couleur: '#fff3dc' },
  rect: { nom: 'Table rectangulaire', w: 2, h: 0.8, places: 6, table: true, couleur: '#fff3dc' },
  mange: { nom: 'Mange-debout', w: 0.7, h: 0.7, places: 0, rond: true, couleur: '#fff3dc' },
  chaise: { nom: 'Chaise', w: 0.5, h: 0.5, places: 1, couleur: '#e2414f' },
  scene: { nom: 'Scène', w: 6, h: 3, places: 0, couleur: '#8a5a2b' },
  danse: { nom: 'Piste de danse', w: 6, h: 6, places: 0, couleur: '#7f6ad8' },
  dj: { nom: 'Table DJ', w: 2, h: 0.8, places: 0, couleur: '#4aa3c7' },
  regie: { nom: 'Régie', w: 2.5, h: 1.2, places: 0, couleur: '#4aa3c7' },
  ecran: { nom: 'Écran', w: 4, h: 0.3, places: 0, couleur: '#dfe8ff' },
  enceinte: { nom: 'Enceinte', w: 0.6, h: 0.6, places: 0, couleur: '#333a55' },
  buffet: { nom: 'Buffet', w: 4, h: 0.8, places: 0, couleur: '#8fd694' },
  bar: { nom: 'Bar', w: 3, h: 1, places: 0, couleur: '#8fd694' },
  passage: { nom: 'Zone de circulation', w: 1.6, h: 6, places: 0, couleur: '#3c5', zone: true },
  secours: { nom: 'Sortie de secours', w: 1.6, h: 0.5, places: 0, couleur: '#2fbf71' },
  traiteur: { nom: 'Table traiteur', w: 2, h: 0.8, places: 0, couleur: '#8fd694' },
  vestiaire: { nom: 'Vestiaire', w: 3, h: 0.6, places: 0, couleur: '#f29ac0' },
  tvest: { nom: 'Table du vestiaire', w: 1.6, h: 0.7, places: 0, couleur: '#f29ac0' },
  tente: { nom: 'Tente ou barnum', w: 5, h: 5, places: 0, couleur: '#cfe3ff', zone: true },
  banc: { nom: 'Banc', w: 2, h: 0.4, places: 4, couleur: '#e2414f' },
  autre: { nom: 'Autre objet', w: 1, h: 1, places: 0, couleur: '#b7a6e8' },
};
let n = 0;
export const objet = (t, x, y, extra = {}) => ({ id: `o${Date.now().toString(36)}${(n++).toString(36)}`, t, x, y, w: OBJETS[t].w, h: OBJETS[t].h, r: 0, places: OBJETS[t].places, nom: '', groupe: '', ...extra });
// Espaces autour du chapiteau, en mètres depuis le centre de la piste (y vers la face).
// ATTENTION : positions et tailles provisoires, à régler d'après le plan du site (bouton « Régler les espaces »).
export const LIEU = {
  coursives: { nom: 'Coursives', largeur: 3 },
  hall: { nom: 'Hall d’accueil', x: 0, y: 27, w: 18, h: 11 },
  annexe: { nom: 'Structure annexe', x: 21, y: 27, w: 15, h: 11 },
  terrain1: { nom: 'Terrain extérieur 1', x: -31, y: 2, w: 17, h: 26, dehors: true },
  terrain2: { nom: 'Terrain extérieur 2', x: 31, y: 2, w: 17, h: 26, dehors: true },
};
export const ESPACES = { chapiteau: 'Chapiteau', ...Object.fromEntries(Object.entries(LIEU).map(([k, e]) => [k, e.nom])) };
const borne = (v, a, b, d) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, +v)) : d);
export const lireLieu = (d) => Object.fromEntries(Object.entries(LIEU).map(([k, e]) => { const x = d?.[k] || {}; return [k, k === 'coursives' ? { ...e, largeur: borne(x.largeur, 1, 10, e.largeur) } : { ...e, x: borne(x.x, -100, 100, e.x), y: borne(x.y, -100, 100, e.y), w: borne(x.w, 2, 80, e.w), h: borne(x.h, 2, 80, e.h) }]; }));
export const espacesDe = (plan) => plan.espaces || ['chapiteau'];
// Dans quel espace se trouve un objet
export function espaceDe(o, lieu) {
  for (const k of Object.keys(LIEU)) if (k !== 'coursives' && Math.abs(o.x - lieu[k].x) <= lieu[k].w / 2 && Math.abs(o.y - lieu[k].y) <= lieu[k].h / 2) return k;
  const r = Math.hypot(o.x, o.y);
  return r <= 16 ? 'chapiteau' : r <= 16 + lieu.coursives.largeur ? 'coursives' : null;
}
export const visibles = (plan, lieu) => plan.objets.filter((o) => { const e = espaceDe(o, lieu); return !e || espacesDe(plan).includes(e); });
// Cadre à montrer, en unités du plan
export function cadre(cles, lieu) {
  const u = metre(), b = [Infinity, Infinity, -Infinity, -Infinity];
  const inclure = (x0, y0, x1, y1) => { b[0] = Math.min(b[0], x0); b[1] = Math.min(b[1], y0); b[2] = Math.max(b[2], x1); b[3] = Math.max(b[3], y1); };
  for (const k of cles.length ? cles : ['chapiteau']) {
    if (k === 'chapiteau' || k === 'coursives') { const r = k === 'chapiteau' ? 16 : 16 + lieu.coursives.largeur; inclure(-r, -r, r, r); } else { const e = lieu[k]; inclure(e.x - e.w / 2, e.y - e.h / 2, e.x + e.w / 2, e.y + e.h / 2); }
  }
  const x = (b[0] - 1.2) * u, y = (b[1] - 1.2) * u, w = (b[2] - b[0] + 2.4) * u, h = (b[3] - b[1] + 2.4) * u;
  return { x, y, w, h };
}
// Installation habituelle : traiteurs dans les coursives à gauche, vestiaire à droite
export function coursivesHabituelles(lieu) {
  const r = 16 + lieu.coursives.largeur / 2, mettre = (t, deg) => { const a = (deg * Math.PI) / 180; return objet(t, +(Math.cos(a) * r).toFixed(2), +(Math.sin(a) * r).toFixed(2), { r: (((Math.round(deg / 15) * 15 + 90) % 180) + 180) % 180 }); };
  return [mettre('traiteur', 150), mettre('traiteur', 165), mettre('traiteur', 180), mettre('vestiaire', 15), mettre('tvest', 30)];
}
export const LOGES_PONT = ['loge-6', 'loge-7'];
// Ce plan peut venir d'un client : on ne garde que ce qu'on connaît, avec des valeurs plausibles
export function nettoyer(p) {
  const x = p && typeof p === 'object' ? p : {}, txt = (s) => String(s ?? '').slice(0, 60);
  const zones = Object.fromEntries(Object.entries(x.zones || {}).slice(0, 80).filter(([k, v]) => /^[a-z0-9_-]{1,30}$/i.test(k) && (v === 'sieges' || v === 'tables' || v === 'retire' || (Array.isArray(v) && v.every((r) => RANGS_TABLE.includes(r))))));
  const objets = (Array.isArray(x.objets) ? x.objets : []).slice(0, 600).filter((o) => o && Object.hasOwn(OBJETS, o.t)).map((o, i) => ({ id: /^[a-z0-9]{1,24}$/i.test(o.id) ? o.id : `c${i}`, t: o.t, x: borne(o.x, -150, 150, 0), y: borne(o.y, -150, 150, 0), w: borne(o.w, 0.1, 60, 1), h: borne(o.h, 0.1, 60, 1), r: borne(o.r, 0, 360, 0), places: Math.round(borne(o.places, 0, 40, 0)), nom: txt(o.nom), groupe: txt(o.groupe) }));
  return { loge: Math.round(borne(x.loge, 0, 12, 6)), zones, objets, espaces: Array.isArray(x.espaces) ? x.espaces.filter((k) => Object.hasOwn(ESPACES, k)) : ['chapiteau'], pont: x.pont ? { largeur: borne(x.pont.largeur, 0.8, 4, 2) } : null };
}
export const planVide = () => ({ espaces: ['chapiteau'], pont: null, loge: 6, zones: {}, objets: [] });
// Ce que devient une zone de gradins, loges ou balcons
export const ETATS_ZONE = { sieges: 'Sièges', tables: 'Tables', retire: 'Retiré' };

// Rangs où l'on peut poser une table nappée. Les convives s'assoient au rang de derrière, face à la piste.
export const RANGS_TABLE = [1, 3, 5];
export const enTables = (s) => (s.cat === 'face' || s.cat === 'cote' ? RANGS_TABLE : 'tables');
// Rangs en tables d'une section de gradins ; tableau vide si elle reste en sièges
export const rangsTable = (etat) => (Array.isArray(etat) ? etat : etat === 'tables' ? RANGS_TABLE : []);
export const etatDe = (etat) => (Array.isArray(etat) ? (etat.length ? 'tables' : 'sieges') : etat || 'sieges');

export function detailZone(s, etat, plan) {
  if (etat === 'retire') return { couverts: 0, sieges: 0 };
  if (etatDe(etat) !== 'tables') return { couverts: 0, sieges: s.seats.length };
  if (s.cat === 'loge') return { couverts: plan.loge, sieges: 0 };
  const t = s.cat === 'balcon' ? [1] : rangsTable(etat);
  let couverts = 0, sieges = 0;
  s.rows.forEach((k, i) => { if (t.includes(i)) couverts += k; else if (!t.includes(i + 1)) sieges += k; });
  return { couverts, sieges };
}
export const capaciteZone = (s, etat, plan) => { const d = detailZone(s, etat, plan); return d.couverts + d.sieges; };
export const capacite = (venue, plan, lieu = LIEU) => {
  let couverts = 0, sieges = 0;
  if (espacesDe(plan).includes('chapiteau')) {
    for (const s of venue.sectors) {
      if (plan.pont && LOGES_PONT.includes(s.id)) continue;
      const d = detailZone(s, plan.zones[s.id], plan); couverts += d.couverts; sieges += d.sieges;
    }
  }
  const zones = couverts + sieges, objets = visibles(plan, lieu).reduce((t, o) => t + (+o.places || 0), 0);
  return { couverts, sieges, zones, objets, total: zones + objets };
};
export function numeroter(plan) {
  let i = 0;
  const ordre = plan.objets.filter((o) => OBJETS[o.t].table).sort((a, b) => a.y - b.y || a.x - b.x).map((o) => o.id);
  const nums = Object.fromEntries(ordre.map((id) => [id, `Table ${++i}`]));
  return { ...plan, objets: plan.objets.map((o) => (nums[o.id] ? { ...o, nom: nums[o.id] } : o)) };
}
const tout = (venue, f) => Object.fromEntries(venue.sectors.map((s) => [s.id, f(s)]).filter(([, v]) => v && v !== 'sieges'));
export const MODELES = {
  'Spectacle classique': () => planVide(),
  'Dîner-spectacle': (v) => ({ ...planVide(), zones: tout(v, (s) => (s.cat === 'balcon' ? 'retire' : enTables(s))), objets: [objet('ecran', 0, -7.4)] }),
  Cocktail: (v) => ({ ...planVide(), zones: tout(v, (s) => (s.cat === 'balcon' ? 'retire' : 'sieges')), objets: [...[0, 1, 2, 3, 4, 5].map((i) => objet('mange', +(3.6 * Math.cos((i * Math.PI) / 3)).toFixed(2), +(3.6 * Math.sin((i * Math.PI) / 3)).toFixed(2))), objet('bar', 0, -5.4), objet('buffet', 0, 5.4)] }),
  Conférence: (v) => ({ ...planVide(), zones: tout(v, (s) => (s.id.startsWith('arriere') || s.cat === 'balcon' ? 'retire' : 'sieges')), objets: [objet('scene', 0, -3.5), objet('ecran', 0, -5.4), objet('enceinte', -4, -4), objet('enceinte', 4, -4)] }),
  'Soirée dansante': (v) => ({ ...planVide(), zones: tout(v, (s) => (s.cat === 'loge' ? 'tables' : s.cat === 'balcon' ? 'retire' : 'sieges')), objets: [objet('danse', 0, 0.6), objet('dj', 0, -4.6), objet('enceinte', -2.2, -4.6), objet('enceinte', 2.2, -4.6)] }),
};
export const caler = (v) => Math.round(v * 4) / 4; // grille de 25 cm
