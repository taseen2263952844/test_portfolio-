import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { getThemeSurfaceClasses, usePortfolio } from '../../context/PortfolioContext';
import { getButtonClasses, getContainerWidthClass, getShadowClass } from '../../lib/appearance';
import { isValidEmail, safeUrl } from '../../lib/sanitize';
import { SocialIcon } from '../../components/common/DynamicIcon';

export const ContactPage: React.FC = () => {
  const { data } = usePortfolio();
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || '';

  const { appearance, contact, socialLinks } = data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const containerClass = getContainerWidthClass(appearance.containerWidth);
  const shadowClass = getShadowClass(appearance.shadowDepth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(
    initialService ? `Inquiry: ${initialService}` : ''
  );
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const formattedBody = useMemo(() => {
    return [
      `Name: ${name.trim()}`,
      `Reply-To: ${email.trim()}`,
      '',
      message.trim(),
    ].join('\n');
  }, [name, email, message]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your name (at least 2 characters).';
    if (!isValidEmail(email)) next.email = 'Please enter a valid email address.';
    if (subject.trim().length < 3) next.subject = 'Please add a short subject.';
    if (message.trim().length < 15) {
      next.message = 'Please include at least 15 characters describing your inquiry.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const fullSubject = `${contact.mailtoSubjectPrefix || '[Portfolio]'} ${subject.trim()}`;
    const mailtoHref = `mailto:${encodeURIComponent(contact.email)}?subject=${encodeURIComponent(
      fullSubject
    )}&body=${encodeURIComponent(formattedBody)}`;

    setSubmittedNote(
      'Your email application has been triggered with your pre-filled message. If your browser has no default mail client, use "Copy Formatted Message" below.'
    );
    window.location.href = mailtoHref;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyMessage = async () => {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(
        `To: ${contact.email}\nSubject: ${contact.mailtoSubjectPrefix} ${subject}\n\n${formattedBody}`
      );
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className={`${containerClass} mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-12`}>
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[var(--accent)]">Direct Contact</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          Let’s Discuss Your Project
        </h1>
        <p className={`text-base ${theme.muted}`}>{contact.formIntro}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Details */}
        <aside className="lg:col-span-5 space-y-6">
          <div
            className={`${theme.surface} border ${theme.border} ${shadowClass} p-6 space-y-5`}
            style={{ borderRadius: 'var(--radius-card)' }}
          >
            <div className="space-y-1">
              <div className={`text-xs ${theme.muted}`}>Availability</div>
              <p className="text-sm font-medium">{contact.availabilityNote}</p>
            </div>

            <div className={`pt-4 border-t ${theme.border} space-y-3 text-sm`}>
              {contact.email && (
                <div className="flex items-center justify-between gap-3">
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex items-center gap-2 font-medium hover:text-[var(--accent)] break-all"
                  >
                    <Mail className="w-4 h-4 text-[var(--accent)] shrink-0" />
                    {contact.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className={`p-2 min-w-[36px] min-h-[36px] border ${theme.border} hover:border-[var(--accent)] shrink-0`}
                    style={{ borderRadius: 'var(--radius-button)' }}
                  >
                    {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}

              {contact.phone && (
                <div className={`flex items-center gap-2 ${theme.muted}`}>
                  <Phone className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span className="tabular-nums">{contact.phone}</span>
                </div>
              )}

              {contact.location && (
                <div className={`flex items-center gap-2 ${theme.muted}`}>
                  <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span>{contact.location}</span>
                </div>
              )}
            </div>

            <div className={`pt-4 border-t ${theme.border} space-y-2.5`}>
              <div className={`text-xs ${theme.muted}`}>Social Profiles</div>
              <div className="flex flex-wrap gap-2">
                {socialLinks
                  .filter((s) => s.visible && safeUrl(s.url))
                  .sort((a, b) => a.order - b.order)
                  .map((link) => (
                    <a
                      key={link.id}
                      href={safeUrl(link.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 px-3 py-2 min-h-[40px] text-xs font-medium border ${theme.border} hover:border-[var(--accent)]`}
                      style={{ borderRadius: 'var(--radius-button)' }}
                    >
                      <SocialIcon platform={link.platform} className="w-3.5 h-3.5" />
                      {link.label}
                    </a>
                  ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Validated Mailto Form */}
        <section className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className={`${theme.surface} border ${theme.border} ${shadowClass} p-6 sm:p-8 space-y-5`}
            style={{ borderRadius: 'var(--radius-card)' }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-xs font-medium">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-transparent border ${
                    errors.name ? 'border-rose-500' : theme.border
                  } focus:outline-none focus:border-[var(--accent)]`}
                  style={{ borderRadius: 'var(--radius-button)' }}
                />
                {errors.name && <p className="text-xs text-rose-600 dark:text-rose-400">{errors.name}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block text-xs font-medium">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-transparent border ${
                    errors.email ? 'border-rose-500' : theme.border
                  } focus:outline-none focus:border-[var(--accent)]`}
                  style={{ borderRadius: 'var(--radius-button)' }}
                />
                {errors.email && <p className="text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-subject" className="block text-xs font-medium">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Design System Architecture · Q1 2027"
                className={`w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-transparent border ${
                  errors.subject ? 'border-rose-500' : theme.border
                } focus:outline-none focus:border-[var(--accent)]`}
                style={{ borderRadius: 'var(--radius-button)' }}
              />
              {errors.subject && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{errors.subject}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="contact-message" className="block text-xs font-medium">
                  Project Brief
                </label>
                <span className={`text-xs tabular-nums ${theme.muted}`}>
                  {message.length} chars
                </span>
              </div>
              <textarea
                id="contact-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your goals, timeline, and current architecture..."
                className={`w-full px-3.5 py-2.5 text-sm bg-transparent border ${
                  errors.message ? 'border-rose-500' : theme.border
                } focus:outline-none focus:border-[var(--accent)]`}
                style={{ borderRadius: 'var(--radius-button)' }}
              />
              {errors.message && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{errors.message}</p>
              )}
            </div>

            {submittedNote && (
              <div className="p-3.5 text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                {submittedNote}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className={getButtonClasses('primary', appearance.buttonStyle)}
                style={{ borderRadius: 'var(--radius-button)' }}
              >
                <Send className="w-4 h-4" />
                Open in Mail Client
              </button>

              <button
                type="button"
                onClick={handleCopyMessage}
                className={getButtonClasses('secondary', appearance.buttonStyle)}
                style={{ borderRadius: 'var(--radius-button)' }}
              >
                {copiedPayload ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copiedPayload ? 'Copied Inquiry' : 'Copy Formatted Message'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
