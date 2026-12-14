import { describe, it, expect, vi } from 'vitest';
import { Request, Response } from 'express';
import { AuthController } from '../src/controllers/auth.controller';
import { User, IUser } from '../src/models/User';
import { hashPassword, comparePassword } from '../src/utils/password.util';
import { sign } from 'node:crypto';

const saveMock = vi.fn().mockResolvedValue(undefined);

vi.mock('../src/models/User', () => ({
    User: Object.assign(
        vi.fn().mockImplementation(() => ({
            id: 1,
            name: '',
            email: '',
            password: '',
            role: '',
            profile_Picture: '',
            bio: '',
            active: true,
            refreshToken: '',
            save: saveMock
        })),
        {
            findOne: vi.fn()
        }
    ),
}));

vi.mock('../src/utils/password.util', () => ({
    hashPassword: vi.fn(),
    comparePassword: vi.fn(),
}));

vi.mock('jsonwebtoken', () => ({
    default: {
        sign: vi.fn().mockReturnValue('mocked-jwt-token')
    }
}));

describe('AuthController Tests', () => {
    const authController = new AuthController();
    const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn()
    } as unknown as Response;

    it('should create a user successfully', async () => {
        vi.clearAllMocks();

        const req = {
            body: { name: "nameTest", email: 'test@test.com', password: 'Test1234', repeatPassword: 'Test1234', role: "listener", profile_Picture: "", bio: "" }
        } as unknown as Request;

        //theres no a same email register
        vi.mocked(User.findOne).mockResolvedValue(null);

        //expect to be encripted
        vi.mocked(hashPassword).mockResolvedValue('hashedPassword123');

        await authController.registerUser(req, res);

        expect(saveMock).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({ message: "user created" });
    });

    it('should return 409 when email is already registered', async () => {
        vi.clearAllMocks();
        const req = {
            body: {
                name: 'nameTest', email: 'test@test.com', password: 'Test1234', repeatPassword: 'Test1234', role: 'listener'
            }
        } as unknown as Request;

        //User.findOne find a user email registered
        const userExist = { id: 1, email: 'test@test.com' } as unknown as IUser;
        vi.mocked(User.findOne).mockResolvedValue(userExist);

        await authController.registerUser(req, res);

        expect(res.status).toHaveBeenCalledWith(409);
        expect(res.json).toHaveBeenCalledWith({ message: 'email is already registered' });
    });

    it('should return 400 when passwords do not match', async () => {
        vi.clearAllMocks();

        //passwords do not match
        const req = {
            body: {
                name: 'nameTest', email: 'test@test.com', password: 'Test1234', repeatPassword: 'Password', role: 'listener'
            }
        } as unknown as Request;

        //there is not same email registered
        vi.mocked(User.findOne).mockResolvedValue(null);

        //passwords do not match

        await authController.registerUser(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: 'passwords does not match' });
    });

    it('should login a user successfully', async () => {
        vi.clearAllMocks();

        const req = {
            body: { email: 'test@test.com', password: 'Test1234' },
            headers: { 'user-agent': 'vitest' }
        } as unknown as Request;

        const foundUser = {
            id: 1, name: 'nameTest', email: 'test@test.com', password: 'hashedpassword!"#$%&/()=', active: true, refreshToken: '', save: saveMock,
        } as unknown as IUser;

        //user exist and the password match
        vi.mocked(User.findOne).mockResolvedValue(foundUser);
        vi.mocked(comparePassword).mockResolvedValue(true);

        await authController.loginUser(req, res);

        expect(saveMock).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(202);
        expect(res.json).toHaveBeenCalledWith({ message: "login successful", token: 'mocked-jwt-token', refreshToken: 'mocked-jwt-token' });
    });

    it('should return 401 when login credentials are invalid', async () => {
        vi.clearAllMocks();

        const req = {
            body: { email: 'test@test.com', password: 'wrong' }
        } as unknown as Request;

        const foundUser = {
            id: 1, name: 'nameTest', email: 'test@test.com', password: 'hashedpassword!"#$%&/()=', active: true, refreshToken: '', save: saveMock,
        } as unknown as IUser;

        //the user exist
        vi.mocked(User.findOne).mockResolvedValue(foundUser);
        //the password do not match
        vi.mocked(comparePassword).mockResolvedValue(false);

        await authController.loginUser(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: "invalid credentials" });
    });

    it('should return 403 when user account is inactive', async () => {
        vi.clearAllMocks();
        const req = {
            body: { email: 'test@test.com', password: 'Test1234' }
        } as unknown as Request;
        
        //user is not active
        const inactiveUser = {
            id: 1, name: 'nameTest', email: 'test@test.com', password: '$2b$10$hashedpassword', active: false, save: saveMock,
        } as unknown as IUser;

        vi.mocked(User.findOne).mockResolvedValue(inactiveUser);
        vi.mocked(comparePassword).mockResolvedValue(true);

        await authController.loginUser(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({ message: 'account is inactive' });
    });
});