import { Types } from "mongoose";
import { IUser } from "./user.interface";
import { PostPrivacyEnum } from "../enum";

export interface IPost {
    content?: string;
    attachments?: string[];
    createdBy: Types.ObjectId | IUser;
    tags?: Types.ObjectId | IUser[] ;
    folderId: string;  //R2 cloud folder id
    postPrivacy:PostPrivacyEnum;
    allowShare: boolean;
    createdAt?: Date;
    deletedAt?: Date;
    updatedAt?: Date;
    restoredAt?: Date;

}