import Layout from "./layouts/layout";
import Navbar from "./components/NavBar";
import ExperienceSection from "./components/Experience";
import ProjectsSection from "./components/Project";
import TechnologiesSection from "./components/Skill";
import ResumeSection from "./components/Resume";
import ContactSection from "./components/Contact";
import "./App.css";
import Summary from "./components/Summary";
import MarsRevolving from "./components/MarsRevolving";
import Footer from "./components/Footer";

export default function App() {
  const openResumeModal = () => {
    document.getElementById("resume")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <Layout contentClassName="app-content">
      <Navbar onResumeClick={openResumeModal} />
      <Summary/>
      <main className="portfolio-sections">
        <ExperienceSection />
        <ProjectsSection />
        <TechnologiesSection />
        <ResumeSection />
        <ContactSection />
        <Footer />
        {/* <MarsRevolving /> */}
      </main>
    </Layout>
  );
}
