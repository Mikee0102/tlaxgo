import Container from '@/components/shared/Container';
import PageHeader from '@/components/shared/PageHeader';

export const metadata = { title: 'Contacto' };

export default function ContactPage() {
  return (
    <Container className="py-20 sm:py-28">
      <PageHeader
        eyebrow="Contacto"
        title="Hablemos"
        description="¿Tienes una sugerencia, encontraste un dato incorrecto o quieres proponer una ruta? Escríbenos."
      />
    </Container>
  );
}
