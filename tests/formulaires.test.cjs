const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

test('Transmission des formulaires en production', async t => {
  Object.assign(process.env, {
    NODE_ENV: 'production', AIRTABLE_TOKEN: 'test', RESEND_API_KEY: 'test',
    CONTACT_FROM: 'site@example.org', CONTACT_TO: 'bureau@example.org',
  });
  const serveur = require('../serveur.cjs');
  const client = global.fetch;
  serveur.listen(0, '127.0.0.1');
  await once(serveur, 'listening');
  t.after(() => new Promise(resolve => serveur.close(resolve)));
  const origine = 'http://127.0.0.1:' + serveur.address().port;
  const envoyer = (type, donnees) => client(origine + '/api/' + type, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(donnees),
  });
  const candidat = {
    nom: 'Exemple', prenom: 'Éloïse', email: 'test@example.org', adhesionAcceptee: true,
    competencesMaitrisees: ['Jeu vidéo'], competencesADevelopper: ['Data / IA'],
  };
  await t.test('La candidature conserve les correspondances et le choix de consentement', async t => {
    const appel = t.mock.method(global, 'fetch', async () => Response.json({ records: [{ id: 'recExemple' }] }));
    const reponse = await envoyer('candidature', candidat);
    assert.equal(reponse.status, 201);
    assert.deepEqual(await reponse.json(), { ok: true, local: false });
    const [url, options] = appel.mock.calls[0].arguments;
    assert.equal(new URL(url).hostname, 'api.airtable.com');
    const fiche = JSON.parse(options.body).records[0].fields;
    assert.equal(fiche.fldJo59XdkJzwRrDw, false);
    assert.equal(fiche.fldXTQBDmmxhHuKlH, true);
    assert.deepEqual(fiche.fldwfQSIjBdg4qWsu, ['Gam Developper']);
    assert.deepEqual(fiche.fld5BN1ie1XEfUMiu, ['Data / IA']);
  });
  await t.test('Le devis est adressé au bureau avec réponse au demandeur', async t => {
    const appel = t.mock.method(global, 'fetch', async () => Response.json({ id: 'exemple' }));
    const reponse = await envoyer('contact', { nom: 'Éloïse', email: 'client@example.org', projet: 'Refonte du site' });
    assert.equal(reponse.status, 201);
    const [url, options] = appel.mock.calls[0].arguments;
    assert.equal(url, 'https://api.resend.com/emails');
    const mail = JSON.parse(options.body);
    assert.deepEqual(mail.to, ['bureau@example.org']);
    assert.equal(mail.reply_to, 'client@example.org');
    assert.match(mail.text, /Refonte du site/);
  });
  await t.test('Les formulaires invalides et le champ piège ne déclenchent aucun envoi', async t => {
    const appel = t.mock.method(global, 'fetch', () => { throw new Error('Envoi inattendu'); });
    assert.equal((await envoyer('candidature', { ...candidat, adhesionAcceptee: false })).status, 400);
    assert.equal((await envoyer('contact', { email: 'incorrect' })).status, 400);
    assert.equal((await envoyer('contact', { site_web: 'robot' })).status, 200);
    assert.equal(appel.mock.callCount(), 0);
  });
  await t.test('Un refus du prestataire remonte au navigateur', async t => {
    t.mock.method(global, 'fetch', async () => new Response(null, { status: 403 }));
    assert.equal((await envoyer('candidature', candidat)).status, 502);
    assert.equal((await envoyer('contact', { nom: 'Test', email: 'test@example.org', projet: 'Un devis' })).status, 502);
  });
  await t.test('Le serveur protège les fichiers privés', async () => {
    for (const chemin of ['/.env', '/.git/config', '/.local/contact', '/lib/candidature.cjs', '/deploiement/nginx.conf']) {
      assert.equal((await client(origine + chemin)).status, 404);
    }
  });
});
