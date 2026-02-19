import {
  createUser,
  findUserByEmail,
  listUsers,
  getUserById,
  deleteUser,
  updateUser,
  countUsers,
} from "./users.service.js";

// e)Endpoint compteur d'utilisateurs
export async function handleCountUsers(req, res) {
  try {
    const count = await countUsers();
    return res.status(200).json({ "Users count": count });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
import { validateUser, validateUpdateUser } from "./users.validation.js";

// G) Création de plusieurs utilisateurs
export async function handleBulkCreateUsers(req, res) {
  const { users } = req.body;
  if (!Array.isArray(users) || users.length === 0) {
    return res
      .status(400)
      .json({ error: "Body must contain a non-empty 'users' array" });
  }
  // Validation de chaque user
  const errors = {};
  for (let i = 0; i < users.length; i++) {
    const result = validateUser(users[i]);
    if (!result.ok) {
      errors[i] = result.errors;
    }
  }
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: "Validation error", details: errors });
  }
  // Vérifie si un email existe déjà
  for (let i = 0; i < users.length; i++) {
    const email = users[i].email.trim().toLowerCase();
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: `Email already exists: ${email}` });
    }
  }
  // Création en base
  const created = [];
  for (let i = 0; i < users.length; i++) {
    const userData = {
      ...users[i],
      email: users[i].email.trim().toLowerCase(),
    };
    const user = await createUser(userData);
    const { password, ...userSafe } = user;
    created.push(userSafe);
  }
  return res.status(201).json(created);
}

// F)PATCH /users/:id/password
export async function handleUpdateUserPassword(req, res) {
  const { id } = req.params;
  const { password } = req.body;
  if (!password || typeof password !== "string" || password.length < 8) {
    return res
      .status(400)
      .json({ error: "Password must be at least 8 characters long." });
  }
  try {
    const user = await getUserById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    await updateUser(id, { password });
    // Ne jamais retourner le password
    const { password: _, ...userSafe } = { ...user, password };
    return res.status(200).json(userSafe);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// c)Recherche utilisateur par email
export async function handleSearchUserByEmail(req, res) {
  const email = req.query.email;
  if (!email) {
    return res.status(400).json({ error: "Missing email parameter" });
  }
  try {
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    // d)Ne jamais retourner le mot de passe dans les réponses
    const { password, ...userSafe } = user;
    return res.status(200).json(userSafe);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

export async function handleCreateUser(req, res) {
  try {
    // Validate user data
    const result = validateUser(req.body);

    if (!result.ok) {
      return res.status(400).json({
        message: "Validation failed",
        errors: result.errors,
      });
    }

    // Check if user already exists
    const existingUser = await findUserByEmail(req.body.email);
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    // Normalise email
    const userData = {
      ...req.body,
      email: req.body.email.trim().toLowerCase(),
    };
    const user = await createUser(userData);
    const { password, ...userSafe } = user;
    return res.status(201).json(userSafe);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

export async function handleListUsers(req, res) {
  try {
    const users = await listUsers();
    const usersSafe = users.map(({ password, ...u }) => u);
    return res.status(200).json(usersSafe);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

export async function handleGetUserById(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Missing user ID" });
    }

    const user = await getUserById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { password, ...userSafe } = user;
    return res.status(200).json(userSafe);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

export async function handleDeleteUser(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Missing user ID" });
    }

    const user = await getUserById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await deleteUser(id);

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

export async function handleUpdateUser(req, res) {
  try {
    // Check if user ID exists
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: "Missing user ID" });
    }

    // Verify if user exists
    const user = await getUserById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // b)Refuse PATCH with empty body (no email, password, name)
    const {
      email: bodyEmail,
      password: bodyPassword,
      name: bodyName,
    } = req.body;
    if (
      bodyEmail === undefined &&
      bodyPassword === undefined &&
      bodyName === undefined
    ) {
      return res.status(400).json({
        error: "Validation error",
        fields: { body: "Provide at least one field to update" },
      });
    }

    // Validate user data
    const results = validateUpdateUser(req.body);
    if (!results.ok) {
      return res.status(400).json({
        message: "Validation failed",
        errors: results.errors,
      });
    }

    // a)Vérification email unique si email fourni
    if (results.data.email) {
      // Cherche un autre utilisateur avec cet email
      const existingUser = await findUserByEmail(results.data.email);
      if (existingUser && existingUser.id !== id) {
        return res.status(409).json({ error: "Email already in use" });
      }
    }

    // Normalise email si présent
    const updateData = { ...results.data };
    if (updateData.email) {
      updateData.email = updateData.email.trim().toLowerCase();
    }
    const updatedUser = await updateUser(id, updateData);
    const { password, ...userSafe } = updatedUser;
    return res.status(200).json(userSafe);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
