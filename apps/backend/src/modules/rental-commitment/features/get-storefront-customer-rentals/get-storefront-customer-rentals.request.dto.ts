import { GetStorefrontCustomerRentalsQuerySchema } from '@repo/api-contracts';
import { createZodDto } from 'nestjs-zod';

export class GetStorefrontCustomerRentalsRequestDto extends createZodDto(GetStorefrontCustomerRentalsQuerySchema) {}
