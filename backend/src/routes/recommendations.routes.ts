import { Router } from "express";
import { RecommendationsController } from "../controllers/recommendations.controller";

export class RecommendationsRoutes {
    static get router(): Router {
        const router = Router();
        const controller = new RecommendationsController();

        //get song recommendations
        router.get("/:songId", controller.getRecommendations);

        return router;
    }
}
