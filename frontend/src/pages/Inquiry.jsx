import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiRequest, getStoredAuth } from "../api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Inquiry() {
  const [searchParams] = useSearchParams();
  const initialPropertyParam = searchParams.get("property") || "";
  const storedUser = getStoredAuth()?.user;

  const [properties, setProperties] = useState([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState(initialPropertyParam);
  const [prevPropertyParam, setPrevPropertyParam] = useState(initialPropertyParam);
  const [propertyReference, setPropertyReference] = useState("");
  const [name, setName] = useState(() => storedUser?.name || "");
  const [email, setEmail] = useState(() => storedUser?.email || "");
  const [phone, setPhone] = useState("");
  const [contactMethod, setContactMethod] = useState("phone");
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  if (initialPropertyParam && initialPropertyParam !== prevPropertyParam) {
    setPrevPropertyParam(initialPropertyParam);
    setSelectedPropertyId(initialPropertyParam);
  }

  useEffect(() => {
    const controller = new AbortController();
    apiRequest("/api/properties/", { auth: false, signal: controller.signal })
      .then((data) => {
        setProperties(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setProperties([]);
      });
    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    const numericPropertyId =
      selectedPropertyId && selectedPropertyId !== "other"
        ? Number(selectedPropertyId)
        : null;

    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      contact_method: contactMethod,
      property: numericPropertyId,
      property_reference: numericPropertyId ? "" : propertyReference.trim(),
      visit_date: visitDate || null,
      visit_time: visitTime,
      message: message.trim(),
    };

    setSubmitting(true);
    try {
      const response = await apiRequest("/api/inquiries/", {
        method: "POST",
        body: payload,
      });

      setSuccessMessage(
        response?.message || "Thank you! Your inquiry has been received."
      );
      setPhone("");
      setPropertyReference("");
      setVisitDate("");
      setVisitTime("");
      setMessage("");
    } catch (err) {
      setError(err.message || "Unable to submit your inquiry. Please check your details.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <style>{`
        .inquiry-page {
          color: #171717;
          font-family: Arial, Helvetica, sans-serif;
        }

        .inquiry-hero {
          padding: 64px 20px 52px;
          background: #171717;
          color: #fff;
          text-align: center;
        }

        .inquiry-eyebrow {
          margin: 0 0 12px;
          color: #ff914d;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .inquiry-title {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(2.4rem, 6vw, 3.8rem);
          font-weight: 500;
        }

        .inquiry-intro {
          max-width: 610px;
          margin: 15px auto 0;
          color: #d2d2d2;
          line-height: 1.7;
        }

        .inquiry-content {
          width: min(760px, calc(100% - 36px));
          margin: 0 auto;
          padding: 52px 0 72px;
        }

        .inquiry-form {
          display: grid;
          gap: 17px;
          padding: 30px;
          border: 1px solid #e5e5e5;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 14px 38px rgba(0, 0, 0, 0.07);
        }

        .inquiry-form h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 1.75rem;
          font-weight: 500;
        }

        .inquiry-form-intro {
          margin: -8px 0 2px;
          color: #686868;
          line-height: 1.6;
        }

        .inquiry-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .inquiry-field {
          display: grid;
          gap: 7px;
        }

        .inquiry-field.full {
          grid-column: 1 / -1;
        }

        .inquiry-field label {
          color: #333;
          font-size: 0.88rem;
          font-weight: 650;
        }

        .inquiry-field input,
        .inquiry-field select,
        .inquiry-field textarea {
          width: 100%;
          min-height: 44px;
          box-sizing: border-box;
          padding: 10px 12px;
          border: 1px solid #d8d8d8;
          border-radius: 7px;
          outline: none;
          background: #fff;
          color: #171717;
          font: inherit;
        }

        .inquiry-field textarea {
          min-height: 120px;
          resize: vertical;
        }

        .inquiry-field input:focus,
        .inquiry-field select:focus,
        .inquiry-field textarea:focus {
          border-color: #f47721;
          box-shadow: 0 0 0 3px rgba(244, 119, 33, 0.13);
        }

        .inquiry-submit {
          min-height: 46px;
          border: 0;
          border-radius: 7px;
          background: #f47721;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-weight: 750;
        }

        .inquiry-submit:hover {
          background: #df6413;
        }

        .inquiry-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .inquiry-error {
          margin: 0;
          padding: 12px 14px;
          border-radius: 7px;
          background: #fef2f2;
          color: #b42318;
          line-height: 1.5;
        }

        .inquiry-success {
          margin: 0;
          padding: 12px 14px;
          border-radius: 7px;
          background: #fff3e9;
          color: #8a3c08;
          line-height: 1.5;
        }

        .inquiry-note {
          margin: 17px 0 0;
          color: #777;
          font-size: 0.8rem;
          line-height: 1.6;
          text-align: center;
        }

        @media (max-width: 560px) {
          .inquiry-hero {
            padding: 50px 17px 42px;
          }

          .inquiry-content {
            padding: 36px 0 52px;
          }

          .inquiry-form {
            padding: 22px 18px;
          }

          .inquiry-grid {
            grid-template-columns: 1fr;
          }

          .inquiry-field.full {
            grid-column: auto;
          }
        }
      `}</style>

      <div className="inquiry-page">
        <Navbar />

        <main>
          <header className="inquiry-hero">
            <p className="inquiry-eyebrow">Tell us what you’re looking for</p>
            <h1 className="inquiry-title">Property Inquiry</h1>
            <p className="inquiry-intro">
              Interested in a property or want to schedule a visit? Share a few
              details and the EstateAura team will get in touch.
            </p>
          </header>

          <section className="inquiry-content">
            <form className="inquiry-form" onSubmit={handleSubmit}>
              <h2>Request property information</h2>
              <p className="inquiry-form-intro">
                Fill in the form and let us know how we can help.
              </p>

              <div className="inquiry-grid">
                <div className="inquiry-field">
                  <label htmlFor="inquiry-name">Full name</label>
                  <input
                    id="inquiry-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </div>

                <div className="inquiry-field">
                  <label htmlFor="inquiry-email">Email address</label>
                  <input
                    id="inquiry-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>

                <div className="inquiry-field">
                  <label htmlFor="inquiry-phone">Phone number</label>
                  <input
                    id="inquiry-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    required
                  />
                </div>

                <div className="inquiry-field">
                  <label htmlFor="inquiry-contact-method">
                    Preferred contact method
                  </label>
                  <select
                    id="inquiry-contact-method"
                    name="contactMethod"
                    value={contactMethod}
                    onChange={(event) => setContactMethod(event.target.value)}
                  >
                    <option value="phone">Phone call</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                  </select>
                </div>

                {properties.length > 0 ? (
                  <>
                    <div className="inquiry-field full">
                      <label htmlFor="inquiry-property-select">
                        Select property
                      </label>
                      <select
                        id="inquiry-property-select"
                        name="property"
                        value={selectedPropertyId}
                        onChange={(event) => setSelectedPropertyId(event.target.value)}
                      >
                        <option value="">General inquiry / No specific listing</option>
                        {properties.map((item) => (
                          <option key={item.id} value={String(item.id)}>
                            {item.title} — {item.location} ({item.price_display})
                          </option>
                        ))}
                        <option value="other">Other property name or area</option>
                      </select>
                    </div>

                    {selectedPropertyId === "other" && (
                      <div className="inquiry-field full">
                        <label htmlFor="inquiry-property">
                          Property name or location
                        </label>
                        <input
                          id="inquiry-property"
                          name="propertyReference"
                          type="text"
                          placeholder="Property name, area, or listing ID"
                          value={propertyReference}
                          onChange={(event) => setPropertyReference(event.target.value)}
                          required
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="inquiry-field full">
                    <label htmlFor="inquiry-property">
                      Property name or location
                    </label>
                    <input
                      id="inquiry-property"
                      name="propertyReference"
                      type="text"
                      placeholder="Property name, area, or listing ID"
                      value={propertyReference}
                      onChange={(event) => setPropertyReference(event.target.value)}
                    />
                  </div>
                )}

                <div className="inquiry-field">
                  <label htmlFor="inquiry-date">Preferred visit date</label>
                  <input
                    id="inquiry-date"
                    name="visitDate"
                    type="date"
                    value={visitDate}
                    onChange={(event) => setVisitDate(event.target.value)}
                  />
                </div>

                <div className="inquiry-field">
                  <label htmlFor="inquiry-time">Preferred time</label>
                  <select
                    id="inquiry-time"
                    name="visitTime"
                    value={visitTime}
                    onChange={(event) => setVisitTime(event.target.value)}
                  >
                    <option value="">Select a time</option>
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                </div>

                <div className="inquiry-field full">
                  <label htmlFor="inquiry-message">Message</label>
                  <textarea
                    id="inquiry-message"
                    name="message"
                    placeholder="Tell us what you would like to know..."
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="inquiry-error" role="alert">
                  {error}
                </p>
              )}

              {successMessage && (
                <p className="inquiry-success" role="status">
                  {successMessage}
                </p>
              )}

              <button className="inquiry-submit" type="submit" disabled={submitting}>
                {submitting ? "Sending Inquiry..." : "Send Inquiry"}
              </button>
            </form>

            <p className="inquiry-note">
              Your details will be used to respond to this property inquiry.
            </p>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default Inquiry;