import mongoose, { HydratedDocument } from "mongoose";
import { IFriendRequest } from "../../common/interface";
import { FriendRequestStatusEnum } from "../../common/enum";

const friendRequestSchema= new mongoose.Schema<IFriendRequest>({
    senderId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',},
    
    receiverId:{type:mongoose.Schema.Types.ObjectId,
        ref:'User',},

    status:{
        enum:FriendRequestStatusEnum,
        default: FriendRequestStatusEnum.PENDING,
        type:Number
    },
    note:{
        type: String,
        minlength: 5,
        maxlength: 5000
    }
},{
        timestamps:true,
        toJSON:{virtuals:true},
        toObject:{virtuals:true},
        strict:true, //mfi4 7aga mn bra el schema
        strictQuery:true,
        autoIndex:true

    })


    export const FriendRequestModel = (mongoose.models.FriendRequest as mongoose.Model<IFriendRequest>) || mongoose.model<IFriendRequest>('FriendRequest', friendRequestSchema);
    export type HFriendRequest = HydratedDocument<IFriendRequest>;