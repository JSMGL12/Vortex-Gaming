// 30 productos de ejemplo para la tienda (10 ropa, 14 periféricos, 6 accesorios).
// Las imágenes están en frontend/public/productos/ (fotos de Unsplash, ver README).
const TALLAS = ['S', 'M', 'L', 'XL'];

const productos = [
    // ----- Ropa -----
    { nombre: 'Sudadera Vortex', categoria: 'ropa', precio: 35, tallas: TALLAS, stock: 20, imagen: '/productos/sudadera.jpg', descripcion: 'Sudadera negra con capucha y logo bordado.' },
    { nombre: 'Sudadera con cremallera Vortex', categoria: 'ropa', precio: 42, tallas: TALLAS, stock: 12, imagen: '/productos/sudadera.jpg', descripcion: 'Con cremallera completa y bolsillos laterales.' },
    { nombre: 'Sudadera Vortex Team Edition', categoria: 'ropa', precio: 49, tallas: TALLAS, stock: 3, imagen: '/productos/sudadera.jpg', descripcion: 'Edición limitada del equipo de esports de Vortex.' },
    { nombre: 'Camiseta Vortex', categoria: 'ropa', precio: 18, tallas: TALLAS, stock: 30, imagen: '/productos/camisetas.jpg', descripcion: 'Camiseta negra de algodón con el remolino Vortex.' },
    { nombre: 'Camiseta Neon Lima', categoria: 'ropa', precio: 20, tallas: TALLAS, stock: 25, imagen: '/productos/camisetas.jpg', descripcion: 'Estampado en verde neón que brilla con luz negra.' },
    { nombre: 'Camiseta manga larga Vortex', categoria: 'ropa', precio: 24, tallas: TALLAS, stock: 15, imagen: '/productos/camisetas.jpg', descripcion: 'Manga larga para las sesiones de invierno.' },
    { nombre: 'Camiseta Pro Player', categoria: 'ropa', precio: 22, tallas: TALLAS, stock: 0, imagen: '/productos/camisetas.jpg', descripcion: 'Tejido técnico transpirable. Agotada temporalmente.' },
    { nombre: 'Camiseta Vortex Morada', categoria: 'ropa', precio: 20, tallas: TALLAS, stock: 18, imagen: '/productos/camisetas.jpg', descripcion: 'Logo en violeta neón sobre fondo negro.' },
    { nombre: 'Gorro de lana Vortex', categoria: 'ropa', precio: 14, tallas: [], stock: 18, imagen: '/productos/gorro.jpg', descripcion: 'Gorro negro de punto, talla única.' },
    { nombre: 'Gorro Vortex Neon', categoria: 'ropa', precio: 16, tallas: [], stock: 8, imagen: '/productos/gorro.jpg', descripcion: 'Con logo reflectante, talla única.' },

    // ----- Periféricos -----
    { nombre: 'Teclado mecánico Vortex TKL', categoria: 'perifericos', precio: 79, stock: 8, imagen: '/productos/teclado-1.jpg', descripcion: 'Sin teclado numérico, switches rojos y RGB.' },
    { nombre: 'Teclado mecánico RGB completo', categoria: 'perifericos', precio: 95, stock: 6, imagen: '/productos/teclado-1.jpg', descripcion: 'Formato completo con teclas multimedia.' },
    { nombre: 'Teclado compacto 60%', categoria: 'perifericos', precio: 65, stock: 10, imagen: '/productos/teclado-2.jpg', descripcion: 'Ocupa poco espacio y deja sitio al ratón.' },
    { nombre: 'Teclado gaming de membrana', categoria: 'perifericos', precio: 35, stock: 20, imagen: '/productos/teclado-2.jpg', descripcion: 'Silencioso y con retroiluminación.' },
    { nombre: 'Ratón gaming ligero', categoria: 'perifericos', precio: 39, stock: 15, imagen: '/productos/raton-1.jpg', descripcion: 'Solo 60 g, ideal para shooters.' },
    { nombre: 'Ratón inalámbrico Pro', categoria: 'perifericos', precio: 69, stock: 7, imagen: '/productos/raton-2.jpg', descripcion: 'Sin cable y con 70 horas de batería.' },
    { nombre: 'Ratón gaming RGB', categoria: 'perifericos', precio: 29, stock: 25, imagen: '/productos/raton-2.jpg', descripcion: 'Iluminación RGB y 6 botones programables.' },
    { nombre: 'Auriculares gaming 7.1', categoria: 'perifericos', precio: 59, stock: 12, imagen: '/productos/auriculares-1.jpg', descripcion: 'Sonido envolvente y micrófono desmontable.' },
    { nombre: 'Auriculares inalámbricos', categoria: 'perifericos', precio: 99, stock: 4, imagen: '/productos/auriculares-1.jpg', descripcion: 'Baja latencia y cancelación de ruido.' },
    { nombre: 'Auriculares de estudio', categoria: 'perifericos', precio: 45, stock: 10, imagen: '/productos/auriculares-2.jpg', descripcion: 'Cómodos para sesiones largas.' },
    { nombre: 'Micrófono USB de streaming', categoria: 'perifericos', precio: 75, stock: 9, imagen: '/productos/microfono.jpg', descripcion: 'Con brazo articulado y filtro antipop.' },
    { nombre: 'Kit de streaming', categoria: 'perifericos', precio: 149, stock: 2, imagen: '/productos/streaming.jpg', descripcion: 'Cámara, trípode y micrófono para empezar a emitir.' },
    { nombre: 'Mando inalámbrico', categoria: 'perifericos', precio: 55, stock: 11, imagen: '/productos/mando-2.jpg', descripcion: 'Compatible con PC por Bluetooth o cable.' },
    { nombre: 'Mando retro con cable', categoria: 'perifericos', precio: 19, stock: 16, imagen: '/productos/mando-1.jpg', descripcion: 'Para juegos clásicos y emuladores.' },

    // ----- Accesorios -----
    { nombre: 'Alfombrilla XXL', categoria: 'accesorios', precio: 22, stock: 15, imagen: '/productos/alfombrilla-2.jpg', descripcion: 'Cubre teclado y ratón: 90 × 40 cm.' },
    { nombre: 'Alfombrilla de fieltro', categoria: 'accesorios', precio: 18, stock: 20, imagen: '/productos/alfombrilla-1.jpg', descripcion: 'Tacto suave y base antideslizante.' },
    { nombre: 'Alfombrilla Vortex Neon L', categoria: 'accesorios', precio: 15, stock: 30, imagen: '/productos/alfombrilla-1.jpg', descripcion: 'Tamaño L con bordes cosidos.' },
    { nombre: 'Mochila gaming Vortex', categoria: 'accesorios', precio: 49, stock: 6, imagen: '/productos/mochila.jpg', descripcion: 'Para portátil de 17" y periféricos.' },
    { nombre: 'Taza Vortex', categoria: 'accesorios', precio: 10, stock: 40, imagen: '/productos/taza.jpg', descripcion: 'Taza de cerámica negra de 350 ml.' },
    { nombre: 'Pack de pegatinas holográficas', categoria: 'accesorios', precio: 5, stock: 100, imagen: '/productos/pegatinas.jpg', descripcion: '10 pegatinas Vortex para el portátil o el PC.' }
]

module.exports = productos;
