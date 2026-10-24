USE carrito_compras;

-- Admin (contraseña de prueba: Admin123!)
INSERT INTO users (nombre, email, password_hash, rol) VALUES
('Administrador', 'admin@tienda.com', '$2b$10$D3YNc0baWK5hLx/iVtrPy.i/7FFze88SEkWvfAGYXauCauFSsr3Aa', 'admin');

-- Productos de prueba
INSERT INTO products (nombre, descripcion, precio, stock, imagen_url) VALUES
('Audífonos Bluetooth', 'Audífonos inalámbricos con cancelación de ruido', 299.00, 25, 'https://picsum.photos/seed/audifonos/400/300'),
('Teclado Mecánico', 'Teclado RGB con switches azules', 450.00, 15, 'https://picsum.photos/seed/teclado/400/300'),
('Mouse Inalámbrico', 'Mouse ergonómico recargable', 175.00, 40, 'https://picsum.photos/seed/mouse/400/300'),
('Monitor 24"', 'Monitor Full HD 75Hz', 1250.00, 8, 'https://picsum.photos/seed/monitor/400/300'),
('Cámara Web HD', 'Webcam 1080p con micrófono', 220.00, 20, 'https://picsum.photos/seed/webcam/400/300'),
('Mochila para Laptop', 'Resistente al agua, hasta 15.6"', 199.00, 30, 'https://picsum.photos/seed/mochila/400/300'),
('Disco Duro Externo 1TB', 'USB 3.0 portátil', 520.00, 12, 'https://picsum.photos/seed/disco/400/300'),
('Hub USB-C', 'Hub 6 en 1 con HDMI y lector SD', 260.00, 0, 'https://picsum.photos/seed/hub/400/300');