import mongoose, { Types } from "mongoose";
import { IUser } from "./user.interface";
import { PostPrivacyEnum, ReactionEnum } from "../enum";

export interface IPost {
    content?: string;
    attachments?: string[];
    mentions?: Types.ObjectId | IUser[] ;
    folderId: number;  //R2 cloud folder id
    postPrivacy:PostPrivacyEnum;
    allowShare: boolean;
    createdAt?: Date;
    deletedAt?: Date;
    updatedAt?: Date;
    restoredAt?: Date;
    createdBy: Types.ObjectId | IUser;
    sharedBy:mongoose.Types.ObjectId  | IUser;
    reaction :IReaction[]
}



export interface IReaction{
    createdAt:Date;
    updatedAt:Date;
    createdBy: mongoose.Types.ObjectId  | IUser;
    reaction : ReactionEnum
}