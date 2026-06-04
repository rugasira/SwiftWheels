CREATE DATABASE IF NOT EXISTS VRS;
USE VRS;

CREATE TABLE IF NOT EXISTS Customer (
    Customer_ID INT AUTO_INCREMENT PRIMARY KEY,
    Full_Name VARCHAR(100) NOT NULL,
    National_ID VARCHAR(20) NOT NULL UNIQUE,
    Phone VARCHAR(20) NOT NULL,
    Email VARCHAR(100),
    Address VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS Vehicle (
    Vehicle_ID INT AUTO_INCREMENT PRIMARY KEY,
    Plate_Number VARCHAR(20) NOT NULL UNIQUE,
    Brand VARCHAR(50) NOT NULL,
    Model VARCHAR(50) NOT NULL,
    Year INT NOT NULL,
    Vehicle_Type VARCHAR(30) NOT NULL,
    Purchase_Price DECIMAL(12,2) NOT NULL,
    Status ENUM('Available', 'Rented', 'Reserved', 'Maintenance') DEFAULT 'Available'
);

CREATE TABLE IF NOT EXISTS Users (
    User_ID INT AUTO_INCREMENT PRIMARY KEY,
    UserName VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    Role ENUM('Admin', 'Employee') DEFAULT 'Employee'
);

CREATE TABLE IF NOT EXISTS Reservation_Rental (
    Reservation_Rental_ID INT AUTO_INCREMENT PRIMARY KEY,
    Customer_ID INT NOT NULL,
    Vehicle_ID INT NOT NULL,
    User_ID INT NOT NULL,
    Reservation_Date DATE,
    Start_Date DATE,
    End_Date DATE,
    Reservation_Status ENUM('Pending', 'Confirmed', 'Cancelled') DEFAULT 'Pending',
    Rental_Date DATE,
    Return_Date DATE,
    Rental_Fee DECIMAL(12,2),
    Rental_Status ENUM('Ongoing', 'Completed', 'Overdue', 'Not Started') DEFAULT 'Not Started',
    FOREIGN KEY (Customer_ID) REFERENCES Customer(Customer_ID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Vehicle_ID) REFERENCES Vehicle(Vehicle_ID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (User_ID) REFERENCES Users(User_ID) ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO Customer (Full_Name, National_ID, Phone, Email, Address) VALUES
('Jean Baptiste Mugisha', '1199880012345678', '0788123456', 'jb.mugisha@email.com', 'Huye, Southern Province'),
('Marie Claire Uwimana', '1199780054321678', '0722654321', 'mc.uwimana@email.com', 'Butare, Southern Province'),
('Patrick Nshimiyimana', '1200080011223344', '0733445566', 'p.nshimiyimana@email.com', 'Kigali, Kigali City'),
('Alice Mukamana', '1199980099887766', '0788998877', 'a.mukamana@email.com', 'Muhanga, Southern Province'),
('Emmanuel Habimana', '1199580033445566', '0722112233', 'e.habimana@email.com', 'Nyanza, Southern Province');

INSERT INTO Vehicle (Plate_Number, Brand, Model, Year, Vehicle_Type, Purchase_Price, Status) VALUES
('RAD 300A', 'Toyota', 'Corolla', 2022, 'Sedan', 15000000.00, 'Available'),
('RAE 450B', 'Honda', 'CR-V', 2023, 'SUV', 25000000.00, 'Available'),
('RAF 120C', 'Suzuki', 'Swift', 2021, 'Hatchback', 10000000.00, 'Rented'),
('RAG 780D', 'Toyota', 'Hilux', 2023, 'Pickup', 30000000.00, 'Available'),
('RAH 200E', 'Hyundai', 'Tucson', 2024, 'SUV', 28000000.00, 'Reserved');
