import { body } from "express-validator";

export const registerValidator = [
    body('name')
        .isString().withMessage('user name must be a string').bail()
        .trim().notEmpty().withMessage('user name is required'),
    body('email')
        .isString().withMessage('email must be a string').bail()
        .trim().toLowerCase()
        .isEmail().withMessage('invalid email'),
    body('password')
        .isString().withMessage('password must be a string').bail()
        .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/).withMessage('invalid password format'),
    body('repeatPassword')
        .isString().withMessage('repeat password must be a string').bail()
        .notEmpty().withMessage('repeat password is required').bail()
        .custom((value, { req }) => value === req.body.password).withMessage('passwords do not match'),
    body('role')
        .isString().withMessage('role must be a string').bail()
        .trim().notEmpty().withMessage('role is required').isIn(["listener", "artist"]).withMessage("invalid role"),
    body('bio')
        .optional()
        .isString().withMessage('bio must be a string').bail()
        .isLength({ max: 255 }).withMessage('bio must be at most 255 characters'),
];

export const loginValidator = [
    body('email')
        .isString().withMessage('email must be a string').bail()
        .isEmail().withMessage('invalid email'),
    body('password')
        .isString().withMessage('password must be a string').bail()
        .notEmpty().withMessage('password is required'),
    body('bio')
        .optional()
        .isString().withMessage('bio must be a string').bail()
        .isLength({ max: 255 }).withMessage('bio must be at most 255 characters'),
];
