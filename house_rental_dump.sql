-- MySQL dump 10.13  Distrib 8.0.44, for Linux (x86_64)
--
-- Host: localhost    Database: house_rental
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `appointments`
--

DROP TABLE IF EXISTS `appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointments` (
  `appointment_id` int NOT NULL AUTO_INCREMENT,
  `resident_id` int DEFAULT NULL,
  `unit_id` int DEFAULT NULL,
  `pm_id` int DEFAULT NULL,
  `assigned_worker_id` int DEFAULT NULL,
  `appointment_date` date NOT NULL,
  `appointment_time` time NOT NULL,
  `appointment_end_time` time DEFAULT NULL,
  `appointment_type` enum('tour','maintenance','inspection','meeting','other') NOT NULL,
  `appointment_notes` text,
  `status` tinyint(1) NOT NULL DEFAULT '0',
  `request_id` int DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`appointment_id`),
  KEY `resident_id` (`resident_id`),
  KEY `unit_id` (`unit_id`),
  KEY `staff_user_id` (`pm_id`),
  KEY `assigned_worker_id` (`assigned_worker_id`),
  KEY `request_id` (`request_id`),
  CONSTRAINT `appointments_ibfk_1` FOREIGN KEY (`resident_id`) REFERENCES `residents` (`resident_id`),
  CONSTRAINT `appointments_ibfk_2` FOREIGN KEY (`unit_id`) REFERENCES `units` (`unit_id`),
  CONSTRAINT `appointments_ibfk_3` FOREIGN KEY (`pm_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `appointments_ibfk_4` FOREIGN KEY (`assigned_worker_id`) REFERENCES `maintenance_workers` (`worker_id`),
  CONSTRAINT `appointments_ibfk_5` FOREIGN KEY (`request_id`) REFERENCES `requests` (`request_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
INSERT INTO `appointments` VALUES (1,12,3,NULL,NULL,'2025-12-01','14:00:00','15:00:00','meeting','Discuss lease renewal and parking rules',1,NULL,'2025-11-18 22:21:53','2025-11-18 23:02:42'),(2,7,2,NULL,NULL,'2025-11-22','09:30:00','10:00:00','maintenance','Leaking faucet in kitchen sink',1,NULL,'2025-11-18 22:21:53','2025-11-18 23:42:50'),(3,12,3,NULL,NULL,'2025-12-01','14:00:00','15:00:00','meeting','Discuss lease renewal and parking rules',0,NULL,'2025-11-18 22:23:11','2025-11-18 22:59:04'),(4,7,2,NULL,NULL,'2025-11-22','09:30:00','10:00:00','maintenance','Leaking faucet in kitchen',0,NULL,'2025-11-18 22:23:11','2025-11-18 22:59:04');
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `backup_bills`
--

DROP TABLE IF EXISTS `backup_bills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `backup_bills` (
  `bill_id` int NOT NULL DEFAULT '0',
  `unit_id` int NOT NULL,
  `resident_id` int DEFAULT NULL,
  `bill_type` enum('rent','water','electric','maintenance','other') NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `due_date` date NOT NULL,
  `date_issued` date NOT NULL,
  `status` enum('unpaid','partial','paid') DEFAULT 'unpaid'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `backup_bills`
--

LOCK TABLES `backup_bills` WRITE;
/*!40000 ALTER TABLE `backup_bills` DISABLE KEYS */;
INSERT INTO `backup_bills` VALUES (1,1,2,'rent',1800.00,'2025-11-01','2025-10-25','paid'),(2,1,4,'rent',1800.00,'2025-11-01','2025-10-26','paid'),(3,2,6,'rent',1850.00,'2025-11-01','2025-10-27','paid'),(4,3,9,'water',50.00,'2025-11-05','2025-10-29','paid'),(5,4,13,'rent',1550.00,'2025-11-01','2025-10-28','partial'),(12,4,13,'rent',1550.00,'2025-11-30','2025-11-01','unpaid'),(13,4,13,'water',120.00,'2025-11-30','2025-11-01','unpaid');
/*!40000 ALTER TABLE `backup_bills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bill_payments`
--

DROP TABLE IF EXISTS `bill_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_payments` (
  `bill_id` int NOT NULL,
  `payment_id` int NOT NULL,
  `amount_applied` decimal(10,2) NOT NULL,
  PRIMARY KEY (`bill_id`,`payment_id`),
  KEY `payment_id` (`payment_id`),
  CONSTRAINT `bill_payments_ibfk_1` FOREIGN KEY (`bill_id`) REFERENCES `bills` (`bill_id`),
  CONSTRAINT `bill_payments_ibfk_2` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`payment_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_payments`
--

LOCK TABLES `bill_payments` WRITE;
/*!40000 ALTER TABLE `bill_payments` DISABLE KEYS */;
INSERT INTO `bill_payments` VALUES (1,1,1800.00),(2,2,1800.00),(3,3,1850.00),(4,4,50.00),(5,5,800.00),(5,6,750.00),(23,8,500.00);
/*!40000 ALTER TABLE `bill_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `bill_status_view`
--

DROP TABLE IF EXISTS `bill_status_view`;
/*!50001 DROP VIEW IF EXISTS `bill_status_view`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `bill_status_view` AS SELECT 
 1 AS `bill_id`,
 1 AS `unit_id`,
 1 AS `bill_type`,
 1 AS `total_amount`,
 1 AS `total_paid`,
 1 AS `status`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `bills`
--

DROP TABLE IF EXISTS `bills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bills` (
  `bill_id` int NOT NULL AUTO_INCREMENT,
  `unit_id` int NOT NULL,
  `bill_type` enum('rent','water','electric','maintenance','other') NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `due_date` date NOT NULL,
  `date_issued` date NOT NULL,
  PRIMARY KEY (`bill_id`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bills`
--

LOCK TABLES `bills` WRITE;
/*!40000 ALTER TABLE `bills` DISABLE KEYS */;
INSERT INTO `bills` VALUES (1,1,'rent',1800.00,'2025-11-01','2025-10-25'),(2,1,'rent',1800.00,'2025-11-01','2025-10-26'),(3,2,'rent',1850.00,'2025-11-01','2025-10-27'),(4,3,'water',50.00,'2025-11-05','2025-10-29'),(5,4,'rent',1550.00,'2025-11-01','2025-10-28'),(12,4,'rent',1550.00,'2025-11-30','2025-11-01'),(13,4,'water',120.00,'2025-11-30','2025-11-01'),(14,1,'rent',1800.00,'2025-12-01','2025-11-15'),(15,1,'rent',1800.00,'2025-12-01','2025-11-17'),(16,1,'rent',1800.00,'2020-11-30','2025-11-17'),(17,2,'rent',1850.00,'2020-11-30','2025-11-17'),(18,3,'rent',1500.00,'2020-11-30','2025-11-17'),(19,4,'rent',1550.00,'2020-11-30','2025-11-17'),(20,5,'rent',1200.00,'2020-11-30','2025-11-17'),(23,1,'rent',1800.00,'2025-11-30','2025-11-17'),(24,2,'rent',1850.00,'2025-11-30','2025-11-17'),(25,3,'rent',1500.00,'2025-11-30','2025-11-17'),(26,4,'rent',1550.00,'2025-11-30','2025-11-17'),(27,5,'rent',1200.00,'2025-11-30','2025-11-17'),(30,1,'rent',1800.00,'2025-11-30','2025-11-17'),(31,2,'rent',1850.00,'2025-11-30','2025-11-17'),(32,3,'rent',1500.00,'2025-11-30','2025-11-17'),(33,4,'rent',1550.00,'2025-11-30','2025-11-17'),(34,5,'rent',1200.00,'2025-11-30','2025-11-17');
/*!40000 ALTER TABLE `bills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `closed_appointments`
--

DROP TABLE IF EXISTS `closed_appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `closed_appointments` (
  `closed_id` int NOT NULL AUTO_INCREMENT,
  `appointment_id` int NOT NULL,
  `final_status` enum('completed','cancelled','no_show') NOT NULL,
  `closing_notes` text,
  `closed_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`closed_id`),
  KEY `appointment_id` (`appointment_id`),
  CONSTRAINT `closed_appointments_ibfk_1` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`appointment_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `closed_appointments`
--

LOCK TABLES `closed_appointments` WRITE;
/*!40000 ALTER TABLE `closed_appointments` DISABLE KEYS */;
INSERT INTO `closed_appointments` VALUES (1,2,'completed','Completed as planned','2025-11-18 23:42:50');
/*!40000 ALTER TABLE `closed_appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `maintenance_workers`
--

DROP TABLE IF EXISTS `maintenance_workers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `maintenance_workers` (
  `worker_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(100) DEFAULT NULL,
  `employment_type` enum('full_time','part_time','contract') DEFAULT 'contract',
  `on_call` tinyint(1) NOT NULL DEFAULT '0',
  `hourly_rate` decimal(8,2) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status_id` int DEFAULT NULL,
  PRIMARY KEY (`worker_id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `fk_worker_status` (`status_id`),
  CONSTRAINT `fk_worker_status` FOREIGN KEY (`status_id`) REFERENCES `statuses` (`status_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_worker_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `maintenance_workers`
--

LOCK TABLES `maintenance_workers` WRITE;
/*!40000 ALTER TABLE `maintenance_workers` DISABLE KEYS */;
INSERT INTO `maintenance_workers` VALUES (1,2,'Technician','full_time',1,28.00,'2025-01-10',NULL,1),(2,3,'HVAC Specialist','full_time',0,32.50,'2025-01-10',NULL,1),(3,4,'Generalist','contract',1,25.00,'2025-01-15',NULL,1);
/*!40000 ALTER TABLE `maintenance_workers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `messages`
--

DROP TABLE IF EXISTS `messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `messages` (
  `message_id` int NOT NULL AUTO_INCREMENT,
  `sender_user_id` int NOT NULL,
  `recipient_user_id` int NOT NULL,
  `message_content` text NOT NULL,
  `urgency` enum('low','normal','high') NOT NULL DEFAULT 'normal',
  `sent_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `read_at` datetime DEFAULT NULL,
  `status` enum('sent','read','archived') NOT NULL DEFAULT 'sent',
  PRIMARY KEY (`message_id`),
  KEY `fk_messages_sender` (`sender_user_id`),
  KEY `fk_messages_recipient` (`recipient_user_id`),
  CONSTRAINT `fk_messages_recipient` FOREIGN KEY (`recipient_user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `fk_messages_sender` FOREIGN KEY (`sender_user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES (11,15,1,'Test message from backend','high','2025-11-18 08:02:25','2025-11-18 11:14:59','sent'),(12,1,2,'Hi, just checking if the maintenance request was received.','normal','2025-11-18 08:06:34',NULL,'sent'),(13,2,1,'Yes, we got it. A technician will visit tomorrow morning.','normal','2025-11-18 08:06:34',NULL,'read'),(14,3,1,'My sink is leaking again, can someone come by today?','high','2025-11-18 08:06:34',NULL,'sent'),(15,1,3,'Rent payment will be a few days late this month.','normal','2025-11-18 08:06:34',NULL,'archived'),(16,2,3,'Reminder: rent is due on the 1st of each month.','low','2025-11-18 08:06:34',NULL,'sent');
/*!40000 ALTER TABLE `messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `new_bill`
--

DROP TABLE IF EXISTS `new_bill`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `new_bill` (
  `bill_id` int NOT NULL DEFAULT '0',
  `unit_id` int NOT NULL,
  `bill_type` enum('rent','water','electric','maintenance','other') NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `due_date` date NOT NULL,
  `date_issued` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `new_bill`
--

LOCK TABLES `new_bill` WRITE;
/*!40000 ALTER TABLE `new_bill` DISABLE KEYS */;
INSERT INTO `new_bill` VALUES (1,1,'rent',1800.00,'2025-11-01','2025-10-25'),(2,1,'rent',1800.00,'2025-11-01','2025-10-26'),(3,2,'rent',1850.00,'2025-11-01','2025-10-27'),(4,3,'water',50.00,'2025-11-05','2025-10-29'),(5,4,'rent',1550.00,'2025-11-01','2025-10-28'),(12,4,'rent',1550.00,'2025-11-30','2025-11-01'),(13,4,'water',120.00,'2025-11-30','2025-11-01');
/*!40000 ALTER TABLE `new_bill` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `new_units`
--

DROP TABLE IF EXISTS `new_units`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `new_units` (
  `unit_id` int NOT NULL DEFAULT '0',
  `amount` decimal(10,2) DEFAULT NULL,
  `beds` tinyint DEFAULT NULL,
  `baths` tinyint DEFAULT NULL,
  `size_sqft` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `new_units`
--

LOCK TABLES `new_units` WRITE;
/*!40000 ALTER TABLE `new_units` DISABLE KEYS */;
INSERT INTO `new_units` VALUES (1,1800.00,4,2,1400),(2,1850.00,4,2,1425),(3,1500.00,3,2,1200),(4,1550.00,3,2,1220),(5,1200.00,2,1,900);
/*!40000 ALTER TABLE `new_units` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `payment_id` int NOT NULL AUTO_INCREMENT,
  `resident_id` int NOT NULL,
  `amount_paid` decimal(10,2) NOT NULL,
  `payment_date` date NOT NULL,
  `payment_method` varchar(50) DEFAULT NULL,
  `note` text,
  PRIMARY KEY (`payment_id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,2,1800.00,'2025-10-25','credit_card','October rent paid in full'),(2,4,1800.00,'2025-10-26','bank_transfer','October rent paid in full'),(3,6,1850.00,'2025-10-27','cash','November rent paid in full'),(4,9,50.00,'2025-10-29','credit_card','Water bill paid in full'),(5,13,800.00,'2025-10-28','cash','Partial payment on rent'),(6,13,750.00,'2025-11-02','cash','Remaining rent balance'),(7,10,1800.00,'2025-11-30','online_portal','December rent paid early'),(8,2,500.00,'2025-11-17','online_portal','Partial rent payment (test)'),(9,2,900.00,'2025-10-01','online_portal','October rent - first half'),(10,2,900.00,'2025-10-10','online_portal','October rent - second half'),(11,5,1200.00,'2025-10-03','bank_transfer','Full October rent'),(12,7,800.00,'2025-10-05','online_portal','Partial October rent'),(13,7,800.00,'2025-10-20','online_portal','Remaining October rent'),(14,10,1500.00,'2025-10-15','card','October rent payment'),(15,3,1300.00,'2025-09-28','online_portal','September rent'),(16,4,1300.00,'2025-11-02','online_portal','November rent');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments_old`
--

DROP TABLE IF EXISTS `payments_old`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments_old` (
  `payment_id` int NOT NULL AUTO_INCREMENT,
  `resident_id` int NOT NULL,
  `unit_id` int DEFAULT NULL,
  `status_id` int DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `deadline` date DEFAULT NULL,
  `remaining` decimal(10,2) DEFAULT NULL,
  `late_fee` decimal(10,2) DEFAULT NULL,
  `date_issued` date NOT NULL,
  `type` enum('rent','deposit','fee','other') DEFAULT 'rent',
  `received_by_worker_id` int DEFAULT NULL,
  PRIMARY KEY (`payment_id`),
  KEY `fk_pay_worker` (`received_by_worker_id`),
  KEY `idx_payments_resident` (`resident_id`),
  KEY `idx_payments_unit` (`unit_id`),
  KEY `idx_payments_status` (`status_id`),
  CONSTRAINT `fk_pay_resident` FOREIGN KEY (`resident_id`) REFERENCES `residents` (`resident_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_pay_status` FOREIGN KEY (`status_id`) REFERENCES `statuses` (`status_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_pay_unit` FOREIGN KEY (`unit_id`) REFERENCES `units` (`unit_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_pay_worker` FOREIGN KEY (`received_by_worker_id`) REFERENCES `maintenance_workers` (`worker_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments_old`
--

LOCK TABLES `payments_old` WRITE;
/*!40000 ALTER TABLE `payments_old` DISABLE KEYS */;
INSERT INTO `payments_old` VALUES (2,2,1,5,1800.00,'2025-11-01',0.00,0.00,'2025-10-25','rent',NULL),(4,4,1,5,1800.00,'2025-11-01',0.00,0.00,'2025-10-26','rent',NULL),(6,6,2,5,1850.00,'2025-11-01',0.00,0.00,'2025-10-27','rent',NULL),(7,7,2,5,1850.00,'2025-11-01',0.00,0.00,'2025-10-28','rent',NULL),(8,8,2,5,1850.00,'2025-11-01',0.00,0.00,'2025-10-28','rent',NULL),(9,9,3,5,1500.00,'2025-11-01',0.00,0.00,'2025-10-26','rent',NULL),(10,10,3,5,1500.00,'2025-11-01',0.00,0.00,'2025-10-27','rent',NULL),(11,11,3,5,1500.00,'2025-11-01',0.00,0.00,'2025-10-28','rent',NULL),(12,12,4,5,1550.00,'2025-11-01',0.00,0.00,'2025-10-26','rent',NULL),(13,13,4,5,1550.00,'2025-11-01',0.00,0.00,'2025-10-27','rent',NULL),(14,14,4,5,1550.00,'2025-11-01',0.00,0.00,'2025-10-28','rent',NULL),(15,15,5,6,1200.00,'2025-11-01',400.00,25.00,'2025-10-29','rent',NULL),(16,16,5,6,1200.00,'2025-11-01',1200.00,0.00,'2025-10-29','rent',NULL),(17,10,1,5,1800.00,'2025-12-01',0.00,0.00,'2025-10-31','rent',NULL);
/*!40000 ALTER TABLE `payments_old` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `property_expenses`
--

DROP TABLE IF EXISTS `property_expenses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `property_expenses` (
  `expense_id` int NOT NULL AUTO_INCREMENT,
  `property_id` int DEFAULT NULL,
  `unit_id` int DEFAULT NULL,
  `expense_type` enum('maintenance','repair','utility','tax','insurance','supplies','management','wages','contractor','legal','misc') NOT NULL,
  `description` text NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `expense_date` date NOT NULL,
  `recorded_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `paid_to` varchar(255) DEFAULT NULL,
  `invoice_number` varchar(100) DEFAULT NULL,
  `receipt_path` varchar(500) DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  PRIMARY KEY (`expense_id`),
  KEY `unit_id` (`unit_id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `property_expenses_ibfk_1` FOREIGN KEY (`unit_id`) REFERENCES `units` (`unit_id`),
  CONSTRAINT `property_expenses_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `property_expenses`
--

LOCK TABLES `property_expenses` WRITE;
/*!40000 ALTER TABLE `property_expenses` DISABLE KEYS */;
INSERT INTO `property_expenses` VALUES (1,1,NULL,'utility','Electricity bill for common areas - October',450.00,'2025-10-07','2025-11-19 21:54:18',NULL,NULL,NULL,NULL),(2,1,2,'maintenance','Plumbing repair in Unit 2 bathroom',220.00,'2025-10-09','2025-11-19 21:54:18',NULL,NULL,NULL,NULL),(3,1,NULL,'insurance','Monthly building insurance premium',600.00,'2025-10-12','2025-11-19 21:54:18',NULL,NULL,NULL,NULL),(4,1,5,'repair','Window replacement in Unit 5',300.00,'2025-10-18','2025-11-19 21:54:18',NULL,NULL,NULL,NULL),(5,1,NULL,'supplies','Cleaning supplies for hallways/stairs',140.00,'2025-10-25','2025-11-19 21:54:18',NULL,NULL,NULL,NULL),(6,1,NULL,'utility','September water bill',380.00,'2025-09-20','2025-11-19 21:54:18',NULL,NULL,NULL,NULL),(7,1,NULL,'utility','November electricity bill',470.00,'2025-11-05','2025-11-19 21:54:18',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `property_expenses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `property_managers`
--

DROP TABLE IF EXISTS `property_managers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `property_managers` (
  `pm_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `is_on_call` tinyint(1) NOT NULL DEFAULT '0',
  `notes` text,
  `status_id` int DEFAULT NULL,
  PRIMARY KEY (`pm_id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `fk_pm_status` (`status_id`),
  CONSTRAINT `fk_pm_status` FOREIGN KEY (`status_id`) REFERENCES `statuses` (`status_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_pm_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `property_managers`
--

LOCK TABLES `property_managers` WRITE;
/*!40000 ALTER TABLE `property_managers` DISABLE KEYS */;
INSERT INTO `property_managers` VALUES (1,1,1,'Primary PM on site',1);
/*!40000 ALTER TABLE `property_managers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `request_properties`
--

DROP TABLE IF EXISTS `request_properties`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `request_properties` (
  `property_id` int NOT NULL AUTO_INCREMENT,
  `request_id` int NOT NULL,
  `priority` enum('Low','Medium','High','Emergency') NOT NULL,
  `category` enum('Plumbing','Electrical','Appliances','HVAC','Carpentry','Other') NOT NULL,
  `location` enum('Unit','Common Area','Exterior','Basement','Parking Lot','Other') NOT NULL,
  `request_description` text NOT NULL,
  `access_instructions` text,
  `permission_to_enter` enum('Yes','No') DEFAULT 'Yes',
  `attachment_path` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`property_id`),
  KEY `request_id` (`request_id`),
  CONSTRAINT `request_properties_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `requests` (`request_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `request_properties`
--

LOCK TABLES `request_properties` WRITE;
/*!40000 ALTER TABLE `request_properties` DISABLE KEYS */;
INSERT INTO `request_properties` VALUES (5,6,'Medium','Plumbing','Unit','Clogged shower drain in master bathroom.','Access via main entry; resident home mornings.','Yes',NULL,'2025-11-09 23:25:01'),(6,7,'Low','Carpentry','Common Area','Touch-up needed on hallway scuff marks.','No access needed.','No',NULL,'2025-11-09 23:25:01'),(7,1,'Medium','Plumbing','Unit','Leaky kitchen faucet dripping all night.','Access via front door; resident home after 6 PM.','Yes',NULL,'2025-11-09 23:28:38'),(8,2,'High','Electrical','Common Area','Hallway light flickering near Unit 204.','No access needed; maintenance can enter hallway directly.','No',NULL,'2025-11-09 23:28:38'),(9,3,'Low','Carpentry','Unit','Bedroom closet door off its track.','Access anytime between 8 AM and 5 PM.','Yes',NULL,'2025-11-09 23:28:38'),(10,4,'Medium','Appliances','Unit','Refrigerator not cooling properly.','Call resident before arrival; small dog inside.','Yes',NULL,'2025-11-09 23:28:38'),(11,5,'High','HVAC','Unit','Heater stopped working overnight.','Resident available all day for access.','Yes',NULL,'2025-11-09 23:28:38'),(12,8,'Emergency','Appliances','Unit','1221e21e1','2edsvvsdvdsvds','Yes',NULL,'2025-11-09 23:44:13');
/*!40000 ALTER TABLE `request_properties` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `requests`
--

DROP TABLE IF EXISTS `requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `requests` (
  `request_id` int NOT NULL AUTO_INCREMENT,
  `resident_id` int NOT NULL,
  `unit_id` int DEFAULT NULL,
  `requested_date` date NOT NULL,
  `status_id` int DEFAULT NULL,
  `assigned_worker_id` int DEFAULT NULL,
  `started_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`request_id`),
  KEY `idx_requests_resident` (`resident_id`),
  KEY `idx_requests_unit` (`unit_id`),
  KEY `idx_requests_status` (`status_id`),
  KEY `idx_requests_worker` (`assigned_worker_id`),
  CONSTRAINT `fk_req_resident` FOREIGN KEY (`resident_id`) REFERENCES `residents` (`resident_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_req_status` FOREIGN KEY (`status_id`) REFERENCES `statuses` (`status_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_req_unit` FOREIGN KEY (`unit_id`) REFERENCES `units` (`unit_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_req_worker` FOREIGN KEY (`assigned_worker_id`) REFERENCES `maintenance_workers` (`worker_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `requests`
--

LOCK TABLES `requests` WRITE;
/*!40000 ALTER TABLE `requests` DISABLE KEYS */;
INSERT INTO `requests` VALUES (1,2,1,'2025-11-07',4,3,NULL,NULL),(2,4,2,'2025-11-06',1,NULL,NULL,NULL),(3,6,3,'2025-11-06',1,NULL,NULL,NULL),(4,8,3,'2025-11-05',1,NULL,NULL,NULL),(5,10,4,'2025-11-04',1,NULL,NULL,NULL),(6,12,2,'2025-11-02',1,3,NULL,NULL),(7,14,3,'2025-11-01',1,3,NULL,NULL),(8,2,1,'2025-11-09',1,NULL,NULL,NULL);
/*!40000 ALTER TABLE `requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `residents`
--

DROP TABLE IF EXISTS `residents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `residents` (
  `resident_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `unit_id` int DEFAULT NULL,
  `lease` varchar(255) DEFAULT NULL,
  `is_insured` tinyint(1) NOT NULL DEFAULT '0',
  `move_in_date` date DEFAULT NULL,
  `move_out_date` date DEFAULT NULL,
  PRIMARY KEY (`resident_id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `idx_residents_unit` (`unit_id`),
  CONSTRAINT `fk_res_unit` FOREIGN KEY (`unit_id`) REFERENCES `units` (`unit_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_resident_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `residents`
--

LOCK TABLES `residents` WRITE;
/*!40000 ALTER TABLE `residents` DISABLE KEYS */;
INSERT INTO `residents` VALUES (2,6,1,'L-2025-0001',1,'2025-02-20',NULL),(4,8,1,'L-2025-0001',1,'2025-03-05',NULL),(6,10,2,'L-2025-0002',1,'2025-02-26',NULL),(7,11,2,'L-2025-0002',1,'2025-03-02',NULL),(8,12,2,'L-2025-0002',0,'2025-03-03',NULL),(9,13,3,'L-2025-0003',1,'2025-03-10',NULL),(10,14,3,'L-2025-0003',0,'2025-03-11',NULL),(11,15,3,'L-2025-0003',1,'2025-03-12',NULL),(12,16,4,'L-2025-0004',1,'2025-03-15',NULL),(13,17,4,'L-2025-0004',1,'2025-03-16',NULL),(14,18,4,'L-2025-0004',0,'2025-03-17',NULL),(15,19,5,'L-2025-0005',1,'2025-03-20',NULL),(16,20,5,'L-2025-0005',1,'2025-03-21',NULL),(17,22,NULL,'2025-007',1,'2025-10-30',NULL),(18,25,NULL,'2025-008',1,'2025-10-30',NULL),(20,28,NULL,'hfwoefewf',0,'2025-11-01',NULL),(21,29,NULL,'hfewoifhewofhioewfe',0,'2025-11-01',NULL);
/*!40000 ALTER TABLE `residents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `role_id` int NOT NULL,
  `role_name` varchar(50) NOT NULL,
  PRIMARY KEY (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Property Manager'),(2,'Maintenance Worker'),(3,'Resident');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `statuses`
--

DROP TABLE IF EXISTS `statuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `statuses` (
  `status_id` int NOT NULL AUTO_INCREMENT,
  `status_value` varchar(50) NOT NULL,
  PRIMARY KEY (`status_id`),
  UNIQUE KEY `status_value` (`status_value`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `statuses`
--

LOCK TABLES `statuses` WRITE;
/*!40000 ALTER TABLE `statuses` DISABLE KEYS */;
INSERT INTO `statuses` VALUES (1,'active'),(4,'closed'),(2,'inactive'),(5,'paid'),(3,'pending'),(6,'unpaid');
/*!40000 ALTER TABLE `statuses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `unit_payments`
--

DROP TABLE IF EXISTS `unit_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `unit_payments` (
  `bill_id` int DEFAULT NULL,
  `unit_id` int DEFAULT NULL,
  `paid` tinyint(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `unit_payments`
--

LOCK TABLES `unit_payments` WRITE;
/*!40000 ALTER TABLE `unit_payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `unit_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `units`
--

DROP TABLE IF EXISTS `units`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `units` (
  `unit_id` int NOT NULL AUTO_INCREMENT,
  `status_id` int DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `beds` tinyint DEFAULT NULL,
  `baths` tinyint DEFAULT NULL,
  `size_sqft` int DEFAULT NULL,
  PRIMARY KEY (`unit_id`),
  KEY `idx_units_status` (`status_id`),
  CONSTRAINT `fk_unit_status` FOREIGN KEY (`status_id`) REFERENCES `statuses` (`status_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `units`
--

LOCK TABLES `units` WRITE;
/*!40000 ALTER TABLE `units` DISABLE KEYS */;
INSERT INTO `units` VALUES (1,1,1800.00,4,2,1400),(2,1,1850.00,4,2,1425),(3,1,1500.00,3,2,1200),(4,1,1550.00,3,2,1220),(5,1,1200.00,2,1,900);
/*!40000 ALTER TABLE `units` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `phone_number` varchar(30) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `username` varchar(64) NOT NULL,
  `date_joined` date NOT NULL,
  `status_id` int DEFAULT NULL,
  `role_id` int NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `username` (`username`),
  KEY `fk_users_status` (`status_id`),
  KEY `fk_users_roles` (`role_id`),
  CONSTRAINT `fk_users_roles` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_users_status` FOREIGN KEY (`status_id`) REFERENCES `statuses` (`status_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Paula Manager','555-1001','pm1@example.com','$2b$10$3xogAP0n.s05vEL5lMMIuO/gz9voT0y5YQbtAc1S.r.NyC7kW2rOW','pmanager','2025-01-05',1,1),(2,'Max Wrench','555-2002','maint1@example.com','$2b$10$tdZNFUM2IPXFB2V6/4NpCubhhqdFUXR.kCeK7mIEb8XqHATJc.qOq','mwrench','2025-01-06',1,2),(3,'Rita Fixit','555-2003','maint2@example.com','$2b$10$1Hyw96lXk2GQOC1zEWoI4uFdS2i5ZQHLV8YTJGYTP1PKzcIKXHV5S','rfixit','2025-01-07',1,2),(4,'Sam Turner','555-2004','maint3@example.com','$2b$10$tGtdnmbZPCBLTtWwHLJ0ueJ50S7FJ3Qj1praAVP7UfDXrBhJfFpJ.','sturner','2025-01-08',1,2),(6,'Ben Renter','555-3006','u6@example.com','$2b$10$t4qXVGvcA6/1TufjlsqPpuTXSXLHrzvDhj.UlChjqtZdRm8SI3TwK','ben','2025-02-02',1,3),(8,'Drew Renter','555-3008','u8@example.com','$2b$10$3UbkYb/M/7Ud7B2qXjdJPebZr7m9K1.DCvHUwFDNqT960B6Bhaf7e','drew','2025-02-04',1,3),(10,'Faye Renter','555-3010','u10@example.com','$2b$10$jZuCoQDeckTkD4Rd8FA6OOvxvcqVfNNJSn0UlCrQ7SHUs2zgJjrTy','faye','2025-02-06',1,3),(11,'Gio Renter','555-3011','u11@example.com','$2b$10$A5SLVf.4r3gzr6/0znha1OsxtG2BueOX2T5WpJBlGyxQ3m3iSj/gi','gio','2025-02-07',1,3),(12,'Hana Renter','555-3012','u12@example.com','$2b$10$vrkKE2v4o9o/LLthBR9ND.Edcq5zrgnxkGJfIJZ3UyhrUcmuW0Zl6','hana','2025-02-08',1,3),(13,'Ivan Renter','555-3013','u13@example.com','$2b$10$j5UuZqBPqBBh5x2i1/0KMOanKGE82fE/lsm.g6HGn93ZLcG8lktli','ivan','2025-02-09',1,3),(14,'Jade Renter','555-3014','u14@example.com','$2b$10$bCxcf7IhfvR1shI/PiMd/.hp90li1pTMdcnMvgTi0ekgux/2uGKLO','jade','2025-02-10',1,3),(15,'Kara Renter','555-3015','u15@example.com','$2b$10$.NqIDVAKLYqOJZYs36x9KuN2Kn04aPQssJwhml8JqcAvZC7miX7uO','kara','2025-02-11',1,3),(16,'Liam Renter','555-3016','u16@example.com','$2b$10$uh5Of3AE3d52PhnwVcI9d.pPOIBTXjBON7bL.mni8BfrcJIg6J1.m','liam','2025-02-12',1,3),(17,'Mina Renter','555-3017','u17@example.com','$2b$10$JythDc2ZInrsKZVyxCci7OsnvXHSeDj5D65l95WurIGAVeUZ7lHeO','mina','2025-02-13',1,3),(18,'Noah Renter','555-3018','u18@example.com','$2b$10$ShwG18jbf8aCr2cegxyLNuIm8GPOK63h0ybLmXv4oN5X32kDzZ7Qy','noah','2025-02-14',1,3),(19,'Owen Renter','555-3019','u19@example.com','$2b$10$cOHOjKV2nKCwsC29xmDtc.ChD/qsHz8sWBBM6rrQCNeK93SQFSEmG','owen','2025-02-15',1,3),(20,'Pia Renter','555-3020','u20@example.com','$2b$10$gwYx5ouHitYQwvqTni39Vui0Fj9cB7RsYma0MRWDfzyk5fCbb2CiO','pia','2025-02-16',1,3),(22,'John Doe','555-1234','john@example.com','$2b$10$CfMIYc3O17QaHADT4Tq09uGvJwM3Hk/UMNsxER8N5ZghwFnYHPUgG','jdoe','2025-10-31',1,3),(25,'John Doe 2','556-1234','john2@example.com','$2b$10$7Z62C/HW6OEWWDJn1z.VSOfv27t5PpJy3I8C8esP2LoBfW30BF7uC','jdoe2','2025-10-31',1,3),(28,'test 2','3638723','som@gmail.com','$2b$10$B0ot3R..fg9rzd3yLE1aN.jICD8pAcRLY6ABEhj/FisiM9yfaw68y','fieowhfeoiwfh','2025-10-31',1,3),(29,'from frontend','43928432943298','frontend@gmail,com','$2b$10$0ezX853URKXfykdBh8pSYuHrRCe97kBdug8T/hIITFPvXQ66zIASy','hefwofewiofew','2025-10-31',1,3),(32,'Bobby Johnson',NULL,'ogbobbyjohnson@example.com','$2b$10$Epe5Y7cra0hzzuMJ5SKB5OTOyS376JAcmVK4nG3cAh8/JmYxlrna6','Bobby123','2025-11-25',NULL,3),(34,'Will Smith',NULL,'willsmith@example.com','$2b$10$1zClbYaUwW200cDRxCswUO9ZivKYSIIiOTUp.dygiRU1/hB23CCWK','will','2025-11-25',NULL,3),(36,'Lebron James',NULL,'lebron@example.com','$2b$10$gqKyb6i2zX6TeNTSNamwaeu3bdmNZBaiG.zd7z1c23QNm.uc/GFX2','lebron','2025-11-25',NULL,2),(37,'Curry','','curry@example.com','$2b$10$wAEsgvpqvLfRddT9t./Yx.YqH8MhdufDfOMmzbL/2xwpgzdUtkuaq','curry','2025-12-01',1,3);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `worker_time_entries`
--

DROP TABLE IF EXISTS `worker_time_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `worker_time_entries` (
  `time_entry_id` int NOT NULL AUTO_INCREMENT,
  `worker_id` int NOT NULL,
  `clock_in` datetime NOT NULL,
  `clock_out` datetime DEFAULT NULL,
  `break_minutes` int DEFAULT '0',
  `notes` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`time_entry_id`),
  KEY `worker_id` (`worker_id`),
  CONSTRAINT `worker_time_entries_ibfk_1` FOREIGN KEY (`worker_id`) REFERENCES `maintenance_workers` (`worker_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `worker_time_entries`
--

LOCK TABLES `worker_time_entries` WRITE;
/*!40000 ALTER TABLE `worker_time_entries` DISABLE KEYS */;
INSERT INTO `worker_time_entries` VALUES (3,3,'2025-11-19 22:41:19','2025-11-19 22:41:19',15,'12','2025-11-19 22:41:19');
/*!40000 ALTER TABLE `worker_time_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Final view structure for view `bill_status_view`
--

/*!50001 DROP VIEW IF EXISTS `bill_status_view`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `bill_status_view` AS select `b`.`bill_id` AS `bill_id`,`b`.`unit_id` AS `unit_id`,`b`.`bill_type` AS `bill_type`,`b`.`total_amount` AS `total_amount`,coalesce(sum(`bp`.`amount_applied`),0) AS `total_paid`,(case when (coalesce(sum(`bp`.`amount_applied`),0) = 0) then 'unpaid' when (coalesce(sum(`bp`.`amount_applied`),0) < `b`.`total_amount`) then 'partial' else 'paid' end) AS `status` from (`bills` `b` left join `bill_payments` `bp` on((`b`.`bill_id` = `bp`.`bill_id`))) group by `b`.`bill_id`,`b`.`unit_id`,`b`.`bill_type`,`b`.`total_amount` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-01  5:49:58
