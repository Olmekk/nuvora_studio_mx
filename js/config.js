/* ============================================================
   Aquí se cambia lo de todos los días: teléfono, promociones
   y colores. Guarda y Live Server actualiza la página.
   ============================================================ */
const NUVORA = {
  // Número de WhatsApp: código de país y número, sin espacios ni signos
  whatsapp: '5213321542684',
  instagram: 'https://www.instagram.com/nuvora.studio.mx/',

  // Nombre en letras 3D con el que siempre abre la página (máximo 10 letras)
  palabraInicial: 'NUVORA',

  // Muestra en la portada los botones para ver cada temporada.
  // Sirve para presentar la propuesta; ponlo en false al publicar.
  mostrarTemporadas: true,

  // La portada cambia sola según la fecha (mes-día).
  // accesorio: 'gorro', 'corona', 'corazon', 'flor' o '' (ninguno)
  temporadas: [
    {
      id: 'navidad', nombre: 'Navidad', desde: '11-20', hasta: '12-25',
      titulo: 'Esta Navidad, regala su nombre',
      promo: 'El gorrito va de regalo en nombres de 5 letras o más.',
      palabra: 'NUVORA', accesorio: 'gorro',
    },
    {
      id: 'reyes', nombre: 'Día de Reyes', desde: '12-26', hasta: '01-06',
      titulo: 'Los Reyes ya saben cómo se llama',
      promo: 'Pide dos nombres y las coronas van de regalo.',
      palabra: 'MATEO', accesorio: 'corona',
    },
    {
      id: 'amor', nombre: '14 de febrero', desde: '01-20', hasta: '02-14',
      titulo: 'Díselo con todas sus letras',
      promo: 'Pide dos nombres y te regalamos un llavero con sus iniciales.',
      palabra: 'AMOR', accesorio: 'corazon',
    },
    {
      id: 'madres', nombre: '10 de mayo', desde: '04-15', hasta: '05-10',
      titulo: 'Mamá merece algo hecho para ella',
      promo: 'Las flores van de regalo en cualquier nombre.',
      palabra: 'MAMÁ', accesorio: 'flor',
    },
    {
      // Se usa cuando no hay ninguna temporada activa
      id: 'siempre', nombre: 'Resto del año', desde: '', hasta: '',
      titulo: 'Escribe un nombre y míralo en 3D',
      promo: 'Letras con ojitos, llaveros y regalos hechos en Guadalajara.',
      palabra: 'NUVORA', accesorio: '',
    },
  ],

  // Colores de filamento para las letras de la portada
  colores: [
    { nombre: 'Surtido', valor: '' },
    { nombre: 'Rojo', valor: '#e01b30' },
    { nombre: 'Naranja', valor: '#f47a1f' },
    { nombre: 'Amarillo', valor: '#f7c31c' },
    { nombre: 'Verde', valor: '#22a35a' },
    { nombre: 'Azul', valor: '#5cbfe6' },
    { nombre: 'Morado', valor: '#8b5bd0' },
    { nombre: 'Rosa', valor: '#f3a0c6' },
    { nombre: 'Blanco', valor: '#ffffff' },
  ],
};
