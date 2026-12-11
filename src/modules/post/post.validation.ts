import { LanguageEnum, PostPrivacyEnum } from "../../common/enum";
import { generalValidationFields } from "../../common/utils";
import { z } from "zod";

export const createPostSchema = (lang: LanguageEnum = LanguageEnum.EN) => {
  const fields = generalValidationFields(lang);
  return z.object({
    body: z.strictObject({
          content:z.string().min(5).max(50000).optional(),
          mentions:z.array(fields.id).min(1).max(5).optional(),
          allowShare:z.coerce.number().int().default(1),
          postPrivacy:z.enum(PostPrivacyEnum).default(PostPrivacyEnum.PUBLIC),
    }),
    files: z.array(fields.file).max(10).optional(),
  }).superRefine((data,ctx )=>{
    if(!data.body.content?.length && !data.files?.length){
        ctx.addIssue({
          code:'custom',
          path:['content'],
          message:'Content Is Required'
        })
    

        //de bt5li el mention ykon l wa7d mara wa7da bs Set btrg3 Object 3l4an kda 3mlna [] kda el mention htb2a
        // unique 
    if(data.body.mentions?.length){
      data.body.mentions= [...new Set(data.body.mentions)]
    }


    }


  });
};
