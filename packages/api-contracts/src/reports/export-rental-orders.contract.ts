import { z } from "zod";

import type { ApiContract } from "../api-contract";
import { ReportQuerySchema } from "./report.schema";

export const ExportRentalOrdersQuerySchema = ReportQuerySchema.pick({
  year: true,
  month: true,
  branchId: true,
}).required({ month: true });

export type ExportRentalOrdersQueryDto = z.infer<
  typeof ExportRentalOrdersQuerySchema
>;

export const RentalOrdersCsvContentType = "text/csv;charset=utf-8";

const RentalOrdersCsvResponseSchema = z.custom<Blob>(
  (value) =>
    value instanceof Blob &&
    value.type.replace(/\s+/g, "") === RentalOrdersCsvContentType,
  "Expected a UTF-8 CSV file",
);

export const exportRentalOrdersContract = {
  method: "GET",
  path: "/reports/rentals/export",
  query: ExportRentalOrdersQuerySchema,
  response: RentalOrdersCsvResponseSchema,
} satisfies ApiContract<
  undefined,
  typeof ExportRentalOrdersQuerySchema,
  undefined,
  undefined,
  typeof RentalOrdersCsvResponseSchema
>;

export function getRentalOrdersCsvFilename(year: number, month: number): string {
  return `alquileres-${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}.csv`;
}
