"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const enum_1 = require("../../common/enum");
const friendRequestSchema = new mongoose_1.default.Schema({
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
    },
    receiverId: { type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User', },
    status: {
        enum: enum_1.FriendRequestStatusEnum,
        default: enum_1.FriendRequestStatusEnum.PENDING,
        type: Number
    },
    note: {
        type: String,
        minlength: 5,
        maxlength: 5000
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
});
exports.FriendRequestModel = mongoose_1.default.models.FriendRequest || mongoose_1.default.model('FriendRequest', friendRequestSchema);
