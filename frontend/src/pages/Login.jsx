import { useState } from "react";
import { useNavigate } from "react-router-dom";

const USERS_KEY = "estateAuraUsers";
const CURRENT_USER_KEY = "currentUser";
const DEMO_EMAIL = "demo@estateaura.com";
const DEMO_PASSWORD = "Estate@123";

function loadUsers() {
  let users = [];

  try {
    users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    if (!Array.isArray(users)) users = [];
  } catch {
    users = [];
  }

  const demoExists = users.some((user) => user.email === DEMO_EMAIL);

  if (!demoExists) {
    users.push({
      name: "EstateAura Demo",
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  return users;
}

function Login({ initialMode = "signup" }) {
  const navigate = useNavigate();

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [autoLogin, setAutoLogin] = useState(false);
  const [error, setError] = useState("");

  function saveLogin(user) {
    const savedUser = JSON.stringify({
      name: user.name,
      email: user.email,
    });

    localStorage.removeItem(CURRENT_USER_KEY);
    sessionStorage.removeItem(CURRENT_USER_KEY);

    if (autoLogin) {
      localStorage.setItem(CURRENT_USER_KEY, savedUser);
    } else {
      sessionStorage.setItem(CURRENT_USER_KEY, savedUser);
    }

    navigate("/home", { replace: true });
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    const users = loadUsers();

    if (mode === "signup") {
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (users.some((user) => user.email === cleanEmail)) {
        setError("An account with this email already exists.");
        return;
      }

      const newUser = {
        name: name.trim(),
        email: cleanEmail,
        password,
      };

      users.push(newUser);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      saveLogin(newUser);
      return;
    }

    const matchingUser = users.find(
      (user) => user.email === cleanEmail && user.password === password
    );

    if (!matchingUser) {
      setError("Email or password is incorrect.");
      return;
    }

    saveLogin(matchingUser);
  }

  function handleDemoLogin() {
    const demoUser = loadUsers().find((user) => user.email === DEMO_EMAIL);

    if (demoUser) {
      saveLogin(demoUser);
    }
  }

  return (
    <>
      <style>{`
        .ea-auth-page {
          min-height: 100vh;
          display: grid;
          place-items: center;
          box-sizing: border-box;
          padding: 28px;
          background: #f3f2f0;
          color: #171717;
          font-family: Arial, Helvetica, sans-serif;
        }

        .ea-auth-layout {
          display: grid;
          width: min(100%, 1000px);
          min-height: 590px;
          grid-template-columns: 1fr 1fr;
          overflow: hidden;
          border-radius: 18px;
          background: #fff;
          box-shadow: 0 22px 65px rgba(0, 0, 0, 0.14);
        }

        .ea-auth-promo {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 38px;
          background: #171717;
          color: #fff;
        }

        .ea-auth-brand {
          margin: 0;
          color: #fff;
          font-size: 1.25rem;
          font-weight: 750;
          letter-spacing: -0.04em;
        }

        .ea-auth-brand span {
          color: #f47721;
        }

        .ea-auth-promo-copy {
          max-width: 360px;
          padding: 48px 0;
        }

        .ea-auth-eyebrow {
          margin: 0 0 13px;
          color: #ff9a50;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .ea-auth-promo h2 {
          margin: 0 0 15px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(2.5rem, 5vw, 3.7rem);
          font-weight: 500;
          line-height: 1.05;
        }

        .ea-auth-promo-copy p:last-child {
          color: #c8c8c8;
          line-height: 1.7;
        }

        .ea-auth-promo-foot {
          margin: 0;
          color: #aaa;
          font-size: 0.82rem;
        }

        .ea-auth-form-side {
          display: grid;
          place-items: center;
          padding: 38px;
        }

        .ea-auth-form-wrap {
          width: min(100%, 390px);
        }

        .ea-auth-title {
          margin: 0 0 7px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 2rem;
          font-weight: 500;
        }

        .ea-auth-subtitle {
          margin: 0 0 20px;
          color: #737373;
          font-size: 0.9rem;
          line-height: 1.6;
        }

        .ea-auth-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 5px;
          margin-bottom: 20px;
          padding: 4px;
          border-radius: 9px;
          background: #f1f0ee;
        }

        .ea-auth-tab {
          min-height: 39px;
          border: 0;
          border-radius: 7px;
          background: transparent;
          color: #666;
          cursor: pointer;
          font: inherit;
          font-weight: 650;
        }

        .ea-auth-tab.active {
          background: #fff;
          color: #171717;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
        }

        .ea-auth-fields {
          display: grid;
          gap: 13px;
        }

        .ea-auth-field {
          display: grid;
          gap: 6px;
        }

        .ea-auth-field label {
          color: #333;
          font-size: 0.84rem;
          font-weight: 650;
        }

        .ea-auth-field input {
          width: 100%;
          min-height: 43px;
          box-sizing: border-box;
          padding: 10px 12px;
          border: 1px solid #dedbd8;
          border-radius: 7px;
          outline: none;
          color: #171717;
          font: inherit;
        }

        .ea-auth-field input:focus {
          border-color: #f47721;
          box-shadow: 0 0 0 3px rgba(244, 119, 33, 0.13);
        }

        .ea-auth-remember {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #555;
          font-size: 0.84rem;
        }

        .ea-auth-remember input {
          accent-color: #f47721;
        }

        .ea-auth-error {
          margin: 0;
          color: #b42318;
          font-size: 0.84rem;
        }

        .ea-auth-submit {
          min-height: 45px;
          border: 0;
          border-radius: 7px;
          background: #f47721;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-weight: 750;
        }

        .ea-auth-submit:hover {
          background: #df6413;
        }

        .ea-demo-box {
          margin-top: 17px;
          padding: 13px;
          border: 1px dashed #f1b17e;
          border-radius: 8px;
          background: #fff8f2;
        }

        .ea-demo-box strong {
          display: block;
          margin-bottom: 7px;
          color: #6e3a17;
          font-size: 0.82rem;
        }

        .ea-demo-box p {
          margin: 4px 0;
          color: #65574d;
          font-size: 0.78rem;
        }

        .ea-demo-box button {
          margin-top: 8px;
          padding: 0;
          border: 0;
          background: transparent;
          color: #bd5811;
          cursor: pointer;
          font: inherit;
          font-size: 0.8rem;
          font-weight: 750;
        }

        .ea-auth-note {
          margin: 16px 0 0;
          color: #888;
          font-size: 0.75rem;
          line-height: 1.5;
          text-align: center;
        }

        @media (max-width: 700px) {
          .ea-auth-page {
            padding: 16px;
          }

          .ea-auth-layout {
            max-width: 470px;
            grid-template-columns: 1fr;
          }

          .ea-auth-promo {
            min-height: 190px;
            padding: 24px;
          }

          .ea-auth-promo-copy {
            padding: 26px 0 8px;
          }

          .ea-auth-promo h2 {
            font-size: 2rem;
          }

          .ea-auth-promo-copy p:last-child,
          .ea-auth-promo-foot {
            display: none;
          }

          .ea-auth-form-side {
            padding: 26px 22px;
          }
        }
      `}</style>

      <main className="ea-auth-page">
        <div className="ea-auth-layout">
          <section className="ea-auth-promo">
            <p className="ea-auth-brand">
              Estate<span>Aura</span>
            </p>

            <div className="ea-auth-promo-copy">
              <p className="ea-auth-eyebrow">Find your place</p>
              <h2>A home that feels like you.</h2>
              <p>
                Discover homes you will love and make your next move with
                confidence.
              </p>
            </div>

            <p className="ea-auth-promo-foot">
              A better way to find your next home.
            </p>
          </section>

          <section className="ea-auth-form-side">
            <div className="ea-auth-form-wrap">
              <h1 className="ea-auth-title">
                {mode === "signup" ? "Create your account" : "Welcome back"}
              </h1>

              <p className="ea-auth-subtitle">
                {mode === "signup"
                  ? "Sign up to save homes and enquire about properties."
                  : "Log in to continue to your EstateAura account."}
              </p>

              <div className="ea-auth-tabs" role="tablist" aria-label="Account options">
                <button
                  className={`ea-auth-tab${mode === "signup" ? " active" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  onClick={() => switchMode("signup")}
                >
                  Sign up
                </button>

                <button
                  className={`ea-auth-tab${mode === "login" ? " active" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  onClick={() => switchMode("login")}
                >
                  Login
                </button>
              </div>

              <form className="ea-auth-fields" onSubmit={handleSubmit}>
                {mode === "signup" && (
                  <div className="ea-auth-field">
                    <label htmlFor="ea-name">Full name</label>
                    <input
                      id="ea-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="ea-auth-field">
                  <label htmlFor="ea-email">Email address</label>
                  <input
                    id="ea-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>

                <div className="ea-auth-field">
                  <label htmlFor="ea-password">Password</label>
                  <input
                    id="ea-password"
                    type="password"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    placeholder={mode === "signup" ? "Create a password" : "Enter your password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </div>

                {mode === "signup" && (
                  <div className="ea-auth-field">
                    <label htmlFor="ea-confirm-password">Confirm password</label>
                    <input
                      id="ea-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      required
                    />
                  </div>
                )}

                <label className="ea-auth-remember">
                  <input
                    type="checkbox"
                    checked={autoLogin}
                    onChange={(event) => setAutoLogin(event.target.checked)}
                  />
                  Auto Login on this device
                </label>

                {error && (
                  <p className="ea-auth-error" role="alert">
                    {error}
                  </p>
                )}

                <button className="ea-auth-submit" type="submit">
                  {mode === "signup" ? "Create account" : "Login"}
                </button>
              </form>

              {mode === "login" && (
                <div className="ea-demo-box">
                  <strong>Demo login details</strong>
                  <p>Email: {DEMO_EMAIL}</p>
                  <p>Password: {DEMO_PASSWORD}</p>
                  <button type="button" onClick={handleDemoLogin}>
                    Auto Login with demo account
                  </button>
                </div>
              )}

              <p className="ea-auth-note">
                Demo account: {DEMO_EMAIL} / {DEMO_PASSWORD}
              </p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default Login;