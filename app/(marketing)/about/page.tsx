import Container from '@/components/shared/Container';
import PageHeader from '@/components/shared/PageHeader';

export const metadata = { title: 'Acerca de' };

export default function AboutPage() {
  return (
    <Container className="py-20 sm:py-28">
      <PageHeader
        eyebrow="Acerca de"
        title="Una guía hecha para Tlaxcala"
        description="Tlax.go reúne los 60 municipios del estado, sus ferias, sus rutas y sus atractivos en un solo lugar, también sin conexión."
      />
    </Container>
  );
}
