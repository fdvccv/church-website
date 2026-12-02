import { LegalPage } from "@/components/sections/LegalPage";
import { getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Política de privacidad", description: "Cómo recopilamos, usamos y protegemos la información personal enviada a través de este sitio.", path: "/privacidad" });

export default function PrivacyPage() {
  const s = getSite();
  return <LegalPage title="Política de privacidad" updated="diciembre de 2026" body={`
${s.name} («nosotros») respeta tu privacidad. Esta política explica qué información recopila este sitio web y cómo la usamos.

## Información que nos proporcionas

Cuando envías un formulario (planear tu visita, contacto, petición de oración, solicitud de ministerio o inscripción a un evento) recopilamos la información que escribes, como tu nombre, correo electrónico, teléfono y mensaje. **Las peticiones de oración y las solicitudes de ministerio se tratan de forma confidencial** y solo se comparten con los pastores y líderes de ministerio que las necesitan.

## Cómo la usamos

- Para responderte y dar seguimiento a tu solicitud
- Para prepararnos para tu visita o tu inscripción a un evento
- Para procesar una solicitud de ministerio, que puede incluir una verificación de antecedentes para servir con niños o jóvenes (con tu consentimiento por separado)

**No vendemos ni rentamos** tu información, y no te agregamos a listas de correo sin tu permiso.

## Ofrendas en línea

Las ofrendas en línea las procesa un proveedor externo. Los datos de pago se ingresan en el sitio seguro del proveedor y este sitio nunca los recibe ni los guarda. Consulta la política de privacidad del proveedor.

## Contenido integrado

Los videos se integran con el modo de privacidad mejorada de YouTube y solo se cargan cuando presionas reproducir. Los mapas los proporciona Google Maps. Estos servicios pueden recopilar datos según sus propias políticas.

## Cookies y estadísticas

Este sitio no usa cookies publicitarias. Si se activan estadísticas de uso, usaremos una herramienta respetuosa de la privacidad que no usa cookies ni te rastrea en otros sitios.

## Seguridad y conservación

Los formularios se envían por una conexión cifrada y se entregan al equipo de la iglesia. Conservamos la información solo el tiempo necesario para el propósito con que se envió.

## Niños

Este sitio no está dirigido a menores de 13 años y no recopilamos a sabiendas su información en línea. Son los padres quienes inscriben a los niños en los programas.

## Tus opciones

Puedes pedirnos consultar, corregir o eliminar tu información escribiendo a [${s.email}](mailto:${s.email}).

## Contacto

${s.name} · ${s.address.street}, ${s.address.city}, ${s.address.region} ${s.address.postalCode} · ${s.phone}
`} />;
}
