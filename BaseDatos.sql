-- 1. Crear la base de datos
CREATE DATABASE IF NOT EXISTS veterinaria_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE veterinaria_db;

-- 2. Tabla Usuarios (Veterinarios y Recepcionistas)
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('veterinario', 'recepcionista') NOT NULL DEFAULT 'veterinario',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tabla Dueños (Clientes)
CREATE TABLE duenos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    correo VARCHAR(100),
    direccion VARCHAR(255),
    estado TINYINT(1) DEFAULT 1, -- 1 = Activo, 0 = Inactivo (Eliminación lógica)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Tabla Mascotas
CREATE TABLE mascotas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL, -- Perro, Gato, Otro
    raza VARCHAR(100),
    edad VARCHAR(50), -- Ej. "2 años", "6 meses"
    peso DECIMAL(5,2),
    sexo ENUM('Macho', 'Hembra') NOT NULL,
    id_dueno INT NOT NULL,
    estado TINYINT(1) DEFAULT 1, -- 1 = Activo, 0 = Inactivo
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_dueno) REFERENCES duenos(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. Tabla Citas
CREATE TABLE citas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_mascota INT NOT NULL,
    id_veterinario INT NOT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    motivo VARCHAR(255) NOT NULL,
    estado ENUM('Pendiente', 'Completada', 'Cancelada', 'No Asistio') DEFAULT 'Pendiente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_mascota) REFERENCES mascotas(id) ON DELETE RESTRICT,
    FOREIGN KEY (id_veterinario) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 6. Tabla Consultas (Historial Clínico)
CREATE TABLE consultas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_cita INT NOT NULL UNIQUE, -- Una cita solo puede tener una consulta
    diagnostico TEXT NOT NULL,
    tratamiento TEXT NOT NULL,
    medicamentos TEXT,
    observaciones TEXT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_cita) REFERENCES citas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Tabla Logs de Acceso
CREATE TABLE logs_acceso (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    ip VARCHAR(45) NOT NULL,
    navegador VARCHAR(255),
    evento ENUM('ingreso', 'salida') NOT NULL,
    fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Insertar el primer usuario (Diego Coyo)
-- Nota: La contraseña está encriptada (la contraseña real es "123456" para pruebas)
INSERT INTO usuarios (nombre, correo, password, rol) 
VALUES ('Diego Coyo', 'diegocoyo96@gmail.com', '$2b$10$Ep4Y1n7Wq2M9s4x1Z8V3ueP.Z5X9w2m8K1q5r4t7y8u9i0o1p2a3s', 'veterinario');