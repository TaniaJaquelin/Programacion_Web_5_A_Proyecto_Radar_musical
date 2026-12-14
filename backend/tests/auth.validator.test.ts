import { describe, it, expect } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { registerValidator, loginValidator} from '../src/validators/auth'

//funtion that simulate express-validator service
async function runValidators(validators: typeof registerValidator, body: Record<string, unknown>) {
    const req = { body } as unknown as Request;
    const res = {} as unknown as Response;
    const next = (() => {}) as unknown as NextFunction;

    for (const validator of validators) {
        await validator(req, res, next);
    }

    return validationResult(req);
}

describe('Auth.validator Tests', () => {
    it('should pass registerValidator with valid data', async () => {
        const result = await runValidators(registerValidator, {
            name: 'Cris', email: 'cris@test.com', password: 'Password1', repeatPassword: 'Password1', role: 'listener', bio: 'Holi',
        });

        //no errors or empty response
        expect(result.isEmpty()).toBe(true);
    });

    it('should fail registerValidator when email, password and role format are invalid or passwords do not match', async () => {
        const result = await runValidators(registerValidator, {
            name: 'Cris', email: 'email-format-invalid', password: 'weak123', repeatPassword: 'otherPassword', role: 'Admin'
        });

        //we checkout the messages errors
        expect(result.isEmpty()).toBe(false);
        const messages = result.array().map((err) => err.msg);
        expect(messages).toContain('invalid email');
        expect(messages).toContain('invalid password format');
        expect(messages).toContain('passwords do not match');
        expect(messages).toContain('invalid role');
    });

    it('should pass loginValidator with valid email and password', async () => {
        const result = await runValidators(loginValidator, {
            email: 'cris@test.com', password: 'Password1',
        });

        expect(result.isEmpty()).toBe(true);
    });

    it('should fail loginValidator when email or password is missing or invalid data', async () => {
        const result = await runValidators(loginValidator, {
            email: 'no-email', password: ''
        });

        //we checkout the messages errors
        expect(result.isEmpty()).toBe(false);
        const messages = result.array().map((err) => err.msg);
        expect(messages).toContain('invalid email');
        expect(messages).toContain('password is required');
    });
});