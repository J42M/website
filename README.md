# J42 Marseille

Site de l’association et formulaires de candidature et de demande de devis. Le serveur utilise Node.js 22 ou ultérieur et écoute sur `127.0.0.1:8000`.

## Poste de développement Windows

Depuis le dossier du dépôt, dans PowerShell 7.6, installer les dépendances et démarrer le site.

```powershell
npm.ps1 ci
npm.ps1 start
```

Ouvrir <http://localhost:8000/>. En développement, chaque envoi valide crée un fichier JSON dans `.local/candidature` ou `.local/contact`. Pour isoler des essais, définir `J42_DATA_DIR` et `PORT`. La commande `npm.ps1 test` vérifie les formulaires avec des réponses de services simulées.

## Formulaires en production

- **Candidatures.** Le serveur valide les champs et écrit dans la base J42M, table « INSCRIPTION PROMO 2 2027_2028 ». Le consentement CMA CGM reste facultatif. Les correspondances avec les libellés de la base sont dans `lib/candidature.cjs`. Le bureau gère dans Airtable l’automatisation de copie vers « Table 1 ».
- **Devis.** Le serveur envoie le détail de la demande à `CONTACT_TO` via Resend. L’adresse du demandeur sert d’adresse de réponse. L’expéditeur `CONTACT_FROM` doit appartenir à un domaine vérifié dans le compte Resend. [Documentation de l’envoi](https://resend.com/docs/api-reference/emails/send-email).
- Le navigateur affiche une confirmation après acceptation par le service concerné. En cas d’échec, le formulaire conserve la saisie. Les secrets sont lus uniquement par le serveur.

## Installation sur le VPS IONOS

Les commandes suivantes s’exécutent sur le VPS Linux, dans la session de l’utilisateur de déploiement. Les exemples supposent systemd, Nginx, un certificat géré par Certbot et Node.js installé dans `/usr/bin/node`. Vérifier le chemin avec `command -v node` et ajuster `ExecStart` si nécessaire.

1. Cloner le dépôt dans `/srv/j42-site` avec l’utilisateur de déploiement. Ce dernier doit pouvoir écrire dans ce répertoire. Le service systemd doit pouvoir traverser ce répertoire et en lire les fichiers. Depuis la racine du dépôt, compiler et tester le site.

   ```sh
   npm ci --include=dev
   npm test
   npm run build
   ```

2. À la première installation, créer le fichier de configuration et le compléter sur le VPS.

   ```sh
   sudo install -m 600 -o root -g root .env.example /etc/j42-site.env
   sudoedit /etc/j42-site.env
   ```

   Renseigner `AIRTABLE_TOKEN` avec un jeton disposant de `data.records:write` pour la base J42M. Vérifier les identifiants de base et de table préremplis. Renseigner `RESEND_API_KEY` et `CONTACT_FROM`, puis confirmer le destinataire `CONTACT_TO` avec le bureau. [Configuration des jetons Airtable](https://support.airtable.com/docs/creating-personal-access-tokens).

3. Installer et démarrer le service.

   ```sh
   sudo install -m 644 deploiement/j42-site.service /etc/systemd/system/j42-site.service
   sudo systemctl daemon-reload
   sudo systemctl enable --now j42-site
   curl --fail --silent --show-error --output /dev/null http://127.0.0.1:8000/
   ```

4. Pointer le DNS du domaine vers le VPS. Installer la configuration Nginx dans un répertoire inclus par le bloc `http`, remplacer `j42.example.org` par le domaine réel et vérifier la configuration avant rechargement.

   ```sh
   sudo install -m 644 deploiement/nginx.conf /etc/nginx/conf.d/j42-site.conf
   sudoedit /etc/nginx/conf.d/j42-site.conf
   sudo nginx -t
   sudo systemctl reload nginx
   ```

5. Activer HTTPS pour ce domaine avec `sudo certbot --nginx`, choisir la redirection HTTPS et vérifier le renouvellement avec `sudo certbot renew --dry-run`. Le port 8000 reste interne. Avant l’ouverture au public, envoyer une candidature fictive convenue avec le bureau, vérifier sa fiche dans Airtable et vérifier la réception d’un devis dans la boîte choisie.

## Mise à jour et diagnostic

Depuis le dépôt sur le VPS, récupérer la révision voulue, exécuter `npm ci --include=dev`, `npm test` et `npm run build`, puis `sudo systemctl restart j42-site`. Conserver le fichier de secrets existant lors des mises à jour. Pour examiner une erreur, utiliser `sudo journalctl -u j42-site -n 50`.
