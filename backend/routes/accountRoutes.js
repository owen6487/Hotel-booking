const express = require("express");
const {
    login,
    registerUser,
    getMe,
    listAccounts,
    deactivateAccount,
    activateAccount,
} = require("../controllers/accountController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();


router.post("/login", login);
router.post("/register", registerUser);

router.get("/me", protect, getMe);

router.get("/", protect, authorize("admin"), listAccounts);
router.patch("/:id/deactivate", protect, authorize("admin"), deactivateAccount);
router.patch("/:id/activate", protect, authorize("admin"), activateAccount);

module.exports = router;
