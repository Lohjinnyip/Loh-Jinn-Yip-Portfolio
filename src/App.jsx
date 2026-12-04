import EditBayBackground from "./components/EditBayBackground";
import ScrollBar from "./components/ScrollBar";
import Hero from "./components/Hero";
import FeaturedFilm from "./components/FeaturedFilm";
import WorkSlider from "./components/WorkSlider";
import Work from "./components/Work";
import Marquee from "./components/Marquee";
import Gallery from "./components/Gallery";
import About from "./components/About";
import Contact from "./components/Contact";
import { ShowreelProvider } from "./components/ShowreelModal";
import { useReveal } from "./hooks/useScrollSpy";

function App() {
  useReveal();

  return (
    <ShowreelProvider>
      <EditBayBackground />
      <ScrollBar />
      <main>
        <Hero />
        <FeaturedFilm />
        <WorkSlider />
        <Work />
        <Marquee />
        <Gallery />
        <About />
        <Contact />
      </main>
      <footer className="footer">
        <div className="container">
          © {new Date().getFullYear()} Loh Jinn Yip · Video Editor · Content Creator · AI Visual Creator
        </div>
      </footer>
    </ShowreelProvider>
  );
}

export default App;
