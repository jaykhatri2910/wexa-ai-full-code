import { Request, Response } from "express";
import { personService } from "../services/person.service";

function sendSuccess<T>(res: Response, data: T, status = 200) {
  res.status(status).json({ success: true, data });
}

function sendError(res: Response, error: unknown, status = 500) {
  const message =
    error instanceof Error ? error.message : "An unexpected error occurred";
  console.error("[Controller Error]", message);
  res.status(status).json({ success: false, error: message, message });
}

export class PersonController {
  async search(req: Request, res: Response) {
    try {
      const q = req.query.q as string;
      const results = await personService.search(q);
      sendSuccess(res, results);
    } catch (err) {
      sendError(res, err);
    }
  }

  async getProfile(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const profile = await personService.getProfile(id);
      sendSuccess(res, profile);
    } catch (err) {
      const notFound =
        err instanceof Error && err.message.includes("not found");
      sendError(res, err, notFound ? 404 : 500);
    }
  }

  async getNetwork(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const network = await personService.getNetwork(id);
      sendSuccess(res, network);
    } catch (err) {
      sendError(res, err);
    }
  }

  async getRecommendations(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const recommendations = await personService.getRecommendations(id);
      sendSuccess(res, recommendations);
    } catch (err) {
      sendError(res, err);
    }
  }

  async getPath(req: Request, res: Response) {
    try {
      const { id, targetId } = req.params;
      const path = await personService.getPath(id, targetId);
      if (!path) {
        sendSuccess(res, null, 200);
        return;
      }
      sendSuccess(res, path);
    } catch (err) {
      const badReq = err instanceof Error && err.message.includes("different");
      sendError(res, err, badReq ? 400 : 500);
    }
  }

  async getCompanyNetwork(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const network = await personService.getCompanyNetwork(id);
      sendSuccess(res, network);
    } catch (err) {
      sendError(res, err);
    }
  }

  async getAllPeople(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const skip = parseInt(req.query.skip as string) || 0;
      const people = await personService.getAllPeople(limit, skip);
      sendSuccess(res, people);
    } catch (err) {
      sendError(res, err);
    }
  }

  async getAllCompanies(req: Request, res: Response) {
    try {
      const companies = await personService.getAllCompanies();
      sendSuccess(res, companies);
    } catch (err) {
      sendError(res, err);
    }
  }

  async getAllSkills(req: Request, res: Response) {
    try {
      const skills = await personService.getAllSkills();
      sendSuccess(res, skills);
    } catch (err) {
      sendError(res, err);
    }
  }

  async getAllProjects(req: Request, res: Response) {
    try {
      const projects = await personService.getAllProjects();
      sendSuccess(res, projects);
    } catch (err) {
      sendError(res, err);
    }
  }

  async getStats(req: Request, res: Response) {
    try {
      const stats = await personService.getDashboardStats();
      sendSuccess(res, stats);
    } catch (err) {
      sendError(res, err);
    }
  }
}

export const personController = new PersonController();
