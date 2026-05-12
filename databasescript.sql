CREATE DATABASE IF NOT EXISTS ges_far;
USE ges_far;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'doctor', 'staff') NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    joined_date DATE NOT NULL
);

CREATE TABLE inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    active_name VARCHAR(100),
    dosage INT,
    unit VARCHAR(10),
    category VARCHAR(50),
    stock INT DEFAULT 0,
    min_stock INT DEFAULT 0,
    laboratory VARCHAR(100),
    expiry_date DATE
);

CREATE TABLE patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    dob DATE,
    phone VARCHAR(20),
    email VARCHAR(150),
    doctor_id INT,
    condition_name VARCHAR(100),
    active BOOLEAN DEFAULT TRUE,
    notes TEXT,
    last_visit DATE,
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE dispensings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dispense_date DATE NOT NULL,
    dispense_time TIME NOT NULL,
    patient_id INT NOT NULL,
    medicine_id INT NOT NULL,
    quantity INT NOT NULL,
    user_id INT NOT NULL,
    note TEXT,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (medicine_id) REFERENCES inventory(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);