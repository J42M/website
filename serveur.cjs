const http = require('node:http');
const path = require('node:path');
const { readdirSync } = require('node:fs');
const { readFile, mkdir, writeFile, rename } = require('node:fs/promises');
const { randomUUID } = require('node:crypto');
const { validerCandidature, enregistrerCandidature } = require('./lib/candidature.cjs');
const { envoyerDevis } = require('./lib/contact.cjs');

const repertoirePublic = path.join(__dirname, 'public');
const production = process.env.NODE_ENV === 'production';
if (process.env.NODE_ENV && !['production', 'development', 'test'].includes(process.env.NODE_ENV)) {
  throw new Error('La valeur de NODE_ENV est inconnue.');
}
if (production) {
  const cles = ['AIRTABLE_TOKEN', 'RESEND_API_KEY', 'CONTACT_FROM', 'CONTACT_TO'];
  const absentes = cles.filter(cle => !process.env[cle]?.trim());
  if (absentes.length) throw new Error('Configuration de production incomplète : ' + absentes.join(', '));
}
const dossierLocal = process.env.J42_DATA_DIR || path.join(__dirname, '.local');
const port = Number(process.env.PORT || 8000);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
};

const fichiers = new Map([['/', path.join(repertoirePublic, 'index.html')]]);
for (const relatif of readdirSync(repertoirePublic, { recursive: true })) {
  if (Object.hasOwn(types, path.extname(relatif))) {
    fichiers.set('/' + relatif.split(path.sep).join('/'), path.join(repertoirePublic, relatif));
  }
}

function validerContact(d) {
  const lire = (cle) => typeof d[cle] === 'string' ? d[cle].trim() : '';
  const nom = lire('nom');
  const email = lire('email');
  const projet = lire('projet');
  if (!nom || !projet) return { erreur: 'Indiquez votre nom et décrivez votre projet.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erreur: 'Indiquez une adresse e-mail valide.' };
  const choix = ['Développement logiciel', 'Data et IA', 'Conseil et produit', 'UI/UX', 'Je ne sais pas encore'];
  const besoins = Array.isArray(d.besoins) ? choix.filter((libelle) => d.besoins.includes(libelle)) : [];
  return { donnees: { nom, email, projet, organisation: lire('organisation'), budget: lire('budget'), besoins } };
}

function json(res, statut, valeur) {
  res.writeHead(statut, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(valeur));
}

async function recevoir(req, res, type) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { ok: false, erreur: 'Méthode non autorisée.' });
  }
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json(res, 415, { ok: false, erreur: 'Le corps doit être au format JSON.' });
  }
  const morceaux = [];
  let taille = 0;
  for await (const morceau of req) {
    taille += morceau.length;
    if (taille > 32 * 1024) return json(res, 413, { ok: false, erreur: 'Formulaire trop volumineux.' });
    morceaux.push(morceau);
  }
  let saisie;
  try {
    saisie = JSON.parse(Buffer.concat(morceaux).toString('utf8'));
  } catch {
    return json(res, 400, { ok: false, erreur: 'JSON invalide.' });
  }
  if (!saisie || typeof saisie !== 'object' || Array.isArray(saisie)) {
    return json(res, 400, { ok: false, erreur: 'Formulaire invalide.' });
  }
  if (saisie.site_web) return json(res, 200, { ok: true, local: !production });
  const { donnees, erreur } = type === 'contact' ? validerContact(saisie) : validerCandidature(saisie);
  if (erreur) return json(res, 400, { ok: false, erreur });

  if (production) {
    try {
      if (type === 'candidature') await enregistrerCandidature(donnees);
      else await envoyerDevis(donnees);
    } catch (err) {
      console.error('Échec de transmission du formulaire.', type, err.message);
      return json(res, 502, { ok: false, erreur: 'La transmission a échoué. Veuillez réessayer plus tard.' });
    }
    return json(res, 201, { ok: true, local: false });
  }
  const id = randomUUID();
  const dossier = path.join(dossierLocal, type);
  const fichier = path.join(dossier, id);
  await mkdir(dossier, { recursive: true });
  await writeFile(fichier + '.tmp', JSON.stringify({ id, date: new Date().toISOString(), ...donnees }, null, 2) + '\n', { flag: 'wx' });
  await rename(fichier + '.tmp', fichier + '.json');
  json(res, 201, { ok: true, id, local: true });
}

const serveur = http.createServer(async (req, res) => {
  try {
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host || '')) {
      return json(res, 403, { ok: false, erreur: 'Hôte local requis.' });
    }
    let route;
    try {
      route = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      return json(res, 400, { ok: false, erreur: 'Adresse invalide.' });
    }
    if (route === '/api/contact' || route === '/api/candidature') {
      return await recevoir(req, res, route.slice(5));
    }
    const fichier = fichiers.get(route);
    if (!fichier) return json(res, 404, { ok: false, erreur: 'Ressource introuvable.' });
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return json(res, 405, { ok: false, erreur: 'Méthode non autorisée.' });
    }
    const contenu = await readFile(fichier);
    res.writeHead(200, { 'Content-Type': types[path.extname(fichier)], 'Content-Length': contenu.length });
    res.end(req.method === 'HEAD' ? undefined : contenu);
  } catch (err) {
    console.error('Échec de la requête.', err.code || err.name);
    json(res, 500, { ok: false, erreur: 'Le serveur n’a pas pu traiter la demande.' });
  }
});
serveur.on('error', (err) => {
  console.error('Impossible de démarrer le serveur.', err.code || err.message);
  process.exitCode = 1;
});
if (require.main === module) {
  if (!fichiers.has('/site.js')) throw new Error('Compiler le site avec npm run build avant le démarrage.');
  serveur.listen(port, '127.0.0.1', () => {
    console.log(`J42 Marseille est disponible sur http://localhost:${serveur.address().port}/`);
  });
}
module.exports = serveur;
