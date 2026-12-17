import { z } from 'zod';
import { isSingleEmoji, transactionTypeSchema } from '../../shared/validation.ts';

// Mesmas regras do guia. O front já valida, mas o back valida de novo: qualquer um pode
// chamar a API direto (curl, Postman...) sem passar pelo formulário do Angular.

/** Body de POST e PUT. Campos desconhecidos (como o "id" que o PUT do Angular manda) são ignorados. */
export const categoryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must have at least 2 characters.')
    .max(30, 'Name must have at most 30 characters.'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a hex value like #16a34a.'),
  icon: z.string().trim().refine(isSingleEmoji, 'Icon must be a single emoji.'),
  type: transactionTypeSchema,
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;

/** A categoria como a API devolve: igual à interface Category do Angular. */
export type Category = { id: number } & CategoryInput;

/** Query string do GET /categories. Ex.: ?_sort=name&type=expense */
export const listCategoriesQuerySchema = z.object({
  _sort: z.string().optional(),
  _order: z.string().optional(),
  type: transactionTypeSchema.optional(),
});
