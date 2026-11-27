import {Router  } from 'express'
import type { Request , Response ,NextFunction } from 'express'
import { AuthenticatedRequest, authentication, localMulterMiddleware, ResponseFormatter, Validation } from '../../middleware'
import  AuthServices  from './auth.service'
import { changePasswordSchema, 
    confirmEmailSchema, 
    forgetPasswordSchema, 
    loginSchema, 
    logoutSchema, 
    resetPasswordSchema,
    sendEmailOtpSchema,
    signupSchema } from './auth.validation'
import { fileValidation, localFileUpload } from '../../common/utils/multer'
import { TokenTypeEnum } from '../../common/enum'
const router  =Router({strict:true , caseSensitive:true })
router.post(
    '/signup',
    localMulterMiddleware({
        multerMiddleware: localFileUpload({ fileSize: 2 }).single('avatar'), // the form-data field name stays "avatar"
        validation: fileValidation.image,
        customPath: 'users',
        isRequired: false, 
    }),
    Validation(signupSchema),
    ResponseFormatter(
        async (req: Request, res: Response, next: NextFunction) => {
            const data = await AuthServices.signup({
                ...req.body,
                image: req.file?.path, // CHANGED: was `avatar`, the user schema field is `image`
            });
            return { data };
        }
    )
);//done//done
router.post('/login',Validation(loginSchema) ,ResponseFormatter(
    async(
    req:Request ,
    res:Response ,
    next:NextFunction)=>{
        
        const data = await AuthServices.login(req.body)
        return { data }
    }
))//done
router.post('/forget-password',Validation(forgetPasswordSchema) ,ResponseFormatter(
    async(
    req:Request ,
    res:Response ,
    next:NextFunction)=>{
        
        const data = await AuthServices.forgetPassword(req.body)
        return { data }
    }
))// done
router.post(
    '/change-password',
    authentication(),
    Validation(changePasswordSchema),
    ResponseFormatter(
        async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        const data = await AuthServices.changePassword({
            ...req.body,
            user: req.user!,
        });
        return { data };
        }
    )
); //done
router.post('/confirm-email',Validation(confirmEmailSchema) ,ResponseFormatter(
    async(
    req:Request ,
    res:Response ,
    next:NextFunction)=>{
        
        const data = await AuthServices.confirmEmail(req.body)
        return { data }
    }
))//done
router.post('/reset-password',Validation(resetPasswordSchema) ,ResponseFormatter(
    async(
    req:Request ,
    res:Response ,
    next:NextFunction)=>{
        
        const data = await AuthServices.resetPassword(req.body)
        return { data }
    }
))
router.post('/resend-otp',Validation(sendEmailOtpSchema) ,ResponseFormatter(
    async(
    req:Request ,
    res:Response ,
    next:NextFunction)=>{
        
        const data = await AuthServices.resendOtp(req.body)
        return { data }
    }
))
router.post('/send-otp',Validation(sendEmailOtpSchema) ,ResponseFormatter(
    async(
    req:Request ,
    res:Response ,
    next:NextFunction)=>{
        
        const data = await AuthServices.sendOtp(req.body)
        return { data }
    }
))//done



router.post(
  "/refresh-token",
  authentication(TokenTypeEnum.REFRESH_TOKEN),
  ResponseFormatter(
    async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      const data = await AuthServices.refreshToken({
        user: req.user!,
        decoded: req.payload!,
      });
      return { data };
    }
  )
);//done


router.post(
  "/logout",
  authentication(),
  Validation(logoutSchema),
  ResponseFormatter(
    async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      const data = await AuthServices.logout({
        decoded: req.payload!,
        refreshToken: req.body?.refresh_token,
      });
      return { data };
    }
  )
);


export default router