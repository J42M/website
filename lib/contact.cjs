async function envoyerDevis(demande) {
  const texte = [
    `Nom : ${demande.nom}`,
    `E-mail : ${demande.email}`,
    `Organisation : ${demande.organisation}`,
    `Budget : ${demande.budget}`,
    `Type de projet : ${demande.besoins.join(', ')}`,
    '',
    demande.projet,
  ].join('\n');
  const reponse = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM, to: [process.env.CONTACT_TO],
      reply_to: demande.email, subject: 'Nouvelle demande de devis J42 Marseille', text: texte,
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!reponse.ok) throw new Error(`Resend HTTP ${reponse.status}`);
  const resultat = await reponse.json();
  if (!resultat.id) throw new Error('Resend : confirmation d’envoi absente');
  return resultat.id;
}

module.exports = { envoyerDevis };
