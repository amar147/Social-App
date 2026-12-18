import { LanguageEnum, PostPrivacyEnum } from "../../common/enum";
import { generalValidationFields } from "../../common/utils";
import { z } from "zod";

export const createPostSchema = (lang: LanguageEnum = LanguageEnum.EN) => {
  const fields = generalValidationFields(lang);
  return z
    .object({
      body: z.strictObject({
        content: z.string().min(5).max(50000).optional(),
        mentions: z.array(fields.id).min(1).max(5).optional(),
        allowShare: z.coerce.number().int().min(0).max(1).default(1),
        postPrivacy: z.nativeEnum(PostPrivacyEnum).default(PostPrivacyEnum.PUBLIC),
      }),
      files: z.array(fields.file).max(10).optional(),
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

export const updatePostSchema = (lang: LanguageEnum = LanguageEnum.EN) => {
  const fields = generalValidationFields(lang);
  return z.object({
    params: z.object({
      postId: fields.id,
    }),
    body: z.strictObject({
      content: z.string().min(5).max(50000).optional(),
      mentions: z.array(fields.id).max(5).optional(),
      allowShare: z.coerce.number().int().min(0).max(1).optional(),
      postPrivacy: z.nativeEnum(PostPrivacyEnum).optional(),
      // روابط المرفقات الحالية اللي عايز تحذفها
      removeAttachments: z.array(z.string().url()).max(10).optional(),
    }),
    files: z.array(fields.file).max(10).optional(),
  });
};

export const listPostsSchema = () =>
  z.object({
    query: z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(10),
      // فلتر اختياري حسب الـ privacy
      postPrivacy: z.nativeEnum(PostPrivacyEnum).optional(),
    }),
  });