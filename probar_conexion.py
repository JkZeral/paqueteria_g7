from app.database import obtener_conexion

try:
    conexion = obtener_conexion()
    print("¡Conexión con MySQL exitosa!")
    print("Base de datos:", conexion.database)
    conexion.close()

except Exception as error:
    print("Error al conectar con MySQL:")
    print(error)