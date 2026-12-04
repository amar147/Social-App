"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../../middleware");
const multer_1 = require("../../common/utils/multer");
const user_services_1 = __importDefault(require("./user.services"));
const router = (0, express_1.Router)({ strict: true, caseSensitive: true });
router.get("/", (0, middleware_1.authentication)(), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    return { data: req.user };
}));
router.patch("/profile-image", (0, middleware_1.authentication)(), (0, multer_1.localFileUpload)({ fileSize: 5 }).single("attachment"), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const account = await user_services_1.default.profileImage(req.file, req.user);
    return { data: account };
}));
router.delete("/profile-image", (0, middleware_1.authentication)(), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const account = await user_services_1.default.deleteProfileImage(req.user);
    return { data: account };
}));
router.patch("/cover-images", (0, middleware_1.authentication)(), (0, multer_1.localFileUpload)({ fileSize: 5 }).array("attachments", 5), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const account = await user_services_1.default.coverImages(req.files, req.user);
    return { data: account };
}));
router.delete("/cover-images", (0, middleware_1.authentication)(), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const account = await user_services_1.default.deleteCoverImages(req.user, req.body?.keys);
    return { data: account };
}));
router.delete("/assets", (0, middleware_1.authentication)(), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    await user_services_1.default.deleteUserFolder(req.user);
    return { message: "User folder deleted successfully" };
}));
exports.default = router;
