import { mockAiProvider } from '../ai/mockProvider';
import type { ChatTurn } from '../ai/provider';

const user = (content: string): ChatTurn[] => [{ role: 'user', content }];

describe('mockAiProvider (E2 dev provider)', () => {
  it('gives a sleep-aware reply that uses the child name', async () => {
    const reply = await mockAiProvider.generateReply(user('малюк погано спить вночі'), {
      childName: 'Соломійка',
    });
    expect(reply).toMatch(/Соломійка/);
    expect(reply.toLowerCase()).toMatch(/сон|ноч/);
  });

  it('gives an emotions-aware reply', async () => {
    const reply = await mockAiProvider.generateReply(user('я вигоріла, немає сил'), {});
    expect(reply.length).toBeGreaterThan(0);
    expect(reply).toMatch(/сил|нормально|відчува/i);
  });

  it('falls back to a warm default for an unmatched message', async () => {
    const reply = await mockAiProvider.generateReply(user('просто привіт'), {
      childName: 'Іванко',
    });
    expect(reply).toMatch(/Іванко/);
  });

  it('uses a neutral name when none is provided', async () => {
    const reply = await mockAiProvider.generateReply(user('щось інше'), {});
    expect(reply).toMatch(/малюк/);
  });

  it('is deterministic for the same input', async () => {
    const a = await mockAiProvider.generateReply(user('сон'), { childName: 'А' });
    const b = await mockAiProvider.generateReply(user('сон'), { childName: 'А' });
    expect(a).toBe(b);
  });
});
