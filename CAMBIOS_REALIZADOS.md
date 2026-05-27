# Documentación de Cambios Realizados

## Evaluación 2: Reparación de Vulnerabilidades y Mejoras de Seguridad

**Fecha:** 26 de mayo 2026  
**Estudiante:** [Tu nombre]

---

## Resumen de Correcciones Implementadas

Se han implementado todas las correcciones de seguridad solicitadas en la rúbrica de evaluación, abordando vulnerabilidades críticas de validación, autorización y suplantación de identidad.

---

## 1. Validación de Formato de Email (10 puntos)

**Problema identificado:**  
No existía validación del formato de email en las operaciones de creación y actualización de usuarios, permitiendo el registro de emails inválidos.

**Solución implementada:**  
- Se implementó validación mediante expresión regular: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- Se retorna error 400 con mensaje descriptivo: "El formato del email no es válido"
- Aplicado en ambas funciones: `createNewUser` y `updateExistingUser`

**Archivos modificados:**
- `src/controllers/users.controller.js` (líneas 38-41 y 73-78)

---

## 2. Validación de Contraseñas Seguras (10 puntos)

**Problema identificado:**  
No existía validación de la fortaleza de las contraseñas, permitiendo contraseñas débiles.

**Solución implementada:**  
- Se implementó validación de longitud mínima de 8 caracteres
- Se retorna error 400 con mensaje descriptivo: "La contraseña debe tener al menos 8 caracteres"
- Aplicado en ambas funciones: `createNewUser` y `updateExistingUser`

**Archivos modificados:**
- `src/controllers/users.controller.js` (líneas 43-46 y 80-83)

---

## 3. Autorización en Operaciones de Posts (15 puntos)

**Problema identificado:**  
Cualquier usuario autenticado podía editar o eliminar posts de otros usuarios sin verificación de propiedad.

**Solución implementada:**  
- Se agregó verificación de propiedad comparando `req.user.id` con `postExists.user_id`
- Se retorna error 403 (Forbidden) con mensaje: "No tienes permiso para editar/eliminar este post"
- Aplicado en ambas funciones: `updateExistingPost` y `deleteExistingPost`

**Archivos modificados:**
- `src/controllers/post.controller.js` (líneas 63-66 y 82-85)

---

## 4. Autorización en Operaciones de Usuarios (15 puntos)

**Problema identificado:**  
Cualquier usuario autenticado podía modificar o eliminar cuentas de otros usuarios sin verificación de propiedad.

**Solución implementada:**  
- Se agregó verificación de propiedad comparando `req.user.id` con el `id` del parámetro
- Se retorna error 403 (Forbidden) con mensaje: "No tienes permiso para modificar/eliminar este usuario"
- Aplicado en ambas funciones: `updateExistingUser` y `deleteExistingUser`

**Archivos modificados:**
- `src/controllers/users.controller.js` (líneas 68-71 y 103-106)

---

## 5. Corrección de Suplantación de Identidad en Posts (10 puntos)

**Problema identificado:**  
El `userId` se recibía desde `req.body`, permitiendo que un usuario autenticado creara posts en nombre de otros usuarios.

**Solución implementada:**  
- Se eliminó la recepción de `userId` desde `req.body`
- Se obtiene el `userId` directamente desde `req.user.id` (token JWT)
- Se actualizó la validación para requerir solo `title` y `content`
- El post siempre se crea con el ID del usuario autenticado

**Archivos modificados:**
- `src/controllers/post.controller.js` (líneas 28-35)

---

## 6. Activación del Middleware de Sanitización (5 puntos)

**Problema identificado:**  
El middleware de sanitización estaba comentado, dejando la aplicación vulnerable a ataques XSS y otros tipos de inyección.

**Solución implementada:**  
- Se descomentó la línea `app.use(sanitizeMiddleware);`
- El middleware ahora procesa todas las peticiones antes de llegar a los controladores
- Proporciona protección contra ataques de inyección de código

**Archivos modificados:**
- `src/app.js` (línea 29)

---

## 7. Documentación de Cambios (5 puntos)

**Solución implementada:**  
Se creó este archivo `CAMBIOS_REALIZADOS.md` documentando:
- Lista completa de problemas corregidos
- Descripción detallada de cada solución implementada
- Archivos y líneas específicas modificadas para cada corrección

---

## Resumen de Archivos Modificados

1. **src/controllers/users.controller.js**
   - Validación de formato de email (createNewUser y updateExistingUser)
   - Validación de contraseñas seguras (createNewUser y updateExistingUser)
   - Autorización en updateExistingUser
   - Autorización en deleteExistingUser

2. **src/controllers/post.controller.js**
   - Corrección de suplantación de identidad en createNewPost
   - Autorización en updateExistingPost
   - Autorización en deleteExistingPost

3. **src/app.js**
   - Activación del middleware de sanitización

---

## Pruebas Recomendadas

Para verificar las correcciones implementadas, se recomienda probar:

1. **Validación de email:** Intentar crear/actualizar usuario con email inválido (ej: "usuario@", "usuario.com")
2. **Validación de contraseña:** Intentar crear/actualizar usuario con contraseña menor a 8 caracteres
3. **Autorización de posts:** Intentar editar/eliminar un post de otro usuario
4. **Autorización de usuarios:** Intentar modificar/eliminar la cuenta de otro usuario
5. **Suplantación de identidad:** Intentar crear un post enviando un userId diferente en el body
6. **Sanitización:** Enviar datos con caracteres especiales y verificar que se sanitizan correctamente

---

## Códigos de Estado HTTP Utilizados

- **400 Bad Request:** Validaciones fallidas (email, contraseña)
- **403 Forbidden:** Intentos de acceso no autorizado a recursos de otros usuarios
- **404 Not Found:** Recursos no encontrados

---

**Nota:** Todas las correcciones han sido implementadas siguiendo las mejores prácticas de seguridad y desarrollo de APIs REST.
