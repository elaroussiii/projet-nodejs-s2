import { Router } from "express";
import {
  handleCreateUser,
  handleDeleteUser,
  handleGetUserById,
  handleListUsers,
  handleUpdateUser,
  handleSearchUserByEmail,
  handleCountUsers,
  handleUpdateUserPassword,
  handleBulkCreateUsers,
} from "./users.controller.js";

const router = Router();

// /c)users

router.post("/", handleCreateUser);
//G) endpoint pour créer plusieurs utilisateurs en une seule requête
router.post("/bulk", handleBulkCreateUsers);
router.get("/", handleListUsers);
router.get("/search", handleSearchUserByEmail);
router.get("/count", handleCountUsers);
router.get("/:id", handleGetUserById);
router.delete("/:id", handleDeleteUser);
// f) endpoint pour mettre à jour les informations d'un utilisateur (sauf mot de passe)
router.patch("/:id", handleUpdateUser);
router.patch("/:id/password", handleUpdateUserPassword);

export default router;
