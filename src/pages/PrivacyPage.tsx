// src/pages/PrivacyPage.tsx
// Aviso de privacidad. El TEXTO lo redactó un abogado: no se cambia ni una
// palabra. El formato vive en components/legal/LegalLayout.tsx.
import LegalLayout, { BulletItem, InfoBox, NoteBox, Para, SectionHeading, SubBulletItem, SubHeading } from '../components/legal/LegalLayout';

const sections = [
  { id: "responsable", label: "Responsable y ámbito" },
  { id: "objetivo", label: "Objetivo y finalidades" },
  { id: "datos", label: "Datos recabados" },
  { id: "fundamento", label: "Fundamento jurídico" },
  { id: "arco", label: "Derechos ARCO" },
  { id: "transferencias", label: "Transferencias" },
  { id: "seguridad", label: "Medidas de seguridad" },
  { id: "conservacion", label: "Conservación de datos" },
  { id: "cookies", label: "Cookies" },
  { id: "terminos", label: "Términos y condiciones" },
  { id: "cambios", label: "Cambios al aviso" },
  { id: "contacto", label: "Contacto" },
];

export default function PrivacyPage() {
  return (
    <LegalLayout
      title={<>Aviso de Privacidad{" "}
          <span>de Talma Tech</span></>}
      meta={<p className="italic">"Los datos personales son privados en el trabajo y en cualquier lugar"</p>}
      sections={sections}
    >
            {/* Responsable */}
            <div id="responsable">
              <SectionHeading title="Responsable y ámbito de aplicación" />
              <Para>
                Julián Catalán Alcalá y Marco José Arellano Sánchez (los "Responsables"), con domicilio en Anillo Periférico Boulevard Adolfo López Mateos 4829, Parques del Pedregal, Tlalpan, 14010, Ciudad de México, son responsables del tratamiento de los datos personales recabados a través de la plataforma digital Talma Tech ("Plataforma" o "Talma Tech"), así como de los medios, módulos y servicios conectados a la Plataforma.
              </Para>
              <Para>
                Este aviso de privacidad se aplica a los datos personales que los Responsables recaben, utilicen, conserven y traten directa o indirectamente a través de Talma Tech y mediante cualquier medio electrónico, óptico, sonoro o visual, conforme a lo previsto en la Ley Federal de Protección de Datos Personales en Posesión de los Particulares ("LFPDPPP").
              </Para>
              <Para>
                Asimismo, la LFPDPPPP dispone que los Responsables debe poner a disposición de las personas titulares el aviso de privacidad y regula la forma en que debe entregarse cuando los datos se obtengan por medios electrónicos o digitales. Por ello, este aviso será accesible públicamente y se encontrará visible en la página de inicio de Talma Tech para consulta previa y permanente.
              </Para>
            </div>

            {/* Objetivo */}
            <div id="objetivo">
              <SectionHeading title="Objetivo de Talma Tech y finalidades del tratamiento" />
              <Para>
                Talma Tech es una plataforma digital de Compliance diseñada para que personas morales gestionen y supervisen su cumplimiento normativo en tiempo real. En su etapa inicial, la Plataforma ofrece una solución tecnológica que permite a clientes disponer de un canal de denuncias para recibir reportes, quejas u observaciones por parte de personas trabajadoras, clientes, proveedores o externos.
              </Para>

              <Para>
                Los datos personales se recaban y tratan para las siguientes finalidades primarias (necesarias para la prestación del servicio):
              </Para>
              <InfoBox>
                <ul className="space-y-2.5">
                  <BulletItem>Registrar y administrar cuentas de usuario y perfiles institucionales;</BulletItem>
                  <BulletItem>Gestionar y documentar procesos de cumplimiento normativo limitándose a lo relacionado con la gestión de canales de denuncia;</BulletItem>
                  <BulletItem>Verificación de identidad y autenticación de usuarios;</BulletItem>
                  <BulletItem>Cumplimiento de obligaciones legales y regulatorias aplicables a los clientes de Talma Tech.</BulletItem>
                  <BulletItem>Recepción, registro, atención e investigación de denuncias.</BulletItem>
                  <BulletItem>Comunicación con la persona denunciante o con el contratante cuando sea necesario para el seguimiento del reporte.</BulletItem>
                  <BulletItem>Integración y conservación de expedientes relacionados con la denuncia para efectos de cumplimiento interno o para atender requerimientos legales o regulatorios del cliente.</BulletItem>
                </ul>
              </InfoBox>

              <Para>
                Finalidades secundarias (no esenciales para la prestación directa del servicio y sujetas a opciones del titular):
              </Para>
              <InfoBox>
                <ul className="space-y-2.5">
                  <BulletItem variant="gray">Análisis estadístico y mejora de la Plataforma;</BulletItem>
                  <BulletItem variant="gray">Envío de comunicaciones institucionales o informativas acerca de actualizaciones del servicio;</BulletItem>
                </ul>
              </InfoBox>

              <Para small>
                Las finalidades que requieran un consentimiento específico se identificarán de forma clara en el momento de la recolección y en el aviso simplificado conforme a la ley.
              </Para>
            </div>

            {/* Datos */}
            <div id="datos">
              <SectionHeading title="Categorías y ejemplos de datos personales recabados" />
              <Para>
                De acuerdo con la relación jurídica y la funcionalidad utilizada, Talma Tech podrá recabar de manera enunciativa más no limitativa las siguientes categorías de datos:
              </Para>

              <SubHeading>a) Personas contratantes del servicios:</SubHeading>
              <ul className="mb-5 space-y-2">
                <SubBulletItem>Datos de identificación y contacto: Nombre, domicilio, correo electrónico, teléfono.</SubBulletItem>
                <SubBulletItem>Datos de identidad oficiales: Registro Federal de Contribuyentes.</SubBulletItem>
                <SubBulletItem>Datos laborales y administrativos: Puesto, área.</SubBulletItem>
                <SubBulletItem>Documentación bancaria: Número de cuenta, número de CLABE, nombre del beneficiario, entidad bancaria.</SubBulletItem>
              </ul>

              <SubHeading>b) Personas denunciantes:</SubHeading>
              <ul className="mb-5 space-y-2">
                <SubBulletItem>Datos de identificación y contacto (si los proporcionan): Nombre, domicilio, correo electrónico, teléfono, edad, lugar de trabajo.</SubBulletItem>
                <SubBulletItem>Datos de identidad oficiales (si los proporcionan): Registro Federal de Contribuyentes, INE.</SubBulletItem>
              </ul>

              <SubHeading>c) Otros datos:</SubHeading>
              <ul className="mb-5 space-y-2">
                <SubBulletItem>Datos técnicos: Correo electrónico, tipo de usuario, e identificadores de sesión (JWT en cookies)</SubBulletItem>
              </ul>

              <NoteBox>
                Talma Tech no recaba datos personales sensibles de forma rutinaria. En el supuesto excepcional de que se requiera tratamiento de datos sensibles, tales como salud, afiliación sindical, origen étnico u otros, esto se hará únicamente cuando sea estrictamente necesario, con fundamento legal y consentimiento reforzado, aplicando medidas de protección adicionales conforme a la LFPDPPP.
              </NoteBox>
            </div>

            {/* Fundamento */}
            <div id="fundamento">
              <SectionHeading title="Fundamento jurídico del tratamiento" />
              <Para>
                El tratamiento de datos personales se realizará con base en: (i) el consentimiento del titular cuando la finalidad lo exija; (ii) la ejecución de un contrato o relación jurídica entre la persona contratante y los Responsables; (iii) el cumplimiento de obligaciones legales y regulatorias aplicables al cliente usuario; y (iv) los demás fundamentos previstos por la LFPDPPP y su Reglamento.
              </Para>
            </div>

            {/* ARCO */}
            <div id="arco">
              <SectionHeading title="Derechos de Acceso, Rectificación, Cancelación u Oposición." />
              <Para>
                Los titulares podrán ejercer los derechos de Acceso, Rectificación, Cancelación u Oposición ("ARCO"), así como revocar el consentimiento cuando proceda, en los términos de la LFPDPPP. Por disposición legal, la solicitud de ejercicio de derechos deberá contener los requisitos mínimos que permiten identificar al solicitante y localizar los datos.
              </Para>
              <InfoBox>
                <p className="text-neutral-700">
                  Medio para ejercer derechos ARCO: correo electrónico{" "}
                  <a href="mailto:contacto@talmatech.com" className="font-medium text-brand-blue underline underline-offset-3 transition-colors hover:text-brand-blue/75">
                    contacto@talmatech.com
                  </a>.
                </p>
                <p className="text-neutral-700">
                  Los Responsables notificarán al titular la procedencia o no de la solicitud en un plazo máximo de 20 días hábiles, y en caso de ser procedente, dará cumplimiento en los 15 días hábiles siguientes, de conformidad con lo establecido en la LFPDPPP. Si se requiere ampliación, podrá hacerse una sola vez y por un periodo igual cuando las circunstancias lo justifiquen.
                </p>
                <p className="text-neutral-700">
                  Las solicitudes ARCO serán atendidas con trato sensible y confidencial; al presentarlas, el área de protección de datos podrá requerir documentación que acredite la identidad o representación del solicitante, conforme al procedimiento establecido en el aviso.
                </p>
              </InfoBox>
            </div>

            {/* Transferencias */}
            <div id="transferencias">
              <SectionHeading title="Transferencias y tratamiento con terceros." />
              <Para>
                Con el objeto de almacenar la información de la Plataforma, los Responsables podrán transferir o alojar datos personales en proveedores de servicios tecnológicos, entre ellos, servicios de cómputo en la nube. En particular, se resguardará el contenido e infraestructura de la Plataforma en servidores de Hostinger, AWS y Supabase para almacenamiento, procesamiento y continuidad operativa.
              </Para>
              <Para>
                Un servidor es el sistema físico o virtual que almacena, procesa y transmite datos para la operación de servicios digitales. Cuando se contrata un proveedor de Hostinger AWS y Supabase, estos actúan como encargados del tratamiento de conformidad con los términos contractuales aplicables, y los Responsables continúan siéndolo en términos de la LFPDPPP, debiendo asegurarse de que el encargado observe las medidas de seguridad y obligaciones previstas por la ley.
              </Para>
              <Para small>
                Este aviso informa expresamente que se podrán realizar transferencias a proveedores de Hostinger. La identificación de terceros concretos y las finalidades específicas de la transferencia serán detalladas en la versión integral del aviso y en los anexos contractuales correspondientes.
              </Para>
            </div>

            {/* Seguridad */}
            <div id="seguridad">
              <SectionHeading title="Medidas de seguridad" />
              <Para>
                Los Responsables implementan medidas de seguridad administrativas, técnicas y físicas razonables y proporcionales para proteger los datos personales contra daño, pérdida, alteración, destrucción, acceso o tratamiento no autorizado. Estas medidas incluyen controles de acceso, cifrado en tránsito y en reposo cuando proceda, registros de auditoría y procedimientos de respuesta a incidentes.
              </Para>
            </div>

            {/* Conservación */}
            <div id="conservacion">
              <SectionHeading title="Conservación de datos" />
              <Para>
                Los datos personales se conservarán durante el tiempo necesario para cumplir las finalidades para las que fueron recabados, así como para cumplir obligaciones legales y/o contractuales aplicables. Cuando el dato deje de ser necesario, se dispondrá su supresión conforme a criterio jurídico y administrativo y a las políticas internas de retención que se establezcan y publiquen en la versión integral del aviso.
              </Para>
            </div>

            {/* Cookies */}
            <div id="cookies">
              <SectionHeading title="Cookies y tecnologías de rastreo" />
              <Para>
                Talma Tech utiliza cookies y tecnologías similares para fines funcionales, analíticos y, en su caso, de personalización. Las cookies de autenticación esenciales son necesarias para la operación de la Plataforma; otras cookies requerirán información clara y, cuando aplique, consentimiento previo y granular por parte del usuario.
              </Para>
            </div>

            {/* Términos */}
            <div id="terminos">
              <SectionHeading title="Términos y condiciones" />
              <Para>
                Además del aviso de privacidad, Talma Tech contará con Términos y Condiciones que regirán el acceso y uso de la Plataforma, tales como la contratación, obligaciones del usuario, limitación de responsabilidad, propiedad intelectual, jurisdicción, entre otros. Los Términos estarán disponibles en el sitio y deberán ser aceptados por los usuarios cuando así proceda.
              </Para>
            </div>

            {/* Cambios */}
            <div id="cambios">
              <SectionHeading title="Cambios al aviso y versión pública" />
              <Para>
                La versión integral de este aviso se publicará en la página de inicio de Talma Tech y en un enlace de fácil acceso para todos los usuarios. Cualquier modificación se comunicará mediante la publicación de la nueva versión en el sitio y, cuando legalmente proceda, mediante notificación directa a los titulares.
              </Para>
            </div>

            {/* Contacto */}
            <div id="contacto">
              <SectionHeading title="Contacto" />
              <InfoBox>
                <p className="text-neutral-700">
                  Para cualquier duda, aclaración o ejercicio de derechos ARCO:{" "}
                  <a href="mailto:contacto@talmatech.com" className="font-medium text-brand-blue underline underline-offset-3 transition-colors hover:text-brand-blue/75">
                    contacto@talmatech.com
                  </a>. Responsable: Julián Catalán Alcalá y Marco José Arellano Sánchez. Domicilio: Anillo Periférico Boulevard Adolfo López Mateos 4829, Parques del Pedregal, Tlalpan, 14010, Ciudad de México.
                </p>
                <p className="text-[15px] text-neutral-600">
                  Correos contacto de Talma Tech:{" "}
                  <a href="mailto:contacto@talmatech.com" className="font-medium text-brand-blue underline underline-offset-3 transition-colors hover:text-brand-blue/75">contacto@talmatech.com</a>,{" "}
                  <a href="mailto:soporte@talmatech.com" className="font-medium text-brand-blue underline underline-offset-3 transition-colors hover:text-brand-blue/75">soporte@talmatech.com</a>.
                </p>
              </InfoBox>
            </div>

          
    </LegalLayout>
  );
}
