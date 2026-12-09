"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../../middleware");
const post_validation_1 = require("./post.validation");
const post_service_1 = require("./post.service");
const multer_1 = require("../../common/utils/multer");
const router = (0, express_1.Router)({ caseSensitive: true, strict: true });
router.post('/create-post', (0, middleware_1.authentication)(), (0, multer_1.localFileUpload)({ fileSize: 5 }).array("attachments", 5), (0, middleware_1.Validation)(post_validation_1.createPostSchema), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const data = await post_service_1.postService.create(req.user, req.body, req.files);
    return res.status(200).json({ message: 'post created successfully', data });
}));
exports.default = router;
