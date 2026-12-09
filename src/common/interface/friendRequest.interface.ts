import mongoose from "mongoose";
import { FriendRequestStatusEnum } from "../enum";

export interface IFriendRequest {
    senderId: mongoose.Types.ObjectId;
    receiverId: mongoose.Types.ObjectId;
    status: FriendRequestStatusEnum;
    note?: string;
}