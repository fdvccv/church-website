import { LegalPage } from "@/components/sections/LegalPage";
import { getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Términos de uso", description: "Condiciones para usar este sitio web y su contenido.", path: "/terminos" });

export default function TermsPage() {
  const s = getSite();
  return <LegalPage title="Términos de uso" updated="diciembre de 2026" body={`
Al usar este sitio web aceptas estos términos.

## Uso del contenido

Las enseñanzas, artículos y medios de este sitio se ofrecen para uso personal, sin fines comerciales, y para edificación espiritual. Puedes compartir los enlaces libremente. Comunícate con nosotros antes de volver a publicar el contenido.

## Servicios de terceros

Este sitio enlaza e integra servicios de terceros (por ejemplo, YouTube, Google Maps, plataformas de inscripción a eventos y proveedores de ofrendas en línea). No somos responsables de su contenido ni de sus prácticas.

## Exactitud

Procuramos mantener actualizados los horarios y los detalles de los eventos, pero pueden cambiar. Comunícate con la oficina para confirmarlos.

## Envíos

No envíes por este sitio información que no te sientas cómodo compartiendo con el equipo de la iglesia. En caso de emergencia, llama al 911.

## Contacto

Preguntas sobre estos términos: [${s.email}](mailto:${s.email}).
`} />;
}
