/**
 * Base interface for all database entities
 * Single Responsibility: Define common entity properties
 */
export interface IBaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Interface for soft-deletable entities
 * Interface Segregation: Separate soft-delete concern
 */
export interface ISoftDeletable {
  deletedAt?: Date;
}

/**
 * Combined interface for entities with timestamps and soft-delete
 */
export interface ITimestampedEntity extends IBaseEntity, ISoftDeletable {}
