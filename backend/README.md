# NORA | Oficios - Backend

Sistema de recomendación de profesionales de oficio basado en confianza y curaduría.

## Arquitectura

Este backend sigue una arquitectura en capas estricta:

- **routes/**: Endpoints HTTP únicamente
- **controllers/**: Validación de entrada y delegación a servicios
- **services/**: Lógica de negocio pura
- **repositories/**: Acceso a base de datos (Prisma)
- **lib/**: Clientes externos (WhatsApp, OpenAI)
- **utils/**: Funciones helper puras

## Stack Tecnológico

- Node.js + TypeScript
- Express
- Prisma (PostgreSQL)
- WhatsApp Business API (pendiente configuración)
- OpenAI GPT (pendiente configuración)

## Instalación

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Generar cliente Prisma (después de definir modelos)
npm run prisma:generate

# Ejecutar migraciones (después de definir modelos)
npm run prisma:migrate
```

## Desarrollo

```bash
# Modo desarrollo con hot reload
npm run dev

# Build para producción
npm run build

# Ejecutar producción
npm start
```

## Prisma

```bash
# Generar cliente
npm run prisma:generate

# Crear migración
npm run prisma:migrate

# Abrir Prisma Studio
npm run prisma:studio

# Ejecutar seed
npm run prisma:seed
```

## Estado Actual

✅ Estructura base inicializada
✅ Configuración TypeScript
✅ Middlewares básicos (logging, error handling)
✅ Servidor Express configurado
⏳ Schema Prisma congelado (se implementará por entidad con /create-prisma-model)
⏳ Módulos de negocio pendientes

## Próximos Pasos

1. Definir modelos Prisma usando `/create-prisma-model` para cada entidad
2. Implementar repositories
3. Implementar services (asignación, reputación, normalización)
4. Implementar controllers y routes
5. Integrar WhatsApp y OpenAI
