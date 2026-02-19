import Navbar from "../components/layout/Navbar";
import HeroSection from "../components/sections/HeroSection";
import PublicArtistSearchSection from "../components/sections/PublicArtistSearchSection";
import CategoriesSection from "../components/sections/CategoriesSection";
import CtaSection from "../components/sections/CtaSection";
import Footer from "../components/sections/Footer";

function HomePage() {
  return (
    <div className="page-shell">
      <Navbar />
      <main>
        <HeroSection />
        <PublicArtistSearchSection />
        <CategoriesSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}

export default HomePage;