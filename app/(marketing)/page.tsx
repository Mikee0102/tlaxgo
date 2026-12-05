import Hero from '@/components/home/Hero';
import Features from '@/components/home/Features';
import Lugares from '@/components/home/Lugares';
import Rutas from '@/components/home/Rutas';
import MunicipiosUnicos from '@/components/home/MunicipiosUnicos';
import FavoritosCTA from '@/components/home/FavoritosCTA';

export default function MarketingPage() {
  return (
    <>
      <Hero />
      <Features />
      <Lugares />
      <Rutas />
      <MunicipiosUnicos />
      <FavoritosCTA />
    </>
  );
}
