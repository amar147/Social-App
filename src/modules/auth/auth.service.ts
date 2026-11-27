import { ChangePasswordDto, ConfirmEmailDto, ForgetPasswordDto, LoginDto, ResetPasswordDto, SendEmailOtpDto, SignupDto } from "./auth.dto"
import { BadRequestException, ConflictException, NotFoundException } from "../../common/exceptions"
import { UserRepository } from "../../common/repository"
import { ProviderEnum, AccStatusEnum, TokenTypeEnum } from "../../common/enum"; // CHANGED: added AccStatusEnum + TokenTypeEnum
import { compare, hash, TokenSecurity } from "../../common/security";
import { cacheService, CacheService } from "../../common/services";
import { emailEvent, sendEmail, verifyEmailTemplate } from "../../common/utils/email";
import { JwtPayload } from "jsonwebtoken";
import { HUser } from "../../DB/model";
import { randomInt } from "crypto"; // NEW

export class AuthServices {
    private UserRepository: UserRepository
    private CacheService: CacheService
    private TokenSecurity: TokenSecurity

    constructor() {
        this.UserRepository = new UserRepository();
        this.CacheService = new CacheService();
        this.TokenSecurity = new TokenSecurity();
    }

    // NEW: checks the OTP with a limit of 5 wrong attempts, deletes the OTP on success
    private async verifyOtp(otpKey: string, otp: string | number) {
        const attemptsKey = `${otpKey}:attempts`;
        const attempts = Number(await cacheService.get(attemptsKey)) || 0;
        if (attempts >= 5) {
            throw new BadRequestException("Too many attempts, please request a new OTP");
        }
        const saved = await cacheService.get<string | number>(otpKey);
        if (!saved || String(saved) !== String(otp)) {
            await cacheService.set(attemptsKey, attempts + 1, 600);
            throw new BadRequestException("Invalid or expired OTP");
        }
        await cacheService.del(otpKey);
        await cacheService.del(attemptsKey);
    }

    // NEW: limits OTP emails to 3 per 10 minutes
    private async checkSendTrials(trialsKey: string) {
        const current = Number(await cacheService.get(trialsKey)) || 0;
        if (current >= 3) {
            throw new BadRequestException("Maximum OTP resend trials reached. Please try again later");
        }
        await cacheService.set(trialsKey, current + 1, 600);
        return current;
    }

    async signup({ username, email, password, phone, gender, image }: SignupDto & { image?: string }) { // CHANGED: added gender + image (image comes from multer, not from the zod body)
        email = email.trim().toLowerCase(); // NEW
        const user = await this.UserRepository.findOne({ filter: { email } })
        if (user) throw new ConflictException('Email already exists')
        const acc = await this.UserRepository.create({
            username,
            email,
            password,
            phone,
            gender, // NEW (avatar step): was validated by zod but never saved
            image,  // NEW (avatar step): matches the `image` field in the user schema
            provider: ProviderEnum.SYSTEM,
        });
        await this.sendOtp({ email });
        // NEW: don't return the password hash
        const result: any = (acc as any).toObject ? (acc as any).toObject() : acc;
        delete result.password;
        return result
    } // done

    async login({ email, password }: LoginDto) {
        email = email.trim().toLowerCase(); // NEW
        const account = await this.UserRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.SYSTEM,
            }
        })
        // CHANGED: same error for wrong email and wrong password
        if (!account) {
            throw new BadRequestException("Invalid email or password");
        }

        const match = await compare(password, account.password);
        if (!match) {
            throw new BadRequestException("Invalid email or password");
        }

        // CHANGED: moved after the password check
        if (!account.confirmEmail) {
            throw new BadRequestException("Please confirm your email first");
        }

        // NEW: blocked / inactive accounts can't get new tokens
        if (account.status !== AccStatusEnum.ACTIVE) {
            throw new BadRequestException("Account is not active");
        }

        return this.TokenSecurity.createLoginCredentials({ user: account })
    } // done

    async refreshToken({
        user,
        decoded,
    }: {
        user: HUser;
        decoded: JwtPayload;
    }) {
        if (decoded?.jti && decoded?.exp) {
            const ttl = decoded.exp - Math.floor(Date.now() / 1000);
            if (ttl > 0) {
                await cacheService.set(`blacklist:${decoded.jti}`, "true", ttl);
            }
        }

        return this.TokenSecurity.createLoginCredentials({ user });
    } // done

    // NEW: blacklists the access token (and the refresh token if sent) so they can't be used again
    async logout({ decoded, refreshToken }: { decoded: JwtPayload; refreshToken?: string }) {
        const blacklist = async (payload?: JwtPayload) => {
            if (!payload?.jti || !payload?.exp) return;
            const ttl = payload.exp - Math.floor(Date.now() / 1000);
            if (ttl > 0) await cacheService.set(`blacklist:${payload.jti}`, "true", ttl);
        };

        await blacklist(decoded);

        if (refreshToken) {
            try {
                const { payload } = await this.TokenSecurity.decodeToken({
                    authorization: refreshToken,
                    tokenType: TokenTypeEnum.REFRESH_TOKEN,
                });
                // only blacklist the refresh token if it belongs to the same user
                if (payload.sub === decoded.sub) await blacklist(payload);
            } catch {
                // invalid/expired refresh token: nothing to blacklist
            }
        }

        return { message: "Logged out successfully" };
    }

    async forgetPassword({ email }: ForgetPasswordDto) {
        email = email.trim().toLowerCase(); // NEW
        const user = await this.UserRepository.findOne({
            filter: { email, provider: ProviderEnum.SYSTEM, confirmEmail: { $exists: true } }, // CHANGED: provider added
        });
        // CHANGED: same response whether the email exists or not
        if (!user) {
            return { message: "If the account exists, an OTP was sent to your email" };
        }
        await this.checkSendTrials(`otp:ForgetPasswordTrials${email}`); // NEW
        const otp = randomInt(100000, 1000000); // CHANGED
        await cacheService.set(`otp:ForgetPassword${email}`, otp, 600);
        await cacheService.del(`otp:ForgetPassword${email}:attempts`); // NEW
        emailEvent.emit("sendEmail", {
            recipients: { to: email },
            subject: "Forget Password",
            html: verifyEmailTemplate({
                code: otp,
                title: "Forget Password",
            }),
        });

        return { message: "If the account exists, an OTP was sent to your email" };
    } // done

    async changePassword({
        user,
        oldPassword,
        newPassword,
    }: {
        user: HUser;
        oldPassword: string;
        newPassword: string;
    }) {
        const isMatch = await compare(oldPassword, user.password);

        if (!isMatch) {
            throw new BadRequestException("Old password is incorrect");
        }

        if (oldPassword === newPassword) {
            throw new BadRequestException("New password cannot be the same as old password");
        }

        user.password = newPassword;
        user.changeCredentials = new Date();
        await user.save();

        return { message: "Password changed successfully" };
    } // done

    async confirmEmail({ email, otp }: ConfirmEmailDto) {
        email = email.trim().toLowerCase(); // NEW
        const user = await this.UserRepository.findOne({
            filter: {
                email,
                confirmEmail: null, // CHANGED: matches missing or null
                provider: ProviderEnum.SYSTEM,
            },
        });

        if (!user) {
            throw new BadRequestException("User not found or email already confirmed");
        }
        // CHANGED: OTP check with attempts limit
        await this.verifyOtp(`otp:SendEmailConfirmation${email}`, otp);

        await this.UserRepository.updateOne(
            { email },
            { confirmEmail: new Date() }
        )
        await cacheService.del(`otp:ResendEmailConfirmationTrials${email}`);
        return { message: "Email Confirmed" }
    } // done


    async resetPassword({ email, newPassword, otp }: ResetPasswordDto) {
        email = email.trim().toLowerCase(); // NEW
        // CHANGED: OTP check with attempts limit
        await this.verifyOtp(`otp:ForgetPassword${email}`, otp);

        const user = await this.UserRepository.findOne({
            filter: { email, provider: ProviderEnum.SYSTEM, confirmEmail: { $exists: true } }, // CHANGED: provider added
        });
        if (!user) {
            throw new NotFoundException("User not found");
        }
        user.password = newPassword;
        user.changeCredentials = new Date();
        await user.save();
        return { message: "Password reset successfully" };
    }

    async sendOtp({ email }: SendEmailOtpDto) {
        email = email.trim().toLowerCase(); // NEW
        const user = await this.UserRepository.findOne({
            filter: { email, provider: ProviderEnum.SYSTEM }
        })
        if (!user) throw new NotFoundException("User Not Found") // CHANGED: was ConflictException
        if (user.confirmEmail) {
            throw new ConflictException("Email already confirmed");
        }

        await this.checkSendTrials(`otp:SendEmailTrials${email}`); // NEW
        const otp = randomInt(100000, 1000000); // CHANGED
        await cacheService.set(`otp:SendEmailConfirmation${email}`, otp, 300)
        await cacheService.del(`otp:SendEmailConfirmation${email}:attempts`); // NEW

        emailEvent.emit("sendEmail", {
            recipients: { to: email },
            subject: "Confirm Email",
            html: verifyEmailTemplate({
                code: otp,
                title: "Confirm Your Email",
            }),
        });
        return { message: "OTP Sent Successfully" }
    } // done

    async resendOtp({ email }: SendEmailOtpDto) {
        email = email.trim().toLowerCase(); // NEW
        const user = await this.UserRepository.findOne({
            filter: { email, confirmEmail: { $exists: false } },
        });

        // CHANGED: generic response instead of 404 (no user enumeration)
        if (!user) {
            return { message: "If the account exists and is unconfirmed, an OTP was sent" };
        }

        const existingOtp = await cacheService.get(`otp:SendEmailConfirmation${email}`);
        if (existingOtp) {
            throw new BadRequestException("OTP already sent, please wait until it expires");
        }

        const trialsKey = `otp:ResendEmailConfirmationTrials${email}`;
        const currentTrials = Number(await cacheService.get(trialsKey)) || 0;

        if (currentTrials >= 3) {
            throw new BadRequestException("Maximum OTP resend trials reached. Please try again later");
        }

        await cacheService.set(trialsKey, currentTrials + 1, 600);

        const otp = randomInt(100000, 1000000); // CHANGED
        await cacheService.set(`otp:SendEmailConfirmation${email}`, otp, 300);
        await cacheService.del(`otp:SendEmailConfirmation${email}:attempts`); // NEW

        emailEvent.emit("sendEmail", {
            recipients: { to: email },
            subject: "Resend Confirm Email OTP",
            html: verifyEmailTemplate({
                code: otp,
                title: "Confirm Your Email",
            }),
        });

        return {
            message: "OTP resent successfully",
            remainingTrials: 3 - (currentTrials + 1),
        };
    }
}

export default new AuthServices()