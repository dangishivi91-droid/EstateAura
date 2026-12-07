import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

const PROPERTY_TYPES = [
  { value: "", label: "All types" },
  { value: "apartment", label: "Apartment" },
  { value: "villa", label: "Villa" },
  { value: "penthouse", label: "Penthouse" },
  { value: "house", label: "Independent House" },
  { value: "plot", label: "Plot / Land" },
  { value: "studio", label: "Studio" },
  { value: "commercial", label: "Commercial" },
];

function Propertydetail() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get("search") || "";
  const locationFilter = searchParams.get("location") || "";
  const typeFilter = searchParams.get("type") || "";
  const purposeFilter = searchParams.get("purpose") || "";
  const minPriceFilter = searchParams.get("min_price") || "";
  const maxPriceFilter = searchParams.get("max_price") || "";
  const bedroomsFilter = searchParams.get("bedrooms") || "";
  const selectedIdParam = routeId || searchParams.get("id") || "";

  const [filterForm, setFilterForm] = useState({
    search: searchQuery,
    location: locationFilter,
    type: typeFilter,
    purpose: purposeFilter,
    min_price: minPriceFilter,
    max_price: maxPriceFilter,
    bedrooms: bedroomsFilter,
  });

  const [listState, setListState] = useState({
    query: null,
    items: [],
    error: "",
  });

  const [detailState, setDetailState] = useState({
    id: null,
    data: null,
    error: "",
  });
  const [activeImage, setActiveImage] = useState("");

  const listQueryString = useMemo(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (locationFilter) params.set("location", locationFilter);
    if (typeFilter) params.set("type", typeFilter);
    if (purposeFilter) params.set("purpose", purposeFilter);
    if (minPriceFilter) params.set("min_price", minPriceFilter);
    if (maxPriceFilter) params.set("max_price", maxPriceFilter);
    if (bedroomsFilter) params.set("bedrooms", bedroomsFilter);
    return params.toString();
  }, [
    searchQuery,
    locationFilter,
    typeFilter,
    purposeFilter,
    minPriceFilter,
    maxPriceFilter,
    bedroomsFilter,
  ]);

  const [prevQueryString, setPrevQueryString] = useState(listQueryString);
  if (listQueryString !== prevQueryString) {
    setPrevQueryString(listQueryString);
    setFilterForm({
      search: searchQuery,
      location: locationFilter,
      type: typeFilter,
      purpose: purposeFilter,
      min_price: minPriceFilter,
      max_price: maxPriceFilter,
      bedrooms: bedroomsFilter,
    });
  }

  useEffect(() => {
    const controller = new AbortController();
    const path = listQueryString ? `/api/properties/?${listQueryString}` : "/api/properties/";
    apiRequest(path, { auth: false, signal: controller.signal })
      .then((data) => {
        setListState({
          query: listQueryString,
          items: Array.isArray(data) ? data : [],
          error: "",
        });
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setListState({
            query: listQueryString,
            items: [],
            error: err.message || "Unable to load properties right now.",
          });
        }
      });

    return () => controller.abort();
  }, [listQueryString]);

  const listLoading = listState.query !== listQueryString;
  const properties = useMemo(
    () => (listLoading ? [] : listState.items),
    [listLoading, listState.items]
  );
  const listError = listLoading ? "" : listState.error;

  const targetPropertyId = useMemo(() => {
    if (selectedIdParam) return selectedIdParam;
    if (properties.length > 0) return String(properties[0].id);
    return "";
  }, [selectedIdParam, properties]);

  useEffect(() => {
    if (!targetPropertyId) {
      return undefined;
    }

    const controller = new AbortController();
    apiRequest(`/api/properties/${encodeURIComponent(targetPropertyId)}/`, {
      auth: false,
      signal: controller.signal,
    })
      .then((data) => {
        setDetailState({ id: targetPropertyId, data, error: "" });
        const primaryUrl = data?.image || data?.images?.[0]?.image || "";
        setActiveImage(primaryUrl);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setDetailState({
            id: targetPropertyId,
            data: null,
            error: err.message || "Property not found.",
          });
        }
      });

    return () => controller.abort();
  }, [targetPropertyId]);

  const detailLoading = Boolean(targetPropertyId) && detailState.id !== targetPropertyId;
  const property =
    targetPropertyId && detailState.id === targetPropertyId ? detailState.data : null;
  const detailError =
    targetPropertyId && detailState.id === targetPropertyId ? detailState.error : "";

  function handleFilterSubmit(event) {
    event.preventDefault();
    const nextParams = new URLSearchParams();
    Object.entries(filterForm).forEach(([key, val]) => {
      const cleaned = val.trim();
      if (cleaned) nextParams.set(key, cleaned);
    });
    if (routeId) {
      const qs = nextParams.toString();
      navigate(qs ? `/propertydetail?${qs}` : "/propertydetail");
    } else {
      setSearchParams(nextParams);
    }
  }

  function handleClearFilters() {
    setFilterForm({
      search: "",
      location: "",
      type: "",
      purpose: "",
      min_price: "",
      max_price: "",
      bedrooms: "",
    });
    if (routeId) {
      navigate("/propertydetail");
    } else {
      setSearchParams({});
    }
  }

  function handleSelectProperty(id) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("id", String(id));
    if (routeId) {
      navigate(`/propertydetail?${nextParams.toString()}`);
    } else {
      setSearchParams(nextParams);
    }
  }

  const galleryUrls = useMemo(() => {
    if (!property) return [];
    const urls = [];
    if (property.image) urls.push(property.image);
    if (Array.isArray(property.images)) {
      property.images.forEach((item) => {
        if (item?.image && !urls.includes(item.image)) {
          urls.push(item.image);
        }
      });
    }
    return urls;
  }, [property]);

  const whatsappMessage = property
    ? encodeURIComponent(
        `Hi EstateAura, I am interested in ${property.title} in ${property.location}.`
      )
    : "";

  const hasActiveFilters = Boolean(
    searchQuery ||
      locationFilter ||
      typeFilter ||
      purposeFilter ||
      minPriceFilter ||
      maxPriceFilter ||
      bedroomsFilter
  );

  return (
    <>
      <style>{`
        .property-detail-page {
          color: #171717;
          font-family: Arial, Helvetica, sans-serif;
        }

        .property-detail-main {
          width: min(1120px, calc(100% - 40px));
          margin: 0 auto;
          padding: 35px 0 72px;
        }

        .property-breadcrumb {
          margin: 0 0 20px;
          color: #777;
          font-size: 0.86rem;
        }

        .property-breadcrumb a {
          color: #c75a12;
          text-decoration: none;
        }

        .property-filter-bar {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
          gap: 10px;
          margin-bottom: 26px;
          padding: 16px;
          border: 1px solid #e7e7e7;
          border-radius: 10px;
          background: #fafafa;
        }

        .property-filter-bar input,
        .property-filter-bar select {
          width: 100%;
          min-height: 39px;
          box-sizing: border-box;
          padding: 8px 10px;
          border: 1px solid #d8d8d8;
          border-radius: 7px;
          background: #fff;
          color: #171717;
          font: inherit;
          font-size: 0.85rem;
        }

        .property-filter-actions {
          display: flex;
          gap: 8px;
        }

        .property-filter-btn {
          flex: 1;
          min-height: 39px;
          padding: 0 12px;
          border: 0;
          border-radius: 7px;
          background: #f47721;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-size: 0.85rem;
          font-weight: 700;
        }

        .property-filter-btn.secondary {
          border: 1px solid #171717;
          background: #171717;
        }

        .property-selector {
          margin-bottom: 28px;
        }

        .property-selector-title {
          margin: 0 0 12px;
          color: #555;
          font-size: 0.85rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .property-selector-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
          gap: 12px;
        }

        .property-selector-card {
          display: grid;
          gap: 4px;
          padding: 14px;
          border: 1px solid #e5e5e5;
          border-radius: 9px;
          background: #fff;
          color: #171717;
          cursor: pointer;
          font: inherit;
          text-align: left;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .property-selector-card:hover,
        .property-selector-card.active {
          border-color: #f47721;
          box-shadow: 0 8px 22px rgba(244, 119, 33, 0.12);
        }

        .property-selector-card.active {
          background: #fff8f2;
        }

        .property-selector-card strong {
          font-size: 0.95rem;
        }

        .property-selector-card span {
          color: #666;
          font-size: 0.82rem;
        }

        .property-selector-card em {
          color: #e76512;
          font-style: normal;
          font-size: 0.88rem;
          font-weight: 700;
        }

        .property-state-box {
          padding: 36px 24px;
          border: 1px solid #e5e5e5;
          border-radius: 12px;
          background: #fff;
          text-align: center;
        }

        .property-state-box h2 {
          margin: 0 0 8px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 1.5rem;
          font-weight: 500;
        }

        .property-state-box p {
          margin: 0 0 16px;
          color: #666;
        }

        .property-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 22px;
        }

        .property-status {
          display: inline-block;
          margin-bottom: 10px;
          padding: 6px 10px;
          border-radius: 5px;
          background: #fff0e5;
          color: #b94f0b;
          font-size: 0.78rem;
          font-weight: 700;
          text-transform: uppercase;
        }

        .property-title {
          margin: 0 0 8px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(2rem, 5vw, 3.2rem);
          font-weight: 500;
          letter-spacing: -0.035em;
        }

        .property-location {
          margin: 0;
          color: #6b6b6b;
          font-size: 0.95rem;
        }

        .property-price {
          flex-shrink: 0;
          color: #f47721;
          font-size: 1.6rem;
          font-weight: 750;
        }

        .property-hero-image {
          display: block;
          width: 100%;
          height: clamp(260px, 48vw, 520px);
          border-radius: 12px;
          background: linear-gradient(135deg, #ded7cf, #f5eee6);
          object-fit: cover;
        }

        .property-hero-placeholder {
          display: grid;
          place-items: center;
          width: 100%;
          height: clamp(240px, 38vw, 400px);
          border-radius: 12px;
          background: linear-gradient(135deg, #171717, #2f2f2f);
          color: #f5eee6;
          font-size: 1rem;
        }

        .property-thumbs {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 12px;
        }

        .property-thumb {
          width: 84px;
          height: 60px;
          padding: 0;
          overflow: hidden;
          border: 2px solid transparent;
          border-radius: 7px;
          background: #f5f5f5;
          cursor: pointer;
        }

        .property-thumb.active {
          border-color: #f47721;
        }

        .property-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .property-facts {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin: 22px 0 34px;
        }

        .property-fact {
          padding: 17px;
          border: 1px solid #e7e7e7;
          border-radius: 9px;
          background: #fff;
        }

        .property-fact span {
          display: block;
          margin-bottom: 6px;
          color: #777;
          font-size: 0.8rem;
        }

        .property-fact strong {
          color: #171717;
          font-size: 1rem;
        }

        .property-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px;
          gap: 34px;
          align-items: start;
        }

        .property-section {
          margin-bottom: 32px;
        }

        .property-section h2 {
          margin: 0 0 13px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 1.6rem;
          font-weight: 500;
        }

        .property-description {
          margin: 0;
          color: #5f5f5f;
          line-height: 1.8;
          white-space: pre-line;
        }

        .property-amenities {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          padding: 0;
          list-style: none;
        }

        .property-amenities li {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #454545;
          font-size: 0.92rem;
        }

        .property-amenities li::before {
          color: #f47721;
          content: "✓";
          font-weight: 800;
        }

        .property-contact-card {
          position: sticky;
          top: 20px;
          padding: 22px;
          border: 1px solid #e5e5e5;
          border-radius: 11px;
          background: #fff;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.06);
        }

        .property-contact-card h2 {
          margin: 0 0 8px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 1.4rem;
          font-weight: 500;
        }

        .property-contact-card p {
          margin: 0 0 18px;
          color: #707070;
          font-size: 0.9rem;
          line-height: 1.6;
        }

        .property-contact-actions {
          display: grid;
          gap: 10px;
        }

        .property-action {
          display: flex;
          min-height: 44px;
          align-items: center;
          justify-content: center;
          border: 1px solid #171717;
          border-radius: 7px;
          background: #171717;
          color: #fff;
          font-size: 0.9rem;
          font-weight: 700;
          text-decoration: none;
        }

        .property-action.primary {
          border-color: #f47721;
          background: #f47721;
        }

        .property-action:hover {
          filter: brightness(0.92);
        }

        @media (max-width: 760px) {
          .property-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .property-facts {
            grid-template-columns: repeat(2, 1fr);
          }

          .property-layout {
            grid-template-columns: 1fr;
          }

          .property-contact-card {
            position: static;
          }
        }

        @media (max-width: 480px) {
          .property-detail-main {
            width: calc(100% - 30px);
            padding-top: 25px;
          }

          .property-amenities {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="property-detail-page">
        <Navbar />

        <main className="property-detail-main">
          <p className="property-breadcrumb">
            <Link to="/home">Home</Link> /{" "}
            <Link to="/propertydetail">Properties</Link> /{" "}
            {property ? property.title : "Property details"}
          </p>

          <form
            className="property-filter-bar"
            aria-label="Filter properties"
            onSubmit={handleFilterSubmit}
          >
            <input
              type="text"
              aria-label="Keyword search"
              placeholder="Keyword"
              value={filterForm.search}
              onChange={(e) =>
                setFilterForm((prev) => ({ ...prev, search: e.target.value }))
              }
            />
            <input
              type="text"
              aria-label="Location filter"
              placeholder="Location"
              value={filterForm.location}
              onChange={(e) =>
                setFilterForm((prev) => ({ ...prev, location: e.target.value }))
              }
            />
            <select
              aria-label="Listing purpose"
              value={filterForm.purpose}
              onChange={(e) =>
                setFilterForm((prev) => ({ ...prev, purpose: e.target.value }))
              }
            >
              <option value="">Buy or Rent</option>
              <option value="buy">Buy</option>
              <option value="rent">Rent</option>
            </select>
            <select
              aria-label="Property type"
              value={filterForm.type}
              onChange={(e) =>
                setFilterForm((prev) => ({ ...prev, type: e.target.value }))
              }
            >
              {PROPERTY_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              aria-label="Minimum price"
              placeholder="Min price"
              value={filterForm.min_price}
              onChange={(e) =>
                setFilterForm((prev) => ({ ...prev, min_price: e.target.value }))
              }
            />
            <input
              type="number"
              min="0"
              aria-label="Maximum price"
              placeholder="Max price"
              value={filterForm.max_price}
              onChange={(e) =>
                setFilterForm((prev) => ({ ...prev, max_price: e.target.value }))
              }
            />
            <select
              aria-label="Bedrooms"
              value={filterForm.bedrooms}
              onChange={(e) =>
                setFilterForm((prev) => ({ ...prev, bedrooms: e.target.value }))
              }
            >
              <option value="">Bedrooms</option>
              <option value="1">1 BHK</option>
              <option value="2">2 BHK</option>
              <option value="3">3 BHK</option>
              <option value="4+">4+ BHK</option>
            </select>
            <div className="property-filter-actions">
              <button className="property-filter-btn" type="submit">
                Filter
              </button>
              {hasActiveFilters && (
                <button
                  className="property-filter-btn secondary"
                  type="button"
                  onClick={handleClearFilters}
                >
                  Reset
                </button>
              )}
            </div>
          </form>

          {!listLoading && properties.length > 1 && (
            <section className="property-selector" aria-label="Matching properties">
              <p className="property-selector-title">
                {properties.length} Active Listings
              </p>
              <div className="property-selector-grid">
                {properties.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`property-selector-card${
                      property && property.id === item.id ? " active" : ""
                    }`}
                    onClick={() => handleSelectProperty(item.id)}
                  >
                    <strong>{item.title}</strong>
                    <span>
                      {item.location} · {item.listing_purpose_display}
                    </span>
                    <em>{item.price_display}</em>
                  </button>
                ))}
              </div>
            </section>
          )}

          {listLoading || detailLoading ? (
            <div className="property-state-box" role="status">
              <h2>Loading property details...</h2>
              <p>Fetching the latest active listings from EstateAura.</p>
            </div>
          ) : listError || detailError ? (
            <div className="property-state-box" role="alert">
              <h2>Unable to load property</h2>
              <p>{detailError || listError}</p>
              {hasActiveFilters && (
                <button
                  className="property-filter-btn"
                  type="button"
                  onClick={handleClearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : !property ? (
            <div className="property-state-box">
              <h2>No active properties found</h2>
              <p>
                {hasActiveFilters
                  ? "No listings match your current search or filters."
                  : "No active listings have been published in Django Admin yet."}
              </p>
              {hasActiveFilters && (
                <button
                  className="property-filter-btn"
                  type="button"
                  onClick={handleClearFilters}
                >
                  Show all listings
                </button>
              )}
            </div>
          ) : (
            <>
              <header className="property-heading">
                <div>
                  <span className="property-status">{property.listing_badge}</span>
                  <h1 className="property-title">{property.title}</h1>
                  <p className="property-location">{property.location}</p>
                </div>

                <div className="property-price">{property.price_display}</div>
              </header>

              {activeImage ? (
                <img
                  className="property-hero-image"
                  src={activeImage}
                  alt={`${property.title}, a property in ${property.location}`}
                />
              ) : (
                <div className="property-hero-placeholder">
                  No property image uploaded yet
                </div>
              )}

              {galleryUrls.length > 1 && (
                <div className="property-thumbs" aria-label="Property gallery">
                  {galleryUrls.map((url, index) => (
                    <button
                      key={url}
                      type="button"
                      className={`property-thumb${activeImage === url ? " active" : ""}`}
                      onClick={() => setActiveImage(url)}
                      aria-label={`View image ${index + 1}`}
                    >
                      <img src={url} alt={`${property.title} view ${index + 1}`} />
                    </button>
                  ))}
                </div>
              )}

              <section className="property-facts" aria-label="Property facts">
                <div className="property-fact">
                  <span>Property type</span>
                  <strong>{property.property_type_display}</strong>
                </div>
                <div className="property-fact">
                  <span>Bedrooms</span>
                  <strong>{property.bedrooms}</strong>
                </div>
                <div className="property-fact">
                  <span>Bathrooms</span>
                  <strong>{property.bathrooms}</strong>
                </div>
                <div className="property-fact">
                  <span>Built-up area</span>
                  <strong>{property.area_display}</strong>
                </div>
              </section>

              <div className="property-layout">
                <div>
                  <section className="property-section">
                    <h2>About this property</h2>
                    <p className="property-description">{property.description}</p>
                  </section>

                  {property.amenities_list && property.amenities_list.length > 0 && (
                    <section className="property-section">
                      <h2>Property amenities</h2>
                      <ul className="property-amenities">
                        {property.amenities_list.map((amenity) => (
                          <li key={amenity}>{amenity}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>

                <aside className="property-contact-card">
                  <h2>Interested in this home?</h2>
                  <p>
                    Ask a question or request a property visit. Our team will
                    help with the next steps.
                  </p>

                  <div className="property-contact-actions">
                    <Link
                      className="property-action primary"
                      to={`/inquiry?property=${property.id}`}
                    >
                      Send an inquiry
                    </Link>

                    <Link className="property-action" to="/contact">
                      Contact EstateAura
                    </Link>

                    <a
                      className="property-action"
                      href={`https://wa.me/919876543210?text=${whatsappMessage}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp about this property
                    </a>
                  </div>
                </aside>
              </div>
            </>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
}

export default Propertydetail;
