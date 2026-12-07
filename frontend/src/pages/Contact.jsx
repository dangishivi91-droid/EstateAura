import { useState } from "react";
import { apiRequest, getStoredAuth } from "../api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const PHONE_NUMBER = "+91 98765 43210";
const WHATSAPP_NUMBER = "919876543210";
const CONTACT_EMAIL = "hello@estateaura.com";

function Contact() {
  const storedUser = getStoredAuth()?.user;

  const [name, setName] = useState(() => storedUser?.name || "");
  const [email, setEmail] = useState(() => storedUser?.email || "");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setSubmitting(true);

    try {
      const response = await apiRequest("/api/contact/", {
        method: "POST",
        body: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: message.trim(),
        },
        auth: false,
      });

      setSuccessMessage(
        response?.message || "Thank you! Aapka message receive ho gaya."
      );
      setPhone("");
      setMessage("");
    } catch (err) {
      setError(err.message || "Unable to send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <style>{`
        .contact-page {
          color: #171717;
          font-family: Arial, Helvetica, sans-serif;
        }

        .contact-hero {
          padding: 68px 20px 56px;
          background: #171717;
          color: #fff;
          text-align: center;
        }

        .contact-eyebrow {
          margin: 0 0 12px;
          color: #ff914d;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .contact-title {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(2.5rem, 6vw, 4rem);
          font-weight: 500;
        }

        .contact-intro {
          max-width: 620px;
          margin: 16px auto 0;
          color: #d2d2d2;
          line-height: 1.75;
        }

        .contact-content {
          display: grid;
          width: min(1050px, calc(100% - 40px));
          grid-template-columns: 0.9fr 1.1fr;
          gap: 44px;
          margin: 0 auto;
          padding: 60px 0 76px;
        }

        .contact-info h2,
        .contact-form h2 {
          margin: 0 0 12px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 1.8rem;
          font-weight: 500;
        }

        .contact-info > p {
          margin: 0 0 26px;
          color: #666;
          line-height: 1.7;
        }

        .contact-detail {
          margin: 0 0 20px;
        }

        .contact-detail strong {
          display: block;
          margin-bottom: 6px;
          color: #f47721;
          font-size: 0.88rem;
        }

        .contact-detail a,
        .contact-detail span {
          color: #292929;
          line-height: 1.6;
          text-decoration: none;
        }

        .contact-detail a:hover {
          color: #d95f10;
          text-decoration: underline;
        }

        .contact-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 28px;
        }

        .contact-action {
          display: inline-flex;
          min-height: 44px;
          align-items: center;
          justify-content: center;
          padding: 0 16px;
          border: 1px solid #171717;
          border-radius: 7px;
          background: #171717;
          color: #fff;
          font-size: 0.9rem;
          font-weight: 700;
          text-decoration: none;
        }

        .contact-action.whatsapp {
          border-color: #f47721;
          background: #f47721;
        }

        .contact-action:hover {
          filter: brightness(0.92);
        }

        .contact-form {
          display: grid;
          gap: 15px;
          padding: 28px;
          border: 1px solid #e5e5e5;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.06);
        }

        .contact-form > p {
          margin: -5px 0 3px;
          color: #666;
          font-size: 0.9rem;
          line-height: 1.6;
        }

        .contact-field {
          display: grid;
          gap: 7px;
        }

        .contact-field label {
          color: #333;
          font-size: 0.88rem;
          font-weight: 650;
        }

        .contact-field input,
        .contact-field textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 11px 12px;
          border: 1px solid #d8d8d8;
          border-radius: 7px;
          outline: none;
          background: #fff;
          color: #171717;
          font: inherit;
        }

        .contact-field input {
          min-height: 44px;
        }

        .contact-field textarea {
          min-height: 120px;
          resize: vertical;
        }

        .contact-field input:focus,
        .contact-field textarea:focus {
          border-color: #f47721;
          box-shadow: 0 0 0 3px rgba(244, 119, 33, 0.13);
        }

        .contact-submit {
          min-height: 46px;
          border: 0;
          border-radius: 7px;
          background: #f47721;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-weight: 750;
        }

        .contact-submit:hover {
          background: #df6413;
        }

        .contact-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .contact-error {
          margin: 0;
          padding: 11px 12px;
          border-radius: 7px;
          background: #fef2f2;
          color: #b42318;
          font-size: 0.88rem;
          line-height: 1.5;
        }

        .contact-success {
          margin: 0;
          padding: 11px 12px;
          border-radius: 7px;
          background: #fff3e9;
          color: #8a3c08;
          font-size: 0.88rem;
          line-height: 1.5;
        }

        @media (max-width: 720px) {
          .contact-hero {
            padding: 52px 18px 44px;
          }

          .contact-content {
            width: calc(100% - 32px);
            grid-template-columns: 1fr;
            gap: 30px;
            padding: 40px 0 54px;
          }

          .contact-form {
            padding: 22px 18px;
          }
        }
      `}</style>

      <div className="contact-page">
        <Navbar />

        <main>
          <header className="contact-hero">
            <p className="contact-eyebrow">We’re here to help</p>
            <h1 className="contact-title">Contact EstateAura</h1>
            <p className="contact-intro">
              Property ke baare mein sawaal hai ya visit schedule karna hai?
              Humein message karein—hamari team aapki madad karegi.
            </p>
          </header>

          <section className="contact-content">
            <div className="contact-info">
              <h2>Let’s find your place</h2>
              <p>
                Property details, viewing requests, ya general questions ke
                liye humse contact karein.
              </p>

              <div className="contact-detail">
                <strong>Call us</strong>
                <a href={`tel:${PHONE_NUMBER.replaceAll(" ", "")}`}>
                  {PHONE_NUMBER}
                </a>
              </div>

              <div className="contact-detail">
                <strong>Email</strong>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </div>

              <div className="contact-detail">
                <strong>Office hours</strong>
                <span>Monday–Saturday, 10:00 AM–6:00 PM</span>
              </div>

              <div className="contact-actions">
                <a className="contact-action" href={`tel:${PHONE_NUMBER.replaceAll(" ", "")}`}>
                  Call EstateAura
                </a>
                <a
                  className="contact-action whatsapp"
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi EstateAura, I have a question about a property.")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp us
                </a>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <h2>Send an inquiry</h2>
              <p>Apni details aur message bhejein; hum aapse contact karenge.</p>

              <div className="contact-field">
                <label htmlFor="contact-name">Full name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">Email address</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-phone">Phone number</label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">How can we help?</label>
                <textarea
                  id="contact-message"
                  name="message"
                  placeholder="Property ya visit ke baare mein batayein..."
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="contact-error" role="alert">
                  {error}
                </p>
              )}

              {successMessage && (
                <p className="contact-success" role="status">
                  {successMessage}
                </p>
              )}

              <button className="contact-submit" type="submit" disabled={submitting}>
                {submitting ? "Sending..." : "Send Inquiry"}
              </button>
            </form>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default Contact;