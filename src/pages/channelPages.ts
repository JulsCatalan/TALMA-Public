// src/pages/channelPages.ts
// El formulario y la consulta, en UN solo archivo de JS. Separados, la consulta
// se descargaba al pulsar «Consultar su caso» en la confirmación; si entre medias
// se había desplegado una versión nueva, ese archivo ya no existía, la carga
// fallaba y la pantalla quedaba en blanco, con la confirmación y el código
// perdidos. Junta pesa unos 4 KB más, comprimida.
export { default as PublicComplaintForm } from './PublicComplaintForm';
export { default as PublicTrackingPage } from './PublicTrackingPage';
