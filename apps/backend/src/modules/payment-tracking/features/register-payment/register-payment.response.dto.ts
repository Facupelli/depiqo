import { registerPaymentContract } from '@repo/api-contracts';
import { createZodDto } from 'nestjs-zod';

export class RegisterPaymentResponseDto extends createZodDto(registerPaymentContract.response) {}
