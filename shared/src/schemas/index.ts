import z from "zod";

export * from "./admin";
export * from "./application";
export * from "./auth";
export * from "./job";
export * from "./user";
export * from "./company";
export * from "./admin";

/**
 * Utility function to handle Zod validation errors
 * @param error
 * @returns
 */
export function formatZodError(error: z.ZodError): string {
  return error.errors[0]?.message || "Validation failed";
}

/**
 * Utility function to safely parse and validate data
 * @param schema
 * @param data
 * @returns
 */
export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string } {
  try {
    const result = schema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    console.log(`Validation error: ${JSON.stringify(error, null, 2)}`);
    if (error instanceof z.ZodError) {
      return { success: false, error: formatZodError(error) };
    }
    return { success: false, error: "Validation failed" };
  }
}
