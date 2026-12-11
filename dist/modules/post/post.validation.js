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
            content: zod_1.z.string().min(5).max(50000).optional(),
            mentions: zod_1.z.array(fields.id).min(1).max(5).optional(),
            allowShare: zod_1.z.coerce.number().int().default(1),
            postPrivacy: zod_1.z.enum(enum_1.PostPrivacyEnum).default(enum_1.PostPrivacyEnum.PUBLIC),
        }),
        files: zod_1.z.array(fields.file).max(10).optional(),
    }).superRefine((data, ctx) => {
        if (!data.body.content?.length && !data.files?.length) {
            ctx.addIssue({
                code: 'custom',
                path: ['content'],
                message: 'Content Is Required'
            });
            if (data.body.mentions?.length) {
                data.body.mentions = [...new Set(data.body.mentions)];
            }
        }
    });
};
exports.createPostSchema = createPostSchema;
