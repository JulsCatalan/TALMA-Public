// Lo que ve quien llega a una página que no se pudo mostrar (ver ErrorBoundary.tsx).
const button = 'inline-flex min-h-12 cursor-pointer items-center justify-center bg-brand-blue px-6 text-base font-semibold text-white hover:bg-brand-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue';
const link = 'inline-flex min-h-12 items-center font-medium text-brand-blue underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue';

/** En el canal va en los dos idiomas (el elegido vivía en la página que falló) y sin correo de soporte. */
export default function ErrorScreen({ channel }: { channel: boolean }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 px-4 py-10">
      <section role="alert" className="w-full max-w-md border border-neutral-200 bg-white px-6 py-8 shadow-[inset_0_3px_0_var(--color-brand-blue)]">
        <h1 className="text-xl font-semibold text-neutral-900">No pudimos mostrar esta página</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-pretty text-neutral-600">
          {channel
            ? 'Puede ser la conexión o una actualización del sitio. Vuelva a cargar la página.'
            : <>Puede ser la conexión o una actualización del sitio. Vuelva a cargarla; si sigue fallando, escríbanos a <a href="mailto:contacto@talmatech.com" className="font-medium text-brand-blue underline underline-offset-2">contacto@talmatech.com</a>.</>}
        </p>
        {channel && (
          <div lang="en" className="mt-4 border-t border-neutral-100 pt-4">
            <p className="text-base font-semibold text-neutral-900">We could not show this page</p>
            <p className="mt-1 text-[15px] leading-relaxed text-pretty text-neutral-600">It may be the connection or an update to the site. Please reload the page.</p>
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <button type="button" onClick={() => window.location.reload()} className={button}>
            {channel ? 'Volver a cargar · Reload' : 'Volver a cargar'}
          </button>
          {!channel && <a href="/" className={link}>Ir al inicio</a>}
        </div>
      </section>
    </main>
  );
}
