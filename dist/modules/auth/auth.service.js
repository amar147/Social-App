"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthServices = void 0;
const exceptions_1 = require("../../common/exceptions");
const repository_1 = require("../../common/repository");
const enum_1 = require("../../common/enum");
const security_1 = require("../../common/security");
const services_1 = require("../../common/services");
const email_1 = require("../../common/utils/email");
const crypto_1 = require("crypto");
class AuthServices {
    UserRepository;
    CacheService;
    TokenSecurity;
    constructor() {
        this.UserRepository = new repository_1.UserRepository();
        this.CacheService = new services_1.CacheService();
        this.TokenSecurity = new security_1.TokenSecurity();
    }
    async verifyOtp(otpKey, otp) {
        const attemptsKey = `${otpKey}:attempts`;
        const attempts = Number(await services_1.cacheService.get(attemptsKey)) || 0;
        if (attempts >= 5) {
            throw new exceptions_1.BadRequestException("Too many attempts, please request a new OTP");
        }
        const saved = await services_1.cacheService.get(otpKey);
        if (!saved || String(saved) !== String(otp)) {
            await services_1.cacheService.set(attemptsKey, attempts + 1, 600);
            throw new exceptions_1.BadRequestException("Invalid or expired OTP");
        }
        await services_1.cacheService.del(otpKey);
        await services_1.cacheService.del(attemptsKey);
    }
    async checkSendTrials(trialsKey) {
        const current = Number(await services_1.cacheService.get(trialsKey)) || 0;
        if (current >= 3) {
            throw new exceptions_1.BadRequestException("Maximum OTP resend trials reached. Please try again later");
        }
        await services_1.cacheService.set(trialsKey, current + 1, 600);
        return current;
    }
    async signup({ username, email, password, phone, gender, image }) {
        email = email.trim().toLowerCase();
        const user = await this.UserRepository.findOne({ filter: { email } });
        if (user)
            throw new exceptions_1.ConflictException('Email already exists');
        const acc = await this.UserRepository.create({
            username,
            email,
            password,
            phone,
            gender,
            image,
            provider: enum_1.ProviderEnum.SYSTEM,
        });
        await this.sendOtp({ email });
        const result = acc.toObject ? acc.toObject() : acc;
        delete result.password;
        return result;
    }
    async login({ email, password }) {
        email = email.trim().toLowerCase();
        const account = await this.UserRepository.findOne({
            filter: {
                email,
                provider: enum_1.ProviderEnum.SYSTEM,
            }
        });
        if (!account) {
            throw new exceptions_1.BadRequestException("Invalid email or password");
        }
        const match = await (0, security_1.compare)(password, account.password);
        if (!match) {
            throw new exceptions_1.BadRequestException("Invalid email or password");
        }
        if (!account.confirmEmail) {
            throw new exceptions_1.BadRequestException("Please confirm your email first");
        }
        if (account.status !== enum_1.AccStatusEnum.ACTIVE) {
            throw new exceptions_1.BadRequestException("Account is not active");
        }
        return this.TokenSecurity.createLoginCredentials({ user: account });
    }
    async refreshToken({ user, decoded, }) {
        if (decoded?.jti && decoded?.exp) {
            const ttl = decoded.exp - Math.floor(Date.now() / 1000);
            if (ttl > 0) {
                await services_1.cacheService.set(`blacklist:${decoded.jti}`, "true", ttl);
            }
        }
        return this.TokenSecurity.createLoginCredentials({ user });
    }
    async logout({ decoded, refreshToken }) {
        const blacklist = async (payload) => {
            if (!payload?.jti || !payload?.exp)
                return;
            const ttl = payload.exp - Math.floor(Date.now() / 1000);
            if (ttl > 0)
                await services_1.cacheService.set(`blacklist:${payload.jti}`, "true", ttl);
        };
        await blacklist(decoded);
        if (refreshToken) {
            try {
                const { payload } = await this.TokenSecurity.decodeToken({
                    authorization: refreshToken,
                    tokenType: enum_1.TokenTypeEnum.REFRESH_TOKEN,
                });
                if (payload.sub === decoded.sub)
                    await blacklist(payload);
            }
            catch {
            }
        }
        return { message: "Logged out successfully" };
    }
    async forgetPassword({ email }) {
        email = email.trim().toLowerCase();
        const user = await this.UserRepository.findOne({
            filter: { email, provider: enum_1.ProviderEnum.SYSTEM, confirmEmail: { $exists: true } },
        });
        if (!user) {
            return { message: "If the account exists, an OTP was sent to your email" };
        }
        await this.checkSendTrials(`otp:ForgetPasswordTrials${email}`);
        const otp = (0, crypto_1.randomInt)(100000, 1000000);
        await services_1.cacheService.set(`otp:ForgetPassword${email}`, otp, 600);
        await services_1.cacheService.del(`otp:ForgetPassword${email}:attempts`);
        email_1.emailEvent.emit("sendEmail", {
            recipients: { to: email },
            subject: "Forget Password",
            html: (0, email_1.verifyEmailTemplate)({
                code: otp,
                title: "Forget Password",
            }),
        });
        return { message: "If the account exists, an OTP was sent to your email" };
    }
    async changePassword({ user, oldPassword, newPassword, }) {
        const isMatch = await (0, security_1.compare)(oldPassword, user.password);
        if (!isMatch) {
            throw new exceptions_1.BadRequestException("Old password is incorrect");
        }
        if (oldPassword === newPassword) {
            throw new exceptions_1.BadRequestException("New password cannot be the same as old password");
        }
        user.password = newPassword;
        user.changeCredentials = new Date();
        await user.save();
        return { message: "Password changed successfully" };
    }
    async confirmEmail({ email, otp }) {
        email = email.trim().toLowerCase();
        const user = await this.UserRepository.findOne({
            filter: {
                email,
                confirmEmail: null,
                provider: enum_1.ProviderEnum.SYSTEM,
            },
        });
        if (!user) {
            throw new exceptions_1.BadRequestException("User not found or email already confirmed");
        }
        await this.verifyOtp(`otp:SendEmailConfirmation${email}`, otp);
        await this.UserRepository.updateOne({ email }, { confirmEmail: new Date() });
        await services_1.cacheService.del(`otp:ResendEmailConfirmationTrials${email}`);
        return { message: "Email Confirmed" };
    }
    async resetPassword({ email, newPassword, otp }) {
        email = email.trim().toLowerCase();
        await this.verifyOtp(`otp:ForgetPassword${email}`, otp);
        const user = await this.UserRepository.findOne({
            filter: { email, provider: enum_1.ProviderEnum.SYSTEM, confirmEmail: { $exists: true } },
        });
        if (!user) {
            throw new exceptions_1.NotFoundException("User not found");
        }
        user.password = newPassword;
        user.changeCredentials = new Date();
        await user.save();
        return { message: "Password reset successfully" };
    }
    async sendOtp({ email }) {
        email = email.trim().toLowerCase();
        const user = await this.UserRepository.findOne({
            filter: { email, provider: enum_1.ProviderEnum.SYSTEM }
        });
        if (!user)
            throw new exceptions_1.NotFoundException("User Not Found");
        if (user.confirmEmail) {
            throw new exceptions_1.ConflictException("Email already confirmed");
        }
        await this.checkSendTrials(`otp:SendEmailTrials${email}`);
        const otp = (0, crypto_1.randomInt)(100000, 1000000);
        await services_1.cacheService.set(`otp:SendEmailConfirmation${email}`, otp, 300);
        await services_1.cacheService.del(`otp:SendEmailConfirmation${email}:attempts`);
        email_1.emailEvent.emit("sendEmail", {
            recipients: { to: email },
            subject: "Confirm Email",
            html: (0, email_1.verifyEmailTemplate)({
                code: otp,
                title: "Confirm Your Email",
            }),
        });
        return { message: "OTP Sent Successfully" };
    }
    async resendOtp({ email }) {
        email = email.trim().toLowerCase();
        const user = await this.UserRepository.findOne({
            filter: { email, confirmEmail: { $exists: false } },
        });
        if (!user) {
            return { message: "If the account exists and is unconfirmed, an OTP was sent" };
        }
        const existingOtp = await services_1.cacheService.get(`otp:SendEmailConfirmation${email}`);
        if (existingOtp) {
            throw new exceptions_1.BadRequestException("OTP already sent, please wait until it expires");
        }
        const trialsKey = `otp:ResendEmailConfirmationTrials${email}`;
        const currentTrials = Number(await services_1.cacheService.get(trialsKey)) || 0;
        if (currentTrials >= 3) {
            throw new exceptions_1.BadRequestException("Maximum OTP resend trials reached. Please try again later");
        }
        await services_1.cacheService.set(trialsKey, currentTrials + 1, 600);
        const otp = (0, crypto_1.randomInt)(100000, 1000000);
        await services_1.cacheService.set(`otp:SendEmailConfirmation${email}`, otp, 300);
        await services_1.cacheService.del(`otp:SendEmailConfirmation${email}:attempts`);
        email_1.emailEvent.emit("sendEmail", {
            recipients: { to: email },
            subject: "Resend Confirm Email OTP",
            html: (0, email_1.verifyEmailTemplate)({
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
exports.AuthServices = AuthServices;
exports.default = new AuthServices();
