import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { ProfileController } from '../controllers/profile.controller';
import { AuthMiddleware } from '../middlewares/auth.middleware';
import { loginValidator, registerValidator } from '../validators/auth';
import { validate } from '../middlewares/validateData';

export class AuthRoutes {
    static get router(): Router {
        const router = Router();
        const authController = new AuthController();
        const profileController = new ProfileController();

        router.post('/register', registerValidator, validate, authController.registerUser);
        router.post('/login', loginValidator, validate, authController.loginUser);

        //current user profile
        router.get(
            '/me',
            AuthMiddleware.authenticate,
            profileController.getMyProfile
        );

        router.patch(
            '/me',
            AuthMiddleware.authenticate,
            profileController.updateMyProfile
        );

        return router;
    }
}