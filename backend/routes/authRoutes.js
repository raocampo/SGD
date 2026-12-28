const express = require("express");
const authController = require("../controllers/authController");
const { requireAuth, requireRoles } = require("../middleware/authMiddleware");

const router = express.Router();
const { authLimiter } = require("../middleware/security");

router.get("/bootstrap/status", authController.bootstrapStatus);
router.post("/bootstrap/register", authLimiter(), authController.bootstrapRegister);
router.post("/register-public", authLimiter(), authController.registerPublic);
router.post("/login", authLimiter({ skipSuccessfulRequests: true }), authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);
router.post("/password/forgot", authLimiter(), authController.solicitarRecuperacionPassword);
router.post("/password/reset", authLimiter(), authController.resetearPassword);
router.post("/password/change", requireAuth, authController.cambiarPasswordActual);
router.get("/organizadores/by-slug/:slug/landing", authController.landingOrganizadorPorSlug);
router.get("/organizadores/:id/landing", authController.landingOrganizadorPublica);
router.get("/planes/precios", authController.preciosPublicos);
router.get("/formas-pago", authController.formasPagoPublicas);
router.get("/me", requireAuth, authController.me);
router.get(
  "/mi-equipo/opciones",
  requireAuth,
  requireRoles("tecnico", "dirigente", "jugador"),
  authController.opcionesMiEquipo
);
router.post(
  "/mi-equipo",
  requireAuth,
  requireRoles("tecnico", "dirigente", "jugador"),
  authController.asociarMiEquipo
);

router.get(
  "/usuarios",
  requireAuth,
  requireRoles("administrador", "organizador"),
  authController.listarUsuarios
);
router.post(
  "/usuarios",
  requireAuth,
  requireRoles("administrador", "organizador"),
  authController.crearUsuario
);
router.put(
  "/usuarios/:id",
  requireAuth,
  requireRoles("administrador"),
  authController.actualizarUsuario
);
router.delete(
  "/usuarios/:id",
  requireAuth,
  requireRoles("administrador", "organizador"),
  authController.eliminarUsuario
);
router.post(
  "/usuarios/:id/equipos",
  requireAuth,
  requireRoles("administrador"),
  authController.asignarEquipo
);
router.delete(
  "/usuarios/:id/equipos/:equipo_id",
  requireAuth,
  requireRoles("administrador"),
  authController.quitarEquipo
);
router.get(
  "/admin/dashboard",
  requireAuth,
  requireRoles("administrador"),
  authController.dashboardAdmin
);
router.get(
  "/admin/planes/precios",
  requireAuth,
  requireRoles("administrador"),
  authController.listarPreciosPlanes
);
router.put(
  "/admin/planes/precios",
  requireAuth,
  requireRoles("administrador"),
  authController.actualizarPrecioPlanes
);
router.get(
  "/admin/formas-pago",
  requireAuth,
  requireRoles("administrador"),
  authController.listarFormasPago
);
router.put(
  "/admin/formas-pago",
  requireAuth,
  requireRoles("administrador"),
  authController.actualizarFormasPagoAdmin
);
router.get(
  "/admin/auditoria",
  requireAuth,
  requireRoles("administrador"),
  authController.listarAuditoria
);

module.exports = router;
