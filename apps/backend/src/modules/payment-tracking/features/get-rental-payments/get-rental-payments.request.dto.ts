import { getRentalPaymentsContract } from '@repo/api-contracts';
import { createZodDto } from 'nestjs-zod';

export class GetRentalPaymentsParamsDto extends createZodDto(getRentalPaymentsContract.params) {}
