import { Router } from "express";
import {
  activateBranchController,
  createBranchController,
  deactivateBranchController,
  deleteBranchController,
  getAllBranchesController,
  getBranchByIdController,
  getBranchBySlugController,
  updateBranchController,
} from "../controllers/branch.controller.js";
import {
  requireActive,
  requireAdmin,
  requireAuth,
} from "../middlewares/auth.middleware.js";

//initialize router
const router = Router();

//create new branch
router.post(
  "/create",
  requireAuth,
  requireActive,
  requireAdmin,
  createBranchController,
);

//get all branches
router.get(
  "/",
  requireAuth,
  requireActive,
  requireAdmin,
  getAllBranchesController,
);

//get branch by id
router.get(
  "/:branchId",
  requireAuth,
  requireActive,
  requireAdmin,
  getBranchByIdController,
);

//get branch by slug for public
router.get("/public/:slug", getBranchBySlugController);

//update exist branch
router.put(
  "/update/:branchId",
  requireAuth,
  requireActive,
  requireAdmin,
  updateBranchController,
);

//deactivate branch
router.put(
  "/deactivate/:branchId",
  requireAuth,
  requireActive,
  requireAdmin,
  deactivateBranchController,
);

//activate branch
router.put(
  "/activate/:branchId",
  requireAuth,
  requireActive,
  requireAdmin,
  activateBranchController,
);

//delete branch
router.delete(
  "/delete/:branchId",
  requireAuth,
  requireActive,
  requireAdmin,
  deleteBranchController,
);

export default router;
