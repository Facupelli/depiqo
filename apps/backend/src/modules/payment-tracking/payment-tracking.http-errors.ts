import { HttpStatus } from '@nestjs/common';

import { createProblemDetails, createProblemType, ProblemException } from 'src/core/problem-details';

const problems = {
  'payments.rental_not_found': { status: HttpStatus.NOT_FOUND, title: 'Rental not found' },
  'payments.rental_not_confirmed': { status: HttpStatus.CONFLICT, title: 'Rental not confirmed' },
  'payments.rental_amount_unavailable': { status: HttpStatus.CONFLICT, title: 'Rental amount unavailable' },
  'payments.currency_changed': { status: HttpStatus.CONFLICT, title: 'Rental currency changed' },
  'payments.invalid_amount': { status: HttpStatus.UNPROCESSABLE_ENTITY, title: 'Invalid payment amount' },
  'payments.invalid_receipt_date': { status: HttpStatus.UNPROCESSABLE_ENTITY, title: 'Payment date is in the future' },
  'payments.registration_conflict': {
    status: HttpStatus.CONFLICT,
    title: 'Payment already registered with different details',
  },
  'payments.payment_not_found': { status: HttpStatus.NOT_FOUND, title: 'Payment not found' },
} as const;

export function paymentProblem(code: keyof typeof problems): ProblemException {
  return ProblemException.from({
    problemDetails: createProblemDetails({
      ...problems[code],
      detail: problems[code].title,
      type: createProblemType(code),
      extensions: { code },
    }),
  });
}
