"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostReposetory = void 0;
const model_1 = require("../../DB/model");
const base_repository_1 = require("./base.repository");
class PostReposetory extends base_repository_1.DatabaseRepository {
    constructor() {
        super(model_1.PostModel);
    }
}
exports.PostReposetory = PostReposetory;
