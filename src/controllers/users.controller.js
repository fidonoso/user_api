import bcrypt from 'bcrypt';
import { getAllUsers, getUser, createUser, updateUser, deleteUser, userExists } from '../models/users.model.js';
import { getPostsByUserId, deletePostsByUserId } from '../models/post.model.js';

export const getUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (error) {
    next(error); // Pasa el error a tu errorHandler.js
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const user = await getUser(id);

    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const userPosts = await getPostsByUserId(id);
    res.json({ ...user, posts: userPosts });
  } catch (error) {
    next(error);
  }
};

export const createNewUser = async (req, res, next) => {
  try {
    // Ahora exigimos password porque la BD lo requiere
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Nombre, email y contraseña son requeridos" });
    }

    // Validación de formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "El formato del email no es válido" });
    }

    // Validación de contraseña segura (mínimo 8 caracteres)
    if (password.length < 8) {
      return res.status(400).json({ error: "La contraseña debe tener al menos 8 caracteres" });
    }

    // Hasheamos la contraseña antes de guardarla
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = {
      name,
      email,
      password: hashedPassword,
      role: role || 'user'
    };

    // La BD asignará el ID automáticamente
    const created = await createUser(newUser);
    res.status(201).json(created);
  } catch (error) {
    // Si el email ya existe, PostgreSQL lanzará un error de clave única (código 23505)
    if (error.code === '23505') {
      return res.status(400).json({ error: "El email ya está registrado" });
    }
    next(error);
  }
};

export const updateExistingUser = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { name, email, password } = req.body;

    // Verificación de autorización: el usuario solo puede modificar su propia cuenta
    if (req.user.id !== id) {
      return res.status(403).json({ error: "No tienes permiso para modificar este usuario" });
    }

    const exists = await userExists(id);
    if (!exists) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    // Validación de formato de email si se proporciona
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "El formato del email no es válido" });
      }
    }

    // Validación de contraseña segura si se proporciona
    if (password && password.length < 8) {
      return res.status(400).json({ error: "La contraseña debe tener al menos 8 caracteres" });
    }

    const userData = {};
    if (name) userData.name = name;
    if (email) userData.email = email;
    if (password) {
      userData.password = await bcrypt.hash(password, 10);
    }

    const updated = await updateUser(id, userData);
    res.json(updated);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: "El email ya está registrado por otro usuario" });
    }
    next(error);
  }
};

export const deleteExistingUser = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);

    // Verificación de autorización: el usuario solo puede eliminar su propia cuenta
    if (req.user.id !== id) {
      return res.status(403).json({ error: "No tienes permiso para eliminar este usuario" });
    }

    const exists = await userExists(id);
    if (!exists) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    await deletePostsByUserId(id);
    await deleteUser(id);

    res.json({ message: "Usuario y sus posts eliminados correctamente" });
  } catch (error) {
    next(error);
  }
};