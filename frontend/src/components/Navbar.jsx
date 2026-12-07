import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { AUTH_CHANGE_EVENT, apiRequest, clearAuth, isAuthenticated } from "../api";

function Navbar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [isLoggedIn, setIsLoggedIn] = useState(() => isAuthenticated());
  const [menuOpen, setMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearch(urlSearch);
  }

  useEffect(() => {
    function syncAuth() {
      setIsLoggedIn(isAuthenticated());
    }
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  useEffect(() => {
    const query = search.trim();
    if (query.length < 2 || !showSuggestions) {
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await apiRequest(
          `/api/properties/?search=${encodeURIComponent(query)}`,
          { auth: false, signal: controller.signal }
        );
        setSuggestions(Array.isArray(results) ? results.slice(0, 5) : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setSuggestions([]);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, showSuggestions]);

  const visibleSuggestions =
    showSuggestions && search.trim().length >= 2 ? suggestions : [];

  function handleSearch(event) {
    event.preventDefault();
    setShowSuggestions(false);

    const query = search.trim();

    if (!query) {
      navigate("/propertydetail");
      setMenuOpen(false);
      return;
    }

    navigate(`/propertydetail?search=${encodeURIComponent(query)}`);
    setMenuOpen(false);
  }

  function handleSelectSuggestion(propertyId) {
    setShowSuggestions(false);
    setMenuOpen(false);
    navigate(`/propertydetail?id=${propertyId}`);
  }

  function handleLogout() {
    clearAuth();
    setIsLoggedIn(false);
    setMenuOpen(false);
    navigate("/");
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <style>{`
        .estate-navbar {
          position: relative;
          z-index: 10;
          border-bottom: 1px solid #e8e8e8;
          background: #fff;
          font-family: Arial, Helvetica, sans-serif;
        }

        .estate-navbar__inner {
          display: flex;
          width: min(1200px, calc(100% - 40px));
          min-height: 76px;
          align-items: center;
          gap: 22px;
          margin: 0 auto;
        }

        .estate-navbar__brand {
          flex-shrink: 0;
          color: #171717;
          font-size: 1.35rem;
          font-weight: 750;
          letter-spacing: -0.04em;
          text-decoration: none;
        }

        .estate-navbar__brand span {
          color: #f47721;
        }

        .estate-navbar__toggle {
          display: none;
          min-height: 40px;
          padding: 0 12px;
          border: 1px solid #dedede;
          border-radius: 7px;
          background: #fff;
          color: #171717;
          cursor: pointer;
          font: inherit;
        }

        .estate-navbar__content {
          display: flex;
          flex: 1;
          align-items: center;
          justify-content: flex-end;
          gap: 19px;
        }

        .estate-navbar__links {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .estate-navbar__link {
          color: #555;
          font-size: 0.9rem;
          font-weight: 650;
          text-decoration: none;
          white-space: nowrap;
        }

        .estate-navbar__link:hover,
        .estate-navbar__link.active {
          color: #e76512;
        }

        .estate-navbar__search-wrap {
          position: relative;
          width: min(250px, 25vw);
        }

        .estate-navbar__search {
          display: flex;
          width: 100%;
          min-height: 39px;
          overflow: hidden;
          border: 1px solid #dedede;
          border-radius: 7px;
          background: #fff;
        }

        .estate-navbar__suggestions {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          z-index: 30;
          margin: 0;
          padding: 4px;
          list-style: none;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          background: #fff;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12);
        }

        .estate-navbar__suggestions button {
          display: flex;
          width: 100%;
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
          padding: 8px 10px;
          border: 0;
          border-radius: 6px;
          background: transparent;
          color: #171717;
          cursor: pointer;
          font: inherit;
          text-align: left;
        }

        .estate-navbar__suggestions button:hover {
          background: #fff3e9;
        }

        .estate-navbar__suggestions strong {
          font-size: 0.84rem;
          font-weight: 700;
        }

        .estate-navbar__suggestions span {
          color: #666;
          font-size: 0.76rem;
        }

        .estate-navbar__search input {
          width: 100%;
          min-width: 0;
          padding: 8px 10px;
          border: 0;
          outline: 0;
          color: #171717;
          font: inherit;
          font-size: 0.85rem;
        }

        .estate-navbar__search button {
          padding: 0 11px;
          border: 0;
          background: #f47721;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-size: 0.82rem;
          font-weight: 700;
        }

        .estate-navbar__search button:hover {
          background: #df6413;
        }

        .estate-navbar__logout {
          min-height: 39px;
          padding: 0 13px;
          border: 1px solid #171717;
          border-radius: 7px;
          background: #171717;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-size: 0.86rem;
          font-weight: 700;
        }

        .estate-navbar__logout:hover {
          background: #333;
        }

        @media (max-width: 980px) {
          .estate-navbar__inner {
            flex-wrap: wrap;
            gap: 12px;
            padding: 14px 0;
          }

          .estate-navbar__toggle {
            display: inline-block;
            margin-left: auto;
          }

          .estate-navbar__content {
            display: none;
            width: 100%;
            flex: 0 0 100%;
          }

          .estate-navbar__content.open {
            display: flex;
            flex-direction: column;
            align-items: stretch;
          }

          .estate-navbar__links {
            flex-wrap: wrap;
            gap: 13px 18px;
            padding: 7px 0;
          }

          .estate-navbar__search-wrap {
            width: 100%;
          }

          .estate-navbar__search {
            width: 100%;
          }

          .estate-navbar__logout {
            align-self: flex-start;
          }
        }

        @media (max-width: 480px) {
          .estate-navbar__inner {
            width: calc(100% - 28px);
          }

          .estate-navbar__links {
            display: grid;
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>

      <header className="estate-navbar">
        <div className="estate-navbar__inner">
          <Link
            className="estate-navbar__brand"
            to="/propertydetail"
            onClick={closeMenu}
          >
            Estate<span>Aura</span>
          </Link>

          <button
            className="estate-navbar__toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>

          <div className={`estate-navbar__content${menuOpen ? " open" : ""}`}>
            <nav className="estate-navbar__links" aria-label="Main navigation">
              <NavLink
                className={({ isActive }) =>
                  `estate-navbar__link${isActive ? " active" : ""}`
                }
                to="/propertydetail"
                onClick={closeMenu}
              >
                Property details
              </NavLink>

              <NavLink
                className={({ isActive }) =>
                  `estate-navbar__link${isActive ? " active" : ""}`
                }
                to="/inquiry"
                onClick={closeMenu}
              >
                Inquiry
              </NavLink>

              <NavLink
                className={({ isActive }) =>
                  `estate-navbar__link${isActive ? " active" : ""}`
                }
                to="/contact"
                onClick={closeMenu}
              >
                Contact
              </NavLink>
            </nav>

            <div
              className="estate-navbar__search-wrap"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setShowSuggestions(false);
                }
              }}
            >
              <form
                className="estate-navbar__search"
                role="search"
                onSubmit={handleSearch}
              >
                <input
                  type="search"
                  aria-label="Search properties"
                  placeholder="Search properties"
                  value={search}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setShowSuggestions(true);
                  }}
                />
                <button type="submit">Search</button>
              </form>

              {visibleSuggestions.length > 0 && (
                <ul className="estate-navbar__suggestions" aria-label="Matching properties">
                  {visibleSuggestions.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectSuggestion(item.id)}
                      >
                        <strong>{item.title}</strong>
                        <span>
                          {item.location} · {item.price_display}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {isLoggedIn ? (
              <button
                className="estate-navbar__logout"
                type="button"
                onClick={handleLogout}
              >
                Logout
              </button>
            ) : (
              <Link className="estate-navbar__link" to="/" onClick={closeMenu}>
                Sign up / Login
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;