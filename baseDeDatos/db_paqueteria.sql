/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.20-13.0.2-MariaDB, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: db_paqueteria
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Table structure for table `clientes`
--

DROP TABLE IF EXISTS `clientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `clientes` (
  `id_cliente` int(11) NOT NULL AUTO_INCREMENT,
  `nombres` varchar(100) NOT NULL,
  `apellidos` varchar(100) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `direccion` varchar(200) NOT NULL,
  `estado` enum('activo','inactivo') NOT NULL DEFAULT 'activo',
  `ci` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id_cliente`),
  UNIQUE KEY `uq_clientes_ci` (`ci`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `clientes` WRITE;
/*!40000 ALTER TABLE `clientes` DISABLE KEYS */;
INSERT INTO `clientes` VALUES
(1,'Juan','Perez','71234567','juan@gmail.com','Zona Central, La Paz','activo','88464892'),
(2,'Maria','Lopez','72345678','maria@gmail.com','Zona Sopocachi, La Paz','activo','11034900'),
(3,'Carlos','Mamani','73456789','carlos@gmail.com','Zona Miraflores, La Paz','activo','33477550'),
(4,'Ana','Quispe','74567891','ana@gmail.com','Zona Obrajes, La Paz','activo','89165676'),
(5,'Pedro','Flores','75678901','pedro@gmail.com','Zona Calacoto, La Paz','activo','64421597'),
(6,'Lucia','Rojas','76789012','lucia@gmail.com','Zona San Pedro, La Paz','activo','64207431'),
(7,'Miguel','Torrez','77890123','miguel@gmail.com','Zona Villa Fatima, La Paz','inactivo','58105249'),
(8,'Sofia','Condori','78901234','sofia@gmail.com','Zona Tembladerani, La Paz','activo','39864937'),
(9,'Diego','Vargas','79012345','diego@gmail.com','Zona Achumani, La Paz','activo','30995510'),
(10,'Valeria','Castro','70123456','valeria@gmail.com','Zona Alto Obrajes, La Paz','activo','25055619'),
(16,'Luz Maria','Ticona','68118505','luz@gmail.com','Zona Sur, La Paz','inactivo','72899470'),
(19,'Juana','Ramos','87123213','juanaramos.@gmail.com','calle-27-calacoto','activo','78912234'),
(23,'MAYBER','SIRPA','71233872','mpomas@fcpn.edu.bo','calle-27-calacoto','inactivo','884648921');
/*!40000 ALTER TABLE `clientes` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `envios`
--

DROP TABLE IF EXISTS `envios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `envios` (
  `id_envio` int(11) NOT NULL AUTO_INCREMENT,
  `codigo_seguimiento` varchar(30) NOT NULL,
  `id_remitente` int(11) NOT NULL,
  `id_destinatario` int(11) NOT NULL,
  `id_repartidor` int(11) DEFAULT NULL,
  `fecha_solicitud` datetime NOT NULL DEFAULT current_timestamp(),
  `direccion_origen` varchar(200) NOT NULL,
  `direccion_destino` varchar(200) NOT NULL,
  `estado_actual` enum('registrado','recogido','en_transito','entregado') NOT NULL DEFAULT 'registrado',
  PRIMARY KEY (`id_envio`),
  UNIQUE KEY `codigo_seguimiento` (`codigo_seguimiento`),
  KEY `id_remitente` (`id_remitente`),
  KEY `id_destinatario` (`id_destinatario`),
  KEY `id_repartidor` (`id_repartidor`),
  CONSTRAINT `envios_ibfk_1` FOREIGN KEY (`id_remitente`) REFERENCES `clientes` (`id_cliente`),
  CONSTRAINT `envios_ibfk_2` FOREIGN KEY (`id_destinatario`) REFERENCES `clientes` (`id_cliente`),
  CONSTRAINT `envios_ibfk_3` FOREIGN KEY (`id_repartidor`) REFERENCES `repartidores` (`id_repartidor`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `envios`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `envios` WRITE;
/*!40000 ALTER TABLE `envios` DISABLE KEYS */;
INSERT INTO `envios` VALUES
(1,'ENV-001',1,2,1,'2026-11-20 21:25:02','Zona Central, La Paz','Zona Sopocachi, La Paz','en_transito'),
(2,'ENV-002',2,3,2,'2026-11-20 21:25:02','Zona Sopocachi, La Paz','Zona Miraflores, La Paz','recogido'),
(5,'ENV-005',5,6,5,'2026-11-20 21:25:02','Zona Calacoto, La Paz','Zona San Pedro, La Paz','en_transito'),
(6,'ENV-006',10,7,6,'2026-11-20 21:25:02','Zona San Pedro, La Paz','Zona Villa Fatima, La Paz','recogido'),
(7,'ENV-007',7,8,7,'2026-11-20 21:25:02','Zona Villa Fatima, La Paz','Zona Tembladerani, La Paz','en_transito'),
(8,'ENV-008',8,9,8,'2026-11-20 21:25:02','Zona Tembladerani, La Paz','Zona Achumani, La Paz','en_transito'),
(9,'ENV-009',9,10,9,'2026-11-20 21:25:02','Zona Achumani, La Paz','Zona Alto Obrajes, La Paz','registrado'),
(10,'ENV-010',10,1,10,'2026-11-20 21:25:02','Zona Alto Obrajes, La Paz','Zona Central, La Paz','entregado'),
(13,'ENV-013',4,19,7,'2026-11-21 13:02:44','Zona Calacoto, La Paz','Zona Sopocachi, La Paz','en_transito');
/*!40000 ALTER TABLE `envios` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `historial_estados`
--

DROP TABLE IF EXISTS `historial_estados`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `historial_estados` (
  `id_historial` int(11) NOT NULL AUTO_INCREMENT,
  `id_envio` int(11) NOT NULL,
  `estado` enum('registrado','recogido','en_transito','entregado') NOT NULL,
  `fecha_cambio` datetime NOT NULL DEFAULT current_timestamp(),
  `observacion` varchar(250) DEFAULT NULL,
  PRIMARY KEY (`id_historial`),
  KEY `id_envio` (`id_envio`),
  CONSTRAINT `historial_estados_ibfk_1` FOREIGN KEY (`id_envio`) REFERENCES `envios` (`id_envio`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `historial_estados`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `historial_estados` WRITE;
/*!40000 ALTER TABLE `historial_estados` DISABLE KEYS */;
INSERT INTO `historial_estados` VALUES
(1,1,'registrado','2026-11-20 21:26:32','El envio fue registrado en el sistema'),
(2,2,'registrado','2026-11-20 21:26:32','Se recibio la solicitud del envio'),
(5,5,'registrado','2026-11-20 21:26:32','Solicitud de envio recibida'),
(6,6,'registrado','2026-11-20 21:26:32','El paquete ingreso al sistema'),
(7,7,'registrado','2026-11-20 21:26:32','Se registro el paquete del cliente'),
(8,8,'registrado','2026-11-20 21:26:32','El envio fue recibido correctamente'),
(9,9,'registrado','2026-11-20 21:26:32','Solicitud registrada correctamente'),
(10,10,'registrado','2026-11-20 21:26:32','Se creo el registro del envio'),
(11,1,'recogido','2026-11-20 21:37:14','El repartidor recogio el paquete'),
(16,5,'en_transito','2026-11-21 12:31:22','Estado actualizado'),
(17,13,'registrado','2026-11-21 13:02:44','Envio registrado'),
(18,8,'en_transito','2026-11-21 14:22:33','Estado actualizado'),
(21,1,'en_transito','2026-12-10 01:53:47','Estado actualizado'),
(22,13,'en_transito','2026-12-10 01:54:48','Estado actualizado');
/*!40000 ALTER TABLE `historial_estados` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `paquetes`
--

DROP TABLE IF EXISTS `paquetes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `paquetes` (
  `id_paquete` int(11) NOT NULL AUTO_INCREMENT,
  `id_envio` int(11) NOT NULL,
  `descripcion` varchar(200) NOT NULL,
  `peso` decimal(8,2) NOT NULL,
  `alto` decimal(8,2) NOT NULL,
  `ancho` decimal(8,2) NOT NULL,
  `largo` decimal(8,2) NOT NULL,
  PRIMARY KEY (`id_paquete`),
  KEY `id_envio` (`id_envio`),
  CONSTRAINT `paquetes_ibfk_1` FOREIGN KEY (`id_envio`) REFERENCES `envios` (`id_envio`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `paquetes`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `paquetes` WRITE;
/*!40000 ALTER TABLE `paquetes` DISABLE KEYS */;
INSERT INTO `paquetes` VALUES
(1,1,'Caja con libros',2.50,20.00,15.00,30.00),
(2,2,'Ropa ',1.80,25.00,20.00,35.00),
(5,5,'Juguetes infantiles',1.20,20.00,20.00,25.00),
(7,7,'Productos de oficina',3.00,25.00,30.00,40.00),
(9,9,'Equipo electronico',3.50,15.00,20.00,30.00),
(10,10,'Regalos y souvenirs',1.00,15.00,15.00,20.00),
(13,10,'Ropa y libros',1.67,15.00,10.00,25.00),
(15,10,'Juguetes',52.00,15.00,20.00,15.00);
/*!40000 ALTER TABLE `paquetes` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `repartidores`
--

DROP TABLE IF EXISTS `repartidores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `repartidores` (
  `id_repartidor` int(11) NOT NULL AUTO_INCREMENT,
  `nombres` varchar(100) NOT NULL,
  `apellidos` varchar(100) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'activo',
  PRIMARY KEY (`id_repartidor`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `repartidores`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `repartidores` WRITE;
/*!40000 ALTER TABLE `repartidores` DISABLE KEYS */;
INSERT INTO `repartidores` VALUES
(1,'Roberto','Alvarez','71111111','activo'),
(2,'Fernando','Gutierrez','72222222','activo'),
(5,'Daniel','Calle','75555555','activo'),
(6,'Pablo','Sanchez','76666666','activo'),
(7,'Ricardo','Choque','77777777','activo'),
(8,'Eduardo','Mendoza','78888889','activo'),
(9,'Gabriel','Vega','79999999','activo'),
(10,'Martin','Aguilar','70000000','inactivo'),
(13,'Gabriel','Torrez','15465217','activo');
/*!40000 ALTER TABLE `repartidores` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Dumping routines for database 'db_paqueteria'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-12-10  2:09:42
