
import "./styles/summary.css";

const Summary = () => {
  return (
    <section className="summary-section" id="summary">
      <div className="summary-content">

        <span className="summary-description">
          ENGINEER · INNOVATOR
        </span>

        <div className="summary-header-group">
          <h1 className="summary-name">
            <span className="name-white">Jayesh Kaushik</span>{" "}
          </h1>

          <h2 className="summary-subtitle">
            <span className="subtitle-main">
              Engineer, Building Future
            </span>
            {/* <span className="subtitle-highlight">
              Innovation Into Existence.
            </span> */}
          </h2>
        </div>

        <p className="summary-description">
          Turning ideas into technology.
          Engineering what's next.
        </p>

      </div>
    </section>
  );
};

export default Summary;