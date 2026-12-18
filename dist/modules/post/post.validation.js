"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listPostsSchema = exports.updatePostSchema = exports.createPostSchema = void 0;
const enum_1 = require("../../common/enum");
const utils_1 = require("../../common/utils");
const zod_1 = require("zod");
const createPostSchema = (lang = enum_1.LanguageEnum.EN) => {
    const fields = (0, utils_1.generalValidationFields)(lang);
    return zod_1.z
        .object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(5).max(50000).optional(),
            mentions: zod_1.z.array(fields.id).min(1).max(5).optional(),
            allowShare: zod_1.z.coerce.number().int().min(0).max(1).default(1),
            postPrivacy: zod_1.z.nativeEnum(enum_1.PostPrivacyEnum).default(enum_1.PostPrivacyEnum.PUBLIC),
        }),
        files: zod_1.z.array(fields.file).max(10).optional(),
    })
        .superRefine((data, ctx) => {
        if (!data.body.content?.length && !data.files?.length) {
            ctx.addIssue({
                code: "custom",
                path: ["body", "content"],
                message: "Content Is Required",
            });
        }
    });
};
exports.createPostSchema = createPostSchema;
const updatePostSchema = (lang = enum_1.LanguageEnum.EN) => {
    const fields = (0, utils_1.generalValidationFields)(lang);
    return zod_1.z.object({
        params: zod_1.z.object({
            postId: fields.id,
        }),
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(5).max(50000).optional(),
            mentions: zod_1.z.array(fields.id).max(5).optional(),
            allowShare: zod_1.z.coerce.number().int().min(0).max(1).optional(),
            postPrivacy: zod_1.z.nativeEnum(enum_1.PostPrivacyEnum).optional(),
            removeAttachments: zod_1.z.array(zod_1.z.string().url()).max(10).optional(),
        }),
        files: zod_1.z.array(fields.file).max(10).optional(),
    });
};
exports.updatePostSchema = updatePostSchema;
const listPostsSchema = () => zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.coerce.number().int().min(1).default(1),
        limit: zod_1.z.coerce.number().int().min(1).max(50).default(10),
        postPrivacy: zod_1.z.nativeEnum(enum_1.PostPrivacyEnum).optional(),
    }),
});
exports.listPostsSchema = listPostsSchema;
