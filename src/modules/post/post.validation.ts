import { LanguageEnum, PostPrivacyEnum } from "../../common/enum";
import { generalValidationFields } from "../../common/utils";
import  {z} from "zod";

export const createPostSchema = (lang :LanguageEnum = LanguageEnum.EN)=>{
    const fields = generalValidationFields(lang);
    return z.object({
        body:z.strictObject({
            content: z.string().min(2).max(200).optional(),
            allowShare: z.boolean().default(true).optional(),
            tags:z.array(fields.id).max(10).optional(), 
            postPrivacy:(fields.postPrivacy).default(PostPrivacyEnum.PUBLIC)
        }),
        files:z.array(fields.file).max(10).optional()

    })
    
}