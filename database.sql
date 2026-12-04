CREATE DATABASE IF NOT EXISTS restaurante
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE restaurante;

CREATE TABLE IF NOT EXISTS platillos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    porciones INT NOT NULL
);