import { Request, Response, NextFunction } from "express";
import { TokenTypeEnum } from "../common/enum";
import { UnauthorizedException } from "../common/exceptions"; // أو اسم الـ Exception عندك
// CHANGED: removed the unused IUser import
import jwt from "jsonwebtoken";

import {TokenSecurity} from '../common/security'
import { HUser } from "../DB/model";

const tokenSecurity = new TokenSecurity();

export interface AuthenticatedRequest extends Request {
    user?: HUser;
    payload?: jwt.JwtPayload;
}

export const authentication = (tokenType: TokenTypeEnum = TokenTypeEnum.ACCESS_TOKEN) => {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { authorization } = req.headers;

            if (!authorization) {
                throw new UnauthorizedException("Authorization header is required");
            }

            const { user, payload } = await tokenSecurity.decodeToken({
                authorization,
                tokenType
            });

            req.user = user;
            req.payload = payload;
            // req.params= params

            next();
        } catch (error) {
            next(error); 
        }
    };
};
