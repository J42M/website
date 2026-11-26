const BASE_ID = process.env.AIRTABLE_BASE_ID || "appMYDjvURlcJgkne"; // base « J42M »
const TABLE_ID = process.env.AIRTABLE_TABLE_ID || "tblc87K0ooxVoYKsX"; // table « INSCRIPTION PROMO 2 2027_2028 »

// Identifiants des colonnes Airtable (stables même si on renomme les colonnes).
const F = {
  nom: "fldRJA0MJf8cYEN9j",
  prenom: "fldgk9UlVfz16tZCN",
  email: "flddkbbFyNquBSHet",
  login42: "fld3K91IlAyKbzYO8",
  avancement: "fldqov2GPEstXlEAe",
  statut: "fld3IqvehQizQzlTO",
  portfolio: "fldnmTpBA0k72O6X4",
  linkedin: "fld7Lcfx1hOO9lfBq",
  competencesMaitrisees: "fldwfQSIjBdg4qWsu",
  competencesADevelopper: "fld5BN1ie1XEfUMiu",
  autresCompetences: "fldJIz0eO6G5FKcem",
  niveauAnglais: "fldp6KItnftuYHhuQ",
  certificationAnglais: "fld11uhRN7LXgZ0Xe",
  competencesHumaines: "fldYMKPfA8xKfCZGI",
  engagement: "fldOR1eN97gGfMKQp",
  rythme: "fldv6ERHCSL13HXcp",
  adhesionAcceptee: "fldXTQBDmmxhHuKlH",
  consentementCmaCgm: "fldJo59XdkJzwRrDw",
  // « Date de candidature » se remplit toute seule dans Airtable.
};

// Le site affiche des libellés propres ; Airtable utilise ceux de « Table 1 » (fautes comprises).
// Ces tables traduisent l'un vers l'autre. Ne pas modifier les valeurs de droite sans modifier Airtable.
const MAITRISEES = {
  "Développement front-end": "Développeur frontend",
  "Développement back-end": "Développeur backend",
  "Data / IA": "Data/IA",
  "DevOps, cloud, admin système et réseaux": "DevOps/Cloud/Admin système et reseaux",
  "Cybersécurité": "Cybersécurité",
  "Jeu vidéo": "Gam Developper",
  "UX / UI / graphisme": "UX/UI/Graphisme",
  "Gestion de projet": "Chef(fe) de projet",
};
const A_DEVELOPPER = {
  "Développement front-end": "Développeur Frontend",
  "Développement back-end": "Développeur Backend",
  "Data / IA": "Data / IA",
  "DevOps, cloud, admin système et réseaux": "DevOps / Cloud/Admin Système et réseaux",
  "Cybersécurité": "Cybersécurité",
  "Jeu vidéo": "Game Developer",
  "UX / UI / graphisme": "UX / UI / Graphisme",
  "Gestion de projet": "Chef(fe) de Projet",
};
const ANGLAIS = {
  "Débutant (A1, A2)": "Debutant (A1, A2)",
  "Intermédiaire (B1, B2)": "Intermediaire (B1, B2)",
  "Autonome (C1)": "Autonome (C1)",
  "Maîtrise (C2)": "Maitrise (C2)",
};
const CHOIX = {
  avancement: ["Tronc commun, milestone 0 à 2", "Tronc commun, milestone 3 à 4", "Tronc commun, milestone 5 à 6", "Spécialisation"],
  statut: ["Sans statut juridique", "Micro-entrepreneur", "En cours de création"],
  engagement: ["Intervenant", "Membre actif", "Les deux"],
  rythme: ["Quelques heures par semaine", "Une à deux journées par semaine", "Ponctuellement, selon les missions"],
};

const texte = (v, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const liste = (v, table) => (Array.isArray(v) ? v : v ? [v] : []).filter((x) => typeof x === "string" && Object.hasOwn(table, x));
const choix = (v, autorises) => (autorises.includes(v) ? v : "");
const url = (v) => {
  const s = texte(v, 300);
  if (!s) return "";
  try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : ""; } catch { return ""; }
};
const coche = (v) => v === true || v === "on";

function validerCandidature(d) {
  const nom = texte(d.nom, 100);
  const prenom = texte(d.prenom, 100);
  const email = texte(d.email, 200);
  if (!nom || !prenom || !email) return { erreur: "Nom, prénom et e-mail obligatoires" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erreur: "E-mail invalide" };
  if (!coche(d.adhesionAcceptee)) return { erreur: "L'acceptation de l'adhésion et des statuts est obligatoire" };

  const donnees = {
    nom,
    prenom,
    email,
    login42: texte(d.login42, 50),
    avancement: choix(d.avancement, CHOIX.avancement),
    statut: choix(d.statut, CHOIX.statut),
    portfolio: url(d.portfolio),
    linkedin: texte(d.linkedin, 300),
    competencesMaitrisees: liste(d.competencesMaitrisees, MAITRISEES),
    competencesADevelopper: liste(d.competencesADevelopper, A_DEVELOPPER),
    autresCompetences: texte(d.autresCompetences, 2000),
    niveauAnglais: liste(d.niveauAnglais, ANGLAIS), // colonne à choix multiples dans Table 1
    certificationAnglais: texte(d.certificationAnglais, 200),
    competencesHumaines: texte(d.competencesHumaines, 300),
    engagement: choix(d.engagement, CHOIX.engagement),
    rythme: choix(d.rythme, CHOIX.rythme),
    adhesionAcceptee: true,
    consentementCmaCgm: coche(d.consentementCmaCgm),
  };
  return { donnees };
}

function champsAirtable(donnees) {
  const tables = { competencesMaitrisees: MAITRISEES, competencesADevelopper: A_DEVELOPPER, niveauAnglais: ANGLAIS };
  const fields = {};
  for (const [cle, valeur] of Object.entries(donnees)) {
    if (valeur === "" || (Array.isArray(valeur) && !valeur.length)) continue;
    fields[F[cle]] = tables[cle] ? valeur.map((libelle) => tables[cle][libelle]) : valeur;
  }

  return fields;
}

async function enregistrerCandidature(donnees) {
  const reponse = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${TABLE_ID}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.AIRTABLE_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ records: [{ fields: champsAirtable(donnees) }] }),
    signal: AbortSignal.timeout(12000),
  });
  if (!reponse.ok) throw new Error(`Airtable HTTP ${reponse.status}`);
  const resultat = await reponse.json();
  const id = resultat.records?.[0]?.id;
  if (!id) throw new Error("Airtable : confirmation d’écriture absente");
  return id;
}

module.exports = { validerCandidature, champsAirtable, enregistrerCandidature };
