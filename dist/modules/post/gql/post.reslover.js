"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postResolver = exports.PostResolver = void 0;
class PostResolver {
    constructor() { }
    getPost = async (parent, args, ctx) => {
        return { content: `This is the post with id ` };
    };
}
exports.PostResolver = PostResolver;
exports.postResolver = new PostResolver();
