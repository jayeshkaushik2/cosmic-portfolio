
import "./styles/summary.css";

const Summary = () => {
  return (
    <section className="summary-section" id="summary">
      <div className="summary-content">

        <span className="summary-label">
          ENGINEER · INNOVATOR
        </span>

        <div className="summary-header-group">
          <h1 className="summary-name">
            <span className="name-white">Jayesh</span>{" "}
            <span className="name-gradient">Kaushik</span>
          </h1>

          <h2 className="summary-subtitle">
            <span className="subtitle-main">
              Engineer, Building Future
            </span>
            <span className="subtitle-highlight">
              Innovation Into Existence.
            </span>
          </h2>
        </div>

        <div className="summary-divider" />

        <p className="summary-description">
          Turning ideas into technology.
          Engineering what's next.
        </p>

      </div>
    </section>
  );
};

export default Summary;