import { Router } from "express";
import { personController } from "../controllers/person.controller";

const router = Router();

// Dashboard stats
router.get("/stats", (req, res) => personController.getStats(req, res));

// Search
router.get("/search", (req, res) => personController.search(req, res));

// People list
router.get("/people", (req, res) => personController.getAllPeople(req, res));

// Companies list
router.get("/companies", (req, res) =>
  personController.getAllCompanies(req, res),
);

// Skills list
router.get("/skills", (req, res) => personController.getAllSkills(req, res));

// Projects list
router.get("/projects", (req, res) =>
  personController.getAllProjects(req, res),
);

// Person profile
router.get("/person/:id", (req, res) => personController.getProfile(req, res));

// 2-hop network
router.get("/person/:id/network", (req, res) =>
  personController.getNetwork(req, res),
);

// Recommendations (skill-based + mentors + undiscovered)
router.get("/person/:id/recommendations", (req, res) =>
  personController.getRecommendations(req, res),
);

// Shortest path
router.get("/person/:id/path/:targetId", (req, res) =>
  personController.getPath(req, res),
);

// Company network traversal
router.get("/person/:id/company-network", (req, res) =>
  personController.getCompanyNetwork(req, res),
);

export default router;
