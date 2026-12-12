import { useState } from "react";
import emailjs from "@emailjs/browser";
import "../styles/contact.css";
import { ArrowRight, Mail, MessageCircle, User } from "lucide-react";
import PageFrame from "../components/layout/PageFrame";

const STEPS = ["Send your message", "We review it", "We respond within one working day"];
const emailJsConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
  recipient: import.meta.env.VITE_CONTACT_RECIPIENT,
};

export default function ContactPage() {
  const [status, setStatus] = useState({ type: "idle", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  function handleFieldChange(name, event) {
    const field = event.currentTarget;
    const value = field.value.trim();
    const error = !value
      ? {
          name: "Please enter your full name.",
          email: "Please enter your email address.",
          message: "Please enter a message.",
        }[name]
      : name === "email" && field.validity.typeMismatch
        ? "Please enter a valid email address."
        : undefined;

    setErrors((current) =>
      current[name] ? { ...current, [name]: error } : current,
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    const nextErrors = {};

    if (!name) nextErrors.name = "Please enter your full name.";
    if (!email) {
      nextErrors.email = "Please enter your email address.";
    } else if (form.elements.email.validity.typeMismatch) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!message) nextErrors.message = "Please enter a message.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      form.elements[Object.keys(nextErrors)[0]].focus();
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: "submitting", message: "Sending your message..." });

    if (
      !emailJsConfig.serviceId ||
      !emailJsConfig.templateId ||
      !emailJsConfig.publicKey ||
      !emailJsConfig.recipient
    ) {
      setIsSubmitting(false);
      setStatus({
        type: "error",
        message:
          "The contact form is not configured yet. Please contact us directly.",
      });
      return;
    }

    try {
      await emailjs.send(
        emailJsConfig.serviceId,
        emailJsConfig.templateId,
        {
          to_email: emailJsConfig.recipient,
          from_name: name,
          reply_to: email,
          email,
          whatsapp: form.elements.whatsappNumber.value.trim() || "Not provided",
          message,
        },
        { publicKey: emailJsConfig.publicKey },
      );

      form.reset();
      setErrors({});
      setStatus({
        type: "success",
        message: "Thanks, your message has been received.",
      });
    } catch (error) {
      console.error("EmailJS contact submission failed:", error);
      setStatus({
        type: "error",
        message: "We couldn't send your message. Please try again in a moment.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageFrame
      pageClassName="contact-page-shell blue-page-shell"
      eyebrow="Start a conversation"
      title="Your NCLEX plan can start here."
      intro="Tell us where you are in your preparation and the APEX RN Prep team will be in touch."
    >
      <div className="contact-page">
        <ol className="contact-steps" aria-label="What happens next">
          {STEPS.map((step, index) => (
            <li key={step}>
              <span className="contact-step-num">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>

        <aside className="contact-whatsapp-lead" aria-label="Contact us on WhatsApp">
          <div className="contact-whatsapp-heading">
            <div className="contact-whatsapp-icon" aria-hidden="true">
              <MessageCircle size={22} />
            </div>
            <h2>Lead with WhatsApp</h2>
          </div>
          <div className="contact-whatsapp-copy">
            <p>
              WhatsApp is the fastest way to reach us, and usually the easiest
              for students outside the United States.
            </p>
            <a
              className="contact-whatsapp-button"
              href="https://wa.me/18133301460"
              target="_blank"
              rel="noopener noreferrer"
            >
              Message us on WhatsApp
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <p>
              Alternatively, email{" "}
              <a href="mailto:hello@apexrnprep.com">hello@apexrnprep.com</a>{" "}
              or use the form below.
            </p>
          </div>
        </aside>

        <form
          className="contact-page-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="contact-field">
            <label htmlFor="contact-name">Name *</label>
            <div className="contact-control">
              <User size={17} aria-hidden="true" />
              <input
                id="contact-name"
                name="name"
                autoComplete="name"
                placeholder="Your full name"
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                onChange={(event) => handleFieldChange("name", event)}
              />
            </div>
            {errors.name && (
              <p className="contact-field-error" id="contact-name-error" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div className="contact-field">
            <label htmlFor="contact-email">Email *</label>
            <div className="contact-control">
              <Mail size={17} aria-hidden="true" />
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Your email address"
                required
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                onChange={(event) => handleFieldChange("email", event)}
              />
            </div>
            {errors.email && (
              <p className="contact-field-error" id="contact-email-error" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="contact-field contact-field-wide">
            <label htmlFor="contact-whatsapp">
              WhatsApp number <span>(optional)</span>
            </label>
            <div className="contact-control">
              <MessageCircle size={17} aria-hidden="true" />
              <input
                id="contact-whatsapp"
                name="whatsappNumber"
                type="tel"
                autoComplete="tel"
                placeholder="Your phone number"
              />
            </div>
          </div>

          <div className="contact-field contact-field-wide">
            <label htmlFor="contact-message">Message *</label>
            <div className="contact-control">
              <textarea
                id="contact-message"
                name="message"
                rows="6"
                placeholder="Where are you in your preparation, and do you have an examination date?"
                required
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                onChange={(event) => handleFieldChange("message", event)}
              />
            </div>
            {errors.message && (
              <p className="contact-field-error" id="contact-message-error" role="alert">
                {errors.message}
              </p>
            )}
          </div>

          <div className="contact-actions">
            <button type="submit" className="button" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Submit"}
              <ArrowRight size={17} />
            </button>

            <div
              aria-live="polite"
              className={`contact-status${
                status.type === "success"
                  ? " form-success"
                  : status.type === "error"
                    ? " form-error"
                    : ""
              }`}
            >
              {status.message && <p>{status.message}</p>}
            </div>
          </div>
        </form>
      </div>
    </PageFrame>
  );
}
