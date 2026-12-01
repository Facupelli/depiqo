import { CommandBus } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';
import type { Result } from 'neverthrow';
import { onTestFinished, vi } from 'vitest';

export async function stubCommandBus(result: Result<unknown, unknown>) {
  const module = await Test.createTestingModule({ providers: [CommandBus] }).compile();
  onTestFinished(() => module.close());
  const commandBus = module.get(CommandBus);
  const execute = vi.spyOn(commandBus, 'execute').mockResolvedValue(result);
  return { commandBus, execute };
}
