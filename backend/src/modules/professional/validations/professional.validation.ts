import { body, param } from 'express-validator';
import { validateResult } from '../../../middleware/validate-result';

export const validateCreateProfessional = [
    body('firstName').isString().notEmpty(),
    body('lastName').isString().notEmpty(),
    body('phone').isString().notEmpty(),
    body('categoryId').isString().notEmpty(),
    body('locationIds').isArray().notEmpty(),
    validateResult
];

export const validateUpdateProfessional = [
    param('id').isString().notEmpty(),
    body('firstName').optional().isString(),
    body('lastName').optional().isString(),
    body('phone').optional().isString(),
    validateResult
];

export const validateUpdateStatus = [
    param('id').isString().notEmpty(),
    body('status').isIn(['pendiente', 'activo', 'suspendido', 'pausado', 'observacion']).withMessage('Estado inválido'),
    validateResult
];

export const validateGetById = [
    param('id').isString().notEmpty(),
    validateResult
];
