import {z} from 'zod'
import { LanguageEnum } from '../../common/enum'
import { generalValidationFields } from '../../common/utils'

export const sendFriendRequestSchema= (lang : LanguageEnum =LanguageEnum.EN)=>{
    const fields = generalValidationFields(lang)
    return z.object({
        body:z.strictObject({
            receiverId:fields.id,
            note:z.string().optional()

        })
    })
}

    export const friendRequestActionSchema = (lang: LanguageEnum = LanguageEnum.EN) => {
    const fields = generalValidationFields(lang)
    return z.object({
        params: z.strictObject({
        requestId: fields.id,
        }),
    })
    }