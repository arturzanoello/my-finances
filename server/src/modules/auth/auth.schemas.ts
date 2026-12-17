import { z } from 'zod';

// Schemas do Zod: descrevem o formato esperado do body e validam em tempo de execução.
// O TypeScript sozinho não protege a API: os tipos somem quando o código roda, e o body
// pode ter qualquer coisa. O z.infer gera o tipo TypeScript a partir do mesmo schema.

/** Tira espaços e deixa minúsculo antes de validar: " Demo@Finance.com" vira "demo@finance.com". */
const emailSchema = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email.'));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required.'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must have at least 2 characters.').max(60),
  email: emailSchema,
  password: z
    .string()
    .min(6, 'Password must have at least 6 characters.')
    // O bcrypt ignora tudo depois de 72 bytes, então é melhor recusar do que cortar calado.
    .max(72, 'Password must have at most 72 characters.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
