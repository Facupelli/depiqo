import { ExportRentalOrdersQuerySchema } from '@repo/api-contracts';
import { createZodDto } from 'nestjs-zod';

export class ExportRentalOrdersRequestDto extends createZodDto(ExportRentalOrdersQuerySchema) {}
