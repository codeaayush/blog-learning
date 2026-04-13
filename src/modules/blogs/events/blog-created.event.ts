export class BlogCreatedEvent {
  constructor(
    public readonly blogId: string,
    public readonly authorId: string,
    public readonly title: string,
  ) {}
}
