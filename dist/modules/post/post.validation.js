"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPostSchema = void 0;
const enum_1 = require("../../common/enum");
const utils_1 = require("../../common/utils");
const zod_1 = require("zod");
const createPostSchema = (lang = enum_1.LanguageEnum.EN) => {
    const fields = (0, utils_1.generalValidationFields)(lang);
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(2).max(200).optional(),
            allowShare: zod_1.z.boolean().default(true).optional(),
            tags: zod_1.z.array(fields.id).max(10).optional(),
            postPrivacy: (fields.postPrivacy).default(enum_1.PostPrivacyEnum.PUBLIC)
        }),
        files: zod_1.z.array(fields.file).max(10).optional()
    });
};
exports.createPostSchema = createPostSchema;
