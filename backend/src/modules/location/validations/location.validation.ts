import { body, param } from 'express-validator';
import { validateResult } from '../../../middleware/validate-result';

export const validateCreateLocation = [
    body('name').isString().notEmpty().withMessage('El nombre es obligatorio'),
    body('type').isIn(['country', 'region', 'zone']).withMessage('Tipo inválido (country, region, zone)'),
    body('parentId').optional().isString(),
    validateResult
];

export const validateUpdateLocation = [
    param('id').isString().notEmpty(),
    body('name').optional().isString(),
    body('type').optional().isIn(['country', 'region', 'zone']),
    body('parentId').optional().isString(),
    body('active').optional().isBoolean(),
    validateResult
];

export const validateId = [
    param('id').isString().notEmpty(),
    validateResult
];
