import { describe, it, expect, vi } from 'vitest';
import bcrypt from 'bcrypt';
import { hashPassword, comparePassword } from '../src/utils/password.util';

vi.mock('bcrypt', () => ({
    default: {
        hash: vi.fn(),
        compare: vi.fn(),
    },
}));

describe('password.util Tests', () => {
    it('should hash a password', async () => {
        vi.clearAllMocks();

        vi.mocked(bcrypt.hash).mockResolvedValue('hashedPassword1234' as never);

        const result = await hashPassword('Test1234');

        expect(bcrypt.hash).toHaveBeenCalledWith('Test1234', 12);
        expect(result).toBe('hashedPassword1234');
    });

    it('should return true when password matches hashedPassword', async () => {
        vi.clearAllMocks();

        vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

        const result = await comparePassword('Test1234', 'hashedPassword1234');

        expect(bcrypt.compare).toHaveBeenCalledWith('Test1234', 'hashedPassword1234');
        expect(result).toBe(true);
    });

    it('should return false when password does not match hashedPassword', async () => {
        vi.clearAllMocks();

        vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

        const result = await comparePassword('wrongPassword', 'hashedPassword1234');

        expect(bcrypt.compare).toHaveBeenCalledWith('wrongPassword', 'hashedPassword1234');
        expect(result).toBe(false);
    });
});