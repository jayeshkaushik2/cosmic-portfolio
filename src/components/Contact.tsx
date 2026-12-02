import { useState, type ChangeEvent, type FormEvent } from "react";

export type ContactFormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactSectionProps = {
  /** Connect this callback to an email service or backend API to send messages. */
  onSubmit?: (values: ContactFormValues) => void | Promise<void>;
};

type FormStatus = {
  kind: "error" | "success" | "info";
  message: string;
} | null;

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const contactStyles = `
@property --contact-glow-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes contactSpinBorderBeam {
  0% { --contact-glow-angle: 0deg; }
  100% { --contact-glow-angle: 360deg; }
}

.contact-section {
  max-width: 896px;
  margin: 0 auto;
  padding: 96px 16px;
  box-sizing: border-box;
  text-align: left;
}

@media (min-width: 640px) {
  .contact-section {
    padding: 96px 24px;
  }
}

.contact-heading-wrap {
  margin-bottom: 40px;
  text-align: center;
}

.contact-title {
  margin: 0;
  font-size: 1.875rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #ffffff;
}

@media (min-width: 640px) {
  .contact-title {
    font-size: 3rem;
  }
}

.contact-subtitle {
  margin: 12px auto 0 auto;
  max-width: 576px;
  font-size: 0.9rem;
  line-height: 1.6;
  color: #94a3b8;
}

.contact-cosmic-gradient {
  background: linear-gradient(90deg, #bd2fff 0%, #8b5cf6 40%, #38bdf8 80%, #00d2ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Outer Card Shell + Hover Circling White + #bd2fff Beam */
.contact-card-shell {
  position: relative;
  border-radius: 24px;
  padding: 1.5px;
  background: rgba(189, 47, 255, 0.25);
  box-shadow: 0 18px 45px -12px rgba(0, 0, 0, 0.9);
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
}

.contact-card-shell::before,
.contact-card-shell::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from var(--contact-glow-angle),
    transparent 0deg,
    transparent 230deg,
    rgba(189, 47, 255, 0.45) 275deg,
    #bd2fff 315deg,
    #ffffff 345deg,
    #bd2fff 360deg
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
}

.contact-card-shell::after {
  inset: -2px;
  padding: 3px;
  filter: blur(10px);
}

.contact-card-shell:hover,
.contact-card-shell:focus-within {
  box-shadow: 0 22px 55px -10px rgba(189, 47, 255, 0.32);
}

.contact-card-shell:hover::before,
.contact-card-shell:hover::after {
  opacity: 1;
  animation: contactSpinBorderBeam 2.8s linear infinite;
}

/* Inner Glass Form Surface */
.contact-card-inner {
  position: relative;
  z-index: 1;
  border-radius: 22.5px;
  padding: 24px;
  background:
    radial-gradient(120% 90% at 0% 0%, rgba(189, 47, 255, 0.14) 0%, transparent 55%),
    linear-gradient(165deg, rgba(16, 10, 40, 0.94) 0%, rgba(7, 4, 20, 0.98) 100%);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.08);
}

@media (min-width: 640px) {
  .contact-card-inner {
    padding: 40px;
  }
}

.contact-row-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 640px) {
  .contact-row-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.contact-group {
  margin-bottom: 24px;
  text-align: left;
}

.contact-row-grid .contact-group {
  margin-bottom: 0;
}

.contact-label {
  display: block;
  margin-bottom: 8px;
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: #e9d5ff;
  text-align: left;
}

.contact-field {
  width: 100%;
  box-sizing: border-box;
  border-radius: 12px;
  padding: 13px 16px;
  font-size: 0.875rem;
  line-height: 1.5;
  color: #ffffff;
  background: rgba(6, 3, 24, 0.9);
  border: 1px solid rgba(189, 47, 255, 0.32);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  text-align: left;
}

.contact-field::placeholder {
  color: #64748b;
}

.contact-field:focus {
  outline: none;
  border-color: #38bdf8;
  background: rgba(9, 5, 34, 0.96);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.22);
}

.contact-textarea {
  resize: vertical;
  min-height: 120px;
}

.contact-status {
  margin-top: 20px;
  border-radius: 12px;
  padding: 14px 16px;
  font-size: 0.75rem;
  line-height: 1.5;
  text-align: left;
}

.contact-status--error {
  border: 1px solid rgba(251, 113, 133, 0.45);
  background: rgba(244, 63, 94, 0.14);
  color: #fecdd3;
}

.contact-status--success {
  border: 1px solid rgba(52, 211, 153, 0.45);
  background: rgba(16, 185, 129, 0.14);
  color: #a7f3d0;
}

.contact-status--info {
  border: 1px solid rgba(56, 189, 248, 0.45);
  background: rgba(56, 189, 248, 0.12);
  color: #bae6fd;
}

.contact-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.contact-meta {
  font-size: 0.72rem;
  color: #94a3b8;
}

.contact-submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-radius: 12px;
  padding: 13px 28px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #ffffff;
  cursor: pointer;
  background: linear-gradient(180deg, rgba(189, 47, 255, 0.38) 0%, rgba(59, 17, 128, 0.82) 100%);
  border: 1px solid rgba(189, 47, 255, 0.55);
  box-shadow: inset 0 0 14px rgba(189, 47, 255, 0.3), 0 8px 28px rgba(189, 47, 255, 0.25);
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
}

.contact-submit-btn:hover:not(:disabled) {
  background: linear-gradient(180deg, rgba(189, 47, 255, 0.58) 0%, rgba(88, 28, 135, 0.92) 100%);
  border-color: #ffffff;
  box-shadow: 0 0 20px rgba(189, 47, 255, 0.45), 0 10px 30px rgba(0, 0, 0, 0.5);
  transform: translateY(-2px);
}

.contact-submit-btn:disabled {
  cursor: wait;
  opacity: 0.72;
}

@media (prefers-reduced-motion: reduce) {
  .contact-card-shell:hover::before,
  .contact-card-shell:hover::after {
    animation: none !important;
  }
}
`;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactSection({ onSubmit: onSubmitMessage }: ContactSectionProps) {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [status, setStatus] = useState<FormStatus>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (status?.kind === "error") {
      setStatus(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed: ContactFormValues = {
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    };

    if (!trimmed.name || !EMAIL_PATTERN.test(trimmed.email) || !trimmed.subject || !trimmed.message) {
      setStatus({
        kind: "error",
        message: "Please enter your name, a valid email address, subject, and message.",
      });
      return;
    }

    if (!onSubmitMessage) {
      setStatus({
        kind: "info",
        message: "Form validated locally. Pass an onSubmit prop to wire this to your backend or email API.",
      });
      return;
    }

    setIsSubmitting(true);
    setStatus(null);

    try {
      await onSubmitMessage(trimmed);
      setStatus({
        kind: "success",
        message: `Message sent, ${trimmed.name}. A reply will be sent to ${trimmed.email} shortly.`,
      });
      setValues(INITIAL_VALUES);
    } catch {
      setStatus({
        kind: "error",
        message: "Could not send your message. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusModifier =
    status?.kind === "error"
      ? "contact-status--error"
      : status?.kind === "success"
        ? "contact-status--success"
        : "contact-status--info";

  return (
    <>
      <style>{contactStyles}</style>
      <section id="contact" className="contact-section" style={{height: "100vh", justifyContent: "center", alignItems: "center", display: "flex", flexDirection: "column"}}>
        <div className="contact-heading-wrap">
          <h2 className="contact-title font-display">
            Contact <span className="contact-cosmic-gradient">Me</span>
          </h2>
          <p className="contact-subtitle">
            Have a backend architecture role, distributed systems project, or collaboration idea? Send a note directly below.
          </p>
        </div>

        <div className="contact-card-shell">
          <form onSubmit={handleSubmit} noValidate className="contact-card-inner">
            <div className="contact-row-grid contact-group">
              <div className="contact-group">
                <label htmlFor="contact-name" className="contact-label font-mono">
                  YOUR NAME *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Alex Rivera"
                  value={values.name}
                  onChange={handleFieldChange}
                  className="contact-field"
                />
              </div>

              <div className="contact-group">
                <label htmlFor="contact-email" className="contact-label font-mono">
                  EMAIL ADDRESS *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="alex@company.com"
                  value={values.email}
                  onChange={handleFieldChange}
                  className="contact-field"
                />
              </div>
            </div>

            <div className="contact-group">
              <label htmlFor="contact-subject" className="contact-label font-mono">
                SUBJECT / ROLE INQUIRY *
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                required
                placeholder="Backend Engineering Role / Project Collaboration"
                value={values.subject}
                onChange={handleFieldChange}
                className="contact-field"
              />
            </div>

            <div className="contact-group">
              <label htmlFor="contact-message" className="contact-label font-mono">
                MESSAGE *
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                required
                placeholder="Share details about the role, timeline, or system..."
                value={values.message}
                onChange={handleFieldChange}
                className="contact-field contact-textarea"
              />
            </div>

            {status && (
              <div role="status" aria-live="polite" className={`contact-status font-mono ${statusModifier}`}>
                {status.message}
              </div>
            )}

            <div className="contact-footer">
              <span className="contact-meta font-mono">Noida, India // Direct Response</span>
              <button
                type="submit"
                disabled={isSubmitting}
                className="contact-submit-btn"
              >
                <svg
                  width="16"
                  height="16"
                  fill="none"
                  stroke="#67e8f9"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}