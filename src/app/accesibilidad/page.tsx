import { LegalPage } from "@/components/sections/LegalPage";
import { getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Accesibilidad", description: "Nuestro compromiso con un sitio web y un campus accesibles.", path: "/accesibilidad" });

export default function AccessibilityPage() {
  const s = getSite();
  return <LegalPage title="Accesibilidad" updated="diciembre de 2026" body={`
Queremos que todas las personas puedan usar este sitio y acompañarnos en persona.

## Sitio web

Este sitio está diseñado para cumplir con las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA. Funciona con teclado y lectores de pantalla, permite ampliar el texto y respeta la preferencia de movimiento reducido.

## En el campus

Contamos con entradas sin escalones, baños accesibles, estacionamiento reservado e interpretación en lenguaje de señas (domingos a las 9:00 a. m.). Consulta la [información de la iglesia](/nosotros/informacion) para más detalles.

## Comentarios

Si tienes dificultad para usar alguna parte de este sitio, escríbenos a [${s.email}](mailto:${s.email}) o llama al ${s.phone} y te ayudaremos.
`} />;
}
