import bcrypt from 'bcrypt';
import type { IPasswordHasher } from '../interfaces/password-hasher.interface';
import type { ShieldAuthConfig } from '../../config/types';

export class BcryptPasswordHasher implements IPasswordHasher {
  private readonly rounds: number;

  constructor(config: ShieldAuthConfig['password']) {
    this.rounds = config.bcryptRounds ?? 12;
  }

  async hash(plaintext: string): Promise<string> {
    return bcrypt.hash(plaintext, this.rounds);
  }

  async verify(plaintext: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plaintext, hashed);
  }
}
