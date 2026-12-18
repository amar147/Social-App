"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../../middleware");
const post_service_1 = require("./post.service");
const multer_1 = require("../../common/utils/multer");
const validators = __importStar(require("./post.validation"));
const router = (0, express_1.Router)({ caseSensitive: true, strict: true });
router.post("/create-post", (0, middleware_1.authentication)(), (0, multer_1.localFileUpload)({ fileSize: 5 }).array("attachments", 10), (0, middleware_1.Validation)(validators.createPostSchema), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const data = await post_service_1.postService.createPost(req.user, req.body, req.files);
    return data;
}));
router.patch("/update-post/:postId", (0, middleware_1.authentication)(), (0, multer_1.localFileUpload)({ fileSize: 5 }).array("attachments", 10), (0, middleware_1.Validation)(validators.updatePostSchema), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const data = await post_service_1.postService.updatePost(req.user, req.params.postId, req.body, req.files);
    return data;
}));
router.get("/list-posts", (0, middleware_1.authentication)(), (0, middleware_1.Validation)(validators.listPostsSchema), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const data = await post_service_1.postService.listPosts(req.user, req.query);
    return data;
}));
exports.default = router;
