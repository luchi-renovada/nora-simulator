import { body, param, query } from 'express-validator';
import { validateResult } from '../../../middleware/validate-result';

export const validateCreateUser = [
    body('phone').isString().notEmpty().withMessage('El teléfono es obligatorio'),
    body('firstName').optional().isString(),
    validateResult
];

export const validateGetUser = [
    param('phone').isString().notEmpty().withMessage('El teléfono es obligatorio'),
    validateResult
];

export const validateGetById = [
    param('id').isString().notEmpty().withMessage('El ID es obligatorio'),
    validateResult
];

export const validateGetAll = [
    query('page').optional().isInt({ min: 1 }).withMessage('La página debe ser un número mayor a 0'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('El límite debe ser entre 1 y 100'),
    query('status').optional().isString(),
    query('locationId').optional().isString(),
    query('categoryId').optional().isString(),
    query('fromDate').optional().isISO8601().withMessage('Fecha desde inválida'),
    query('toDate').optional().isISO8601().withMessage('Fecha hasta inválida'),
    validateResult
];

export const validateUpdateStatus = [
    param('id').isString().notEmpty().withMessage('El ID es obligatorio'),
    body('status').isString().notEmpty().withMessage('El estado es obligatorio'),
    validateResult
];
