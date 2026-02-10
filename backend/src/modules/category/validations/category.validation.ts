import { body, param } from 'express-validator';
import { validateResult } from '../../../middleware/validate-result';

export const validateCreateCategory = [
    body('name').isString().notEmpty().withMessage('El nombre es obligatorio'),
    validateResult
];

export const validateUpdateCategory = [
    param('id').isString().notEmpty(),
    body('name').optional().isString(),
    body('active').optional().isBoolean(),
    validateResult
];

export const validateId = [
    param('id').isString().notEmpty(),
    validateResult
];
