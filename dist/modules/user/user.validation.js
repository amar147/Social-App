"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendRequestActionSchema = exports.sendFriendRequestSchema = void 0;
const zod_1 = require("zod");
const enum_1 = require("../../common/enum");
const utils_1 = require("../../common/utils");
const sendFriendRequestSchema = (lang = enum_1.LanguageEnum.EN) => {
    const fields = (0, utils_1.generalValidationFields)(lang);
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            receiverId: fields.id,
            note: zod_1.z.string().optional()
        })
    });
};
exports.sendFriendRequestSchema = sendFriendRequestSchema;
const friendRequestActionSchema = (lang = enum_1.LanguageEnum.EN) => {
    const fields = (0, utils_1.generalValidationFields)(lang);
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            requestId: fields.id,
        }),
    });
};
exports.friendRequestActionSchema = friendRequestActionSchema;
