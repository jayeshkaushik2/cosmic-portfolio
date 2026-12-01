import Layout from "./layouts/layout";
import Navbar from "./components/NavBar";
import ExperienceSection from "./components/Experience";
import ProjectsSection from "./components/Project";
import TechnologiesSection from "./components/Skill";
import ContactSection from "./components/Contact";
import "./App.css";
import Summary from "./components/Summary";
import MarsRevolving from "./components/MarsRevolving";

export default function App() {
  const openResumeModal = () => {
    // Connect this to your resume modal implementation.
  };

  return (
    <Layout contentClassName="app-content">
      <Navbar onResumeClick={openResumeModal} />
      <Summary/>
      <main className="portfolio-sections">
        <ExperienceSection />
        <ProjectsSection />
        <TechnologiesSection />
        <ContactSection />
        {/* <MarsRevolving /> */}
      </main>
    </Layout>
  );
}
