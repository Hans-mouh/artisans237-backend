// src/seed.js — run once with `npm run seed` to populate the database with
// the same demo providers used in the front-end prototype, plus a real admin
// account using the credentials from your .env file.

require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@artisans237.cm';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme123';

const DEMO_PROVIDERS = [
  { name:'Jean-Paul Mbarga', email:'jp.mbarga@example.cm', trade:'plomberie', quartier:'Bastos', price:'5 000 - 15 000 FCFA', phone:'677123456', bio:"12 ans d'expérience, dépannage rapide.", rating:4.8 },
  { name:'Marie Ngo Bakoa', email:'marie.ngo@example.cm', trade:'electricite', quartier:'Essos', price:'4 000 - 20 000 FCFA', phone:'691223344', bio:'Installation et dépannage électrique, devis gratuit.', rating:4.6 },
  { name:"Samuel Eto'o Junior", email:'samuel.junior@example.cm', trade:'mecanique', quartier:'Mvan', price:'10 000 - 50 000 FCFA', phone:'699556677', bio:'Spécialiste véhicules essence et diesel.', rating:4.4 },
  { name:'Christine Abena', email:'christine.abena@example.cm', trade:'vidange', quartier:'Nlongkak', price:'15 000 - 30 000 FCFA', phone:'655889900', bio:'Service rapide et discret, disponible 7j/7.', rating:4.7 },
  { name:'Paul Biya Ndongo', email:'paul.ndongo@example.cm', trade:'maconnerie', quartier:'Biyem-Assi', price:'Sur devis', phone:'677445566', bio:'Construction, rénovation, étanchéité toiture.', rating:4.5 },
  { name:'Florence Tchoumi', email:'florence.tchoumi@example.cm', trade:'menuiserie', quartier:'Mvog-Ada', price:'8 000 - 40 000 FCFA', phone:'691778899', bio:'Meubles sur mesure, portes et fenêtres.', rating:4.9 },
  { name:'Robert Fouda', email:'robert.fouda@example.cm', trade:'peinture', quartier:'Ngousso', price:'3 000 - 10 000 FCFA / m²', phone:'699112233', bio:'Peinture intérieure et extérieure, finitions soignées.', rating:4.3 },
  { name:'Alain Kamga', email:'alain.kamga@example.cm', trade:'climatisation', quartier:'Etoudi', price:'10 000 - 35 000 FCFA', phone:'655334455', bio:'Installation et entretien climatiseurs.', rating:4.2 },
  { name:'Olivier Mbida', email:'olivier.mbida@example.cm', trade:'serrurerie', quartier:'Tsinga', price:'3 000 - 15 000 FCFA', phone:'677213243', bio:'Ouverture de porte, changement de serrure, copies de clés.', rating:4.5 },
  { name:'Hortense Nya', email:'hortense.nya@example.cm', trade:'jardinage', quartier:'Mvan', price:'4 000 - 12 000 FCFA', phone:'691546576', bio:'Entretien de jardin, taille de haies, gazon.', rating:4.4 },
  { name:'Gisèle Onana', email:'gisele.onana@example.cm', trade:'nettoyage', quartier:'Essos', price:'8 000 - 25 000 FCFA', phone:'699876543', bio:'Nettoyage de maison, bureaux, après chantier.', rating:4.6 },
  { name:'Patrick Essomba', email:'patrick.essomba@example.cm', trade:'informatique', quartier:'Bastos', price:'3 000 - 20 000 FCFA', phone:'655432109', bio:'Réparation ordinateurs et téléphones, installation réseau.', rating:4.3 },
];

const DEMO_PASSWORD = 'demo1234';

function upsertUser(role, name, email, plainPassword, phone) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return existing.id;
  const hash = bcrypt.hashSync(plainPassword, 10);
  const info = db.prepare(
    'INSERT INTO users (role, name, email, password_hash, phone) VALUES (?,?,?,?,?)'
  ).run(role, name, email, hash, phone || null);
  return info.lastInsertRowid;
}

console.log('Seeding database...');

// 1. Admin account (real credentials from .env — this is what you'll log into
//    the admin dashboard with, from any device, once the API is deployed).
const adminId = upsertUser('admin', 'Administrateur', ADMIN_EMAIL, ADMIN_PASSWORD, null);
console.log(`Admin ready: ${ADMIN_EMAIL} (id ${adminId})`);

// 2. Demo customer (matches the one used in the front-end prototype).
const customerId = upsertUser('customer', 'Awa Ndongo', 'awa.ndongo@example.cm', DEMO_PASSWORD, null);
console.log(`Demo customer ready: awa.ndongo@example.cm / ${DEMO_PASSWORD}`);

// 3. Demo providers + their profiles.
const insertProfile = db.prepare(`
  INSERT OR IGNORE INTO provider_profiles (user_id, trade, quartier, price, bio, rating, verified)
  VALUES (?,?,?,?,?,?,1)
`);

for (const p of DEMO_PROVIDERS) {
  const id = upsertUser('provider', p.name, p.email, DEMO_PASSWORD, p.phone);
  insertProfile.run(id, p.trade, p.quartier, p.price, p.bio, p.rating);
}
console.log(`${DEMO_PROVIDERS.length} demo providers ready (password for all: ${DEMO_PASSWORD})`);

console.log('Done.');
