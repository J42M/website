import React from "react";
import { createRoot } from "react-dom/client";
import { Button, Card, Icon, Logo, Mark, SectionLabel, Stat, Tag } from "./composants.js";

class Site extends React.Component {
  state = { page: null, filter: 'Tous', needs: {}, have: {}, want: {}, en: null, role: null, contact: '', candidature: '' };
  go(p) {
    if (p === 'candidature' && this.state.candidature === 'reçu') {
      this.setState({ candidature: '', have: {}, want: {}, en: null, role: null });
    }
    this.setState({ page: p });
    window.scrollTo(0, 0);
  }
  async envoyer(e, type) {
    e.preventDefault();
    if (this.state[type] === 'envoi') return;
    const champs = new FormData(e.currentTarget);
    const donnees = Object.fromEntries(champs);
    const selection = options => Object.keys(options).filter(cle => options[cle]);
    if (type === 'candidature') {
      Object.assign(donnees, {
        competencesMaitrisees: selection(this.state.have),
        competencesADevelopper: selection(this.state.want),
        niveauAnglais: this.state.en,
        engagement: this.state.role,
        adhesionAcceptee: champs.has('adhesionAcceptee'),
        consentementCmaCgm: champs.has('consentementCmaCgm'),
      });
    } else {
      donnees.besoins = selection(this.state.needs);
    }
    this.setState({ [type]: 'envoi' });
    try {
      const reponse = await fetch('/api/' + type, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donnees),
      });
      if (reponse.status === 429) {
        this.setState({ [type]: 'Trop de demandes. Patientez un instant avant de réessayer.' });
        return;
      }
      if (reponse.status === 413) {
        this.setState({ [type]: 'Le formulaire est trop volumineux. Raccourcissez votre message.' });
        return;
      }
      const resultat = await reponse.json();
      if (!reponse.ok || !resultat.ok) {
        this.setState({ [type]: resultat.erreur || 'Enregistrement impossible.' });
        return;
      }
      this.setState({ [type]: 'reçu', [type + 'Local']: resultat.local === true });
      if (this.state.page === type) window.scrollTo(0, 0);
    } catch {
      this.setState({ [type]: 'Le serveur est injoignable. Réessayez dans un instant.' });
    }
  }
  renderVals() {
    const page = this.state.page ?? 'accueil';
    const pages = [['prestations', 'Prestations'], ['realisations', 'Réalisations'], ['methode', 'Méthode'], ['association', "L'association"], ['etudiants', 'Étudiants : candidater']];
    const navOn = k => page === k || (k === 'etudiants' && page === 'candidature');
    const nav = pages.map(([k, label]) => ({ label, go: () => this.go(k), color: navOn(k) ? 'var(--bleu)' : 'var(--nuit)', line: navOn(k) ? 'var(--bleu)' : 'transparent' }));
    const all = [
      { cat: 'Dév', title: 'Plateforme de réservation', desc: 'Prise de rendez-vous en ligne et outil de gestion pour un commerce local.', meta: 'Application web · 6 semaines' },
      { cat: 'IA', title: 'Assistant de tri des demandes', desc: "Classement automatique des e-mails entrants d'un service client.", meta: 'Automatisation · 4 semaines' },
      { cat: 'Conseil', title: "Audit d'un site vieillissant", desc: 'Diagnostic technique et plan de refonte chiffré, priorisé.', meta: 'Audit · 2 semaines' },
      { cat: 'Dév', title: 'Application mobile associative', desc: 'Agenda, adhésions et notifications pour les membres.', meta: 'iOS et Android · 10 semaines' },
      { cat: 'IA', title: 'Tableau de bord des ventes', desc: 'Data de caisse regroupée, nettoyée et lisible en un écran.', meta: 'Data · 5 semaines' },
      { cat: 'Dév', title: 'Site vitrine et blog', desc: 'Refonte complète, contenu modifiable sans développeur.', meta: 'Site web · 3 semaines' }
    ].map((p, i) => ({ ...p, num: String(i + 1).padStart(2, '0') }));
    const f = this.state.filter;
    const skills = ['Développement front-end', 'Développement back-end', 'Data / IA', 'DevOps, cloud, admin système et réseaux', 'Cybersécurité', 'Jeu vidéo', 'UX / UI / graphisme', 'Gestion de projet'];
    const sq = (on, c) => ({ bd: c, bg: on ? c : 'transparent', fg: on ? 'var(--blanc)' : c });
    const chip = on => ({ bg: on ? 'var(--nuit)' : 'transparent', fg: on ? 'var(--blanc)' : 'var(--nuit)' });
    return {
      nav,
      heroSplit: true,
      isAccueil: page === 'accueil', isPrestations: page === 'prestations', isRealisations: page === 'realisations',
      isMethode: page === 'methode', isAssociation: page === 'association', isEtudiants: page === 'etudiants', isContact: page === 'contact', isCandidature: page === 'candidature',
      showCta: page !== 'contact' && page !== 'etudiants' && page !== 'candidature',
      goAccueil: () => this.go('accueil'), goContact: () => this.go('contact'), goCandidature: () => this.go('candidature'), goEtudiants: () => this.go('etudiants'), goPrestations: () => this.go('prestations'),
      logoH: 30, logoFoot: 44, markBig: 300, icon20: 20, icon28: 28, icon40: 40,
      filters: ['Tous', 'Dév', 'IA', 'Conseil'].map(l => ({ label: l, pick: () => this.setState({ filter: l }), ...chip(f === l) })),
      projects: all.filter(p => f === 'Tous' || p.cat === f),
      needs: ['Développement logiciel', 'Data et IA', 'Conseil et produit', 'UI/UX', 'Je ne sais pas encore'].map(l => ({ label: l, toggle: () => this.setState(s => ({ needs: { ...s.needs, [l]: !s.needs[l] } })), ...chip(!!this.state.needs[l]) })),
      etuSteps: [
        { n: '01', t: 'Vous candidatez', d: 'Un formulaire de cinq minutes : votre login 42, vos compétences, vos disponibilités.' },
        { n: '02', t: 'Nous nous rencontrons', d: 'Vingt minutes au campus pour faire le point sur vos compétences et votre disponibilité.' },
        { n: '03', t: 'Vous accédez aux missions', d: 'Chaque nouvelle mission est diffusée aux membres. Vous postulez quand le sujet et le calendrier vous conviennent.' }
      ],
      skillsHave: skills.map(l => ({ label: l, toggle: () => this.setState(s => ({ have: { ...s.have, [l]: !s.have[l] } })), ...sq(!!this.state.have[l], 'var(--nuit)') })),
      skillsWant: skills.map(l => ({ label: l, toggle: () => this.setState(s => ({ want: { ...s.want, [l]: !s.want[l] } })), ...sq(!!this.state.want[l], 'var(--bleu)') })),
      englishLevels: ['Débutant (A1, A2)', 'Intermédiaire (B1, B2)', 'Autonome (C1)', 'Maîtrise (C2)'].map(l => ({ label: l, toggle: () => this.setState({ en: l }), ...sq(this.state.en === l, 'var(--nuit)') })),
      roles: [['Intervenant', 'Réaliser des missions rémunérées'], ['Membre actif', 'Piloter la structure'], ['Les deux', 'Missions et pilotage']].map(([l, sub]) => ({ label: l, sub, pick: () => this.setState({ role: l }), bg: this.state.role === l ? 'var(--nuit)' : 'transparent', fg: this.state.role === l ? 'var(--blanc)' : 'var(--nuit)' })),
      candSent: this.state.candidature === 'reçu', candNotSent: this.state.candidature !== 'reçu',
      candEnCours: this.state.candidature === 'envoi',
      candMessage: this.state.candidature === 'envoi' ? 'Enregistrement en cours…' : this.state.candidature,
      candSubmit: e => this.envoyer(e, 'candidature'),
      sent: this.state.contact === 'reçu', notSent: this.state.contact !== 'reçu',
      contactEnCours: this.state.contact === 'envoi',
      contactMessage: this.state.contact === 'envoi' ? 'Enregistrement en cours…' : this.state.contact,
      submit: e => this.envoyer(e, 'contact'),
      resetForm: () => this.setState({ contact: '', needs: {} })
    };
  }
  render() {
    const v = this.renderVals();
    return <>
<header style={{ position: "sticky", top: "0", zIndex: "20", background: "rgba(246,247,242,.94)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--ligne)" }}>
  <div style={{ maxWidth: "1320px", margin: "0 auto", padding: "14px clamp(20px,5.5vw,88px)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "10px 20px" }}>
    <button onClick={v.goAccueil} aria-label="Accueil" style={{ background: "none", border: "0", cursor: "pointer", padding: "0", display: "flex" }}>
      <Logo variant="blue" height={v.logoH}></Logo>
    </button>
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end", gap: "8px 20px", marginLeft: "auto" }}><nav style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px" }}>
      {v.nav.map(n => <React.Fragment key={n.label}>
        <button onClick={n.go} style={{ background: "none", border: "0", cursor: "pointer", padding: "8px 0 6px", font: "500 14px var(--font-body)", color: n.color, borderBottom: "2px solid " + n.line }} className="lien-navigation">{n.label}</button>
      </React.Fragment>)}
    </nav>
    <Button variant="primary" size="sm" iconEnd="fleche" onClick={v.goContact}>Demander un devis</Button></div>
  </div>
</header>

{/* ACCUEIL */}
{v.isAccueil && <>
<main data-screen-label="Accueil">
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(48px,7vw,104px) clamp(20px,5.5vw,88px) clamp(40px,5vw,72px)", display: "flex", flexWrap: "wrap", gap: "48px 24px", alignItems: "flex-end" }}>
    <div style={{ flex: "7 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "32px", alignItems: "flex-start" }}>
      <SectionLabel rule={true}>Prestations tech à Marseille</SectionLabel>
      <h1 style={{ fontSize: "clamp(40px,6.4vw,92px)", lineHeight: "1", letterSpacing: "-0.035em", textWrap: "balance" }}>Vos projets tech, menés de A à Z par les étudiants de 42 Marseille<span style={{ color: "var(--corail)" }}>.</span></h1>
      <p style={{ maxWidth: "540px", fontSize: "19px", color: "var(--text-body)" }}>Développement logiciel, data et IA, conseil et produit, UI/UX : une seule équipe, de l'idée au produit livré. Un cahier des charges, des jalons validés avec vous et un chef de projet qui vous répond.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
        <Button variant="primary" size="lg" iconEnd="fleche" onClick={v.goContact}>Demander un devis</Button>
        <Button variant="secondary" size="lg" onClick={v.goPrestations}>Découvrir nos expertises</Button>
      </div>
    </div>
    {v.heroSplit && <>
      <div style={{ flex: "4 1 320px", minWidth: "0", minHeight: "clamp(280px,34vw,460px)", background: "var(--grand-bain)", borderRadius: "var(--r-sm)", position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "24px", color: "var(--blanc)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", font: "500 12px var(--font-mono)", letterSpacing: ".18em", textTransform: "uppercase" }}><span>43,2965° N</span><span>5,3698° E</span></div>
        <div style={{ position: "absolute", right: "-40px", bottom: "-30px", opacity: ".28", display: "flex" }}><Mark size={v.markBig} color="#FFFFFF"></Mark></div>
        <div style={{ font: "500 12px var(--font-mono)", letterSpacing: ".18em", textTransform: "uppercase", color: "var(--nuit)" }}>Le grand bain</div>
      </div>
    </>}
  </section>

  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 clamp(20px,5.5vw,88px) clamp(40px,5vw,64px)", display: "flex", flexWrap: "wrap", gap: "28px 40px", alignItems: "flex-start" }}>
    <div style={{ flex: "2 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "14px" }}>
      <span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Ils nous soutiennent</span>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "16px" }}>
        <div style={{ height: "88px", border: "1px solid var(--ligne)", borderRadius: "var(--r-sm)", background: "var(--blanc)", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px 20px" }}><img src="assets/logo-cma-cgm.png" alt="CMA CGM" style={{ display: "block", width: "100%", height: "60px", objectFit: "contain" }} /></div>
        <div style={{ height: "88px", border: "1px solid var(--ligne)", borderRadius: "var(--r-sm)", background: "var(--blanc)", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px 20px" }}><img src="assets/logo-mantu.png" alt="Mantu" style={{ display: "block", width: "100%", height: "60px", objectFit: "contain" }} /></div>
      </div>
    </div>
    <div style={{ flex: "1 1 170px", minWidth: "0", display: "flex", flexDirection: "column", gap: "14px" }}>
      <span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Ils nous confient leurs projets</span>
      <div style={{ height: "88px", border: "1px solid var(--ligne)", borderRadius: "var(--r-sm)", background: "var(--blanc)", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px 20px" }}><img src="assets/logo-hermes-sante.png" alt="Hermes Santé, résidences de retraite médicalisées" style={{ display: "block", width: "100%", height: "60px", objectFit: "contain" }} /></div>
    </div>
  </section>

  <section style={{ maxWidth: "1320px", margin: "0 auto", paddingInline: "clamp(20px,5.5vw,88px)" }}>
    <div className="chiffres-cles">
      <div style={{ padding: "28px 24px 28px 0" }}><Stat value="250" label="Étudiants de 42 Marseille"></Stat></div>
      <div style={{ padding: "28px 24px 28px 0" }}><Stat value="4" label="Expertises : dév logiciel, data et IA, conseil et produit, UI/UX"></Stat></div>
      <div style={{ padding: "28px 24px 28px 0" }}><Stat value="4" label="Missions en 8 mois d'existence"></Stat></div>
    </div>
  </section>

  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(64px,8vw,120px) clamp(20px,5.5vw,88px) 0", display: "flex", flexWrap: "wrap", gap: "32px 24px" }}>
    <div style={{ flex: "1 1 220px", minWidth: "0" }}><SectionLabel number="01">Expertises</SectionLabel></div>
    <div style={{ flex: "3 1 560px", minWidth: "0" }}>
      <h2 style={{ fontSize: "clamp(30px,3.8vw,54px)", lineHeight: "1.05", letterSpacing: "-0.025em", marginBottom: "40px" }}>Quatre expertises, une seule équipe.</h2>
      <div style={{ borderTop: "1.5px solid var(--nuit)" }}>
        <button onClick={v.goPrestations} style={{ width: "100%", textAlign: "left", background: "none", border: "0", borderBottom: "1px solid var(--ligne)", cursor: "pointer", padding: "28px 12px 28px 0", display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "baseline", transition: "background var(--dur-fast),padding var(--dur-base) var(--ease-out)" }} className="expertise-lien">
          <span style={{ flex: "0 0 48px", font: "500 13px var(--font-mono)", color: "var(--bleu)" }}>01</span>
          <span style={{ flex: "1 1 220px", font: "700 clamp(24px,2.6vw,34px)/1.1 var(--font-display)", letterSpacing: "-0.02em", color: "var(--nuit)" }}>Développement logiciel</span>
          <span style={{ flex: "2 1 300px", color: "var(--spectra)", fontSize: "16px" }}>Sites, applications web et mobiles, API et outils internes, livrés documentés.</span>
          <Icon name="fleche" size={v.icon20} color="var(--bleu)"></Icon>
        </button>
        <button onClick={v.goPrestations} style={{ width: "100%", textAlign: "left", background: "none", border: "0", borderBottom: "1px solid var(--ligne)", cursor: "pointer", padding: "28px 12px 28px 0", display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "baseline", transition: "background var(--dur-fast),padding var(--dur-base) var(--ease-out)" }} className="expertise-lien">
          <span style={{ flex: "0 0 48px", font: "500 13px var(--font-mono)", color: "var(--bleu)" }}>02</span>
          <span style={{ flex: "1 1 220px", font: "700 clamp(24px,2.6vw,34px)/1.1 var(--font-display)", letterSpacing: "-0.02em", color: "var(--nuit)" }}>Data et IA</span>
          <span style={{ flex: "2 1 300px", color: "var(--spectra)", fontSize: "16px" }}>Assistants IA, automatisation des tâches répétitives, exploitation de votre data.</span>
          <Icon name="fleche" size={v.icon20} color="var(--bleu)"></Icon>
        </button>
        <button onClick={v.goPrestations} style={{ width: "100%", textAlign: "left", background: "none", border: "0", borderBottom: "1px solid var(--ligne)", cursor: "pointer", padding: "28px 12px 28px 0", display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "baseline", transition: "background var(--dur-fast),padding var(--dur-base) var(--ease-out)" }} className="expertise-lien">
          <span style={{ flex: "0 0 48px", font: "500 13px var(--font-mono)", color: "var(--bleu)" }}>03</span>
          <span style={{ flex: "1 1 220px", font: "700 clamp(24px,2.6vw,34px)/1.1 var(--font-display)", letterSpacing: "-0.02em", color: "var(--nuit)" }}>Conseil et produit</span>
          <span style={{ flex: "2 1 300px", color: "var(--spectra)", fontSize: "16px" }}>Audit technique, cahier des charges, choix d'outils : les bonnes décisions avant d'investir.</span>
          <Icon name="fleche" size={v.icon20} color="var(--bleu)"></Icon>
        </button>
        <button onClick={v.goPrestations} style={{ width: "100%", textAlign: "left", background: "none", border: "0", borderBottom: "1px solid var(--ligne)", cursor: "pointer", padding: "28px 12px 28px 0", display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "baseline", transition: "background var(--dur-fast),padding var(--dur-base) var(--ease-out)" }} className="expertise-lien">
          <span style={{ flex: "0 0 48px", font: "500 13px var(--font-mono)", color: "var(--bleu)" }}>04</span>
          <span style={{ flex: "1 1 220px", font: "700 clamp(24px,2.6vw,34px)/1.1 var(--font-display)", letterSpacing: "-0.02em", color: "var(--nuit)" }}>UI/UX</span>
          <span style={{ flex: "2 1 300px", color: "var(--spectra)", fontSize: "16px" }}>Maquettes, parcours utilisateur, design d'interface : une expérience claire pour vos utilisateurs.</span>
          <Icon name="fleche" size={v.icon20} color="var(--bleu)"></Icon>
        </button>
      </div>
    </div>
  </section>

  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(64px,8vw,120px) clamp(20px,5.5vw,88px) 0", display: "flex", flexWrap: "wrap", gap: "32px 24px" }}>
    <div style={{ flex: "1 1 220px", minWidth: "0" }}><SectionLabel number="02">Pourquoi nous</SectionLabel></div>
    <div style={{ flex: "3 1 560px", minWidth: "0" }}>
      <h2 style={{ fontSize: "clamp(30px,3.8vw,54px)", lineHeight: "1.05", letterSpacing: "-0.025em", marginBottom: "40px", maxWidth: "760px" }}>Des étudiants formés par la pratique, dans un cadre <span className="j42-mark">professionnel</span>.</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: "40px 24px" }}>
        <div style={{ borderTop: "1.5px solid var(--nuit)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <Icon name="dev" size={v.icon28}></Icon>
          <h3 style={{ fontSize: "20px" }}>On apprend en livrant</h3>
          <p style={{ fontSize: "16px", color: "var(--spectra)" }}>À 42, pas de cours magistraux. Nos intervenants apprennent en codant des projets, relus par leurs pairs toute l'année.</p>
        </div>
        <div style={{ borderTop: "1.5px solid var(--nuit)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <Icon name="document" size={v.icon28}></Icon>
          <h3 style={{ fontSize: "20px" }}>Tout est écrit</h3>
          <p style={{ fontSize: "16px", color: "var(--spectra)" }}>Cahier des charges, devis, convention, jalons : avant de signer, vous savez ce qui sera livré, quand et pour combien.</p>
        </div>
        <div style={{ borderTop: "1.5px solid var(--nuit)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <Icon name="client" size={v.icon28}></Icon>
          <h3 style={{ fontSize: "20px" }}>Un budget maîtrisé</h3>
          <p style={{ fontSize: "16px", color: "var(--spectra)" }}>La JEH (Journée d'Étude Homme) est encadrée par une fourchette allant généralement de 80&nbsp;€ à 450&nbsp;€ HT par journée. Le montant exact figure sur votre devis, avant toute signature.</p>
        </div>
      </div>
    </div>
  </section>

</main>
</>}

{/* PRESTATIONS */}
{v.isPrestations && <>
<main data-screen-label="Prestations">
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(48px,7vw,104px) clamp(20px,5.5vw,88px) clamp(40px,5vw,64px)", display: "flex", flexDirection: "column", gap: "28px", alignItems: "flex-start" }}>
    <SectionLabel rule={true}>Expertises</SectionLabel>
    <h1 style={{ fontSize: "clamp(40px,6vw,84px)", lineHeight: "1", letterSpacing: "-0.035em", maxWidth: "980px" }}>Quatre expertises pour faire avancer vos projets<span style={{ color: "var(--corail)" }}>.</span></h1>
    <p style={{ maxWidth: "560px", fontSize: "19px" }}>Votre besoin ne rentre dans aucune case ? Écrivez-nous quand même. Nous vous dirons franchement si nous savons le faire.</p>
  </section>

  <section style={{ maxWidth: "1320px", margin: "0 auto", paddingInline: "clamp(20px,5.5vw,88px)" }}>
    <div style={{ borderTop: "1.5px solid var(--nuit)", padding: "40px 0 56px", display: "flex", flexWrap: "wrap", gap: "28px 24px" }}>
      <div style={{ flex: "1 1 220px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
        <span style={{ font: "500 13px var(--font-mono)", color: "var(--bleu)" }}>01</span>
        <Icon name="dev" size={v.icon40}></Icon>
      </div>
      <div style={{ flex: "3 1 560px", minWidth: "0" }}>
        <h2 style={{ fontSize: "clamp(30px,3.8vw,54px)", lineHeight: "1.05", letterSpacing: "-0.025em", marginBottom: "16px" }}>Développement logiciel</h2>
        <p style={{ maxWidth: "560px", marginBottom: "32px" }}>Du site vitrine à l'outil métier. Nous livrons du code relu, documenté, que vous pourrez faire évoluer sans nous.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "0 24px" }}>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Sites web</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Vitrine, e-commerce, refonte d'un site existant.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Applications web</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Plateformes, espaces clients, outils de gestion.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Applications mobiles</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>iOS et Android, à partir d'une seule base de code.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>API et outils internes</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Connecter vos logiciels, automatiser un tableur devenu ingérable.</p></div>
        </div>
      </div>
    </div>
    <div style={{ borderTop: "1.5px solid var(--nuit)", padding: "40px 0 56px", display: "flex", flexWrap: "wrap", gap: "28px 24px" }}>
      <div style={{ flex: "1 1 220px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
        <span style={{ font: "500 13px var(--font-mono)", color: "var(--bleu)" }}>02</span>
        <Icon name="ia" size={v.icon40}></Icon>
      </div>
      <div style={{ flex: "3 1 560px", minWidth: "0" }}>
        <h2 style={{ fontSize: "clamp(30px,3.8vw,54px)", lineHeight: "1.05", letterSpacing: "-0.025em", marginBottom: "16px" }}>Data et IA</h2>
        <p style={{ maxWidth: "560px", marginBottom: "32px" }}>Nous partons de vos problématiques, pas de la technologie. Parfois un script suffit, et nous vous le dirons.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "0 24px" }}>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Assistants conversationnels</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Branchés sur vos documents et vos procédures.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Automatisation</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Tri d'e-mails, saisie, génération de comptes rendus.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Analyse de la data</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Tableaux de bord, prévisions, nettoyage de bases.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Prototypes</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Tester une idée en quelques semaines avant d'investir.</p></div>
        </div>
      </div>
    </div>
    <div style={{ borderTop: "1.5px solid var(--nuit)", padding: "40px 0 56px", display: "flex", flexWrap: "wrap", gap: "28px 24px" }}>
      <div style={{ flex: "1 1 220px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
        <span style={{ font: "500 13px var(--font-mono)", color: "var(--bleu)" }}>03</span>
        <Icon name="conseil" size={v.icon40}></Icon>
      </div>
      <div style={{ flex: "3 1 560px", minWidth: "0" }}>
        <h2 style={{ fontSize: "clamp(30px,3.8vw,54px)", lineHeight: "1.05", letterSpacing: "-0.025em", marginBottom: "16px" }}>Conseil et produit</h2>
        <p style={{ maxWidth: "560px", marginBottom: "32px" }}>Un regard extérieur pour sécuriser vos choix, avant de signer avec un prestataire ou de lancer un chantier.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "0 24px" }}>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Audit technique</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>État d'un site ou d'une application, points à corriger en priorité.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Cahier des charges</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Formaliser votre besoin pour consulter des prestataires sur une base claire.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Choix d'outils</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Comparer des solutions selon votre budget et votre équipe.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Sécurité</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Revue des bonnes pratiques, sensibilisation de vos équipes.</p></div>
        </div>
      </div>
    </div>
    <div style={{ borderTop: "1.5px solid var(--nuit)", padding: "40px 0 56px", display: "flex", flexWrap: "wrap", gap: "28px 24px" }}>
      <div style={{ flex: "1 1 220px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
        <span style={{ font: "500 13px var(--font-mono)", color: "var(--bleu)" }}>04</span>
        <Icon name="process" size={v.icon40}></Icon>
      </div>
      <div style={{ flex: "3 1 560px", minWidth: "0" }}>
        <h2 style={{ fontSize: "clamp(30px,3.8vw,54px)", lineHeight: "1.05", letterSpacing: "-0.025em", marginBottom: "16px" }}>UI/UX</h2>
        <p style={{ maxWidth: "560px", marginBottom: "32px" }}>Des interfaces pensées pour vos utilisateurs, validées en maquette avant d'être développées.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "0 24px" }}>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Maquettes et prototypes</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Des écrans cliquables pour valider une idée avant d'écrire du code.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Parcours utilisateur</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Repérer où vos utilisateurs bloquent, et pourquoi.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Design d'interface</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Une interface claire, cohérente avec votre marque.</p></div>
          <div style={{ borderTop: "1px solid var(--ligne)", padding: "16px 0" }}><h3 style={{ fontSize: "17px", marginBottom: "4px" }}>Design system</h3><p style={{ fontSize: "15px", color: "var(--spectra)" }}>Des composants et des règles pour garder un produit homogène.</p></div>
        </div>
      </div>
    </div>
  </section>
</main>
</>}

{/* RÉALISATIONS */}
{v.isRealisations && <>
<main data-screen-label="Réalisations">
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(48px,7vw,104px) clamp(20px,5.5vw,88px) 40px", display: "flex", flexDirection: "column", gap: "28px", alignItems: "flex-start" }}>
    <SectionLabel rule={true}>Réalisations</SectionLabel>
    <h1 style={{ fontSize: "clamp(40px,6vw,84px)", lineHeight: "1", letterSpacing: "-0.035em", maxWidth: "900px" }}>Des exemples de missions que nous menons<span style={{ color: "var(--corail)" }}>.</span></h1>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
      {v.filters.map(f => <React.Fragment key={f.label}>
        <button onClick={f.pick} style={{ cursor: "pointer", padding: "9px 18px", borderRadius: "999px", border: "1.5px solid var(--nuit)", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", background: f.bg, color: f.fg }}>{f.label}</button>
      </React.Fragment>)}
    </div>
  </section>
  <section style={{ maxWidth: "1320px", margin: "0 auto", paddingInline: "clamp(20px,5.5vw,88px)", display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: "48px 24px" }}>
    {v.projects.map(p => <React.Fragment key={p.title}>
      <article style={{ display: "flex", flexDirection: "column", gap: "14px", borderTop: "1.5px solid var(--nuit)", paddingTop: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase" }}><span style={{ color: "var(--bleu)" }}>{p.num} · {p.cat}</span><span style={{ color: "var(--spectra)" }}>Exemple</span></div>
        <div style={{ aspectRatio: "4/3", borderRadius: "var(--r-sm)", background: "repeating-linear-gradient(135deg,var(--bleu-50) 0 10px,var(--sel) 10px 20px)", border: "1px solid var(--ligne)", display: "grid", placeItems: "center", font: "500 11px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Capture du projet</div>
        <h3 style={{ fontSize: "22px", letterSpacing: "-0.01em" }}>{p.title}</h3>
        <p style={{ fontSize: "15px", color: "var(--spectra)" }}>{p.desc}</p>
        <div style={{ font: "500 12px var(--font-mono)", color: "var(--nuit)" }}>{p.meta}</div>
      </article>
    </React.Fragment>)}
  </section>
</main>
</>}

{/* MÉTHODE */}
{v.isMethode && <>
<main data-screen-label="Méthode">
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(48px,7vw,104px) clamp(20px,5.5vw,88px) clamp(40px,5vw,64px)", display: "flex", flexDirection: "column", gap: "28px", alignItems: "flex-start" }}>
    <SectionLabel rule={true}>Méthode</SectionLabel>
    <h1 style={{ fontSize: "clamp(40px,6vw,84px)", lineHeight: "1", letterSpacing: "-0.035em", maxWidth: "980px" }}>Du premier message à la livraison, en cinq étapes<span style={{ color: "var(--corail)" }}>.</span></h1>
  </section>
  <section style={{ maxWidth: "1320px", margin: "0 auto", paddingInline: "clamp(20px,5.5vw,88px)" }}>
    <div style={{ borderTop: "1.5px solid var(--nuit)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", alignItems: "baseline", padding: "32px 0", borderBottom: "1px solid var(--ligne)" }}><span style={{ flex: "1 1 140px", font: "700 clamp(48px,6vw,80px)/1 var(--font-display)", letterSpacing: "-0.04em", color: "var(--bleu)" }}>1</span><h2 style={{ flex: "2 1 260px", fontSize: "clamp(22px,2.4vw,30px)" }}>Premier échange</h2><p style={{ flex: "3 1 340px", fontSize: "16px", color: "var(--spectra)" }}>Décrivez votre besoin, par formulaire ou en visio. Nous vous répondons sous 48 h. Cet échange est gratuit et sans engagement.</p></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", alignItems: "baseline", padding: "32px 0", borderBottom: "1px solid var(--ligne)" }}><span style={{ flex: "1 1 140px", font: "700 clamp(48px,6vw,80px)/1 var(--font-display)", letterSpacing: "-0.04em", color: "var(--bleu)" }}>2</span><h2 style={{ flex: "2 1 260px", fontSize: "clamp(22px,2.4vw,30px)" }}>Cadrage</h2><p style={{ flex: "3 1 340px", fontSize: "16px", color: "var(--spectra)" }}>Votre chef de projet rédige avec vous le cahier des charges : périmètre, livrables, délais. Rien ne démarre avant votre validation.</p></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", alignItems: "baseline", padding: "32px 0", borderBottom: "1px solid var(--ligne)" }}><span style={{ flex: "1 1 140px", font: "700 clamp(48px,6vw,80px)/1 var(--font-display)", letterSpacing: "-0.04em", color: "var(--bleu)" }}>3</span><h2 style={{ flex: "2 1 260px", fontSize: "clamp(22px,2.4vw,30px)" }}>Devis et convention</h2><p style={{ flex: "3 1 340px", fontSize: "16px", color: "var(--spectra)" }}>Vous recevez un devis détaillé et une convention d'étude. Nous constituons l'équipe selon les compétences que demande votre projet.</p></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", alignItems: "baseline", padding: "32px 0", borderBottom: "1px solid var(--ligne)" }}><span style={{ flex: "1 1 140px", font: "700 clamp(48px,6vw,80px)/1 var(--font-display)", letterSpacing: "-0.04em", color: "var(--bleu)" }}>4</span><h2 style={{ flex: "2 1 260px", fontSize: "clamp(22px,2.4vw,30px)" }}>Réalisation par jalons</h2><p style={{ flex: "3 1 340px", fontSize: "16px", color: "var(--spectra)" }}>Le projet avance par étapes courtes. À chaque jalon : une démonstration, puis votre validation avant d'aller plus loin.</p></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", alignItems: "baseline", padding: "32px 0", borderBottom: "1px solid var(--ligne)" }}><span style={{ flex: "1 1 140px", font: "700 clamp(48px,6vw,80px)/1 var(--font-display)", letterSpacing: "-0.04em", color: "var(--bleu)" }}>5</span><h2 style={{ flex: "2 1 260px", fontSize: "clamp(22px,2.4vw,30px)" }}>Livraison et suivi</h2><p style={{ flex: "3 1 340px", fontSize: "16px", color: "var(--spectra)" }}>Vous récupérez le code, la documentation et les accès. Nous restons joignables après la recette pour corriger ce qui doit l'être.</p></div>
    </div>
  </section>
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(64px,8vw,120px) clamp(20px,5.5vw,88px) 0", display: "flex", flexWrap: "wrap", gap: "32px 24px" }}>
    <div style={{ flex: "1 1 220px", minWidth: "0" }}><SectionLabel>Questions fréquentes</SectionLabel></div>
    <div style={{ flex: "3 1 560px", minWidth: "0", borderTop: "1.5px solid var(--nuit)" }}>
      <details style={{ borderBottom: "1px solid var(--ligne)", padding: "22px 0" }}><summary style={{ display: "flex", justifyContent: "space-between", gap: "16px", font: "700 20px var(--font-display)", color: "var(--nuit)" }}>Combien coûte une mission ?<span style={{ font: "500 20px var(--font-mono)", color: "var(--bleu)" }}>+</span></summary><p style={{ marginTop: "12px", maxWidth: "640px", fontSize: "16px", color: "var(--spectra)" }}>Le prix dépend du nombre de jours de travail (JEH) estimés au cadrage. Vous le connaissez avant de signer, et il ne change pas sans avenant.</p></details>
      <details style={{ borderBottom: "1px solid var(--ligne)", padding: "22px 0" }}><summary style={{ display: "flex", justifyContent: "space-between", gap: "16px", font: "700 20px var(--font-display)", color: "var(--nuit)" }}>Qui travaille sur mon projet ?<span style={{ font: "500 20px var(--font-mono)", color: "var(--bleu)" }}>+</span></summary><p style={{ marginTop: "12px", maxWidth: "640px", fontSize: "16px", color: "var(--spectra)" }}>Des étudiants de 42 Marseille, choisis pour la mission. Un chef de projet de l'association suit le dossier et reste votre interlocuteur unique, du début à la fin.</p></details>
      <details style={{ borderBottom: "1px solid var(--ligne)", padding: "22px 0" }}><summary style={{ display: "flex", justifyContent: "space-between", gap: "16px", font: "700 20px var(--font-display)", color: "var(--nuit)" }}>À qui appartient le code ?<span style={{ font: "500 20px var(--font-mono)", color: "var(--bleu)" }}>+</span></summary><p style={{ marginTop: "12px", maxWidth: "640px", fontSize: "16px", color: "var(--spectra)" }}>À vous. La cession des droits est prévue dans la convention, et les sources vous sont remises à la livraison.</p></details>
      <details style={{ borderBottom: "1px solid var(--ligne)", padding: "22px 0" }}><summary style={{ display: "flex", justifyContent: "space-between", gap: "16px", font: "700 20px var(--font-display)", color: "var(--nuit)" }}>Quels délais prévoir ?<span style={{ font: "500 20px var(--font-mono)", color: "var(--bleu)" }}>+</span></summary><p style={{ marginTop: "12px", maxWidth: "640px", fontSize: "16px", color: "var(--spectra)" }}>Quelques semaines pour un site vitrine, plusieurs mois pour une application. Le calendrier est fixé au cadrage, jalon par jalon.</p></details>
      <details style={{ borderBottom: "1px solid var(--ligne)", padding: "22px 0" }}><summary style={{ display: "flex", justifyContent: "space-between", gap: "16px", font: "700 20px var(--font-display)", color: "var(--nuit)" }}>Et mes données ?<span style={{ font: "500 20px var(--font-mono)", color: "var(--bleu)" }}>+</span></summary><p style={{ marginTop: "12px", maxWidth: "640px", fontSize: "16px", color: "var(--spectra)" }}>La convention comprend une clause de confidentialité. Le traitement des données personnelles est cadré avant le démarrage, conformément au RGPD.</p></details>
    </div>
  </section>
</main>
</>}

{/* ASSOCIATION */}
{v.isAssociation && <>
<main data-screen-label="L'association">
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(48px,7vw,104px) clamp(20px,5.5vw,88px) clamp(40px,5vw,64px)", display: "flex", flexDirection: "column", gap: "28px", alignItems: "flex-start" }}>
    <SectionLabel rule={true}>L'association</SectionLabel>
    <h1 style={{ fontSize: "clamp(40px,6vw,84px)", lineHeight: "1", letterSpacing: "-0.035em", maxWidth: "980px" }}>Transformez les compétences de nos étudiants en leviers de croissance<span style={{ color: "var(--corail)" }}>.</span></h1>
  </section>
  <section style={{ maxWidth: "1320px", margin: "0 auto", paddingInline: "clamp(20px,5.5vw,88px)", display: "flex", flexWrap: "wrap", gap: "32px 24px" }}>
    <div style={{ flex: "5 1 340px", minWidth: "0", aspectRatio: "4/3", borderRadius: "var(--r-sm)", border: "1px solid var(--ligne)", background: "repeating-linear-gradient(135deg,var(--bleu-50) 0 10px,var(--sel) 10px 20px)", display: "grid", placeItems: "center", font: "500 11px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Photo de l'équipe au campus</div>
    <div style={{ flex: "6 1 400px", minWidth: "0", display: "flex", flexDirection: "column", gap: "20px", paddingLeft: "clamp(0px,2vw,24px)" }}>
      <p style={{ font: "500 clamp(20px,2vw,26px)/1.35 var(--font-display)", color: "var(--nuit)" }}>J42 Marseille met les compétences des étudiants de l'école 42 Marseille au service des entreprises et des associations.</p>
      <p>Le campus a ouvert en novembre 2025. Quelques mois plus tard, nous avons monté l'association pour une raison simple : travailler sur de vrais projets, avec de vrais clients, sans attendre la fin du cursus.</p>
      <p>Les entreprises et associations de la région y trouvent une équipe engagée, à un tarif accessible. Les étudiants, eux, y gagnent une première expérience professionnelle.</p>
    </div>
  </section>
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(64px,8vw,120px) clamp(20px,5.5vw,88px) 0", display: "flex", flexWrap: "wrap", gap: "32px 24px" }}>
    <div style={{ flex: "1 1 220px", minWidth: "0" }}><SectionLabel number="01">Valeurs</SectionLabel></div>
    <div style={{ flex: "3 1 560px", minWidth: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: "40px 24px" }}>
      <div style={{ borderTop: "1.5px solid var(--nuit)", paddingTop: "20px" }}><h3 style={{ fontSize: "clamp(26px,2.6vw,34px)", letterSpacing: "-0.02em", marginBottom: "10px" }}>Innovation</h3><p style={{ fontSize: "16px", color: "var(--spectra)" }}>Nous testons les outils récents sur nos propres projets avant de vous les recommander.</p></div>
      <div style={{ borderTop: "1.5px solid var(--nuit)", paddingTop: "20px" }}><h3 style={{ fontSize: "clamp(26px,2.6vw,34px)", letterSpacing: "-0.02em", marginBottom: "10px" }}>Audace</h3><p style={{ fontSize: "16px", color: "var(--spectra)" }}>Une équipe qui part de zéro n'a pas d'habitudes à défendre. Elle choisit la solution adaptée, pas la plus familière.</p></div>
      <div style={{ borderTop: "1.5px solid var(--nuit)", paddingTop: "20px" }}><h3 style={{ fontSize: "clamp(26px,2.6vw,34px)", letterSpacing: "-0.02em", marginBottom: "10px" }}>Collaboration</h3><p style={{ fontSize: "16px", color: "var(--spectra)" }}>À 42, on apprend en se relisant les uns les autres. Nous travaillons avec vous de la même façon.</p></div>
    </div>
  </section>
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(64px,8vw,120px) clamp(20px,5.5vw,88px) 0", display: "flex", flexWrap: "wrap", gap: "32px 24px" }}>
    <div style={{ flex: "1 1 220px", minWidth: "0" }}><SectionLabel number="02">Le bureau</SectionLabel></div>
    <div style={{ flex: "3 1 560px", minWidth: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "32px 24px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}><div style={{ aspectRatio: "4/5", borderRadius: "var(--r-sm)", border: "1px solid var(--ligne)", background: "repeating-linear-gradient(135deg,var(--bleu-50) 0 10px,var(--sel) 10px 20px)", display: "grid", placeItems: "center", font: "500 11px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Portrait</div><div style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--bleu)" }}>Présidence</div><h3 style={{ fontSize: "19px" }}>Prénom Nom</h3></div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}><div style={{ aspectRatio: "4/5", borderRadius: "var(--r-sm)", border: "1px solid var(--ligne)", background: "repeating-linear-gradient(135deg,var(--bleu-50) 0 10px,var(--sel) 10px 20px)", display: "grid", placeItems: "center", font: "500 11px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Portrait</div><div style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--bleu)" }}>Vice-présidence</div><h3 style={{ fontSize: "19px" }}>Prénom Nom</h3></div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}><div style={{ aspectRatio: "4/5", borderRadius: "var(--r-sm)", border: "1px solid var(--ligne)", background: "repeating-linear-gradient(135deg,var(--bleu-50) 0 10px,var(--sel) 10px 20px)", display: "grid", placeItems: "center", font: "500 11px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Portrait</div><div style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--bleu)" }}>Trésorerie</div><h3 style={{ fontSize: "19px" }}>Prénom Nom</h3></div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}><div style={{ aspectRatio: "4/5", borderRadius: "var(--r-sm)", border: "1px solid var(--ligne)", background: "repeating-linear-gradient(135deg,var(--bleu-50) 0 10px,var(--sel) 10px 20px)", display: "grid", placeItems: "center", font: "500 11px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Portrait</div><div style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--bleu)" }}>Secrétariat</div><h3 style={{ fontSize: "19px" }}>Prénom Nom</h3></div>
    </div>
  </section>
</main>
</>}

{/* ÉTUDIANTS */}
{v.isEtudiants && <>
<main data-screen-label="Étudiants">
  <section style={{ background: "var(--corail)" }}>
    <div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 clamp(20px,5.5vw,88px)", display: "flex", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 240px", minWidth: "0", padding: "clamp(48px,6vw,96px) 32px 0 0", borderRight: "1px solid rgba(10,36,64,.18)" }}><span style={{ font: "600 12px var(--font-display)", letterSpacing: ".2em", textTransform: "uppercase", color: "var(--nuit)" }}>Étudiants de 42 Marseille</span></div>
      <div style={{ flex: "3 1 560px", minWidth: "0", padding: "clamp(48px,6vw,96px) 0 clamp(48px,6vw,96px) clamp(0px,4vw,56px)", display: "flex", flexDirection: "column", gap: "28px", alignItems: "flex-start" }}>
        <h1 style={{ fontSize: "clamp(40px,5.6vw,80px)", lineHeight: "1", letterSpacing: "-0.035em", color: "var(--nuit)", textWrap: "balance" }}>Des missions rémunérées, pour de vrais clients.</h1>
        <p style={{ maxWidth: "580px", fontSize: "19px", color: "var(--nuit)" }}>Deux façons de rejoindre l'équipe : réaliser des missions rémunérées, ou piloter la structure avec nous (prospection, gestion de projet, trésorerie).</p>
        <button onClick={v.goCandidature} style={{ cursor: "pointer", border: "0", background: "var(--nuit)", color: "var(--blanc)", padding: "18px 30px", font: "600 14px var(--font-display)", letterSpacing: ".12em", textTransform: "uppercase" }} className="bouton-nuit">Déposer ma candidature</button>
      </div>
    </div>
  </section>
  <section>
    <div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 clamp(20px,5.5vw,88px)", display: "flex", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 240px", minWidth: "0", padding: "clamp(48px,6vw,96px) 32px 0 0", borderRight: "1px solid rgba(10,36,64,.18)" }}><span style={{ font: "600 12px var(--font-display)", letterSpacing: ".2em", textTransform: "uppercase", color: "var(--nuit)" }}>Deux rôles</span></div>
      <div style={{ flex: "3 1 560px", minWidth: "0", padding: "clamp(48px,6vw,96px) 0 clamp(48px,6vw,96px) clamp(0px,4vw,56px)", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}>
        <div style={{ border: "1px solid var(--ligne)", padding: "32px", display: "flex", flexDirection: "column", gap: "14px" }}><span style={{ fontSize: "16px", color: "var(--spectra)" }}>Intervenant</span><h3 style={{ fontSize: "21px", letterSpacing: "-0.01em" }}>Réaliser des missions</h3><p style={{ fontSize: "16px", color: "var(--nuit)" }}>Choisissez les missions qui vous intéressent. Vous êtes rémunéré, encadré par un chef de projet, et vous ajoutez une référence client à votre parcours.</p></div>
        <div style={{ border: "1px solid var(--ligne)", marginLeft: "-1px", padding: "32px", display: "flex", flexDirection: "column", gap: "14px" }}><span style={{ fontSize: "16px", color: "var(--spectra)" }}>Membre actif</span><h3 style={{ fontSize: "21px", letterSpacing: "-0.01em" }}>Faire grandir la structure</h3><p style={{ fontSize: "16px", color: "var(--nuit)" }}>Prospection, gestion de projet, communication, trésorerie. Un engagement bénévole qui vous apprend à piloter une structure.</p></div>
      </div>
    </div>
  </section>
  <section style={{ background: "var(--aero)" }}>
    <div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 clamp(20px,5.5vw,88px)", display: "flex", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 240px", minWidth: "0", padding: "clamp(48px,6vw,96px) 32px 0 0", borderRight: "1px solid rgba(10,36,64,.18)" }}><span style={{ font: "600 12px var(--font-display)", letterSpacing: ".2em", textTransform: "uppercase", color: "var(--nuit)" }}>Comment ça se passe</span></div>
      <div style={{ flex: "3 1 560px", minWidth: "0", padding: "clamp(48px,6vw,96px) 0 clamp(48px,6vw,96px) clamp(0px,4vw,56px)", display: "flex", flexDirection: "column" }}>
        {v.etuSteps.map(st => <React.Fragment key={st.n}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 32px", alignItems: "baseline", padding: "32px 0", borderBottom: "1px solid rgba(10,36,64,.18)" }}><span style={{ flex: "0 0 48px", font: "500 14px var(--font-mono)", color: "var(--nuit)" }}>{st.n}</span><h3 style={{ flex: "1 1 240px", fontSize: "clamp(26px,2.6vw,36px)", letterSpacing: "-0.02em", lineHeight: "1.1" }}>{st.t}</h3><p style={{ flex: "1.3 1 280px", fontSize: "17px", color: "var(--nuit)" }}>{st.d}</p></div>
        </React.Fragment>)}
        <button onClick={v.goCandidature} style={{ alignSelf: "flex-end", marginTop: "40px", cursor: "pointer", border: "0", background: "var(--nuit)", color: "var(--blanc)", padding: "18px 30px", font: "600 14px var(--font-display)", letterSpacing: ".12em", textTransform: "uppercase" }} className="bouton-nuit">Déposer ma candidature</button>
      </div>
    </div>
  </section>
</main>
</>}

{/* CANDIDATURE */}
{v.isCandidature && <>
<main data-screen-label="Candidature">
  <section>
    <div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 clamp(20px,5.5vw,88px)", display: "flex", flexWrap: "wrap" }}>
      <aside style={{ flex: "1 1 240px", minWidth: "0", padding: "clamp(48px,6vw,96px) 32px 0 0", borderRight: "1px solid rgba(10,36,64,.18)" }}>
        <div style={{ position: "sticky", top: "110px", display: "flex", flexDirection: "column", gap: "20px", alignItems: "flex-start", fontSize: "16px" }}>
          <button onClick={v.goEtudiants} style={{ cursor: "pointer", background: "none", border: "0", padding: "0 0 2px", borderBottom: "1.5px solid var(--nuit)", font: "600 15px var(--font-body)", color: "var(--nuit)" }} className="lien-souligne">Retour à la page étudiants</button>
          <span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)", marginTop: "8px" }}>Après l'envoi</span>
          <p>Nous étudions votre candidature sous 7&nbsp;jours.</p>
          <p>Nous vous proposons un échange de vingt minutes au campus.</p>
          <p>Vous réglez la cotisation (10&nbsp;€ par an) et accédez aux missions.</p>
          <p style={{ marginTop: "12px" }}>Une question&nbsp;? Passez au campus ou écrivez à junior42marseille@gmail.com.</p>
        </div>
      </aside>
      <div style={{ flex: "3 1 560px", minWidth: "0", padding: "clamp(48px,6vw,96px) 0 clamp(48px,6vw,96px) clamp(0px,4vw,56px)", maxWidth: "860px" }}>
        {v.candNotSent && <>
        <form onSubmit={v.candSubmit} style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
          <input type="text" name="site_web" hidden autoComplete="off" tabIndex="-1" aria-hidden="true" />
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <h1 style={{ fontSize: "clamp(40px,5vw,68px)", lineHeight: "1", letterSpacing: "-0.035em" }}>Rejoindre J42 Marseille.</h1>
            <p style={{ maxWidth: "560px", fontSize: "18px" }}>Travaillez sur des projets réels et développez des compétences que les recruteurs remarquent. Pas besoin d'être expert&nbsp;: la curiosité et l'envie d'apprendre comptent autant que la technique.</p>
          </div>
          <div style={{ borderTop: "1px solid var(--ligne)", paddingTop: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>
            <h2 style={{ fontSize: "21px", letterSpacing: "-0.01em" }}>Qui êtes-vous&nbsp;?</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "24px" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Prénom<input name="prenom" type="text" placeholder="Camille" required autoComplete="given-name" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }} className="champ-souligne" /></label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Nom<input name="nom" type="text" placeholder="Durand" required autoComplete="family-name" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }} className="champ-souligne" /></label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Login 42<input name="login42" type="text" placeholder="cdurand" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }} className="champ-souligne" /></label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>E-mail<input name="email" type="email" placeholder="vous@student.42.fr" required autoComplete="email" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }} className="champ-souligne" /></label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Où en êtes-vous&nbsp;?<select name="avancement" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }}><option value="">Choisir</option><option>Tronc commun, milestone 0 à 2</option><option>Tronc commun, milestone 3 à 4</option><option>Tronc commun, milestone 5 à 6</option><option>Spécialisation</option></select></label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Statut<select name="statut" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }}><option value="">Choisir</option><option>Sans statut juridique</option><option>Micro-entrepreneur</option><option>En cours de création</option></select></label>
            </div>
          </div>
          <div style={{ borderTop: "1px solid var(--ligne)", paddingTop: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>
            <h2 style={{ fontSize: "21px", letterSpacing: "-0.01em" }}>Vos liens</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "24px" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Portfolio (si vous en avez un)<input name="portfolio" type="url" placeholder="https://…" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }} className="champ-souligne" /></label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>LinkedIn<input name="linkedin" type="text" placeholder="https://linkedin.com/in/…" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }} className="champ-souligne" /></label>
            </div>
          </div>
          <div style={{ borderTop: "1px solid var(--ligne)", paddingTop: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>
            <h2 style={{ fontSize: "21px", letterSpacing: "-0.01em" }}>Vos compétences techniques</h2>
            <p style={{ fontSize: "16px" }}>Ce que vous maîtrisez déjà</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{v.skillsHave.map(c => <React.Fragment key={c.label}><button type="button" onClick={c.toggle} style={{ cursor: "pointer", padding: "9px 14px", border: "1.5px solid " + c.bd, font: "500 15px var(--font-body)", background: c.bg, color: c.fg }}>{c.label}</button></React.Fragment>)}</div>
            <p style={{ fontSize: "16px" }}>Ce que vous voulez apprendre ou approfondir</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{v.skillsWant.map(c => <React.Fragment key={c.label}><button type="button" onClick={c.toggle} style={{ cursor: "pointer", padding: "9px 14px", border: "1.5px solid " + c.bd, font: "500 15px var(--font-body)", background: c.bg, color: c.fg }}>{c.label}</button></React.Fragment>)}</div>
          </div>
          <div style={{ borderTop: "1px solid var(--ligne)", paddingTop: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>
            <h2 style={{ fontSize: "21px", letterSpacing: "-0.01em" }}>Autres compétences</h2>
            <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Hors tech, projets personnels, hackathons<textarea name="autresCompetences" rows="3" placeholder="Vidéo, réseaux sociaux, documentation, un hackathon…" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%", resize: "vertical" }} className="champ-souligne"></textarea></label>
            <span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Niveau d'anglais</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{v.englishLevels.map(c => <React.Fragment key={c.label}><button type="button" onClick={c.toggle} style={{ cursor: "pointer", padding: "9px 14px", border: "1.5px solid " + c.bd, font: "500 15px var(--font-body)", background: c.bg, color: c.fg }}>{c.label}</button></React.Fragment>)}</div>
            <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Certification d'anglais (facultatif)<input name="certificationAnglais" type="text" placeholder="TOEIC 850, IELTS 7…" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }} className="champ-souligne" /></label>
          </div>
          <div style={{ borderTop: "1px solid var(--ligne)", paddingTop: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>
            <h2 style={{ fontSize: "21px", letterSpacing: "-0.01em" }}>Compétences humaines</h2>
            <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Celles que vous voulez mettre en avant<input name="competencesHumaines" type="text" placeholder="Pédagogie, organisation, prise de parole…" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }} className="champ-souligne" /></label>
          </div>
          <div style={{ borderTop: "1px solid var(--ligne)", paddingTop: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>
            <h2 style={{ fontSize: "21px", letterSpacing: "-0.01em" }}>Votre engagement</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: "10px" }}>
              {v.roles.map(r => <React.Fragment key={r.label}><button type="button" onClick={r.pick} style={{ cursor: "pointer", textAlign: "left", padding: "16px", border: "1.5px solid var(--nuit)", background: r.bg, color: r.fg, display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ font: "700 16px var(--font-display)" }}>{r.label}</span><span style={{ fontSize: "14px" }}>{r.sub}</span></button></React.Fragment>)}
            </div>
            <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Votre rythme souhaité<select name="rythme" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", width: "100%" }}><option value="">Choisir</option><option>Quelques heures par semaine</option><option>Une à deux journées par semaine</option><option>Ponctuellement, selon les missions</option></select></label>
          </div>
          <div style={{ borderTop: "1px solid var(--ligne)", paddingTop: "32px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <label style={{ display: "flex", gap: "12px", alignItems: "flex-start", fontSize: "16px", cursor: "pointer" }}><input name="adhesionAcceptee" type="checkbox" required style={{ marginTop: "4px", width: "18px", height: "18px", accentColor: "var(--bleu)" }} />J'ai compris que l'adhésion coûte 10&nbsp;€ par an et j'accepte les statuts de l'association.</label>
            <label style={{ display: "flex", gap: "12px", alignItems: "flex-start", fontSize: "16px", cursor: "pointer" }}><input name="consentementCmaCgm" type="checkbox" style={{ marginTop: "4px", width: "18px", height: "18px", accentColor: "var(--bleu)" }} />J'accepte que mon profil soit transmis à CMA CGM, partenaire de l'association (facultatif).</label>
            <p style={{ fontSize: "14px", color: "var(--spectra)", maxWidth: "620px" }}>Ces informations servent uniquement à votre adhésion à J42 Marseille. Elles sont conservées 3&nbsp;ans à compter de l'adhésion. Vous pouvez demander leur modification ou leur suppression à tout moment en écrivant à junior42marseille@gmail.com.</p>
            <p role="status" aria-live="polite" style={{ fontSize: "14px" }}>{v.candMessage}</p>
            <button type="submit" disabled={v.candEnCours} style={{ alignSelf: "flex-end", cursor: "pointer", border: "0", background: "var(--bleu)", color: "var(--blanc)", padding: "18px 30px", font: "600 14px var(--font-display)", letterSpacing: ".12em", textTransform: "uppercase" }} className="bouton-bleu">Envoyer ma candidature</button>
          </div>
        </form>
        </>}
        {v.candSent && <>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px", alignItems: "flex-start" }}>
            <Tag tone="ok" icon="valide">Candidature enregistrée</Tag>
            <h1 style={{ fontSize: "clamp(36px,4.4vw,60px)", lineHeight: "1", letterSpacing: "-0.03em" }}>Merci, c'est bien reçu.</h1>
            <p style={{ maxWidth: "520px", fontSize: "18px" }}>{this.state.candidatureLocal ? 'Votre candidature est enregistrée sur cet ordinateur.' : 'Nous étudions votre candidature sous 7 jours, puis nous vous proposons un échange de vingt minutes au campus.'}</p>
            <button onClick={v.goEtudiants} style={{ cursor: "pointer", background: "none", border: "0", padding: "0 0 2px", borderBottom: "1.5px solid var(--nuit)", font: "600 15px var(--font-body)", color: "var(--nuit)" }}>Retour à la page étudiants</button>
          </div>
        </>}
      </div>
    </div>
  </section>
</main>
</>}

{/* CONTACT */}
{v.isContact && <>
<main data-screen-label="Contact">
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(48px,7vw,104px) clamp(20px,5.5vw,88px) 0", display: "flex", flexWrap: "wrap", gap: "48px 24px" }}>
    <div style={{ flex: "5 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "28px", alignItems: "flex-start" }}>
      <SectionLabel rule={true}>Contact</SectionLabel>
      <h1 style={{ fontSize: "clamp(40px,5.4vw,76px)", lineHeight: "1", letterSpacing: "-0.035em" }}>Votre projet se réveille à Marseille<span style={{ color: "var(--corail)" }}>.</span></h1>
      <p style={{ maxWidth: "420px" }}>Décrivez votre besoin en quelques lignes. Nous revenons vers vous sous 48 h pour fixer un premier échange, gratuit et sans engagement.</p>
      <div style={{ width: "100%", maxWidth: "420px", borderTop: "1.5px solid var(--nuit)", marginTop: "8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0", borderBottom: "1px solid var(--ligne)", fontSize: "15px" }}><span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>E-mail</span><span>junior42marseille@gmail.com</span></div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0", borderBottom: "1px solid var(--ligne)", fontSize: "15px" }}><span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Adresse</span><span>Campus 42 Marseille</span></div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0", borderBottom: "1px solid var(--ligne)", fontSize: "15px" }}><span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>LinkedIn</span><span>J42 Marseille</span></div>
      </div>
    </div>
    <div style={{ flex: "6 1 420px", minWidth: "0" }}>
      {v.notSent && <>
        <form onSubmit={v.submit} style={{ background: "var(--blanc)", border: "1px solid var(--ligne)", borderRadius: "var(--r-lg)", boxShadow: "var(--shadow-card)", padding: "clamp(24px,3vw,40px)", display: "flex", flexDirection: "column", gap: "26px" }}>
          <input type="text" name="site_web" hidden autoComplete="off" tabIndex="-1" aria-hidden="true" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: "26px 24px" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Nom<input name="nom" required type="text" placeholder="Camille Durand" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none" }} className="champ-souligne" /></label>
            <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Entreprise ou organisation<input name="organisation" type="text" placeholder="Entreprise, association…" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none" }} className="champ-souligne" /></label>
            <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>E-mail<input name="email" required type="email" placeholder="vous@exemple.fr" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none" }} className="champ-souligne" /></label>
            <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Budget envisagé<select name="budget" style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none" }}><option>Je ne sais pas encore</option><option>Moins de 1 000 €</option><option>1 000 à 3 000 €</option><option>Plus de 3 000 €</option></select></label>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Type de projet</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {v.needs.map(n => <React.Fragment key={n.label}>
                <button type="button" onClick={n.toggle} style={{ cursor: "pointer", padding: "9px 16px", borderRadius: "999px", border: "1.5px solid var(--nuit)", font: "500 14px var(--font-body)", background: n.bg, color: n.fg }}>{n.label}</button>
              </React.Fragment>)}
            </div>
          </div>
          <label style={{ display: "flex", flexDirection: "column", gap: "4px", font: "500 12px var(--font-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--spectra)" }}>Votre projet<textarea name="projet" required rows="4" placeholder="Ce que vous voulez faire, pour qui, pour quand." style={{ padding: "10px 0", border: "0", borderBottom: "1.5px solid var(--nuit)", background: "transparent", font: "400 17px/1.5 var(--font-body)", letterSpacing: "0", textTransform: "none", color: "var(--nuit)", outline: "none", resize: "vertical" }} className="champ-souligne"></textarea></label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "13px", color: "var(--spectra)", maxWidth: "300px" }}>Vos informations servent uniquement à traiter votre demande.</span>
            <p role="status" aria-live="polite" style={{ fontSize: "14px" }}>{v.contactMessage}</p>
            <Button type="submit" disabled={v.contactEnCours} variant="primary" size="lg" iconEnd="fleche">Envoyer ma demande</Button>
          </div>
        </form>
      </>}
      {v.sent && <>
        <div style={{ background: "var(--blanc)", border: "1px solid var(--ligne)", borderRadius: "var(--r-lg)", boxShadow: "var(--shadow-card)", padding: "clamp(28px,4vw,56px)", display: "flex", flexDirection: "column", gap: "18px", alignItems: "flex-start" }}>
          <Tag tone="ok" icon="valide">Demande enregistrée</Tag>
          <h2 style={{ fontSize: "clamp(28px,3vw,40px)", letterSpacing: "-0.02em" }}>Merci, c'est bien reçu.</h2>
          <p style={{ maxWidth: "440px" }}>{this.state.contactLocal ? 'Votre demande de devis est enregistrée sur cet ordinateur.' : 'Un membre du bureau vous répond sous 48 h, avec une proposition de créneau.'}</p>
          <Button variant="secondary" onClick={v.resetForm}>Envoyer une autre demande</Button>
        </div>
      </>}
    </div>
  </section>
</main>
</>}

{v.showCta && <>
  <section style={{ maxWidth: "1320px", margin: "0 auto", padding: "clamp(64px,8vw,120px) clamp(20px,5.5vw,88px) 0" }}>
    <div style={{ background: "var(--grand-bain-h)", borderRadius: "var(--r-sm)", padding: "clamp(32px,5vw,72px)", display: "flex", flexWrap: "wrap", gap: "28px", alignItems: "flex-end", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px", minWidth: "0", flex: "1 1 380px" }}>
        <span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".18em", textTransform: "uppercase", color: "var(--aero)" }}>Nouveaux projets ouverts</span>
        <h2 style={{ fontSize: "clamp(32px,4.6vw,64px)", lineHeight: "1.02", letterSpacing: "-0.03em", color: "var(--blanc)" }}>Votre projet se réveille à Marseille.</h2>
      </div>
      <Button variant="accent" size="lg" iconEnd="fleche" onClick={v.goContact}>Demander un devis</Button>
    </div>
  </section>
</>}

<footer style={{ marginTop: "clamp(64px,8vw,120px)", background: "var(--nuit)", color: "var(--blanc)" }}>
  <div style={{ maxWidth: "1320px", margin: "0 auto", padding: "56px clamp(20px,5.5vw,88px) 28px", display: "flex", flexDirection: "column", gap: "48px" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "40px 24px" }}>
      <div style={{ flex: "2 1 300px", minWidth: "0", display: "flex", flexDirection: "column", gap: "18px", alignItems: "flex-start" }}>
        <Logo variant="white" height={v.logoFoot}></Logo>
        <p style={{ maxWidth: "340px", fontSize: "15px", color: "var(--aero)" }}>Développement logiciel, data et IA, conseil et UI/UX, par les étudiants de 42 Marseille.</p>
      </div>
      <div style={{ flex: "1 1 160px", display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start" }}>
        <span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".18em", textTransform: "uppercase", color: "var(--aero)", marginBottom: "6px" }}>Site</span>
        {v.nav.map(n => <React.Fragment key={n.label}><button onClick={n.go} style={{ background: "none", border: "0", padding: "0", cursor: "pointer", font: "400 15px var(--font-body)", color: "var(--blanc)" }} className="lien-pied">{n.label}</button></React.Fragment>)}
      </div>
      <div style={{ flex: "1 1 160px", display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start", fontSize: "15px" }}>
        <span style={{ font: "500 12px var(--font-mono)", letterSpacing: ".18em", textTransform: "uppercase", color: "var(--aero)", marginBottom: "6px" }}>Contact</span>
        <span>junior42marseille@gmail.com</span><span>LinkedIn</span><span>Instagram</span>
      </div>
    </div>
    <div style={{ borderTop: "1px solid rgba(255,255,255,.18)", paddingTop: "20px", display: "flex", flexWrap: "wrap", gap: "8px 24px", justifyContent: "space-between", font: "500 12px var(--font-mono)", letterSpacing: ".08em", color: "var(--aero)" }}>
      <span>© 2026 J42 MARSEILLE · ASSOCIATION LOI 1901</span><span>MENTIONS LÉGALES · CONFIDENTIALITÉ</span>
    </div>
  </div>
</footer>
    </>;
  }
}

createRoot(document.getElementById("site")).render(<Site />);
