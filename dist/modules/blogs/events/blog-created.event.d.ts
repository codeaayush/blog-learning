export declare class BlogCreatedEvent {
    readonly blogId: string;
    readonly authorId: string;
    readonly title: string;
    constructor(blogId: string, authorId: string, title: string);
}
