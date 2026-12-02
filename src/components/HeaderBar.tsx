import { useState } from 'react';
import { I18N, type Locale } from '../config/i18n.ts';
import type { FriendlyError } from '../utils/layoutState.ts';

interface HeaderBarProps {
  locale: Locale;
  onSelectLocale: (locale: Locale) => void;
  hasPlacements: boolean;
  onReset: () => void;
  onSubmit: () => void;
  submitDisabled: boolean;
  violations: FriendlyError[];
}


export function HeaderBar({
  locale,
  onSelectLocale,
  hasPlacements,
  onReset,
  onSubmit,
  submitDisabled,
  violations,
}: HeaderBarProps) {
  const copy = I18N[locale];
  const [showViolations, setShowViolations] = useState(false);

  return (
    <header className="header-bar">
      <div className="header-brand">
        <div className="brand-mark">
          <img src="/ityouth-logo.png" alt={copy.logoAlt} />
        </div>
        <div>
          <h1 className="brand-title">{copy.brandTitle}</h1>
          <p className="brand-subtitle">{copy.brandSubtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="header-violations-wrap">
          <button type="button" className={`header-violations ${violations.length ? 'has-violations' : 'is-clear'}`} aria-expanded={showViolations} onClick={() => setShowViolations(open => !open)}>
            <span>{copy.tabs.errors}</span><strong>{violations.length}</strong>
          </button>
          {showViolations && <div className="header-violations-popover">
            <div className="violations-heading"><h3>{copy.errorsTitle}</h3><span>{violations.length}</span></div>
            {violations.length === 0 ? <p className="violations-ok">{hasPlacements ? copy.errorsEmptyValid : copy.errorsEmptyNone}</p> : <ul>{violations.slice(0, 6).map((error, index) => <li key={`${error.title}-${index}`}><strong>{error.title}</strong><span>{error.detail}</span></li>)}</ul>}
          </div>}
        </div>
        <button type="button" className="btn btn-primary" disabled={submitDisabled} onClick={onSubmit}>{copy.submitBtn}</button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={!hasPlacements}
          onClick={onReset}
        >
          {copy.resetAll}
        </button>
        <div className="segmented-control header-language" role="group" aria-label={copy.languageControlLabel}>
          {(['vi', 'en'] as const).map((lang) => <button key={lang} type="button" className={`segmented-btn size-btn ${locale === lang ? 'is-active' : ''}`} onClick={() => onSelectLocale(lang)}>{lang.toUpperCase()}</button>)}
        </div>
      </div>
      <section className="mobile-violations-frame" aria-label={copy.errorsTitle}>
        <div className="violations-heading"><h3>{copy.errorsTitle}</h3><span>{violations.length}</span></div>
        {violations.length === 0
          ? <p className="violations-ok">{hasPlacements ? copy.errorsEmptyValid : copy.errorsEmptyNone}</p>
          : <ul>{violations.slice(0, 8).map((error, index) => <li key={`mobile-${error.title}-${index}`}><strong>{error.title}</strong><span>{error.detail}</span></li>)}</ul>}
      </section>
    </header>
  );
}
