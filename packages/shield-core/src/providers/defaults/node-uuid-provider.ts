import { randomUUID } from 'node:crypto';
import type { IUUIDProvider } from '../interfaces/uuid-provider.interface';

export class NodeUUIDProvider implements IUUIDProvider {
  generate(): string {
    return randomUUID();
  }
}
