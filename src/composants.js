import React from "react";

/**
 * J42 Marseille - jeu d'icônes pictogrammes pleines, grille 24×24.
 * Monochrome (--nuit par défaut). Un seul accent couleur si l'icône porte le sens.
 */
const J42_ICONS = {
  dev: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3.4 5.1 2.9 2.9-2.9 2.9 1.5 1.5L13.3 12 8.9 7.6 7.4 9.1Zm6.6 5.4h4v2h-4z',
  ia: 'M9 1.5h2V4h2V1.5h2V4h1a2 2 0 0 1 2 2v1h2.5v2H20v2h2.5v2H20v2h2.5v2H20v1a2 2 0 0 1-2 2h-1v2.5h-2V20h-2v2.5h-2V20H9v2.5H7V20H6a2 2 0 0 1-2-2v-1H1.5v-2H4v-2H1.5v-2H4V9H1.5V7H4V6a2 2 0 0 1 2-2h1V1.5ZM8 8v8h8V8H8Zm2.4 2.4h3.2v3.2h-3.2z',
  conseil: 'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm4 6a1.6 1.6 0 1 0 0 3.2A1.6 1.6 0 0 0 8 9Zm4 0a1.6 1.6 0 1 0 0 3.2A1.6 1.6 0 0 0 12 9Zm4 0a1.6 1.6 0 1 0 0 3.2A1.6 1.6 0 0 0 16 9Z',
  mission: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3.2a6.8 6.8 0 1 1 0 13.6 6.8 6.8 0 0 1 0-13.6Zm0 3.2a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Z',
  client: 'M3 21V8l9-5 9 5v13h-6v-6h-6v6H3Zm5-11.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm8 0a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z',
  equipe: 'M12 4.4a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4ZM5.5 7a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2Zm13 0a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2ZM12 12.4c3.3 0 5.6 1.7 5.6 4.1V20H6.4v-3.5c0-2.4 2.3-4.1 5.6-4.1Zm-7.4.6c.6 0 1.2.1 1.7.3-1 1-1.5 2.2-1.5 3.7v2H1v-2.6c0-2 1.6-3.4 3.6-3.4Zm14.8 0c2 0 3.6 1.4 3.6 3.4V19h-3.8v-2c0-1.5-.5-2.7-1.5-3.7.5-.2 1.1-.3 1.7-.3Z',
  montee: 'M3 20V11h4v9H3Zm7 0V7h4v13h-4Zm7 0V3h4v17h-4Z',
  securite: 'M12 2 4 5v6c0 5 3.4 8.7 8 11 4.6-2.3 8-6 8-11V5l-8-3Zm0 5.2a2.6 2.6 0 0 1 1.3 4.85V15h-2.6v-2.95A2.6 2.6 0 0 1 12 7.2Z',
  jalon: 'M5 2h2v20H5V2Zm2.6 1.6h11.2a.6.6 0 0 1 .47.97L16.6 8.4l2.67 3.83a.6.6 0 0 1-.47.97H7.6V3.6Z',
  contact: 'M3 5h18a1 1 0 0 1 1 1v.4l-10 6.2L2 6.4V6a1 1 0 0 1 1-1Zm-1 4.1V18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V9.1l-9.47 5.87a1 1 0 0 1-1.06 0L2 9.1Z',
  valide: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm5.3 7-1.7-1.6-5.3 5.3-2.2-2.2L6.4 12l3.9 3.9L17.3 9Z',
  process: 'M3 4h7v6H3V4Zm11.5 0h6.5v6h-6.5l-3-3 3-3ZM7.5 14h6.5v6H7.5l-3-3 3-3ZM18 14h3v6h-3v-6Z',
  calendrier: 'M6 2h2v2h8V2h2v2h2a1 1 0 0 1 1 1v4H1V5a1 1 0 0 1 1-1h2V2Zm15 9v9a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-9h20ZM6 14v2.5h2.5V14H6Zm5 0v2.5h2.5V14H11Zm5 0v2.5h2.5V14H16Z',
  document: 'M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm8 1.6V8h4.4L13 3.6ZM7.5 12h9v1.8h-9V12Zm0 4h9v1.8h-9V16Z',
  fleche: 'M4 10.6h10.2l-3.8-3.8L12 5l6.5 6.5L12 18l-1.6-1.8 3.8-3.8H4v-1.8Z'
};
function Icon({
  name,
  size = 24,
  color = 'currentColor',
  label,
  style,
  ...rest
}) {
  const d = J42_ICONS[name];
  if (!d) {
    if (typeof console !== 'undefined') console.warn(`Icon: nom inconnu « ${name} »`);
    return null;
  }
  return React.createElement("svg", Object.assign({
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    fill: color,
    fillRule: "evenodd",
    role: "img",
    "aria-label": label || name,
    "aria-hidden": label ? undefined : true,
    style: {
      display: 'inline-block',
      flex: 'none',
      verticalAlign: 'middle',
      ...style
    }
  }, rest), React.createElement("path", {
    d: d
  }));
}

/** Tracés du wordmark « j42M » (viewBox 0 0 260 92). Les index 3 et 5 sont les carrés d'accent. */
const WORDMARK_PATHS = ['M43.7465 12.8965H28.199V0H43.7465V12.8965Z', 'M22.176 91.056C15.584 91.056 10.464 89.328 6.816 85.872C3.232 82.416 0.96 77.872 0 72.24L13.632 69.552C14.144 72.368 15.104 74.544 16.512 76.08C17.92 77.552 19.744 78.288 21.984 78.288C24.096 78.288 25.888 77.616 27.36 76.272C28.896 74.928 29.664 72.816 29.664 69.936V34.704H9.312V22.992H44.256V70.608C44.256 74.704 43.36 78.288 41.568 81.36C39.84 84.432 37.312 86.832 33.984 88.56C30.72 90.224 26.784 91.056 22.176 91.056Z', 'M57.6 70.8517H76.3826L87.8826 41L99.6 11.7332H81.3826L57.6 70.8517Z', 'M113.383 65.5611H91.7899V87.0612H113.383V65.5611Z', 'M146.67 87.0612C146.67 87.0612 173.924 56.4448 176.651 51.9896C182.163 44.0876 183.1 42.523 183.1 34.6331C182.604 26.7433 179.627 22.4026 178.139 20.9232C173.178 16.4852 172.721 16.7649 169.677 15.0011C163.6 11.7332 148.1 12.5 147.1 13L141.766 15.0011V37.3102H119.684V56.9133H141.766V37.3102C144.012 34.6331 149.947 30.3498 155.722 34.6331C159.571 37.7564 157.807 43.1105 156.684 44.8953L120.873 87.0612H146.67Z', 'M187.383 65.5611H165.79V87.0612H187.383V65.5611Z', 'M195.383 87V13H210.877L227.334 47.6676H227.527L243.792 13H259.383V87H245.62V38.4441H245.331L240.423 49.2579L227.334 75.4441L214.534 49.3639L209.434 37.702H209.145V87H195.383Z'];
const MAIN = {
  blue: '#3240DA',
  nuit: '#0A2440',
  white: '#FFFFFF',
  color: '#3240DA'
};
const ACCENT_IDX = new Set([3, 5]);

/**
 * Wordmark « j42M » de J42 Marseille - 4 déclinaisons.
 * fond sombre → white · fond clair → blue/color · fond navy de marque → nuit.
 */
function Wordmark({
  variant = 'blue',
  height = 36,
  title = 'j42M - J42 Marseille',
  style,
  ...rest
}) {
  const main = MAIN[variant] || MAIN.blue;
  const width = 260 / 92 * height;
  return React.createElement("svg", Object.assign({
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 260 92",
    width: width,
    height: height,
    role: "img",
    "aria-label": title,
    style: {
      display: 'block',
      ...style
    }
  }, rest), WORDMARK_PATHS.map((d, i) => React.createElement("path", {
    key: i,
    d: d,
    fill: variant === 'color' && ACCENT_IDX.has(i) ? '#DA823F' : main
  })));
}

/**
 * Bloc logo complet : wordmark + ligne « MARSEILLE » en JetBrains Mono espacé.
 * Position par défaut haut-gauche ; centré uniquement en couverture (align="center").
 */
function Logo({
  variant = 'blue',
  height = 40,
  marseille = true,
  align = 'left',
  style,
  ...rest
}) {
  const lineColor = variant === 'white' ? '#BCFDE9' : variant === 'nuit' ? '#0A2440' : '#3240DA';
  const width = 260 / 92 * height;
  return React.createElement("span", Object.assign({
    style: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: align === 'center' ? 'center' : 'flex-start',
      gap: Math.round(height * 0.18),
      ...style
    }
  }, rest), React.createElement(Wordmark, {
    variant: variant,
    height: height
  }), marseille && React.createElement("span", {
    style: {
      fontFamily: "'JetBrains Mono', monospace",
      fontWeight: 500,
      fontSize: Math.max(9, Math.round(height * 0.2)),
      letterSpacing: '0.32em',
      textTransform: 'uppercase',
      color: lineColor,
      width,
      textAlign: align === 'center' ? 'center' : 'left',
      paddingLeft: align === 'center' ? '0.32em' : 0
    }
  }, "Marseille"));
}

/**
 * Motif signature « le grand bain » - ampoule dont le bas plonge en spirale.
 * Mark monochrome recolorable. Élément décoratif ponctuel (watermark / accent),
 * jamais en concurrence avec le wordmark.
 */
function Mark({
  size = 48,
  color = 'currentColor',
  bulbColor,
  style,
  label,
  ...rest
}) {
  const inner = bulbColor || 'var(--chiffon, #EAFFC2)';
  return React.createElement("svg", Object.assign({
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 48 48",
    width: size,
    height: size,
    fill: "none",
    role: "img",
    "aria-label": label || 'J42 Marseille - grand bain',
    "aria-hidden": label ? undefined : true,
    style: {
      display: 'inline-block',
      flex: 'none',
      ...style
    }
  }, rest), React.createElement("path", {
    d: "M24 5 C16.8 5 11 10.5 11 17.4 C11 21.9 13.3 25.3 16.4 27.4 L31.6 27.4 C34.7 25.3 37 21.9 37 17.4 C37 10.5 31.2 5 24 5 Z",
    fill: color
  }), React.createElement("path", {
    d: "M20.4 19.6 L24 15 L27.6 19.6",
    stroke: inner,
    strokeWidth: "2.1",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }), React.createElement("path", {
    d: "M24 15 L24 23.4",
    stroke: inner,
    strokeWidth: "2.1",
    strokeLinecap: "round"
  }), React.createElement("rect", {
    x: "18.4",
    y: "28.8",
    width: "11.2",
    height: "2.4",
    rx: "1.2",
    fill: color
  }), React.createElement("rect", {
    x: "19.8",
    y: "32.7",
    width: "8.4",
    height: "2.4",
    rx: "1.2",
    fill: color
  }), React.createElement("rect", {
    x: "21.2",
    y: "36.6",
    width: "5.6",
    height: "2.4",
    rx: "1.2",
    fill: color
  }), React.createElement("path", {
    d: "M24 40.5 C24 42 22.6 42.8 21.4 42.2",
    stroke: color,
    strokeWidth: "2.4",
    strokeLinecap: "round"
  }));
}

const SIZES = {
  sm: {
    padding: '8px 14px',
    fontSize: 14,
    gap: 8,
    icon: 16
  },
  md: {
    padding: '11px 20px',
    fontSize: 15,
    gap: 9,
    icon: 18
  },
  lg: {
    padding: '15px 28px',
    fontSize: 17,
    gap: 10,
    icon: 20
  }
};
const VARIANTS = {
  primary: {
    background: 'var(--bleu)',
    color: '#fff',
    border: '1px solid var(--bleu)'
  },
  secondary: {
    background: 'transparent',
    color: 'var(--bleu)',
    border: '1.5px solid var(--bleu)'
  },
  // Corail porte TOUJOURS du texte nuit, jamais blanc.
  accent: {
    background: 'var(--corail)',
    color: 'var(--nuit)',
    border: '1px solid var(--corail)'
  },
  ghost: {
    background: 'transparent',
    color: 'var(--bleu)',
    border: '1px solid transparent'
  },
  onDark: {
    background: '#fff',
    color: 'var(--nuit)',
    border: '1px solid #fff'
  }
};

/**
 * Bouton J42 - primaire (Bleu), secondaire (bordure Bleu), accent (Corail/texte Nuit),
 * ghost, ou onDark (sur fond sombre). Icône optionnelle à gauche ou à droite.
 */
function Button({
  children,
  variant = 'primary',
  size = 'md',
  iconStart,
  iconEnd,
  disabled = false,
  type = 'button',
  style,
  ...rest
}) {
  const s = SIZES[size] || SIZES.md;
  const v = VARIANTS[variant] || VARIANTS.primary;
  return React.createElement("button", Object.assign({
    type: type,
    disabled: disabled,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: s.gap,
      padding: s.padding,
      fontFamily: 'var(--font-display)',
      fontWeight: 600,
      fontSize: s.fontSize,
      lineHeight: 1,
      letterSpacing: '-0.01em',
      borderRadius: 'var(--r-pill)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      transition: 'transform var(--dur-fast) var(--ease-out), filter var(--dur-base) var(--ease-out), background var(--dur-base) var(--ease-out)',
      whiteSpace: 'nowrap',
      ...v,
      ...style
    },
    onMouseDown: e => {
      if (!disabled) e.currentTarget.style.transform = 'translateY(1px)';
    },
    onMouseUp: e => {
      e.currentTarget.style.transform = '';
    },
    onMouseLeave: e => {
      e.currentTarget.style.transform = '';
    }
  }, rest), iconStart && React.createElement(Icon, {
    name: iconStart,
    size: s.icon,
    color: "currentColor"
  }), children, iconEnd && React.createElement(Icon, {
    name: iconEnd,
    size: s.icon,
    color: "currentColor"
  }));
}

const SURFACES = {
  card: {
    background: 'var(--surface-card)',
    color: 'var(--text-body)',
    border: '1px solid var(--ligne)',
    boxShadow: 'var(--shadow-card)'
  },
  outline: {
    background: 'transparent',
    color: 'var(--text-body)',
    border: '1.5px solid var(--ligne)'
  },
  nuit: {
    background: 'var(--nuit)',
    color: '#fff',
    border: '1px solid rgba(255,255,255,.10)'
  },
  bleu: {
    background: 'var(--bleu)',
    color: '#fff',
    border: '1px solid var(--bleu)'
  },
  sunk: {
    background: 'var(--bleu-50)',
    color: 'var(--nuit)',
    border: '1px solid var(--bleu-100)'
  }
};

/**
 * Carte J42 - surface posée sur la grille (radius --r-lg, filet --ligne, ombre teintée nuit).
 * En-tête optionnel : pictogramme plein + eyebrow + titre. Accent de bord optionnel.
 */
function Card({
  children,
  variant = 'card',
  icon,
  eyebrow,
  title,
  accent,
  padding = 24,
  style,
  ...rest
}) {
  const s = SURFACES[variant] || SURFACES.card;
  const onDark = variant === 'nuit' || variant === 'bleu';
  const iconWrap = {
    width: 44,
    height: 44,
    borderRadius: 'var(--r-md)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: onDark ? 'rgba(255,255,255,.10)' : 'var(--bleu-50)',
    color: onDark ? '#fff' : 'var(--nuit)',
    flex: 'none'
  };
  return React.createElement("div", Object.assign({
    style: {
      position: 'relative',
      borderRadius: 'var(--r-lg)',
      padding,
      overflow: 'hidden',
      ...s,
      ...style
    }
  }, rest), accent && React.createElement("span", {
    style: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: 4,
      background: accent
    }
  }), (icon || eyebrow || title) && React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
      marginBottom: children ? 16 : 0
    }
  }, icon && React.createElement("span", {
    style: iconWrap
  }, React.createElement(Icon, {
    name: icon,
    size: 24,
    color: "currentColor"
  })), eyebrow && React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontWeight: 500,
      fontSize: 12,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      color: onDark ? 'var(--aero)' : 'var(--bleu)'
    }
  }, eyebrow), title && React.createElement("h3", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 20,
      lineHeight: 1.2,
      letterSpacing: '-0.01em',
      color: onDark ? '#fff' : 'var(--nuit)'
    }
  }, title)), children && React.createElement("div", {
    style: {
      fontSize: 15,
      lineHeight: 1.5,
      color: onDark ? 'rgba(255,255,255,.82)' : 'var(--text-body)'
    }
  }, children));
}

/**
 * Label de section - mono majuscule espacé (letter-spacing 0.18em), couleur Bleu par défaut.
 * Pattern récurrent posé en haut-gauche d'un bloc ou d'une slide.
 */
function SectionLabel({
  children,
  color = 'var(--bleu)',
  number,
  rule = false,
  style,
  ...rest
}) {
  return React.createElement("span", Object.assign({
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      fontFamily: 'var(--font-mono)',
      fontWeight: 500,
      fontSize: 13,
      letterSpacing: '0.18em',
      textTransform: 'uppercase',
      color,
      ...style
    }
  }, rest), number && React.createElement("span", {
    style: {
      opacity: 0.55
    }
  }, number), rule && React.createElement("span", {
    style: {
      width: 22,
      height: 2,
      background: 'currentColor',
      opacity: 0.5
    }
  }), children);
}

/**
 * Chiffre clé - gros nombre Space Grotesk, unité en Corail, légende mono.
 * Pensé pour la slide « chiffre clé » (fond Nuit) mais utilisable sur fond clair.
 */
function Stat({
  value,
  unit,
  label,
  onDark = false,
  align = 'left',
  unitColor = 'var(--corail)',
  style,
  ...rest
}) {
  return React.createElement("div", Object.assign({
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: align === 'center' ? 'center' : 'flex-start',
      gap: 10,
      ...style
    }
  }, rest), React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 6,
      lineHeight: 0.9
    }
  }, React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'clamp(48px, 8vw, 96px)',
      letterSpacing: '-0.03em',
      color: onDark ? '#fff' : 'var(--nuit)'
    }
  }, value), unit && React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'clamp(22px, 3.4vw, 40px)',
      letterSpacing: '-0.02em',
      color: unitColor
    }
  }, unit)), label && React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontWeight: 500,
      fontSize: 13,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      color: onDark ? 'var(--aero)' : 'var(--spectra)',
      maxWidth: 280,
      textAlign: align === 'center' ? 'center' : 'left'
    }
  }, label));
}

const TONES = {
  neutral: {
    background: 'var(--bleu-50)',
    color: 'var(--nuit)',
    border: '1px solid var(--ligne)'
  },
  brand: {
    background: 'var(--bleu)',
    color: '#fff',
    border: '1px solid var(--bleu)'
  },
  fresh: {
    background: 'var(--aero-200)',
    color: 'var(--aero-900)',
    border: '1px solid var(--aero-400)'
  },
  high: {
    background: 'var(--chiffon-300)',
    color: 'var(--chiffon-900)',
    border: '1px solid var(--chiffon-500)'
  },
  warm: {
    background: 'var(--corail-100)',
    color: 'var(--corail-800)',
    border: '1px solid var(--corail-300)'
  },
  ok: {
    background: 'var(--ok-bg)',
    color: 'var(--ok)',
    border: '1px solid var(--aero-500)'
  },
  outline: {
    background: 'transparent',
    color: 'var(--bleu)',
    border: '1.5px solid var(--bleu)'
  }
};

/**
 * Tag / Badge - étiquette mono pour service, statut ou catégorie.
 * Tons : neutral · brand · fresh (aero) · high (chiffon) · warm (corail) · ok · outline.
 */
function Tag({
  children,
  tone = 'neutral',
  icon,
  dot = false,
  style,
  ...rest
}) {
  const t = TONES[tone] || TONES.neutral;
  return React.createElement("span", Object.assign({
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 7,
      padding: '5px 11px',
      fontFamily: 'var(--font-mono)',
      fontWeight: 500,
      fontSize: 12,
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      borderRadius: 'var(--r-pill)',
      whiteSpace: 'nowrap',
      ...t,
      ...style
    }
  }, rest), dot && React.createElement("span", {
    style: {
      width: 7,
      height: 7,
      borderRadius: '50%',
      background: 'currentColor',
      flex: 'none'
    }
  }), icon && React.createElement(Icon, {
    name: icon,
    size: 14,
    color: "currentColor"
  }), children);
}

export { Button, Card, Icon, Logo, Mark, SectionLabel, Stat, Tag };
