// Prisma error codes: https://www.prisma.io/docs/orm/reference/error-reference
export function isUniqueConstraintViolation(e: unknown): boolean {
  return (
    typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "P2002"
  );
}
