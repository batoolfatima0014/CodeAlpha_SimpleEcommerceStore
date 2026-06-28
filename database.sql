CREATE DATABASE IF NOT EXISTS ecommerce_db;
USE ecommerce_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock INT DEFAULT 0,
  image VARCHAR(255),
  category VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending','processing','shipped','delivered') DEFAULT 'pending',
  address TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO products (name, description, price, stock, image, category) VALUES
('Samsung Galaxy S24 Ultra', 'Latest flagship with 200MP camera, AI features, S-Pen included', 1199.99, 25, '📱', 'Mobile'),
('iPhone 15 Pro Max', 'Apple A17 Pro chip, titanium design, ProRes video recording', 1099.99, 20, '📱', 'Mobile'),
('OnePlus 12', 'Snapdragon 8 Gen 3, 100W fast charging, Hasselblad camera', 699.99, 30, '📱', 'Mobile'),
('Dell XPS 15', 'Intel Core i9, 32GB RAM, OLED display, perfect for creators', 1899.99, 10, '💻', 'Laptop'),
('MacBook Air M3', 'Apple M3 chip, 18-hour battery, ultra-thin design', 1299.99, 15, '💻', 'Laptop'),
('Sony WH-1000XM5', 'Industry-leading noise cancellation, 30hr battery', 349.99, 40, '🎧', 'Audio'),
('AirPods Pro 2nd Gen', 'Active noise cancellation, Adaptive Transparency, H2 chip', 249.99, 50, '🎧', 'Audio'),
('Apple Watch Series 9', 'Double tap gesture, always-on display, health monitoring', 399.99, 22, '⌚', 'Wearable'),
('Samsung Galaxy Watch 6', 'Advanced health tracking, sleep coaching, BioActive sensor', 299.99, 28, '⌚', 'Wearable'),
('PS5 DualSense Controller', 'Haptic feedback, adaptive triggers, built-in microphone', 69.99, 60, '🎮', 'Gaming'),
('ASUS ROG Gaming Mouse', 'Optical sensor, 36000 DPI, RGB lighting', 89.99, 45, '🖱️', 'Gaming'),
('iPad Pro M2', '12.9-inch Liquid Retina XDR, Apple Pencil support', 1099.99, 18, '📟', 'Tablet'),
('Samsung Tab S9+', 'AMOLED display, S-Pen included, DeX mode support', 899.99, 20, '📟', 'Tablet'),
('JBL Charge 5', 'Waterproof Bluetooth speaker, 20hr playtime', 179.99, 35, '🔊', 'Audio'),
('Lenovo ThinkPad X1', 'Business laptop, 14 inch, 16GB RAM', 1499.99, 12, '💻', 'Laptop');