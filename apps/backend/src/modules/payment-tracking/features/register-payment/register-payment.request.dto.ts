import { registerPaymentContract } from '@repo/api-contracts';
import { createZodDto } from 'nestjs-zod';

export class RegisterPaymentParamsDto extends createZodDto(registerPaymentContract.params) {}
export class RegisterPaymentRequestDto extends createZodDto(registerPaymentContract.body) {}
