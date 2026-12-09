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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../../middleware");
const multer_1 = require("../../common/utils/multer");
const user_services_1 = __importDefault(require("./user.services"));
const validators = __importStar(require("./user.validation"));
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
router.post('/send-friend-request', (0, middleware_1.authentication)(), (0, middleware_1.Validation)(validators.sendFriendRequestSchema), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const request = await user_services_1.default.friendRequest(req.body, req.user);
    return { message: 'Friend Reqeust Sended Succesfully', request };
}));
router.patch('/accept-friend-request/:requestId', (0, middleware_1.authentication)(), (0, middleware_1.Validation)(validators.friendRequestActionSchema), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const request = await user_services_1.default.acceptFriendRequest(req.params, req.user);
    return { message: 'Friend Request Accepted Successfully', request };
}));
router.patch('/reject-friend-request/:requestId', (0, middleware_1.authentication)(), (0, middleware_1.Validation)(validators.friendRequestActionSchema), (0, middleware_1.ResponseFormatter)(async (req, res, next) => {
    const request = await user_services_1.default.rejectFriendRequest(req.params, req.user);
    return { message: 'Friend Request Rejected Successfully', request };
}));
exports.default = router;
