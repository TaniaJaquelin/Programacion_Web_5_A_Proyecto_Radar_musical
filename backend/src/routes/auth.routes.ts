import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { loginValidator, registerValidator } from '../validators/auth';
import { validate } from '../middlewares/validateData';

export class AuthRoutes {
    static get router(): Router {
        const router = Router();
        const authController = new AuthController();

        router.post('/register', registerValidator, validate, authController.registerUser);
        router.post('/login', loginValidator, validate, authController.loginUser);

        return router;
    }
}