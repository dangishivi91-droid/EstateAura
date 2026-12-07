import { Link } from "react-router-dom";

function Footer() {
  return (
    <>
      <style>{`
        .estate-footer {
          background: #171717;
          color: #fff;
          font-family: Arial, Helvetica, sans-serif;
        }

        .estate-footer__inner {
          display: grid;
          width: min(1100px, calc(100% - 40px));
          grid-template-columns: 1.4fr 1fr 1fr;
          gap: 40px;
          margin: 0 auto;
          padding: 46px 0 36px;
        }

        .estate-footer__brand {
          margin: 0 0 12px;
          color: #fff;
          font-size: 1.45rem;
          font-weight: 750;
          letter-spacing: -0.04em;
        }

        .estate-footer__brand span {
          color: #f47721;
        }

        .estate-footer__text {
          max-width: 350px;
          margin: 0;
          color: #c5c5c5;
          font-size: 0.9rem;
          line-height: 1.7;
        }

        .estate-footer__heading {
          margin: 3px 0 15px;
          color: #ff914d;
          font-size: 0.9rem;
          font-weight: 700;
        }

        .estate-footer__links {
          display: grid;
          gap: 11px;
        }

        .estate-footer__link {
          width: fit-content;
          color: #d1d1d1;
          font-size: 0.88rem;
          text-decoration: none;
        }

        .estate-footer__link:hover {
          color: #fff;
          text-decoration: underline;
        }

        .estate-footer__bottom {
          border-top: 1px solid #383838;
          padding: 17px 20px;
          color: #aaa;
          font-size: 0.8rem;
          text-align: center;
        }

        @media (max-width: 680px) {
          .estate-footer__inner {
            width: calc(100% - 36px);
            grid-template-columns: 1fr 1fr;
            gap: 28px 20px;
            padding: 36px 0 28px;
          }

          .estate-footer__about {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 420px) {
          .estate-footer__inner {
            grid-template-columns: 1fr;
          }

          .estate-footer__about {
            grid-column: auto;
          }
        }
      `}</style>

      <footer className="estate-footer">
        <div className="estate-footer__inner">
          <section className="estate-footer__about">
            <h2 className="estate-footer__brand">
              Estate<span>Aura</span>
            </h2>
            <p className="estate-footer__text">
              Find a place that feels like home. Explore properties and connect
              with the EstateAura team for help with your next move.
            </p>
          </section>

          <nav aria-label="Footer navigation">
            <h3 className="estate-footer__heading">Explore</h3>
            <div className="estate-footer__links">
              <Link className="estate-footer__link" to="/">Sign up / Login</Link>
              <Link className="estate-footer__link" to="/propertydetail">Property details</Link>
              <Link className="estate-footer__link" to="/inquiry">Inquiry</Link>
              <Link className="estate-footer__link" to="/contact">Contact</Link>
            </div>
          </nav>

          <section>
            <h3 className="estate-footer__heading">Contact</h3>
            <div className="estate-footer__links">
              <a
                className="estate-footer__link"
                href="mailto:hello@estateaura.com"
              >
                hello@estateaura.com
              </a>
              <a
                className="estate-footer__link"
                href="tel:+919876543210"
              >
                +91 98765 43210
              </a>
            </div>
          </section>
        </div>

        <div className="estate-footer__bottom">
          © {new Date().getFullYear()} EstateAura. All rights reserved.
        </div>
      </footer>
    </>
  );
}

export default Footer;