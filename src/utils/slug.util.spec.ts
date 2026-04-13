import { slugify } from './slug.util';

describe('slugify', () => {
  it('normalizes text to URL slug', () => {
    expect(slugify('Hello World!')).toBe('hello-world');
    expect(slugify('  NestJS & TypeORM  ')).toBe('nestjs-typeorm');
  });
});
