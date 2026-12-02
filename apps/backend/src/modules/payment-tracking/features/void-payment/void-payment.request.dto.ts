import { voidPaymentContract } from '@repo/api-contracts';
import { createZodDto } from 'nestjs-zod';

export class VoidPaymentParamsDto extends createZodDto(voidPaymentContract.params) {}
export class VoidPaymentRequestDto extends createZodDto(voidPaymentContract.body) {}
